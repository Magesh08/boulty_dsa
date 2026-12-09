import type { DsaLesson } from '../../types/dsa';
import type { GuideModule } from './helpers';
import { guidesPart1 } from './part1';
import { guidesPart2 } from './part2';
import { guidesPart3 } from './part3';
import { guidesPart4 } from './part4';
import { guidesPart5 } from './part5';
import { guidesPart6 } from './part6';

export type { GuideModule };

export const GUIDE_LESSONS: DsaLesson[] = [
  ...guidesPart1,
  ...guidesPart2,
  ...guidesPart3,
  ...guidesPart4,
  ...guidesPart5,
  ...guidesPart6,
];

export const GUIDE_MODULES: GuideModule[] = [
  {
    id: 'm01-foundations',
    number: '01',
    title: 'Foundations',
    lessonIds: ['g-big-o', 'g-memory-pointers', 'g-recursion', 'g-divide-conquer'],
  },
  {
    id: 'm02-arrays-strings',
    number: '02',
    title: 'Arrays & Strings',
    lessonIds: [
      'g-arrays',
      'g-dynamic-arrays',
      'g-two-pointers',
      'g-sliding-window',
      'g-prefix-sums',
      'g-max-subarray',
      'g-merge-intervals',
      'g-pattern-matching',
      'g-kmp',
      'g-matrices',
    ],
  },
  {
    id: 'm03-linked-lists',
    number: '03',
    title: 'Linked Lists',
    lessonIds: [
      'g-singly-linked-lists',
      'g-doubly-linked-lists',
      'g-fast-slow',
      'g-reversing-list',
      'g-merge-sorted-lists',
      'g-lru-cache',
    ],
  },
  {
    id: 'm04-stacks-queues',
    number: '04',
    title: 'Stacks & Queues',
    lessonIds: [
      'g-stacks',
      'g-balanced-brackets',
      'g-queues',
      'g-circular-buffer',
      'g-deques',
      'g-monotonic-stack',
      'g-monotonic-queue',
    ],
  },
  {
    id: 'm05-hashing',
    number: '05',
    title: 'Hashing',
    lessonIds: [
      'g-hash-tables',
      'g-collision-handling',
      'g-resizing',
      'g-sets-maps',
      'g-bloom-filters',
    ],
  },
  {
    id: 'm06-trees',
    number: '06',
    title: 'Trees',
    lessonIds: [
      'g-binary-trees',
      'g-tree-traversals',
      'g-lca',
      'g-bst',
      'g-bst-deletion',
      'g-balanced-trees',
      'g-tries',
      'g-segment-trees',
    ],
  },
  {
    id: 'm07-heaps',
    number: '07',
    title: 'Heaps',
    lessonIds: [
      'g-binary-heaps',
      'g-building-heap',
      'g-priority-queues',
      'g-top-k',
      'g-median-stream',
      'g-heap-sort',
    ],
  },
  {
    id: 'm08-graphs',
    number: '08',
    title: 'Graphs',
    lessonIds: [
      'g-graph-representation',
      'g-bfs',
      'g-dfs',
      'g-connected-components',
      'g-cycle-detection',
      'g-topological-sort',
      'g-scc',
      'g-shortest-paths',
      'g-bellman-ford',
      'g-floyd-warshall',
      'g-union-find',
      'g-mst-kruskal',
      'g-prims',
    ],
  },
  {
    id: 'm09-sorting-searching',
    number: '09',
    title: 'Sorting & Searching',
    lessonIds: [
      'g-binary-search',
      'g-bs-on-answer',
      'g-simple-sorts',
      'g-merge-sort',
      'g-quick-sort',
      'g-quickselect',
      'g-counting-radix',
      'g-stability-limits',
    ],
  },
  {
    id: 'm10-greedy',
    number: '10',
    title: 'Greedy Algorithms',
    lessonIds: ['g-interval-scheduling', 'g-huffman-coding', 'g-when-greedy-fails'],
  },
  {
    id: 'm11-backtracking',
    number: '11',
    title: 'Backtracking',
    lessonIds: ['g-subsets', 'g-permutations', 'g-n-queens', 'g-maze'],
  },
  {
    id: 'm12-dp',
    number: '12',
    title: 'Dynamic Programming',
    lessonIds: [
      'g-memoization',
      'g-tabulation',
      'g-grid-paths',
      'g-knapsack',
      'g-coin-change',
      'g-lis',
      'g-sequences',
      'g-edit-distance',
    ],
  },
  {
    id: 'm13-bit-manipulation',
    number: '13',
    title: 'Bit Manipulation',
    lessonIds: ['g-bits-masks', 'g-bit-tricks', 'g-bitsets'],
  },
  {
    id: 'm14-hard-problems',
    number: '14',
    title: 'Hard Problems',
    lessonIds: ['g-p-vs-np'],
  },
];
