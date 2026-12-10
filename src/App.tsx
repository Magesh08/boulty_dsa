import { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Box,
  CheckCircle2,
  Code2,
  Layers,
  Loader2,
  Menu,
  Palette,
  ShieldCheck,
  Terminal,
  X,
} from 'lucide-react';
import { CURRICULUM_LESSONS, LESSON_MAP, ROADMAP_PROBLEMS } from './data/curriculum';
import { pythonRunner, type RuntimeStatusEvent } from './services/pythonRunner';
import type { ExecutionResult, TraceResult } from './types/dsa';
import { CurriculumSidebar } from './components/CurriculumSidebar';
import { LessonContentPane } from './components/LessonContentPane';
import { CodeEditorPane } from './components/CodeEditorPane';
import { PythonDebuggerPanel } from './components/PythonDebuggerPanel';
import { StepExplanationPanel } from './components/StepExplanationPanel';
import { THEMES, useTheme } from './context/ThemeContext';

const STORAGE_KEY = 'dsa_macha_completed_topics_v1';
const LEGACY_STORAGE_KEY = 'pydsa_completed_topics_v1';

export function App() {
  const { theme, setThemeId } = useTheme();
  const [activeTopicId, setActiveTopicId] = useState<string>(ROADMAP_PROBLEMS[0].id);
  const lesson = LESSON_MAP[activeTopicId] ?? CURRICULUM_LESSONS[0];
  const [reviewQueue, setReviewQueue] = useState<{ title: string; ids: string[] } | null>(null);

  const [completedTopics, setCompletedTopics] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
      if (raw) {
        return new Set(JSON.parse(raw) as string[]);
      }
    } catch {
      // ignore storage errors
    }
    return new Set();
  });

  const [codeByTopic, setCodeByTopic] = useState<Record<string, string>>({});
  const [customInputByTopic, setCustomInputByTopic] = useState<Record<string, string>>({});
  const [stdinText, setStdinText] = useState('');
  const [isDebugCodeLoaded, setIsDebugCodeLoaded] = useState(false);

  const [centerMode, setCenterMode] = useState<'lesson' | 'debugger'>('lesson');
  const [rightPaneTab, setRightPaneTab] = useState<'explanation' | 'editor'>('editor');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [runtimeStatus, setRuntimeStatus] = useState<RuntimeStatusEvent>(() =>
    pythonRunner.getStatus()
  );
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null);

  const [traceResult, setTraceResult] = useState<TraceResult | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(1400);

  const currentCode = codeByTopic[activeTopicId] ?? lesson.starterCode;
  const currentCustomInput = customInputByTopic[activeTopicId] ?? lesson.defaultCustomInput;

  useEffect(() => {
    const unsub = pythonRunner.subscribeStatus(setRuntimeStatus);
    void pythonRunner.init().catch(() => {});
    return unsub;
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(completedTopics)));
    } catch {
      // ignore
    }
  }, [completedTopics]);

  useEffect(() => {
    if (!isPlaying || !traceResult || traceResult.steps.length === 0) return;
    if (currentStepIndex >= traceResult.steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setCurrentStepIndex((prev) => Math.min(traceResult.steps.length - 1, prev + 1));
    }, speedMs);
    return () => clearTimeout(timer);
  }, [isPlaying, currentStepIndex, traceResult, speedMs]);

  const handleSelectTopic = (id: string) => {
    setActiveTopicId(id);
    setExecutionResult(null);
    setTraceResult(null);
    setCurrentStepIndex(0);
    setIsPlaying(false);
    setIsDebugCodeLoaded(false);
  };

  const handleStartRandomReview = (ids: string[], title: string) => {
    setReviewQueue({ title, ids });
    if (ids[0]) {
      handleSelectTopic(ids[0]);
      const target = LESSON_MAP[ids[0]];
      if (target) {
        setCodeByTopic((prev) => ({ ...prev, [ids[0]]: target.starterCode }));
      }
    }
  };

  const updateCode = (val: string) => {
    setCodeByTopic((prev) => ({ ...prev, [activeTopicId]: val }));
  };

  const updateCustomInput = (val: string) => {
    setCustomInputByTopic((prev) => ({ ...prev, [activeTopicId]: val }));
  };

  const handleReset = () => {
    setCodeByTopic((prev) => ({ ...prev, [activeTopicId]: lesson.starterCode }));
    setCustomInputByTopic((prev) => ({ ...prev, [activeTopicId]: lesson.defaultCustomInput }));
    setExecutionResult(null);
    setTraceResult(null);
    setCurrentStepIndex(0);
    setIsPlaying(false);
    setIsDebugCodeLoaded(false);
  };

  const handleLoadCode = (code: string) => {
    updateCode(code);
    setIsDebugCodeLoaded(false);
    setTraceResult(null);
    setIsPlaying(false);
  };

  const handleRun = async () => {
    setIsExecuting(true);
    setIsPlaying(false);
    try {
      const combined = currentCustomInput.trim()
        ? `${currentCode}\n\n# --- Custom Input Execution ---\n${currentCustomInput}`
        : currentCode;
      const res = await pythonRunner.runCode(combined, stdinText);
      setExecutionResult(res);
    } finally {
      setIsExecuting(false);
    }
  };

  const handleSubmit = async () => {
    setIsExecuting(true);
    setIsPlaying(false);
    try {
      const res = await pythonRunner.runTests(currentCode, lesson.testCases);
      setExecutionResult(res);
      if (
        res.ok &&
        res.testResults &&
        res.testResults.length > 0 &&
        res.testResults.every((t) => t.passed)
      ) {
        setCompletedTopics((prev) => new Set(prev).add(activeTopicId));
      }
    } finally {
      setIsExecuting(false);
    }
  };

  const runTraceOnCode = useCallback(
    async (sourceCode: string, autoPlay = false) => {
      setIsExecuting(true);
      setIsPlaying(false);
      setCenterMode('debugger');
      setRightPaneTab('explanation');
      try {
        const trace = await pythonRunner.traceCode(sourceCode, stdinText, 650);
        setTraceResult(trace);
        setCurrentStepIndex(0);
        if (trace.ok && trace.steps.length > 1 && autoPlay) {
          setIsPlaying(true);
        }
      } finally {
        setIsExecuting(false);
      }
    },
    [stdinText]
  );

  const handleStartLessonDebug = () => {
    const debugSource = lesson.interactiveDebug.code;
    updateCode(debugSource);
    setIsDebugCodeLoaded(true);
    void runTraceOnCode(debugSource, true);
  };

  const handleDebugCurrentCode = () => {
    const trimmed = currentCode.trim();
    const hasTopLevelCall =
      isDebugCodeLoaded ||
      trimmed.split('\n').some((line) => {
        const t = line.trim();
        return (
          t.length > 0 &&
          !t.startsWith('#') &&
          !t.startsWith('def ') &&
          !t.startsWith('class ') &&
          !t.startsWith('import ') &&
          !t.startsWith('from ') &&
          !line.startsWith(' ') &&
          !line.startsWith('\t')
        );
      });

    const sourceToTrace =
      !hasTopLevelCall && currentCustomInput.trim()
        ? `${currentCode}\n\n${currentCustomInput}`
        : currentCode;

    if (!hasTopLevelCall && currentCustomInput.trim()) {
      updateCode(sourceToTrace);
      setIsDebugCodeLoaded(true);
    }

    void runTraceOnCode(sourceToTrace, false);
  };

  const activeStep =
    centerMode === 'debugger' && traceResult?.steps[currentStepIndex]
      ? traceResult.steps[currentStepIndex]
      : null;

  const activeDebugLine = activeStep ? activeStep.line : null;
  const activeDebugErrorLine = activeStep?.error ? activeStep.error.line : null;

  return (
    <div className="ui-app flex h-screen w-screen flex-col overflow-hidden">
      {/* Top Application Header */}
      <header className="ui-surface ui-border flex h-14 shrink-0 items-center justify-between border-b px-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSidebarOpen((v) => !v)}
            className="ui-elevated ui-border ui-text ui-hover rounded-lg border p-2 lg:hidden"
            aria-label="Toggle curriculum sidebar"
          >
            {sidebarOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>

          <div className="flex items-center gap-2.5">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg text-white shadow-sm"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              <Terminal className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="ui-text text-base font-bold tracking-tight">
                  DSA Macha
                </span>
                <span
                  className="hidden rounded-md border px-2 py-0.5 font-mono text-xs font-semibold sm:inline-block"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--accent-border)',
                    color: 'var(--accent-text)',
                  }}
                >
                  Python-First DSA
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Center View Switcher + Theme Picker + Runtime Indicator */}
        <div className="flex items-center gap-2.5">
          {/* Center Mode Switcher */}
          <div className="ui-elevated ui-border flex items-center gap-1 rounded-xl border p-1 shadow-sm">
            <button
              type="button"
              onClick={() => {
                setCenterMode('lesson');
                setRightPaneTab('editor');
                setIsPlaying(false);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-bold transition"
              style={
                centerMode === 'lesson'
                  ? {
                      backgroundColor: 'var(--accent)',
                      borderColor: 'var(--accent)',
                      color: '#ffffff',
                      boxShadow: '0 2px 8px var(--accent-soft)',
                    }
                  : {
                      borderColor: 'transparent',
                      color: 'var(--text-secondary)',
                    }
              }
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Learn & Solutions</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setCenterMode('debugger');
                setRightPaneTab('explanation');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-bold transition"
              style={
                centerMode === 'debugger'
                  ? {
                      backgroundColor: 'var(--warn)',
                      borderColor: 'var(--warn)',
                      color: '#ffffff',
                      boxShadow: '0 2px 10px var(--warn-soft)',
                    }
                  : {
                      backgroundColor: 'var(--warn-soft)',
                      borderColor: 'var(--warn-border)',
                      color: 'var(--warn-text)',
                    }
              }
            >
              <Box className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">3D View</span>
              {traceResult && traceResult.steps.length > 0 && (
                <span
                  className="rounded-full px-1.5 py-0.5 font-mono text-[11px] font-bold leading-none"
                  style={
                    centerMode === 'debugger'
                      ? {
                          backgroundColor: 'rgba(255, 255, 255, 0.24)',
                          color: '#ffffff',
                        }
                      : {
                          backgroundColor: 'var(--warn)',
                          color: '#ffffff',
                        }
                  }
                >
                  {traceResult.steps.length}
                </span>
              )}
            </button>
          </div>

          {/* Theme Picker */}
          <div className="ui-subtle ui-border hidden items-center gap-1 rounded-lg border px-2 py-1 sm:flex">
            <Palette className="ui-text-muted mr-1 h-3.5 w-3.5" />
            {THEMES.map((t) => {
              const selected = theme.id === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setThemeId(t.id)}
                  title={`Switch to ${t.name} theme`}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition ${
                    selected ? 'ui-surface ui-text shadow-sm' : 'ui-text-muted ui-hover'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full ring-1 ring-black/15"
                    style={{ backgroundColor: t.swatch }}
                  />
                  <span className="hidden xl:inline">{t.name}</span>
                </button>
              );
            })}
          </div>

          <div
            title={runtimeStatus.message}
            className="hidden items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium md:inline-flex"
            style={
              runtimeStatus.status === 'ready'
                ? {
                    backgroundColor: 'var(--success-soft)',
                    borderColor: 'var(--success-border)',
                    color: 'var(--success-text)',
                  }
                : runtimeStatus.status === 'error'
                  ? {
                      backgroundColor: 'var(--danger-soft)',
                      borderColor: 'var(--danger-border)',
                      color: 'var(--danger-text)',
                    }
                  : {
                      backgroundColor: 'var(--accent-soft)',
                      borderColor: 'var(--accent-border)',
                      color: 'var(--accent-text)',
                    }
            }
          >
            {runtimeStatus.status === 'loading' || runtimeStatus.status === 'executing' ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : runtimeStatus.status === 'ready' ? (
              <ShieldCheck className="h-3.5 w-3.5" />
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5" />
            )}
            <span className="max-w-[200px] truncate">{runtimeStatus.message}</span>
          </div>
        </div>
      </header>

      {/* Main 3-Column IDE Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Curriculum Sidebar */}
        <div className={`${sidebarOpen ? 'flex' : 'hidden'} h-full shrink-0 lg:flex`}>
          <CurriculumSidebar
            activeTopicId={activeTopicId}
            completedTopics={completedTopics}
            onSelectTopic={(id) => {
              setReviewQueue(null);
              handleSelectTopic(id);
              if (window.innerWidth < 1024) setSidebarOpen(false);
            }}
            onStartRandomReview={(ids, title) => {
              handleStartRandomReview(ids, title);
              if (window.innerWidth < 1024) setSidebarOpen(false);
            }}
          />
        </div>

        {/* Center + Right Split Workspace (wider center for reading & 3D view) */}
        <div className="grid min-w-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
          {/* Center Pane: Lesson OR 3D View */}
          <div className="ui-border flex min-h-0 flex-col overflow-hidden border-b lg:border-b-0 lg:border-r">
            {reviewQueue && (
              <div
                className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2 text-xs"
                style={{
                  backgroundColor: 'var(--purple-soft)',
                  borderColor: 'var(--purple-border)',
                }}
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-semibold" style={{ color: 'var(--purple-text)' }}>
                    {reviewQueue.title}:
                  </span>
                  {reviewQueue.ids.map((rid, idx) => {
                    const p = LESSON_MAP[rid];
                    const active = rid === activeTopicId;
                    return (
                      <button
                        key={rid}
                        type="button"
                        onClick={() => handleSelectTopic(rid)}
                        className="rounded px-2 py-0.5 text-xs font-medium transition"
                        style={
                          active
                            ? { backgroundColor: 'var(--accent)', color: '#ffffff' }
                            : {
                                backgroundColor: 'var(--bg-surface)',
                                color: 'var(--text-primary)',
                              }
                        }
                      >
                        #{idx + 1} {p?.shortTitle ?? rid}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => setReviewQueue(null)}
                  className="text-xs font-medium hover:underline"
                  style={{ color: 'var(--purple-text)' }}
                >
                  Dismiss
                </button>
              </div>
            )}
            <div className="min-h-0 flex-1 overflow-hidden">
              {centerMode === 'lesson' ? (
                <LessonContentPane
                  lesson={lesson}
                  onLoadCode={handleLoadCode}
                  onStartDebugLesson={handleStartLessonDebug}
                />
              ) : (
                <PythonDebuggerPanel
                  lesson={lesson}
                  traceResult={traceResult}
                  currentStepIndex={currentStepIndex}
                  onChangeStep={(idx) => {
                    setIsPlaying(false);
                    setCurrentStepIndex(idx);
                  }}
                  isPlaying={isPlaying}
                  onTogglePlay={() => setIsPlaying((p) => !p)}
                  speedMs={speedMs}
                  onChangeSpeed={setSpeedMs}
                  onLoadLessonDemoDebug={handleStartLessonDebug}
                  onTraceCurrentCode={handleDebugCurrentCode}
                  isTracing={isExecuting}
                />
              )}
            </div>
          </div>

          {/* Right Pane: Step Explanation (in 3D View) OR Monaco Python Editor + Test Runner */}
          <div className="flex min-h-0 flex-col overflow-hidden">
            {centerMode === 'debugger' && (
              <div className="ui-surface ui-border flex shrink-0 items-center justify-between border-b px-3.5 py-2">
                <div className="ui-subtle ui-border flex gap-1 rounded-lg border p-0.5">
                  <button
                    type="button"
                    onClick={() => setRightPaneTab('explanation')}
                    className="inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-bold transition"
                    style={
                      rightPaneTab === 'explanation'
                        ? {
                            backgroundColor: 'var(--warn)',
                            color: '#ffffff',
                          }
                        : { color: 'var(--text-muted)' }
                    }
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span>Step Explanation</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRightPaneTab('editor')}
                    className="inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-bold transition"
                    style={
                      rightPaneTab === 'editor'
                        ? {
                            backgroundColor: 'var(--accent)',
                            color: '#ffffff',
                          }
                        : { color: 'var(--text-muted)' }
                    }
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    <span>Python Editor</span>
                  </button>
                </div>
                {traceResult && traceResult.steps.length > 0 && (
                  <span className="ui-text-muted font-mono text-xs font-semibold">
                    Step {currentStepIndex + 1}/{traceResult.steps.length}
                  </span>
                )}
              </div>
            )}

            <div className="min-h-0 flex-1 overflow-hidden">
              {centerMode === 'debugger' && rightPaneTab === 'explanation' ? (
                <StepExplanationPanel
                  sourceCode={currentCode}
                  traceResult={traceResult}
                  currentStepIndex={currentStepIndex}
                  onLoadLessonDemoDebug={handleStartLessonDebug}
                  onTraceCurrentCode={handleDebugCurrentCode}
                  isTracing={isExecuting}
                />
              ) : (
                <CodeEditorPane
                  lesson={lesson}
                  code={currentCode}
                  onChangeCode={updateCode}
                  customInput={currentCustomInput}
                  onChangeCustomInput={updateCustomInput}
                  stdinText={stdinText}
                  onChangeStdinText={setStdinText}
                  onRun={() => void handleRun()}
                  onSubmit={() => void handleSubmit()}
                  onReset={handleReset}
                  onDebugCurrentCode={handleDebugCurrentCode}
                  isExecuting={isExecuting}
                  executionResult={executionResult}
                  activeDebugLine={activeDebugLine}
                  activeDebugErrorLine={activeDebugErrorLine}
                  isDebugTraceCodeLoaded={isDebugCodeLoaded}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
