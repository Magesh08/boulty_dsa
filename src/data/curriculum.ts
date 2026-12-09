import type { DsaLesson } from '../types/dsa';
import { GUIDE_LESSONS, GUIDE_MODULES } from './guides';
import { ROADMAP_PROBLEMS, TOPIC_GROUPS } from './roadmap';

export const CURRICULUM_LESSONS: DsaLesson[] = GUIDE_LESSONS;

export { GUIDE_MODULES, ROADMAP_PROBLEMS, TOPIC_GROUPS };

export const ALL_LESSONS: DsaLesson[] = [
  ...CURRICULUM_LESSONS,
  ...ROADMAP_PROBLEMS,
];

export const LESSON_MAP: Record<string, DsaLesson> = ALL_LESSONS.reduce(
  (acc, lesson) => {
    acc[lesson.id] = lesson;
    return acc;
  },
  {} as Record<string, DsaLesson>
);

export const CATEGORIES = GUIDE_MODULES.map((m) => `${m.number}. ${m.title}`);
