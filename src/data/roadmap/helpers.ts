import type {
  DifficultyTag,
  DsaLesson,
  SyntaxSnippet,
  TestCase,
  VisualizerKind,
} from '../../types/dsa';

export interface CompactProblemSpec {
  id: string;
  order: number;
  week: number;
  day: number;
  category: string;
  difficultyTag: DifficultyTag;
  title: string;
  tagline: string;
  prompt: string;
  constraints: string[];
  starterCode: string;
  defaultCustomInput: string;
  entryFunction: string;
  explanation: string[];
  syntax: SyntaxSnippet[];
  pseudocode: string;
  completeCode: string;
  bruteCode: string;
  bruteTime: string;
  bruteSpace: string;
  bruteNotes: string;
  optCode: string;
  optTime: string;
  optSpace: string;
  optNotes: string;
  complexityBreakdown: string[];
  tips: string[];
  visualizer: VisualizerKind;
  debugCode: string;
  pointerNames?: string[];
  primaryVars?: string[];
  testCases: TestCase[];
  calloutNote?: string;
}

const DIFF_MAP: Record<DifficultyTag, 'Beginner' | 'Intermediate' | 'Advanced'> = {
  Easy: 'Beginner',
  Medium: 'Intermediate',
  Hard: 'Advanced',
};

export function makeRoadmapProblem(spec: CompactProblemSpec): DsaLesson {
  return {
    id: spec.id,
    order: spec.order,
    week: spec.week,
    day: spec.day,
    title: spec.title,
    shortTitle: spec.title,
    category: spec.category,
    difficulty: DIFF_MAP[spec.difficultyTag],
    difficultyTag: spec.difficultyTag,
    calloutNote: spec.calloutNote,
    tagline: spec.tagline,
    beginnerExplanation: spec.explanation,
    syntaxAndBuiltins: spec.syntax,
    pseudocode: spec.pseudocode,
    problemTitle: spec.title,
    problemPrompt: spec.prompt,
    constraints: spec.constraints,
    starterCode: spec.starterCode,
    defaultCustomInput: spec.defaultCustomInput,
    entryFunction: spec.entryFunction,
    completeImplementation: {
      title: 'Complete Python Implementation',
      explanation: spec.optNotes,
      timeComplexity: spec.optTime,
      spaceComplexity: spec.optSpace,
      code: spec.completeCode,
    },
    bruteForceSolution: {
      title: 'Brute-Force / Baseline Python Solution',
      explanation: spec.bruteNotes,
      timeComplexity: spec.bruteTime,
      spaceComplexity: spec.bruteSpace,
      code: spec.bruteCode,
    },
    optimizedSolution: {
      title: 'Optimized Python Solution',
      explanation: spec.optNotes,
      timeComplexity: spec.optTime,
      spaceComplexity: spec.optSpace,
      code: spec.optCode,
    },
    complexityAnalysis: {
      time: spec.optTime,
      space: spec.optSpace,
      breakdown: spec.complexityBreakdown,
    },
    interviewTips: spec.tips,
    interactiveDebug: {
      title: `${spec.title} Trace`,
      description: `Step through Python execution state and synchronized ${spec.visualizer} visualization for ${spec.title}.`,
      visualizer: spec.visualizer,
      pointerNames: spec.pointerNames,
      primaryVars: spec.primaryVars,
      code: spec.debugCode,
    },
    testCases: spec.testCases,
  };
}
