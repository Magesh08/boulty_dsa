import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CornerDownRight,
  GitBranch,
  Layers,
  Sparkles,
  Terminal,
} from 'lucide-react';
import type { DebugStep, TraceResult, VariableBinding } from '../types/dsa';
import { computeReferenceRelationships, computeStepDiff } from '../utils/debugTrace';

interface StepExplanationPanelProps {
  sourceCode: string;
  traceResult: TraceResult | null;
  currentStepIndex: number;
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

export const StepExplanationPanel: React.FC<StepExplanationPanelProps> = ({
  sourceCode,
  traceResult,
  currentStepIndex,
  onLoadLessonDemoDebug,
  onTraceCurrentCode,
  isTracing,
}) => {
  const steps = traceResult?.steps ?? [];
  const step: DebugStep | null = steps[currentStepIndex] ?? null;
  const prevStep: DebugStep | null = currentStepIndex > 0 ? steps[currentStepIndex - 1] : null;
  const refRelationships = step ? computeReferenceRelationships(step) : [];

  const { changedVars, newVars, notes } = useMemo(
    () => computeStepDiff(step, prevStep),
    [step, prevStep]
  );

  const codeLines = useMemo(() => sourceCode.split('\n'), [sourceCode]);

  if (!step) {
    return (
      <div className="ui-app flex h-full flex-col items-center justify-center p-6 text-center">
        <div className="ui-card max-w-sm rounded-xl p-6">
          <Sparkles className="mx-auto h-7 w-7" style={{ color: 'var(--warn-text)' }} />
          <h3 className="ui-text mt-3 text-sm font-bold">Step-by-Step Explanation</h3>
          <p className="ui-text-muted mt-1.5 text-xs leading-relaxed">
            Run a trace to inspect each Python line, local variables, call stack frames, pointer
            aliases, and output synchronized with the 3D view.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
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
              Trace Editor Code
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ui-app h-full space-y-4 overflow-y-auto p-4 sm:p-5">
      {/* Spotlight Code Window + Live Step Narration */}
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
          <div className="flex flex-wrap items-center gap-2">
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
        <div className="ui-code ui-border border-b px-3 py-2.5 font-mono text-[13px]">
          {[step.line - 1, step.line, step.line + 1]
            .filter((ln) => ln >= 1 && ln <= codeLines.length)
            .map((ln) => {
              const isCurrent = ln === step.line;
              const txt = codeLines[ln - 1] ?? (isCurrent ? step.lineText : '');
              return (
                <div
                  key={ln}
                  className="flex items-center gap-2.5 rounded px-2.5 py-1.5"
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
                  <span className="w-5 shrink-0 text-right text-xs">
                    {isCurrent ? '▶' : ln}
                  </span>
                  <span className="w-5 shrink-0 text-right text-xs opacity-70">{ln}</span>
                  <code className="truncate whitespace-pre">{txt || ' '}</code>
                </div>
              );
            })}
        </div>

        {/* Plain-English What Happened On This Step */}
        <div className="ui-surface px-4 py-3">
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

      {step.returnValue && (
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

      {step.error && (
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

      {/* Local Variables */}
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

      {/* Function Call Stack */}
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

      {/* Pointer & Reference Relationships */}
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

      {/* Accumulated Output */}
      <div className="ui-card rounded-xl p-4">
        <div className="ui-text mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
          <Terminal className="h-4 w-4" style={{ color: 'var(--success)' }} />
          <span>Accumulated Output (stdout)</span>
        </div>
        <pre
          className="ui-code ui-border max-h-32 overflow-y-auto whitespace-pre-wrap rounded-lg border p-3 font-mono text-xs"
          style={{ color: 'var(--success-text)' }}
        >
          {step.stdout || '(no output yet)'}
        </pre>
      </div>
    </div>
  );
};
