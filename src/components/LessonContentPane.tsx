import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Code2,
  Compass,
  Copy,
  Cpu,
  FlaskConical,
  Lightbulb,
  Play,
  Sparkles,
  Tag,
  Zap,
} from 'lucide-react';
import type { DsaLesson, SolutionVariant } from '../types/dsa';
import { getLessonPattern } from '../data/patterns';

interface LessonContentPaneProps {
  lesson: DsaLesson;
  onLoadCode: (code: string) => void;
  onStartDebugLesson: () => void;
}

type LessonTab = 'learn' | 'solutions' | 'tests';

const FormattedText: React.FC<{ text: string }> = ({ text }) => {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
          return (
            <code
              key={idx}
              className="ui-elevated ui-border mx-0.5 rounded-md border px-1.5 py-0.5 font-mono text-[13px] font-semibold"
              style={{ color: 'var(--accent-text)' }}
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
          return (
            <strong key={idx} className="ui-text font-semibold">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
};

const CodeBlockCard: React.FC<{
  title: string;
  badge?: string;
  badgeTone?: 'sky' | 'amber' | 'emerald';
  subtitle?: string;
  code: string;
  showLineNumbers?: boolean;
  onLoadCode?: (code: string) => void;
}> = ({ title, badge, badgeTone = 'sky', subtitle, code, showLineNumbers = false, onLoadCode }) => {
  const [copied, setCopied] = useState(false);

  const badgeStyle =
    badgeTone === 'amber'
      ? {
          backgroundColor: 'var(--warn-soft)',
          color: 'var(--warn-text)',
          borderColor: 'var(--warn-border)',
        }
      : badgeTone === 'emerald'
        ? {
            backgroundColor: 'var(--success-soft)',
            color: 'var(--success-text)',
            borderColor: 'var(--success-border)',
          }
        : {
            backgroundColor: 'var(--accent-soft)',
            color: 'var(--accent-text)',
            borderColor: 'var(--accent-border)',
          };

  const handleCopy = () => {
    void navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const lines = code.trimEnd().split('\n');

  return (
    <div className="ui-card overflow-hidden rounded-xl">
      <div className="ui-elevated ui-border flex flex-wrap items-center justify-between gap-2.5 border-b px-5 py-3">
        <div className="flex items-center gap-2.5">
          <span className="ui-text text-sm font-semibold">{title}</span>
          {badge && (
            <span
              className="rounded-md border px-2.5 py-0.5 text-xs font-semibold"
              style={badgeStyle}
            >
              {badge}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {onLoadCode && (
            <button
              type="button"
              onClick={() => onLoadCode(code)}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--accent-border)',
                color: 'var(--accent-text)',
              }}
            >
              <Play className="h-3.5 w-3.5" />
              Load in Editor
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="ui-surface ui-border ui-text-2 ui-hover inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5" style={{ color: 'var(--success)' }} />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
      </div>
      {subtitle && (
        <p className="ui-subtle ui-border ui-text-2 border-b px-5 py-3 text-[14px] leading-7">
          <FormattedText text={subtitle} />
        </p>
      )}
      {showLineNumbers ? (
        <div className="ui-code ui-text overflow-x-auto px-4 py-4 font-mono text-[13.5px] leading-7">
          {lines.map((line, i) => (
            <div key={i} className="flex items-start gap-4 rounded px-2 hover:bg-black/5 dark:hover:bg-white/5">
              <span className="ui-text-muted w-6 shrink-0 select-none text-right text-xs leading-7 opacity-60">
                {i + 1}
              </span>
              <code className="whitespace-pre">{line || ' '}</code>
            </div>
          ))}
        </div>
      ) : (
        <pre className="ui-code ui-text overflow-x-auto p-5 font-mono text-[13.5px] leading-7">
          <code>{code}</code>
        </pre>
      )}
    </div>
  );
};

const SolutionSection: React.FC<{
  label: string;
  variant: SolutionVariant;
  tone: 'sky' | 'amber' | 'emerald';
  onLoadCode: (code: string) => void;
}> = ({ label, variant, tone, onLoadCode }) => (
  <div className="space-y-2.5">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h4 className="ui-text-muted text-xs font-bold uppercase tracking-wider">{label}</h4>
      <div className="flex items-center gap-2 font-mono text-xs">
        <span
          className="rounded-md border px-2.5 py-0.5 font-semibold"
          style={{
            backgroundColor: 'var(--accent-soft)',
            borderColor: 'var(--accent-border)',
            color: 'var(--accent-text)',
          }}
        >
          Time: {variant.timeComplexity}
        </span>
        <span
          className="rounded-md border px-2.5 py-0.5 font-semibold"
          style={{
            backgroundColor: 'var(--purple-soft)',
            borderColor: 'var(--purple-border)',
            color: 'var(--purple-text)',
          }}
        >
          Space: {variant.spaceComplexity}
        </span>
      </div>
    </div>
    <CodeBlockCard
      title={variant.title}
      badge="Python 3"
      badgeTone={tone}
      subtitle={variant.explanation}
      code={variant.code}
      showLineNumbers
      onLoadCode={onLoadCode}
    />
  </div>
);

export const LessonContentPane: React.FC<LessonContentPaneProps> = ({
  lesson,
  onLoadCode,
  onStartDebugLesson,
}) => {
  const [tab, setTab] = useState<LessonTab>('learn');
  const pattern = useMemo(() => getLessonPattern(lesson), [lesson]);

  return (
    <section className="ui-app flex h-full flex-col overflow-hidden">
      {/* Header */}
      <div className="ui-surface ui-border border-b px-6 py-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="rounded-md border px-2.5 py-0.5 font-mono text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent-border)',
                  color: 'var(--accent-text)',
                }}
              >
                {lesson.id.startsWith('p-')
                  ? `Python Problem #${lesson.order}`
                  : `Course Lesson #${lesson.order}`}
              </span>
              {lesson.difficultyTag && (
                <span
                  className="rounded-md border px-2.5 py-0.5 text-xs font-semibold"
                  style={
                    lesson.difficultyTag === 'Easy'
                      ? {
                          backgroundColor: 'var(--success-soft)',
                          borderColor: 'var(--success-border)',
                          color: 'var(--success-text)',
                        }
                      : lesson.difficultyTag === 'Medium'
                        ? {
                            backgroundColor: 'var(--warn-soft)',
                            borderColor: 'var(--warn-border)',
                            color: 'var(--warn-text)',
                          }
                        : {
                            backgroundColor: 'var(--danger-soft)',
                            borderColor: 'var(--danger-border)',
                            color: 'var(--danger-text)',
                          }
                  }
                >
                  {lesson.difficultyTag}
                </span>
              )}
              <span
                className="inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--purple-soft)',
                  borderColor: 'var(--purple-border)',
                  color: 'var(--purple-text)',
                }}
              >
                <Compass className="h-3 w-3" />
                {pattern.patternFamily}
              </span>
              <span className="ui-text-muted text-xs font-medium">{lesson.category}</span>
            </div>
            <h1 className="ui-text mt-2 text-2xl font-bold tracking-tight">{lesson.title}</h1>
            <p className="ui-text-2 mt-1.5 text-[15px] leading-relaxed">
              <FormattedText text={lesson.tagline} />
            </p>
          </div>
          <button
            type="button"
            onClick={onStartDebugLesson}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-bold transition"
            style={{
              backgroundColor: 'var(--warn-soft)',
              borderColor: 'var(--warn-border)',
              color: 'var(--warn-text)',
            }}
          >
            <Zap className="h-4 w-4" />
            Step-by-Step 3D Debug
          </button>
        </div>

        {lesson.calloutNote && (
          <div
            className="mt-3 flex items-start gap-2 rounded-lg border px-3.5 py-2.5 text-sm leading-relaxed"
            style={{
              backgroundColor: 'var(--warn-soft)',
              borderColor: 'var(--warn-border)',
              color: 'var(--warn-text)',
            }}
          >
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{lesson.calloutNote}</span>
          </div>
        )}

        {/* Sub-navigation Tabs */}
        <div className="mt-3.5 flex flex-wrap gap-2">
          {[
            { id: 'learn' as const, label: 'Concept & Problem', icon: BookOpen },
            { id: 'solutions' as const, label: 'Python Solutions & Big-O', icon: Code2 },
            { id: 'tests' as const, label: `Test Suite (${lesson.testCases.length})`, icon: FlaskConical },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className="inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition"
                style={
                  active
                    ? {
                        backgroundColor: 'var(--accent-soft)',
                        borderColor: 'var(--accent-border)',
                        color: 'var(--accent-text)',
                      }
                    : {
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor: 'var(--border-color)',
                        color: 'var(--text-secondary)',
                      }
                }
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-6 sm:p-7">
        <div className="mx-auto max-w-4xl space-y-7">
        {tab === 'learn' && (
          <>
            {/* Coding Challenge Box */}
            <div className="ui-card rounded-xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider"
                  style={{ color: 'var(--accent-text)' }}
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Python Coding Challenge</span>
                </div>
                <span className="ui-elevated ui-border ui-text rounded-md border px-3 py-1 font-mono text-xs font-semibold">
                  {lesson.entryFunction}()
                </span>
              </div>
              <h2 className="ui-text mt-3 text-lg font-bold">{lesson.problemTitle}</h2>
              <p className="ui-text-2 mt-2.5 text-[15px] leading-[1.8]">
                <FormattedText text={lesson.problemPrompt} />
              </p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {lesson.constraints.map((c, idx) => (
                  <span
                    key={idx}
                    className="ui-elevated ui-border ui-text-2 rounded-md border px-3 py-1 font-mono text-xs"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>

            {/* Pattern & How to Identify Card */}
            <div
              className="overflow-hidden rounded-xl border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--purple-border)',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <div
                className="flex flex-wrap items-center justify-between gap-3 border-b px-6 py-3.5"
                style={{
                  backgroundColor: 'var(--purple-soft)',
                  borderColor: 'var(--purple-border)',
                }}
              >
                <div className="flex items-center gap-2">
                  <Compass className="h-4 w-4" style={{ color: 'var(--purple-text)' }} />
                  <span
                    className="text-xs font-bold uppercase tracking-wider"
                    style={{ color: 'var(--purple-text)' }}
                  >
                    Algorithmic Pattern &amp; How to Identify
                  </span>
                </div>
                <span
                  className="rounded-md border px-3 py-1 text-xs font-bold"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--purple-border)',
                    color: 'var(--purple-text)',
                  }}
                >
                  {pattern.patternName}
                </span>
              </div>

              <div className="space-y-4 p-6">
                <div>
                  <div className="ui-text-muted mb-2.5 text-xs font-bold uppercase tracking-wider">
                    How to Spot This Pattern in Any Interview Problem
                  </div>
                  <ul className="space-y-2.5">
                    {pattern.howToIdentify.map((cue, idx) => (
                      <li
                        key={idx}
                        className="ui-text-2 flex items-start gap-3 text-[15px] leading-[1.75]"
                      >
                        <span
                          className="mt-1.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold"
                          style={{
                            backgroundColor: 'var(--purple-soft)',
                            color: 'var(--purple-text)',
                          }}
                        >
                          {idx + 1}
                        </span>
                        <span>
                          <FormattedText text={cue} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="ui-text-muted inline-flex items-center gap-1 text-xs font-semibold">
                    <Tag className="h-3.5 w-3.5" />
                    Signal Clues:
                  </span>
                  {pattern.triggerKeywords.map((kw, idx) => (
                    <span
                      key={idx}
                      className="ui-elevated ui-border ui-text rounded-full border px-3 py-1 text-xs font-medium"
                    >
                      {kw}
                    </span>
                  ))}
                </div>

                <div
                  className="rounded-lg border px-4 py-3 text-[14px] leading-relaxed"
                  style={{
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--accent-border)',
                  }}
                >
                  <span
                    className="mr-2 font-mono text-xs font-bold uppercase"
                    style={{ color: 'var(--accent-text)' }}
                  >
                    Key Invariant:
                  </span>
                  <span className="ui-text">
                    <FormattedText text={pattern.keyInvariant} />
                  </span>
                </div>
              </div>
            </div>

            {/* 1. Beginner-friendly Python explanation */}
            <div className="space-y-3">
              <h3 className="ui-text flex items-center gap-2 text-sm font-bold uppercase tracking-wide">
                <BookOpen className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                Step-by-Step Python Explanation
              </h3>
              <div className="ui-card ui-text-2 space-y-4 rounded-xl p-6 text-[15px] leading-[1.8]">
                {lesson.beginnerExplanation.map((para, i) => (
                  <p key={i}>
                    <FormattedText text={para} />
                  </p>
                ))}
              </div>
            </div>

            {/* 2. Python syntax & built-ins */}
            <div className="space-y-3">
              <h3 className="ui-text flex items-center gap-2 text-sm font-bold uppercase tracking-wide">
                <Code2 className="h-4 w-4" style={{ color: 'var(--success)' }} />
                Python Syntax &amp; Built-In Data Structures
              </h3>
              <div className="space-y-4">
                {lesson.syntaxAndBuiltins.map((snip, idx) => (
                  <CodeBlockCard
                    key={idx}
                    title={snip.title}
                    badge="Syntax"
                    badgeTone="emerald"
                    subtitle={snip.notes}
                    code={snip.code}
                    showLineNumbers
                  />
                ))}
              </div>
            </div>

            {/* 3. Python Pseudocode */}
            <div className="space-y-3">
              <h3 className="ui-text flex items-center gap-2 text-sm font-bold uppercase tracking-wide">
                <Cpu className="h-4 w-4" style={{ color: 'var(--purple-text)' }} />
                Pseudocode Blueprint
              </h3>
              <CodeBlockCard
                title="Algorithm Pseudocode"
                badge="Pseudocode"
                badgeTone="amber"
                code={lesson.pseudocode}
                showLineNumbers
              />
            </div>

            {/* 8. Python-specific interview tips */}
            <div className="space-y-3">
              <h3 className="ui-text flex items-center gap-2 text-sm font-bold uppercase tracking-wide">
                <Lightbulb className="h-4 w-4" style={{ color: 'var(--warn)' }} />
                Python-Specific Interview Tips
              </h3>
              <ul
                className="space-y-3.5 rounded-xl border p-6"
                style={{
                  backgroundColor: 'var(--warn-soft)',
                  borderColor: 'var(--warn-border)',
                }}
              >
                {lesson.interviewTips.map((tip, i) => (
                  <li
                    key={i}
                    className="ui-text flex items-start gap-3 text-[15px] leading-[1.75]"
                  >
                    <span
                      className="mt-2.5 h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: 'var(--warn)' }}
                    />
                    <span>
                      <FormattedText text={tip} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}

        {tab === 'solutions' && (
          <>
            {/* 7. Complexity Analysis */}
            <div className="ui-card rounded-xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="ui-text text-sm font-bold uppercase tracking-wider">
                  Time & Space Complexity Analysis
                </h3>
                <div className="flex gap-2 font-mono text-xs font-semibold">
                  <span
                    className="rounded-md border px-2.5 py-1"
                    style={{
                      backgroundColor: 'var(--accent-soft)',
                      borderColor: 'var(--accent-border)',
                      color: 'var(--accent-text)',
                    }}
                  >
                    Time: {lesson.complexityAnalysis.time}
                  </span>
                  <span
                    className="rounded-md border px-2.5 py-1"
                    style={{
                      backgroundColor: 'var(--purple-soft)',
                      borderColor: 'var(--purple-border)',
                      color: 'var(--purple-text)',
                    }}
                  >
                    Space: {lesson.complexityAnalysis.space}
                  </span>
                </div>
              </div>
              <ul className="ui-text-2 mt-3.5 space-y-2 text-[15px] leading-relaxed">
                {lesson.complexityAnalysis.breakdown.map((line, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="ui-text-muted mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
                    <span>
                      <FormattedText text={line} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 4. Complete Implementation */}
            <SolutionSection
              label="Complete Python Implementation"
              variant={lesson.completeImplementation}
              tone="sky"
              onLoadCode={onLoadCode}
            />

            {/* 5. Brute-Force Solution */}
            <SolutionSection
              label="Brute-Force Python Solution"
              variant={lesson.bruteForceSolution}
              tone="amber"
              onLoadCode={onLoadCode}
            />

            {/* 6. Optimized Solution */}
            <SolutionSection
              label="Optimized Python Solution"
              variant={lesson.optimizedSolution}
              tone="emerald"
              onLoadCode={onLoadCode}
            />
          </>
        )}

        {tab === 'tests' && (
          <div className="space-y-3">
            <div className="ui-card ui-text-2 rounded-xl p-4 text-sm leading-relaxed">
              All test cases execute directly in Python 3.12 inside an isolated Pyodide WebAssembly
              Web Worker. Click <strong style={{ color: 'var(--success-text)' }}>Submit</strong> in
              the editor to validate every visible and hidden test case.
            </div>
            {lesson.testCases.map((tc, i) => (
              <div key={tc.id} className="ui-card rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <span className="ui-text text-sm font-semibold">
                    Case {i + 1}: {tc.name}
                  </span>
                  {tc.isHidden && (
                    <span className="ui-elevated ui-border ui-text-muted rounded border px-2 py-0.5 text-xs font-medium">
                      Hidden Edge Case
                    </span>
                  )}
                </div>
                <div className="mt-2.5 space-y-2 font-mono text-xs">
                  <div className="ui-code ui-border ui-text rounded-lg border px-3 py-2">
                    <span className="ui-text-muted">Input: </span>
                    {tc.inputDisplay}
                  </div>
                  <div
                    className="rounded-lg border px-3 py-2 font-semibold"
                    style={{
                      backgroundColor: 'var(--success-soft)',
                      borderColor: 'var(--success-border)',
                      color: 'var(--success-text)',
                    }}
                  >
                    <span className="opacity-75">Expected: </span>
                    {tc.expectedPython}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        </div>
      </div>
    </section>
  );
};
