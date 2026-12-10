import React, { useEffect, useRef, useState } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import type * as Monaco from 'monaco-editor';
import {
  AlertTriangle,
  Box,
  CheckCircle2,
  Clock,
  Play,
  RotateCcw,
  Send,
  Terminal,
  XCircle,
} from 'lucide-react';
import type { DsaLesson, ExecutionResult } from '../types/dsa';
import { useTheme } from '../context/ThemeContext';

interface CodeEditorPaneProps {
  lesson: DsaLesson;
  code: string;
  onChangeCode: (value: string) => void;
  customInput: string;
  onChangeCustomInput: (value: string) => void;
  stdinText: string;
  onChangeStdinText: (value: string) => void;
  onRun: () => void;
  onSubmit: () => void;
  onReset: () => void;
  onDebugCurrentCode: () => void;
  isExecuting: boolean;
  executionResult: ExecutionResult | null;
  activeDebugLine: number | null;
  activeDebugErrorLine: number | null;
  isDebugTraceCodeLoaded: boolean;
}

type OutputTab = 'tests' | 'console' | 'custom';

export const CodeEditorPane: React.FC<CodeEditorPaneProps> = ({
  lesson,
  code,
  onChangeCode,
  customInput,
  onChangeCustomInput,
  stdinText,
  onChangeStdinText,
  onRun,
  onSubmit,
  onReset,
  onDebugCurrentCode,
  isExecuting,
  executionResult,
  activeDebugLine,
  activeDebugErrorLine,
  isDebugTraceCodeLoaded,
}) => {
  const { theme } = useTheme();
  const [outputTab, setOutputTab] = useState<OutputTab>('tests');
  const editorRef = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null);
  const decorationsRef = useRef<Monaco.editor.IEditorDecorationsCollection | null>(null);

  useEffect(() => {
    if (!executionResult) return;
    if (executionResult.testResults && executionResult.testResults.length > 0) {
      setOutputTab('tests');
    } else {
      setOutputTab('console');
    }
  }, [executionResult]);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;

    const newDecorations: Monaco.editor.IModelDeltaDecoration[] = [];

    if (activeDebugLine && activeDebugLine > 0) {
      newDecorations.push({
        range: {
          startLineNumber: activeDebugLine,
          startColumn: 1,
          endLineNumber: activeDebugLine,
          endColumn: 1,
        },
        options: {
          isWholeLine: true,
          className: 'debug-current-line',
          glyphMarginClassName: 'debug-current-glyph',
        },
      });
      editor.revealLineInCenterIfOutsideViewport(activeDebugLine);
    }

    if (activeDebugErrorLine && activeDebugErrorLine > 0) {
      newDecorations.push({
        range: {
          startLineNumber: activeDebugErrorLine,
          startColumn: 1,
          endLineNumber: activeDebugErrorLine,
          endColumn: 1,
        },
        options: {
          isWholeLine: true,
          className: 'debug-error-line',
        },
      });
    }

    if (decorationsRef.current) {
      decorationsRef.current.set(newDecorations);
    } else {
      decorationsRef.current = editor.createDecorationsCollection(newDecorations);
    }
  }, [activeDebugLine, activeDebugErrorLine]);

  const handleEditorMount: OnMount = (editor) => {
    editorRef.current = editor;
    decorationsRef.current = editor.createDecorationsCollection([]);
  };

  const passedCount =
    executionResult?.testResults?.filter((t) => t.passed).length ?? 0;
  const totalCount = executionResult?.testResults?.length ?? 0;

  return (
    <section className="ui-surface flex h-full flex-col overflow-hidden">
      {/* Editor Toolbar */}
      <div className="ui-elevated ui-border flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-xs font-semibold"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent-border)',
              color: 'var(--accent-text)',
            }}
          >
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            Python 3.12 (Default)
          </span>
          {isDebugTraceCodeLoaded && (
            <span
              className="rounded-md border px-2 py-0.5 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--warn-soft)',
                borderColor: 'var(--warn-border)',
                color: 'var(--warn-text)',
              }}
            >
              3D View Script
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onReset}
            disabled={isExecuting}
            title="Reset to Python starter template"
            className="ui-surface ui-border ui-text-2 ui-hover inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>

          <button
            type="button"
            onClick={onDebugCurrentCode}
            disabled={isExecuting}
            title="Visualize Python execution step-by-step in 3D"
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50"
            style={{
              backgroundColor: 'var(--warn-soft)',
              borderColor: 'var(--warn-border)',
              color: 'var(--warn-text)',
            }}
          >
            <Box className="h-3.5 w-3.5" />
            3D View
          </button>

          <button
            type="button"
            onClick={onRun}
            disabled={isExecuting}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50"
            style={{
              backgroundColor: 'var(--accent-soft)',
              borderColor: 'var(--accent-border)',
              color: 'var(--accent-text)',
            }}
          >
            <Play className="h-3.5 w-3.5" />
            Run
          </button>

          <button
            type="button"
            onClick={onSubmit}
            disabled={isExecuting}
            className="inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-bold text-white shadow-sm transition hover:opacity-90 disabled:opacity-50"
            style={{ backgroundColor: 'var(--success)' }}
          >
            <Send className="h-3.5 w-3.5" />
            Submit
          </button>
        </div>
      </div>

      {/* Monaco Editor */}
      <div className="min-h-0 flex-1">
        <Editor
          height="100%"
          language="python"
          theme={theme.monacoTheme}
          value={code}
          onChange={(val) => onChangeCode(val ?? '')}
          onMount={handleEditorMount}
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            lineHeight: 22,
            fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
            tabSize: 4,
            insertSpaces: true,
            automaticLayout: true,
            scrollBeyondLastLine: false,
            glyphMargin: true,
            padding: { top: 14, bottom: 14 },
            bracketPairColorization: { enabled: true },
            renderLineHighlight: 'all',
          }}
        />
      </div>

      {/* Output / Custom Input / Test Results Drawer */}
      <div className="ui-elevated ui-border flex h-64 shrink-0 flex-col border-t">
        <div className="ui-border flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2">
          <div className="flex items-center gap-1.5">
            {[
              { id: 'tests' as const, label: 'Test Results' },
              { id: 'console' as const, label: 'Console Output' },
              { id: 'custom' as const, label: 'Custom Input' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setOutputTab(t.id)}
                className="rounded-md px-3 py-1 text-xs font-semibold transition"
                style={
                  outputTab === t.id
                    ? {
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent-text)',
                      }
                    : { color: 'var(--text-muted)' }
                }
              >
                {t.label}
              </button>
            ))}
          </div>

          {executionResult && (
            <div className="flex items-center gap-3 text-xs">
              <span className="ui-text-2 inline-flex items-center gap-1 font-mono">
                <Clock className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
                {executionResult.elapsedMs.toFixed(1)} ms
              </span>
              {totalCount > 0 && (
                <span
                  className="rounded-full border px-2.5 py-0.5 font-semibold"
                  style={
                    passedCount === totalCount
                      ? {
                          backgroundColor: 'var(--success-soft)',
                          borderColor: 'var(--success-border)',
                          color: 'var(--success-text)',
                        }
                      : {
                          backgroundColor: 'var(--danger-soft)',
                          borderColor: 'var(--danger-border)',
                          color: 'var(--danger-text)',
                        }
                  }
                >
                  {passedCount}/{totalCount} Passed
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-3.5">
          {outputTab === 'custom' && (
            <div className="grid h-full grid-cols-1 gap-3 md:grid-cols-2">
              <div className="flex flex-col">
                <label className="ui-text-muted mb-1 text-xs font-bold uppercase tracking-wider">
                  Custom Python Call (appended on Run)
                </label>
                <textarea
                  value={customInput}
                  onChange={(e) => onChangeCustomInput(e.target.value)}
                  spellCheck={false}
                  className="ui-code ui-border ui-text flex-1 resize-none rounded-lg border p-2.5 font-mono text-xs outline-none focus:ring-2"
                  placeholder="print(solution(...))"
                />
              </div>
              <div className="flex flex-col">
                <label className="ui-text-muted mb-1 text-xs font-bold uppercase tracking-wider">
                  Standard Input (stdin for input())
                </label>
                <textarea
                  value={stdinText}
                  onChange={(e) => onChangeStdinText(e.target.value)}
                  spellCheck={false}
                  className="ui-code ui-border ui-text flex-1 resize-none rounded-lg border p-2.5 font-mono text-xs outline-none focus:ring-2"
                  placeholder="Optional stdin lines if your script calls input()..."
                />
              </div>
            </div>
          )}

          {outputTab === 'console' && (
            <div className="space-y-2.5">
              {!executionResult && (
                <div className="ui-text-muted flex items-center gap-2 text-sm">
                  <Terminal className="h-4 w-4" />
                  <span>Click Run to execute your Python code with custom input in Pyodide.</span>
                </div>
              )}

              {executionResult?.error && (
                <div
                  className="rounded-lg border p-3"
                  style={{
                    backgroundColor: 'var(--danger-soft)',
                    borderColor: 'var(--danger-border)',
                  }}
                >
                  <div
                    className="flex items-center gap-1.5 text-xs font-bold"
                    style={{ color: 'var(--danger-text)' }}
                  >
                    <AlertTriangle className="h-4 w-4" />
                    <span>{executionResult.timedOut ? 'Execution Timeout' : 'Python Error'}</span>
                  </div>
                  <p className="ui-text mt-1 font-mono text-xs">{executionResult.error}</p>
                  {executionResult.traceback && (
                    <pre
                      className="ui-code mt-2 overflow-x-auto rounded p-2.5 font-mono text-xs"
                      style={{ color: 'var(--danger-text)' }}
                    >
                      {executionResult.traceback}
                    </pre>
                  )}
                </div>
              )}

              {executionResult && (
                <div className="ui-code ui-border rounded-lg border p-3.5">
                  <div className="ui-text-muted mb-1 text-xs font-bold uppercase tracking-wider">
                    stdout
                  </div>
                  <pre
                    className="whitespace-pre-wrap font-mono text-sm"
                    style={{ color: 'var(--success-text)' }}
                  >
                    {executionResult.stdout || '(no stdout output)'}
                  </pre>
                  {executionResult.stderr && (
                    <>
                      <div
                        className="mb-1 mt-2 text-xs font-bold uppercase tracking-wider"
                        style={{ color: 'var(--danger-text)' }}
                      >
                        stderr
                      </div>
                      <pre
                        className="whitespace-pre-wrap font-mono text-xs"
                        style={{ color: 'var(--danger-text)' }}
                      >
                        {executionResult.stderr}
                      </pre>
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {outputTab === 'tests' && (
            <div className="space-y-2.5">
              {!executionResult && (
                <div className="ui-surface ui-border ui-text-2 rounded-lg border p-3.5 text-sm">
                  Click <strong style={{ color: 'var(--success-text)' }}>Submit</strong> to run all{' '}
                  {lesson.testCases.length} Python test cases, or click{' '}
                  <strong style={{ color: 'var(--accent-text)' }}>Run</strong> to execute with
                  Custom Input.
                </div>
              )}

              {executionResult?.error &&
                (!executionResult.testResults || executionResult.testResults.length === 0) && (
                  <div
                    className="rounded-lg border p-3.5"
                    style={{
                      backgroundColor: 'var(--danger-soft)',
                      borderColor: 'var(--danger-border)',
                    }}
                  >
                    <div
                      className="flex items-center gap-1.5 text-sm font-semibold"
                      style={{ color: 'var(--danger-text)' }}
                    >
                      <AlertTriangle className="h-4 w-4" />
                      <span>{executionResult.error}</span>
                    </div>
                    {executionResult.traceback && (
                      <pre
                        className="ui-code mt-2 overflow-x-auto rounded p-2.5 font-mono text-xs"
                        style={{ color: 'var(--danger-text)' }}
                      >
                        {executionResult.traceback}
                      </pre>
                    )}
                  </div>
                )}

              {executionResult?.testResults && executionResult.testResults.length > 0 && (
                <>
                  {passedCount === totalCount && (
                    <div
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-xs"
                      style={{
                        backgroundColor: 'var(--success-soft)',
                        borderColor: 'var(--success-border)',
                        color: 'var(--success-text)',
                      }}
                    >
                      <span className="text-sm font-bold">
                        All {totalCount} Python test cases passed!
                      </span>
                      <span className="font-mono font-semibold">
                        Time {lesson.complexityAnalysis.time} | Space{' '}
                        {lesson.complexityAnalysis.space}
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-2.5">
                    {executionResult.testResults.map((tc) => (
                      <div
                        key={tc.id}
                        className="rounded-lg border p-3"
                        style={
                          tc.passed
                            ? {
                                backgroundColor: 'var(--success-soft)',
                                borderColor: 'var(--success-border)',
                              }
                            : {
                                backgroundColor: 'var(--danger-soft)',
                                borderColor: 'var(--danger-border)',
                              }
                        }
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 text-xs font-bold">
                            {tc.passed ? (
                              <CheckCircle2
                                className="h-4 w-4"
                                style={{ color: 'var(--success)' }}
                              />
                            ) : (
                              <XCircle className="h-4 w-4" style={{ color: 'var(--danger)' }} />
                            )}
                            <span className="ui-text">{tc.name}</span>
                            {tc.isHidden && (
                              <span className="ui-surface ui-border ui-text-muted rounded border px-1.5 py-0.5 text-[11px]">
                                Hidden
                              </span>
                            )}
                          </div>
                          <span className="ui-text-2 font-mono text-xs">
                            {tc.elapsedMs.toFixed(2)} ms
                          </span>
                        </div>

                        <div className="mt-2 grid grid-cols-1 gap-1.5 font-mono text-xs sm:grid-cols-3">
                          <div className="ui-code ui-border ui-text-2 truncate rounded border px-2.5 py-1.5">
                            <span className="ui-text-muted">In: </span>
                            {tc.inputDisplay}
                          </div>
                          <div
                            className="ui-code ui-border truncate rounded border px-2.5 py-1.5 font-semibold"
                            style={{ color: 'var(--success-text)' }}
                          >
                            <span className="ui-text-muted">Expected: </span>
                            {tc.expected}
                          </div>
                          <div
                            className="ui-code ui-border truncate rounded border px-2.5 py-1.5 font-semibold"
                            style={{
                              color: tc.passed ? 'var(--success-text)' : 'var(--danger-text)',
                            }}
                          >
                            <span className="ui-text-muted">Actual: </span>
                            {tc.actual}
                          </div>
                        </div>

                        {tc.error && (
                          <pre
                            className="ui-code mt-2 overflow-x-auto rounded p-2 font-mono text-xs"
                            style={{ color: 'var(--danger-text)' }}
                          >
                            {tc.error}
                          </pre>
                        )}
                        {tc.stdout && (
                          <pre className="ui-code ui-text-2 mt-2 overflow-x-auto rounded p-2 font-mono text-xs">
                            stdout: {tc.stdout}
                          </pre>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
