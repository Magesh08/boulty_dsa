import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Box,
  CornerDownRight,
  GitBranch,
  Layers,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
  Terminal,
} from 'lucide-react';
import type { DebugStep, DsaLesson, TraceResult, VariableBinding } from '../types/dsa';
import { DsaVisualizer } from './DsaVisualizer';

interface PythonDebuggerPanelProps {
  lesson: DsaLesson;
  sourceCode: string;
  traceResult: TraceResult | null;
  currentStepIndex: number;
  onChangeStep: (idx: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  speedMs: number;
  onChangeSpeed: (ms: number) => void;
  onLoadLessonDemoDebug: () => void;
  onTraceCurrentCode: () => void;
  isTracing: boolean;
}

const ValuePill: React.FC<{ binding: VariableBinding }> = ({ binding }) => {
  const { value } = binding;

  if (value.kind === 'list' || value.kind === 'tuple' || value.kind === 'deque') {
    const items = value.items ?? [];
    return (
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {items.length === 0 ? (
          <span className="ui-text-muted font-mono text-xs">
            {value.kind === 'tuple' ? '()' : '[]'}
          </span>
        ) : (
          items.slice(0, 16).map((item, i) => (
            <span
              key={i}
              className="ui-surface ui-border ui-text rounded border px-2 py-0.5 font-mono text-xs"
            >
              <span className="ui-text-muted">{i}:</span>
              {item.repr}
            </span>
          ))
        )}
      </div>
    );
  }

  if (value.kind === 'dict' || value.kind === 'counter') {
    const entries = value.entries ?? [];
    return (
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {entries.length === 0 ? (
          <span className="ui-text-muted font-mono text-xs">{'{}'}</span>
        ) : (
          entries.slice(0, 12).map((e, i) => (
            <span
              key={i}
              className="rounded border px-2 py-0.5 font-mono text-xs"
              style={{
                backgroundColor: 'var(--warn-soft)',
                borderColor: 'var(--warn-border)',
                color: 'var(--warn-text)',
              }}
            >
              {e.key}:{' '}
              <span className="font-semibold" style={{ color: 'var(--success-text)' }}>
                {e.value.repr}
              </span>
            </span>
          ))
        )}
      </div>
    );
  }

  if (value.kind === 'set') {
    const items = value.items ?? [];
    return (
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {items.length === 0 ? (
          <span className="ui-text-muted font-mono text-xs">set()</span>
        ) : (
          items.slice(0, 12).map((item, i) => (
            <span
              key={i}
              className="rounded border px-2 py-0.5 font-mono text-xs"
              style={{
                backgroundColor: 'var(--success-soft)',
                borderColor: 'var(--success-border)',
                color: 'var(--success-text)',
              }}
            >
              {item.repr}
            </span>
          ))
        )}
      </div>
    );
  }

  return (
    <div
      className="mt-1 break-all font-mono text-[13px] font-semibold"
      style={{ color: 'var(--accent-text)' }}
    >
      {binding.repr}
    </div>
  );
};

function computeReferenceRelationships(step: DebugStep): Array<{ label: string; detail: string }> {
  const rels: Array<{ label: string; detail: string }> = [];
  const byRefId = new Map<number, string[]>();

  for (const b of Object.values(step.locals)) {
    if (b.refId !== undefined) {
      const arr = byRefId.get(b.refId) ?? [];
      arr.push(b.name);
      byRefId.set(b.refId, arr);
    }
  }

  for (const [refId, names] of byRefId.entries()) {
    if (names.length > 1) {
      const heapObj = step.heapObjects[refId];
      rels.push({
        label: names.join(' == '),
        detail: `alias same ${heapObj?.className ?? heapObj?.kind ?? 'object'} (${heapObj?.repr ?? ''})`,
      });
    }
  }

  for (const b of Object.values(step.locals)) {
    if (b.refId === undefined) continue;
    const obj = step.heapObjects[b.refId];
    if (!obj || obj.kind !== 'object' || !obj.attrs) continue;
    for (const [attrName, attrVal] of Object.entries(obj.attrs)) {
      if (attrVal.kind === 'ref' || attrVal.kind === 'object') {
        const target = attrVal.id !== undefined ? step.heapObjects[attrVal.id] : undefined;
        rels.push({
          label: `${b.name}.${attrName}`,
          detail: `→ ${target?.repr ?? attrVal.repr}`,
        });
      } else if (
        attrVal.kind === 'primitive' &&
        attrVal.value === null &&
        ['next', 'left', 'right'].includes(attrName)
      ) {
        rels.push({
          label: `${b.name}.${attrName}`,
          detail: '→ None',
        });
      }
    }
  }

  return rels;
}

function computeStepDiff(step: DebugStep | null, prevStep: DebugStep | null) {
  const changedVars = new Set<string>();
  const newVars = new Set<string>();
  const notes: string[] = [];

  if (!step) return { changedVars, newVars, notes };

  if (step.event === 'call') {
    notes.push(`Entered ${step.funcName}() at depth ${step.recursionDepth}.`);
  } else if (step.event === 'return') {
    notes.push(
      `Exiting ${step.funcName}() returning ${step.returnValue?.repr ?? 'None'}.`
    );
  } else if (step.event === 'exception' && step.error) {
    notes.push(`Exception ${step.error.type}: ${step.error.message}`);
  }

  if (prevStep && prevStep.funcName === step.funcName && prevStep.recursionDepth === step.recursionDepth) {
    for (const [k, b] of Object.entries(step.locals)) {
      const old = prevStep.locals[k];
      if (!old) {
        newVars.add(k);
        changedVars.add(k);
        notes.push(`Created ${k} = ${b.repr}`);
      } else if (old.repr !== b.repr) {
        changedVars.add(k);
        notes.push(`Updated ${k}: ${old.repr} → ${b.repr}`);
      }
    }
  } else if (!prevStep) {
    for (const [k, b] of Object.entries(step.locals)) {
      newVars.add(k);
      changedVars.add(k);
      notes.push(`Initialized ${k} = ${b.repr}`);
    }
  }

  if (prevStep && step.stdout.length > prevStep.stdout.length) {
    const newOut = step.stdout.slice(prevStep.stdout.length).trim();
    if (newOut) notes.push(`Printed output: "${newOut}"`);
  }

  if (notes.length === 0) {
    notes.push(`Executing line ${step.line}: ${step.lineText.trim() || '(statement)'}`);
  }

  return { changedVars, newVars, notes };
}

export const PythonDebuggerPanel: React.FC<PythonDebuggerPanelProps> = ({
  lesson,
  sourceCode,
  traceResult,
  currentStepIndex,
  onChangeStep,
  isPlaying,
  onTogglePlay,
  speedMs,
  onChangeSpeed,
  onLoadLessonDemoDebug,
  onTraceCurrentCode,
  isTracing,
}) => {
  const [view3D, setView3D] = useState<'iso' | 'deep' | 'flat'>('iso');

  const steps = traceResult?.steps ?? [];
  const step: DebugStep | null = steps[currentStepIndex] ?? null;
  const prevStep: DebugStep | null = currentStepIndex > 0 ? steps[currentStepIndex - 1] : null;
  const totalSteps = steps.length;
  const refRelationships = step ? computeReferenceRelationships(step) : [];

  const { changedVars, newVars, notes } = useMemo(
    () => computeStepDiff(step, prevStep),
    [step, prevStep]
  );

  const codeLines = useMemo(() => sourceCode.split('\n'), [sourceCode]);

  return (
    <div className="ui-app flex h-full flex-col overflow-hidden">
      {/* Debugger Header & Playback Controls */}
      <div className="ui-surface ui-border border-b px-5 py-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: 'var(--warn-text)' }}
              >
                3D Python Execution Debugger
              </span>
              {traceResult?.truncated && (
                <span
                  className="rounded border px-2 py-0.5 text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--warn-soft)',
                    borderColor: 'var(--warn-border)',
                    color: 'var(--warn-text)',
                  }}
                >
                  Capped at {totalSteps} steps
                </span>
              )}
            </div>
            <p className="ui-text-2 mt-0.5 text-xs">{lesson.interactiveDebug.description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* 3D Camera Selector */}
            <div className="ui-subtle ui-border flex items-center gap-1 rounded-lg border px-1.5 py-1">
              <Box className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
              {([
                { id: 'iso' as const, label: '3D Iso' },
                { id: 'deep' as const, label: '3D Tilt' },
                { id: 'flat' as const, label: '2D' },
              ]).map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setView3D(v.id)}
                  className="rounded px-2 py-0.5 text-[11px] font-semibold transition"
                  style={
                    view3D === v.id
                      ? { backgroundColor: 'var(--accent)', color: '#ffffff' }
                      : { color: 'var(--text-muted)' }
                  }
                >
                  {v.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onLoadLessonDemoDebug}
              disabled={isTracing}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50"
              style={{
                backgroundColor: 'var(--warn-soft)',
                borderColor: 'var(--warn-border)',
                color: 'var(--warn-text)',
              }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Run Lesson Trace
            </button>
            <button
              type="button"
              onClick={onTraceCurrentCode}
              disabled={isTracing}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--accent-border)',
                color: 'var(--accent-text)',
              }}
            >
              <Play className="h-3.5 w-3.5" />
              Trace Editor Code
            </button>
          </div>
        </div>

        {/* Transport Bar */}
        <div className="ui-elevated ui-border mt-3 flex flex-wrap items-center gap-2 rounded-lg border px-3 py-2">
          <button
            type="button"
            onClick={() => onChangeStep(0)}
            disabled={totalSteps === 0 || currentStepIndex === 0}
            title="Restart to step 1"
            className="ui-text-2 ui-hover rounded p-1.5 disabled:opacity-30"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onChangeStep(Math.max(0, currentStepIndex - 1))}
            disabled={totalSteps === 0 || currentStepIndex === 0}
            title="Previous step"
            className="ui-text-2 ui-hover rounded p-1.5 disabled:opacity-30"
          >
            <SkipBack className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onTogglePlay}
            disabled={totalSteps === 0}
            className="inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-bold text-white transition hover:opacity-90 disabled:opacity-30"
            style={{ backgroundColor: 'var(--warn)' }}
          >
            {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {isPlaying ? 'Pause' : 'Play Slowly'}
          </button>
          <button
            type="button"
            onClick={() => onChangeStep(Math.min(totalSteps - 1, currentStepIndex + 1))}
            disabled={totalSteps === 0 || currentStepIndex >= totalSteps - 1}
            title="Next step"
            className="ui-text-2 ui-hover rounded p-1.5 disabled:opacity-30"
          >
            <SkipForward className="h-4 w-4" />
          </button>

          <input
            type="range"
            min={0}
            max={Math.max(0, totalSteps - 1)}
            value={currentStepIndex}
            disabled={totalSteps === 0}
            onChange={(e) => onChangeStep(Number(e.target.value))}
            className="mx-1 h-2 flex-1 accent-amber-500"
          />

          <span className="ui-text font-mono text-xs font-bold">
            {totalSteps > 0 ? `Step ${currentStepIndex + 1} / ${totalSteps}` : 'No trace'}
          </span>

          <select
            value={speedMs}
            onChange={(e) => onChangeSpeed(Number(e.target.value))}
            aria-label="Animation playback speed"
            className="ui-surface ui-border ui-text rounded border px-2 py-1 font-mono text-xs font-semibold outline-none"
          >
            <option value={2600}>0.25x Very Slow</option>
            <option value={1800}>0.5x Slow</option>
            <option value={1400}>1x Clear</option>
            <option value={800}>1.5x Medium</option>
            <option value={350}>3x Fast</option>
          </select>
        </div>
      </div>

      {/* Main Debugger + Synchronized 3D Animation Body */}
      <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
        {traceResult && !traceResult.ok && traceResult.error && (
          <div
            className="rounded-xl border p-4"
            style={{
              backgroundColor: 'var(--danger-soft)',
              borderColor: 'var(--danger-border)',
            }}
          >
            <div
              className="flex items-center gap-1.5 text-sm font-bold"
              style={{ color: 'var(--danger-text)' }}
            >
              <AlertTriangle className="h-4 w-4" />
              <span>{traceResult.timedOut ? 'Timeout Error' : 'Python Runtime Error'}</span>
            </div>
            <p className="ui-text mt-1.5 font-mono text-xs">{traceResult.error}</p>
            {traceResult.traceback && (
              <pre
                className="ui-code mt-2.5 overflow-x-auto rounded p-3 font-mono text-xs"
                style={{ color: 'var(--danger-text)' }}
              >
                {traceResult.traceback}
              </pre>
            )}
          </div>
        )}

        {/* Step Card + 3D Isometric Visual Animation Stage */}
        <div className="ui-card overflow-hidden rounded-xl">
          <div className="ui-elevated ui-border flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="ui-text-muted font-mono text-xs font-bold uppercase tracking-wider">
                  {totalSteps > 0 ? `STEP ${currentStepIndex + 1} / ${totalSteps}` : 'READY TO TRACE'}
                </span>
                <span
                  className="rounded border px-2 py-0.5 text-[11px] font-bold uppercase"
                  style={{
                    backgroundColor: 'var(--warn-soft)',
                    borderColor: 'var(--warn-border)',
                    color: 'var(--warn-text)',
                  }}
                >
                  {step ? step.event : '3D Stage'}
                </span>
              </div>
              <div className="ui-text mt-0.5 text-sm font-bold">
                {lesson.interactiveDebug.title}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onChangeStep(Math.max(0, currentStepIndex - 1))}
                disabled={totalSteps === 0 || currentStepIndex === 0}
                className="ui-surface ui-border ui-text-2 ui-hover inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition disabled:opacity-35"
              >
                ← Back
              </button>
              <button
                type="button"
                onClick={() => onChangeStep(Math.min(totalSteps - 1, currentStepIndex + 1))}
                disabled={totalSteps === 0 || currentStepIndex >= totalSteps - 1}
                className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-bold text-white transition hover:opacity-90 disabled:opacity-35"
                style={{ backgroundColor: 'var(--warn)' }}
              >
                Next Step →
              </button>
            </div>
          </div>

          <div className="p-5">
            <DsaVisualizer
              lesson={lesson}
              step={step}
              prevStep={prevStep}
              changedVars={changedVars}
              view3D={view3D}
            />
          </div>

          <div className="ui-subtle ui-border flex flex-wrap items-center justify-between gap-2 border-t px-5 py-2.5 text-xs">
            <div className="flex items-center gap-2 font-semibold">
              <span
                className="rounded border px-2 py-0.5"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent-border)',
                  color: 'var(--accent-text)',
                }}
              >
                Active Pointer
              </span>
              <span
                className="rounded border px-2 py-0.5"
                style={{
                  backgroundColor: 'var(--success-soft)',
                  borderColor: 'var(--success-border)',
                  color: 'var(--success-text)',
                }}
              >
                Updated Value
              </span>
            </div>
            {step && (
              <span className="ui-text-muted font-mono text-xs">
                Line {step.line} • {step.funcName}() • Depth {step.recursionDepth}
              </span>
            )}
          </div>
        </div>

        {/* Spotlight Code Window + Live Step Narration */}
        {step && (
          <div
            className="ui-card overflow-hidden rounded-xl border-2"
            style={{ borderColor: 'var(--accent-border)' }}
          >
            <div
              className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--accent-border)',
              }}
            >
              <div className="flex items-center gap-2">
                <span
                  className="rounded-md px-2.5 py-0.5 font-mono text-xs font-bold text-white"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  Line {step.line}
                </span>
                <span
                  className="rounded border px-2 py-0.5 font-mono text-[11px] font-bold uppercase"
                  style={{
                    backgroundColor: 'var(--warn-soft)',
                    borderColor: 'var(--warn-border)',
                    color: 'var(--warn-text)',
                  }}
                >
                  {step.event}
                </span>
                <span className="ui-text text-xs font-bold">in {step.funcName}()</span>
              </div>
              <span
                className="rounded-md border px-2.5 py-0.5 font-mono text-xs font-bold"
                style={{
                  backgroundColor: 'var(--purple-soft)',
                  borderColor: 'var(--purple-border)',
                  color: 'var(--purple-text)',
                }}
              >
                Recursion Depth: {step.recursionDepth}
              </span>
            </div>

            {/* 3-line Code Context Spotlight */}
            <div className="ui-code ui-border border-b px-3 py-2.5 font-mono text-[13.5px]">
              {[step.line - 1, step.line, step.line + 1]
                .filter((ln) => ln >= 1 && ln <= codeLines.length)
                .map((ln) => {
                  const isCurrent = ln === step.line;
                  const txt = codeLines[ln - 1] ?? (isCurrent ? step.lineText : '');
                  return (
                    <div
                      key={ln}
                      className="flex items-center gap-3 rounded px-2.5 py-1.5"
                      style={
                        isCurrent
                          ? {
                              backgroundColor: 'var(--warn-soft)',
                              borderLeft: '4px solid var(--warn)',
                              color: 'var(--text-primary)',
                              fontWeight: 700,
                            }
                          : { color: 'var(--text-muted)', opacity: 0.78 }
                      }
                    >
                      <span className="w-6 shrink-0 text-right text-xs">
                        {isCurrent ? '▶' : ln}
                      </span>
                      <span className="w-6 shrink-0 text-right text-xs opacity-70">{ln}</span>
                      <code className="truncate whitespace-pre">{txt || ' '}</code>
                    </div>
                  );
                })}
            </div>

            {/* Plain-English What Happened On This Step */}
            <div className="ui-surface px-5 py-3">
              <div className="ui-text-muted mb-1.5 text-[11px] font-bold uppercase tracking-wider">
                What Changed This Step
              </div>
              <div className="flex flex-wrap gap-2">
                {notes.map((n, idx) => (
                  <span
                    key={idx}
                    className="rounded-md border px-2.5 py-1 font-mono text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--success-soft)',
                      borderColor: 'var(--success-border)',
                      color: 'var(--success-text)',
                    }}
                  >
                    {n}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {step?.returnValue && (
          <div
            className="flex items-center gap-2 rounded-xl border-2 px-4 py-3 font-mono text-sm font-semibold"
            style={{
              backgroundColor: 'var(--success-soft)',
              borderColor: 'var(--success)',
              color: 'var(--success-text)',
            }}
          >
            <CornerDownRight className="h-4 w-4 shrink-0" />
            <span>
              <strong>{step.funcName}()</strong> returned:{' '}
              <span className="font-bold underline">{step.returnValue.repr}</span>
            </span>
          </div>
        )}

        {step?.error && (
          <div
            className="flex items-center gap-2 rounded-xl border-2 px-4 py-3 font-mono text-xs"
            style={{
              backgroundColor: 'var(--danger-soft)',
              borderColor: 'var(--danger)',
              color: 'var(--danger-text)',
            }}
          >
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              Exception on line {step.error.line}: <strong>{step.error.type}</strong> —{' '}
              {step.error.message}
            </span>
          </div>
        )}

        {/* Execution State Grid: Locals + Call Stack + Pointers + Output */}
        {step && (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {/* Local Variables + Lists & Dicts */}
            <div className="ui-card rounded-xl p-4">
              <div className="ui-text mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                <Layers className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                <span>Local Variables ({step.funcName})</span>
              </div>
              {Object.keys(step.locals).length === 0 ? (
                <p className="ui-text-muted font-mono text-xs">(no local variables in scope)</p>
              ) : (
                <div className="space-y-2.5">
                  {Object.values(step.locals).map((binding) => {
                    const isNew = newVars.has(binding.name);
                    const isChanged = changedVars.has(binding.name);
                    return (
                      <div
                        key={binding.name}
                        className="rounded-lg border px-3 py-2.5 transition-all"
                        style={
                          isChanged
                            ? {
                                backgroundColor: 'var(--success-soft)',
                                borderColor: 'var(--success)',
                              }
                            : {
                                backgroundColor: 'var(--bg-elevated)',
                                borderColor: 'var(--border-color)',
                              }
                        }
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              className="font-mono text-xs font-bold"
                              style={{ color: 'var(--warn-text)' }}
                            >
                              {binding.name}
                            </span>
                            {isNew ? (
                              <span
                                className="rounded px-1.5 py-0.5 text-[10px] font-bold uppercase text-white"
                                style={{ backgroundColor: 'var(--success)' }}
                              >
                                NEW
                              </span>
                            ) : isChanged ? (
                              <span
                                className="rounded px-1.5 py-0.5 text-[10px] font-bold uppercase text-white"
                                style={{ backgroundColor: 'var(--accent)' }}
                              >
                                CHANGED
                              </span>
                            ) : null}
                          </div>
                          <span className="ui-surface ui-border ui-text-muted rounded border px-2 py-0.5 font-mono text-[11px]">
                            {binding.type}
                            {binding.refId !== undefined
                              ? ` @${String(binding.refId).slice(-4)}`
                              : ''}
                          </span>
                        </div>
                        <ValuePill binding={binding} />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Function Call Stack + Pointers + Output */}
            <div className="space-y-4">
              <div className="ui-card rounded-xl p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div className="ui-text flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                    <GitBranch className="h-4 w-4" style={{ color: 'var(--purple-text)' }} />
                    <span>Function Call Stack</span>
                  </div>
                  <span
                    className="font-mono text-xs font-semibold"
                    style={{ color: 'var(--purple-text)' }}
                  >
                    Depth {step.recursionDepth}
                  </span>
                </div>
                <div className="space-y-2">
                  {[...step.callStack].reverse().map((frame, i) => (
                    <div
                      key={frame.frameId}
                      className="flex items-center justify-between rounded-lg border px-3 py-2 font-mono text-xs"
                      style={
                        i === 0
                          ? {
                              backgroundColor: 'var(--purple-soft)',
                              borderColor: 'var(--purple-border)',
                              color: 'var(--purple-text)',
                            }
                          : {
                              backgroundColor: 'var(--bg-elevated)',
                              borderColor: 'var(--border-color)',
                              color: 'var(--text-secondary)',
                            }
                      }
                    >
                      <span className="font-semibold">
                        {frame.funcName}() <span className="opacity-75">depth {frame.depth}</span>
                      </span>
                      <span>line {frame.line}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="ui-card rounded-xl p-4">
                <div className="ui-text mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                  <ArrowRight className="h-4 w-4" style={{ color: 'var(--success)' }} />
                  <span>Pointer & Reference Relationships</span>
                </div>
                {refRelationships.length === 0 ? (
                  <p className="ui-text-muted font-mono text-xs">
                    No shared aliases or node links at this step.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {refRelationships.map((r, i) => (
                      <div
                        key={i}
                        className="ui-elevated ui-border flex flex-wrap items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-xs"
                      >
                        <span className="font-bold" style={{ color: 'var(--success-text)' }}>
                          {r.label}
                        </span>
                        <span className="ui-text-2">{r.detail}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="ui-card rounded-xl p-4">
                <div className="ui-text mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                  <Terminal className="h-4 w-4" style={{ color: 'var(--success)' }} />
                  <span>Accumulated Output (stdout)</span>
                </div>
                <pre
                  className="ui-code ui-border max-h-28 overflow-y-auto whitespace-pre-wrap rounded-lg border p-3 font-mono text-xs"
                  style={{ color: 'var(--success-text)' }}
                >
                  {step.stdout || '(no output yet)'}
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
