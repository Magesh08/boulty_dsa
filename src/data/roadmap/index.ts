import type { DsaLesson, TopicGroup } from '../../types/dsa';
import { week01Problems } from './week01';
import { week02Problems } from './week02';
import { week03Problems } from './week03';
import { week04Problems } from './week04';
import { week05Problems } from './week05';
import { week06Problems } from './week06';
import { week07Problems } from './week07';
import { week08Problems } from './week08';
import { week09Problems } from './week09';
import { week10Problems } from './week10';
import { week11Problems } from './week11';
import { week12Problems } from './week12';

export const ROADMAP_PROBLEMS: DsaLesson[] = [
  ...week01Problems,
  ...week02Problems,
  ...week03Problems,
  ...week04Problems,
  ...week05Problems,
  ...week06Problems,
  ...week07Problems,
  ...week08Problems,
  ...week09Problems,
  ...week10Problems,
  ...week11Problems,
  ...week12Problems,
];

export const TOPIC_GROUPS: TopicGroup[] = [
  {
    id: 'arrays-strings',
    title: 'Arrays & Strings (Foundations)',
    focus: 'Dynamic arrays, hashing basics, Kadane, Boyer-Moore, in-place scans',
    problemIds: week01Problems.map((p) => p.id),
  },
  {
    id: 'two-pointers-sliding-window',
    title: 'Two Pointers & Sliding Window',
    focus: 'Converging pointers, Dutch flag, fixed & variable sliding windows',
    problemIds: week02Problems.map((p) => p.id),
  },
  {
    id: 'hashing',
    title: 'Hashing (HashMap & HashSet)',
    focus: 'dict, set, Counter, defaultdict, prefix sum hashing, O(1) design',
    problemIds: week03Problems.map((p) => p.id),
  },
  {
    id: 'stacks-queues',
    title: 'Stacks & Queues',
    focus: 'LIFO stacks, monotonic stacks, deque sliding windows, state stacks',
    problemIds: week04Problems.map((p) => p.id),
  },
  {
    id: 'linked-lists',
    title: 'Linked Lists',
    focus: 'ListNode pointers, Floyd cycle, dummy sentinels, LRU Cache',
    note: 'LRU Cache shows up A LOT in full-stack interviews — it combines HashMap + Doubly Linked List. Don’t skip it.',
    problemIds: week05Problems.map((p) => p.id),
  },
  {
    id: 'recursion-backtracking',
    title: 'Recursion & Backtracking',
    focus: 'Subsets, permutations, combinations, grid search, N-Queens & Sudoku',
    problemIds: week06Problems.map((p) => p.id),
  },
  {
    id: 'binary-search-sorting',
    title: 'Binary Search & Sorting',
    focus: 'Rotated arrays, binary search on answer, intervals, Merge Sort',
    problemIds: week07Problems.map((p) => p.id),
  },
  {
    id: 'trees-bst',
    title: 'Trees (Binary Trees & BST)',
    focus: 'DFS traversals, BST bounds, BFS level-order, serialization',
    problemIds: week08Problems.map((p) => p.id),
  },
  {
    id: 'heaps-priority-queues',
    title: 'Heaps & Priority Queues',
    focus: 'heapq min/max-heaps, two-heap median, k-way merge, scheduling',
    problemIds: week09Problems.map((p) => p.id),
  },
  {
    id: 'graphs',
    title: 'Graphs (BFS & DFS)',
    focus: 'Adjacency lists, topological sort, Union-Find, Dijkstra & Bellman-Ford',
    problemIds: week10Problems.map((p) => p.id),
  },
  {
    id: 'dp-1d',
    title: 'Dynamic Programming (1D)',
    focus: 'Memoization, bottom-up 1D tables, knapsack & string segmentation',
    problemIds: week11Problems.map((p) => p.id),
  },
  {
    id: 'dp-2d-greedy',
    title: 'DP (2D) & Greedy',
    focus: '2D grid/string DP, greedy intervals, stocks, Trapping Rain Water',
    problemIds: week12Problems.map((p) => p.id),
  },
];
