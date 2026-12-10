import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Box,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
} from 'lucide-react';
import type { DebugStep, DsaLesson, TraceResult } from '../types/dsa';
import { computeStepDiff } from '../utils/debugTrace';
import { DsaVisualizer } from './DsaVisualizer';

interface PythonDebuggerPanelProps {
  lesson: DsaLesson;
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

export const PythonDebuggerPanel: React.FC<PythonDebuggerPanelProps> = ({
  lesson,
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

  const { changedVars } = useMemo(() => computeStepDiff(step, prevStep), [step, prevStep]);

  return (
    <div className="ui-app flex h-full flex-col overflow-hidden">
      {/* 3D View Header & Playback Controls */}
      <div className="ui-surface ui-border border-b px-5 py-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="text-xs font-bold uppercase tracking-wider"
                style={{ color: 'var(--warn-text)' }}
              >
                3D View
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

      {/* Main Big 3D Isometric Visual Stage */}
      <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-5 sm:p-6">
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

        {/* Expanded 3D Visual Stage Card */}
        <div className="ui-card flex min-h-[360px] flex-1 flex-col overflow-hidden rounded-xl">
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

          <div className="flex flex-1 flex-col justify-center p-6">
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
      </div>
    </div>
  );
};
