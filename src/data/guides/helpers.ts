import type { DsaLesson } from '../../types/dsa';
import { makeRoadmapProblem, type CompactProblemSpec } from '../roadmap/helpers';

export interface GuideModule {
  id: string;
  number: string;
  title: string;
  lessonIds: string[];
}

export type CompactGuideSpec = Omit<CompactProblemSpec, 'week' | 'day'>;

export function makeGuideLesson(spec: CompactGuideSpec): DsaLesson {
  return makeRoadmapProblem({
    ...spec,
    week: 0,
    day: 0,
  });
}
