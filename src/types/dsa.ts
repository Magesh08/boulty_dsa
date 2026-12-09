export type TopicId =
  | 'lists-strings'
  | 'dicts-sets'
  | 'tuples'
  | 'stacks-queues'
  | 'deque'
  | 'counter'
  | 'defaultdict'
  | 'linked-lists'
  | 'trees-bst'
  | 'heaps'
  | 'graphs'
  | 'recursion-backtracking'
  | 'sorting-searching'
  | 'dynamic-programming'
  | 'bit-manipulation';

export type VisualizerKind =
  | 'array'
  | 'dict-set'
  | 'stack-queue'
  | 'linked-list'
  | 'tree'
  | 'heap'
  | 'graph'
  | 'recursion'
  | 'dp-table'
  | 'bits';

export interface SyntaxSnippet {
  title: string;
  code: string;
  notes: string;
}

export interface SolutionVariant {
  title: string;
  explanation: string;
  code: string;
  timeComplexity: string;
  spaceComplexity: string;
}

export interface TestCase {
  id: string;
  name: string;
  inputDisplay: string;
  /** Python expression or call using the user's defined function/class, e.g. "two_sum([2, 7, 11, 15], 9)" */
  pythonCall: string;
  /** Expected value evaluated in Python, e.g. "[0, 1]" */
  expectedPython: string;
  /** Optional custom comparator expression in Python taking `actual` and `expected` */
  customCompare?: string;
  isHidden?: boolean;
}

export interface InteractiveDebugConfig {
  title: string;
  description: string;
  code: string;
  visualizer: VisualizerKind;
  /** Variable names representing array indices or node pointers to highlight */
  pointerNames?: string[];
  /** Primary data structure variable name(s) to visualize */
  primaryVars?: string[];
}

export type DifficultyTag = 'Easy' | 'Medium' | 'Hard';

export interface DsaLesson {
  id: string;
  order: number;
  title: string;
  shortTitle: string;
  category:
    | 'Core Structures'
    | 'Collections Module'
    | 'Linked & Hierarchical'
    | 'Algorithms & Patterns'
    | string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  difficultyTag?: DifficultyTag;
  week?: number;
  day?: number;
  calloutNote?: string;
  tagline: string;
  /** 1. Beginner-friendly Python explanation */
  beginnerExplanation: string[];
  /** 2. Python syntax and built-in data structures */
  syntaxAndBuiltins: SyntaxSnippet[];
  /** 3. Python pseudocode where useful */
  pseudocode: string;
  /** Problem statement for the coding challenge */
  problemTitle: string;
  problemPrompt: string;
  constraints: string[];
  /** Starter template in Python */
  starterCode: string;
  /** Default custom input JSON/Python kwargs text */
  defaultCustomInput: string;
  /** How to invoke the user's code on custom input lines */
  entryFunction: string;
  /** 4. Complete Python implementation */
  completeImplementation: SolutionVariant;
  /** 5. Brute-force Python solution */
  bruteForceSolution: SolutionVariant;
  /** 6. Optimized Python solution */
  optimizedSolution: SolutionVariant;
  /** 7. Time and space complexity */
  complexityAnalysis: {
    time: string;
    space: string;
    breakdown: string[];
  };
  /** 8. Python-specific interview tips */
  interviewTips: string[];
  /** 9. Interactive debugging config */
  interactiveDebug: InteractiveDebugConfig;
  /** 10. Python test cases */
  testCases: TestCase[];
}

export interface TopicGroup {
  id: string;
  title: string;
  focus: string;
  note?: string;
  problemIds: string[];
}

export interface SerializedValue {
  kind: 'primitive' | 'list' | 'tuple' | 'set' | 'dict' | 'deque' | 'counter' | 'object' | 'ref';
  type: string;
  repr: string;
  id?: number;
  value?: string | number | boolean | null;
  items?: SerializedValue[];
  entries?: Array<{ key: string; value: SerializedValue }>;
  className?: string;
  attrs?: Record<string, SerializedValue>;
}

export interface HeapObject {
  id: number;
  kind: string;
  className?: string;
  repr: string;
  items?: SerializedValue[];
  entries?: Array<{ key: string; value: SerializedValue }>;
  attrs?: Record<string, SerializedValue>;
}

export interface VariableBinding {
  name: string;
  type: string;
  repr: string;
  refId?: number;
  value: SerializedValue;
}

export interface CallStackFrame {
  frameId: number;
  funcName: string;
  line: number;
  depth: number;
  locals: Record<string, VariableBinding>;
}

export interface DebugStep {
  stepIndex: number;
  event: 'line' | 'call' | 'return' | 'exception';
  line: number;
  lineText: string;
  funcName: string;
  recursionDepth: number;
  callStack: CallStackFrame[];
  locals: Record<string, VariableBinding>;
  heapObjects: Record<number, HeapObject>;
  returnValue?: SerializedValue;
  stdout: string;
  error?: {
    type: string;
    message: string;
    line: number;
  };
}

export interface TestCaseResult {
  id: string;
  name: string;
  passed: boolean;
  inputDisplay: string;
  expected: string;
  actual: string;
  stdout: string;
  error?: string;
  elapsedMs: number;
  isHidden?: boolean;
}

export interface ExecutionResult {
  ok: boolean;
  stdout: string;
  stderr: string;
  error?: string;
  traceback?: string;
  elapsedMs: number;
  timedOut?: boolean;
  testResults?: TestCaseResult[];
}

export interface TraceResult {
  ok: boolean;
  steps: DebugStep[];
  stdout: string;
  stderr: string;
  error?: string;
  traceback?: string;
  elapsedMs: number;
  truncated?: boolean;
  timedOut?: boolean;
}
