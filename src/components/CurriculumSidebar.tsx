import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Dices,
  FolderGit2,
  Layers,
  Lightbulb,
  Search,
  Sparkles,
  Terminal,
} from 'lucide-react';
import {
  CURRICULUM_LESSONS,
  GUIDE_MODULES,
  LESSON_MAP,
  ROADMAP_PROBLEMS,
  TOPIC_GROUPS,
} from '../data/curriculum';
import { getLessonPattern } from '../data/patterns';
import type { DifficultyTag } from '../types/dsa';

interface CurriculumSidebarProps {
  activeTopicId: string;
  completedTopics: Set<string>;
  onSelectTopic: (id: string) => void;
  onStartRandomReview: (ids: string[], title: string) => void;
}

function getDiffStyle(tag: string): React.CSSProperties {
  if (tag === 'Beginner' || tag === 'Easy') {
    return {
      color: 'var(--success-text)',
      backgroundColor: 'var(--success-soft)',
      borderColor: 'var(--success-border)',
    };
  }
  if (tag === 'Intermediate' || tag === 'Medium') {
    return {
      color: 'var(--warn-text)',
      backgroundColor: 'var(--warn-soft)',
      borderColor: 'var(--warn-border)',
    };
  }
  return {
    color: 'var(--danger-text)',
    backgroundColor: 'var(--danger-soft)',
    borderColor: 'var(--danger-border)',
  };
}

const DIFF_DOT: Record<DifficultyTag, string> = {
  Easy: 'bg-emerald-500',
  Medium: 'bg-amber-500',
  Hard: 'bg-rose-500',
};

export const CurriculumSidebar: React.FC<CurriculumSidebarProps> = ({
  activeTopicId,
  completedTopics,
  onSelectTopic,
  onStartRandomReview,
}) => {
  const [mode, setMode] = useState<'problems' | 'guides'>('problems');
  const [query, setQuery] = useState('');
  const [diffFilter, setDiffFilter] = useState<'All' | DifficultyTag>('All');
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(
    () => new Set(['arrays-strings', 'm01-foundations'])
  );

  const toggleGroup = (groupId: string) => {
    setExpandedGroups((prev) => {
      const nxt = new Set(prev);
      if (nxt.has(groupId)) nxt.delete(groupId);
      else nxt.add(groupId);
      return nxt;
    });
  };

  const filteredGuides = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CURRICULUM_LESSONS;
    return CURRICULUM_LESSONS.filter((l) => {
      const pat = getLessonPattern(l);
      return (
        l.title.toLowerCase().includes(q) ||
        l.shortTitle.toLowerCase().includes(q) ||
        l.problemTitle.toLowerCase().includes(q) ||
        l.category.toLowerCase().includes(q) ||
        pat.patternName.toLowerCase().includes(q) ||
        pat.patternFamily.toLowerCase().includes(q)
      );
    });
  }, [query]);

  const problemsSolvedCount = useMemo(
    () => ROADMAP_PROBLEMS.filter((p) => completedTopics.has(p.id)).length,
    [completedTopics]
  );

  const guidesSolvedCount = useMemo(
    () => CURRICULUM_LESSONS.filter((p) => completedTopics.has(p.id)).length,
    [completedTopics]
  );

  const activeTotal = mode === 'problems' ? ROADMAP_PROBLEMS.length : CURRICULUM_LESSONS.length;
  const activeSolved = mode === 'problems' ? problemsSolvedCount : guidesSolvedCount;
  const progressPct = Math.round((activeSolved / Math.max(1, activeTotal)) * 100);

  const handlePickRandom = (groupId: string | null, count: number, label: string) => {
    let pool = ROADMAP_PROBLEMS;
    if (groupId) {
      const grp = TOPIC_GROUPS.find((g) => g.id === groupId);
      if (grp) {
        pool = grp.problemIds.map((id) => LESSON_MAP[id]).filter(Boolean);
      }
    } else if (count === 5) {
      const solvedPool = ROADMAP_PROBLEMS.filter((p) => completedTopics.has(p.id));
      if (solvedPool.length >= 5) pool = solvedPool;
    }
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, count);
    if (shuffled.length > 0) {
      onStartRandomReview(
        shuffled.map((p) => p.id),
        label
      );
    }
  };

  return (
    <aside className="ui-surface ui-border flex h-full w-[328px] shrink-0 flex-col border-r">
      {/* Header + Mode Tabs */}
      <div className="ui-border border-b p-3.5">
        <div className="ui-subtle ui-border grid grid-cols-2 gap-1 rounded-lg border p-1">
          <button
            type="button"
            onClick={() => setMode('problems')}
            className="inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-semibold transition"
            style={
              mode === 'problems'
                ? {
                    backgroundColor: 'var(--accent-soft)',
                    color: 'var(--accent-text)',
                  }
                : { color: 'var(--text-muted)' }
            }
          >
            <FolderGit2 className="h-3.5 w-3.5" />
            <span>Topics (143)</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('guides')}
            className="inline-flex items-center justify-center gap-1.5 rounded-md py-1.5 text-xs font-semibold transition"
            style={
              mode === 'guides'
                ? {
                    backgroundColor: 'var(--warn-soft)',
                    color: 'var(--warn-text)',
                  }
                : { color: 'var(--text-muted)' }
            }
          >
            <Layers className="h-3.5 w-3.5" />
            <span>Guides ({CURRICULUM_LESSONS.length})</span>
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between">
          <div
            className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
            style={{ color: 'var(--accent-text)' }}
          >
            <Terminal className="h-3.5 w-3.5" />
            <span>
              {mode === 'problems' ? 'Python DSA Topics' : `Course (${CURRICULUM_LESSONS.length} lessons)`}
            </span>
          </div>
          <span className="ui-elevated ui-border ui-text rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold">
            {activeSolved}/{activeTotal}
          </span>
        </div>

        <div className="ui-subtle mt-2 h-2 w-full overflow-hidden rounded-full">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%`, backgroundColor: 'var(--accent)' }}
          />
        </div>

        <div className="relative mt-3">
          <Search className="ui-text-muted pointer-events-none absolute left-3 top-2.5 h-4 w-4" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              mode === 'problems'
                ? 'Search problems, topics, or patterns...'
                : 'Search modules, guides, or patterns...'
            }
            className="ui-elevated ui-border ui-text w-full rounded-lg border py-2 pl-9 pr-3 text-xs outline-none transition focus:ring-2"
          />
        </div>

        {mode === 'problems' && (
          <>
            <div className="mt-2.5 flex gap-1.5">
              {(['All', 'Easy', 'Medium', 'Hard'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDiffFilter(d)}
                  className="flex-1 rounded-md border py-1 text-xs font-semibold transition"
                  style={
                    diffFilter === d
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
                  {d}
                </button>
              ))}
            </div>

            <div className="mt-2 grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => handlePickRandom(null, 2, 'Cold Mock (2 Problems)')}
                className="inline-flex items-center justify-center gap-1 rounded-md border py-1.5 text-xs font-semibold transition"
                style={{
                  backgroundColor: 'var(--purple-soft)',
                  borderColor: 'var(--purple-border)',
                  color: 'var(--purple-text)',
                }}
              >
                <Dices className="h-3.5 w-3.5" />
                <span>2-Prob Mock</span>
              </button>
              <button
                type="button"
                onClick={() => handlePickRandom(null, 5, 'Random 5 Review')}
                className="inline-flex items-center justify-center gap-1 rounded-md border py-1.5 text-xs font-semibold transition"
                style={{
                  backgroundColor: 'var(--purple-soft)',
                  borderColor: 'var(--purple-border)',
                  color: 'var(--purple-text)',
                }}
              >
                <Dices className="h-3.5 w-3.5" />
                <span>5-Prob Review</span>
              </button>
            </div>
          </>
        )}
      </div>

      {/* Scrollable Topic Tree */}
      <nav className="flex-1 space-y-2.5 overflow-y-auto p-3">
        {mode === 'guides' ? (
          <div className="space-y-2.5">
            {GUIDE_MODULES.map((mod) => {
              const q = query.trim().toLowerCase();
              const allModLessons = mod.lessonIds
                .map((id) => LESSON_MAP[id])
                .filter(Boolean);

              const moduleLabel = `${mod.number}. ${mod.title}`;
              const matchingLessons = !q
                ? allModLessons
                : allModLessons.filter((l) => {
                    const pat = getLessonPattern(l);
                    return (
                      l.title.toLowerCase().includes(q) ||
                      l.shortTitle.toLowerCase().includes(q) ||
                      l.problemTitle.toLowerCase().includes(q) ||
                      moduleLabel.toLowerCase().includes(q) ||
                      pat.patternName.toLowerCase().includes(q) ||
                      pat.patternFamily.toLowerCase().includes(q)
                    );
                  });

              if (matchingLessons.length === 0) return null;

              const isExpanded = Boolean(q || expandedGroups.has(mod.id));
              const solvedInMod = allModLessons.filter((l) =>
                completedTopics.has(l.id)
              ).length;

              return (
                <div
                  key={mod.id}
                  className="ui-elevated ui-border overflow-hidden rounded-xl border"
                >
                  <button
                    type="button"
                    onClick={() => toggleGroup(mod.id)}
                    className="ui-hover flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left transition"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-1.5">
                      {isExpanded ? (
                        <ChevronDown
                          className="h-4 w-4 shrink-0"
                          style={{ color: 'var(--warn)' }}
                        />
                      ) : (
                        <ChevronRight className="ui-text-muted h-4 w-4 shrink-0" />
                      )}
                      <span className="ui-text truncate text-[13px] font-bold">
                        {moduleLabel}
                      </span>
                    </div>
                    <span className="ui-surface ui-border ui-text-2 shrink-0 rounded border px-2 py-0.5 font-mono text-[11px] font-semibold">
                      {solvedInMod}/{allModLessons.length}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="ui-surface ui-border space-y-1 border-t px-2.5 py-2">
                      {matchingLessons.map((lesson) => {
                        const isActive = lesson.id === activeTopicId;
                        const isDone = completedTopics.has(lesson.id);
                        const tag = lesson.difficultyTag ?? lesson.difficulty;
                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            onClick={() => onSelectTopic(lesson.id)}
                            className="ui-hover flex w-full items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left transition"
                            style={
                              isActive
                                ? {
                                    backgroundColor: 'var(--warn-soft)',
                                    borderColor: 'var(--warn-border)',
                                    color: 'var(--text-primary)',
                                  }
                                : {
                                    borderColor: 'transparent',
                                    color: 'var(--text-secondary)',
                                  }
                            }
                          >
                            <span className="shrink-0">
                              {isDone ? (
                                <CheckCircle2
                                  className="h-4 w-4"
                                  style={{ color: 'var(--success)' }}
                                />
                              ) : (
                                <Circle className="ui-text-muted h-3.5 w-3.5" />
                              )}
                            </span>
                            <span className="ui-text min-w-0 flex-1 truncate text-[13px] font-medium">
                              {lesson.shortTitle}
                            </span>
                            <span
                              className="shrink-0 rounded border px-1.5 py-0.5 text-[11px] font-semibold"
                              style={getDiffStyle(tag)}
                            >
                              {tag}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
            {filteredGuides.length === 0 && (
              <div className="ui-text-muted px-3 py-8 text-center text-sm">
                No guides match "{query}"
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-2.5">
            {TOPIC_GROUPS.map((grp, grpIdx) => {
              const q = query.trim().toLowerCase();
              const allGroupProblems = grp.problemIds
                .map((id) => LESSON_MAP[id])
                .filter(Boolean);

              const matchingProblems = allGroupProblems.filter((p) => {
                if (diffFilter !== 'All' && p.difficultyTag !== diffFilter) return false;
                if (q) {
                  const pat = getLessonPattern(p);
                  const hit =
                    p.title.toLowerCase().includes(q) ||
                    grp.title.toLowerCase().includes(q) ||
                    pat.patternName.toLowerCase().includes(q) ||
                    pat.patternFamily.toLowerCase().includes(q) ||
                    pat.triggerKeywords.some((kw) => kw.toLowerCase().includes(q));
                  if (!hit) return false;
                }
                return true;
              });

              if (matchingProblems.length === 0) return null;

              const isExpanded = Boolean(q || diffFilter !== 'All' || expandedGroups.has(grp.id));
              const solvedInGroup = allGroupProblems.filter((p) =>
                completedTopics.has(p.id)
              ).length;

              return (
                <div
                  key={grp.id}
                  className="ui-elevated ui-border overflow-hidden rounded-xl border"
                >
                  <button
                    type="button"
                    onClick={() => toggleGroup(grp.id)}
                    className="ui-hover flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left transition"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        {isExpanded ? (
                          <ChevronDown
                            className="h-4 w-4 shrink-0"
                            style={{ color: 'var(--accent)' }}
                          />
                        ) : (
                          <ChevronRight className="ui-text-muted h-4 w-4 shrink-0" />
                        )}
                        <span className="ui-text truncate text-[13px] font-bold">
                          {grpIdx + 1}. {grp.title}
                        </span>
                      </div>
                      <p className="ui-text-muted mt-0.5 truncate pl-5 text-xs">{grp.focus}</p>
                    </div>
                    <span className="ui-surface ui-border ui-text-2 shrink-0 rounded border px-2 py-0.5 font-mono text-[11px] font-semibold">
                      {solvedInGroup}/{allGroupProblems.length}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="ui-surface ui-border space-y-1.5 border-t px-2.5 py-2.5">
                      {grp.note && (
                        <div
                          className="flex items-start gap-2 rounded-lg border p-2.5 text-xs leading-relaxed"
                          style={{
                            backgroundColor: 'var(--warn-soft)',
                            borderColor: 'var(--warn-border)',
                            color: 'var(--warn-text)',
                          }}
                        >
                          <Lightbulb className="mt-0.5 h-4 w-4 shrink-0" />
                          <span>{grp.note}</span>
                        </div>
                      )}

                      {matchingProblems.map((prob) => {
                        const isActive = prob.id === activeTopicId;
                        const isDone = completedTopics.has(prob.id);
                        const tag = prob.difficultyTag ?? 'Medium';
                        return (
                          <button
                            key={prob.id}
                            type="button"
                            onClick={() => onSelectTopic(prob.id)}
                            className="ui-hover flex w-full items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left transition"
                            style={
                              isActive
                                ? {
                                    backgroundColor: 'var(--accent-soft)',
                                    borderColor: 'var(--accent-border)',
                                    color: 'var(--text-primary)',
                                  }
                                : {
                                    borderColor: 'transparent',
                                    color: 'var(--text-secondary)',
                                  }
                            }
                          >
                            <span className="shrink-0">
                              {isDone ? (
                                <CheckCircle2
                                  className="h-4 w-4"
                                  style={{ color: 'var(--success)' }}
                                />
                              ) : (
                                <span
                                  className={`block h-2.5 w-2.5 rounded-full ${DIFF_DOT[tag]}`}
                                  title={tag}
                                />
                              )}
                            </span>
                            <span className="ui-text min-w-0 flex-1 truncate text-[13px] font-medium">
                              {prob.title}
                            </span>
                            <span
                              className="shrink-0 rounded border px-1.5 py-0.5 text-[11px] font-semibold"
                              style={getDiffStyle(tag)}
                            >
                              {tag}
                            </span>
                          </button>
                        );
                      })}

                      <button
                        type="button"
                        onClick={() =>
                          handlePickRandom(grp.id, 1, `${grp.title} — Random Practice`)
                        }
                        className="ui-elevated ui-border ui-text-2 ui-hover mt-1 flex w-full items-center justify-center gap-1.5 rounded-lg border py-1.5 text-xs font-semibold transition"
                      >
                        <Dices className="h-3.5 w-3.5" />
                        <span>Random Problem in Topic</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </nav>

      <div className="ui-subtle ui-border border-t px-4 py-3 text-xs">
        <div className="flex items-center gap-1.5 font-semibold" style={{ color: 'var(--warn-text)' }}>
          <Sparkles className="h-3.5 w-3.5" />
          <span>100% Python-First Curriculum</span>
        </div>
        <p className="ui-text-muted mt-0.5 leading-relaxed">
          {TOPIC_GROUPS.length} DSA Topics ({ROADMAP_PROBLEMS.length} Problems) + {GUIDE_MODULES.length} Course Modules ({CURRICULUM_LESSONS.length} Guides).
        </p>
      </div>
    </aside>
  );
};
