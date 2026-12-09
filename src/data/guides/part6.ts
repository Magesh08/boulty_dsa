import type { DsaLesson } from '../../types/dsa';
import { makeGuideLesson } from './helpers';

const M11 = '11. Backtracking';
const M12 = '12. Dynamic Programming';
const M13 = '13. Bit Manipulation';
const M14 = '14. Hard Problems';

export const guidesPart6: DsaLesson[] = [
  // ==================== 11. BACKTRACKING (4) ====================
  makeGuideLesson({
    id: 'g-subsets',
    order: 71,
    category: M11,
    difficultyTag: 'Medium',
    title: 'Subsets',
    tagline: 'Explore every include/skip binary decision tree with choose, explore, and undo.',
    prompt: 'Given an integer array `nums` of unique elements, return all possible subsets (the power set) in lexicographical order of subsets (or sorted subsets).',
    constraints: ['1 <= len(nums) <= 10', 'All elements of nums are unique'],
    starterCode: `def subsets(nums: list[int]) -> list[list[int]]:
    pass
`,
    defaultCustomInput: 'print(subsets([1, 2, 3]))',
    entryFunction: 'subsets',
    explanation: [
      'A subset picks each element independently: either include `nums[i]` or skip it. That creates `2^n` leaves in a binary recursion tree.',
      'In backtracking, keep one mutable `path` list: append `nums[i]`, recurse to `i + 1`, then `path.pop()` to undo the choice before trying the next branch.',
      'Copy `path[:]` (or `list(path)`) when appending to `res` — otherwise all stored entries point to the same mutated `path` list and end up empty!'
    ],
    syntax: [
      {
        title: 'Choose-Explore-Undo Template',
        code: `res, path = [], []\ndef dfs(i: int):\n    if i == len(nums):\n        res.append(path[:])\n        return\n    path.append(nums[i])\n    dfs(i + 1)\n    path.pop()\n    dfs(i + 1)`,
        notes: 'Always append `path[:]` (a shallow copy), never `path` directly.'
      },
      {
        title: 'Iterative Cascading Subsets',
        code: `res = [[]]\nfor x in nums:\n    res += [cur + [x] for cur in res]`,
        notes: 'Doubles the subset list for each element cleanly without recursion.'
      }
    ],
    pseudocode: `dfs(start, path):
  res.append(copy(path))
  for i from start to len(nums) - 1:
    path.append(nums[i])
    dfs(i + 1, path)
    path.pop()`,
    completeCode: `def subsets(nums: list[int]) -> list[list[int]]:
    res: list[list[int]] = []
    path: list[int] = []

    def dfs(start: int) -> None:
        res.append(path[:])
        for i in range(start, len(nums)):
            path.append(nums[i])
            dfs(i + 1)
            path.pop()

    dfs(0)
    return res`,
    bruteCode: `def subsets(nums: list[int]) -> list[list[int]]:
    n = len(nums)
    res: list[list[int]] = []
    for mask in range(1 << n):
        cur = [nums[i] for i in range(n) if (mask >> i) & 1]
        res.append(cur)
    return sorted(res)`,
    bruteTime: 'O(n * 2^n)',
    bruteSpace: 'O(n * 2^n)',
    bruteNotes: 'Bitmask enumeration converts every integer 0..(2^n - 1) into a subset.',
    optCode: `def subsets(nums: list[int]) -> list[list[int]]:
    res: list[list[int]] = []
    path: list[int] = []

    def dfs(start: int) -> None:
        res.append(path[:])
        for i in range(start, len(nums)):
            path.append(nums[i])
            dfs(i + 1)
            path.pop()

    dfs(0)
    return res`,
    optTime: 'O(n * 2^n)',
    optSpace: 'O(n) recursion stack (excluding output)',
    optNotes: 'For Subsets II with duplicates, sort `nums` first and skip `if i > start and nums[i] == nums[i - 1]: continue`.',
    complexityBreakdown: [
      'Time: O(n * 2^n) because there are 2^n subsets and copying each takes up to O(n).',
      'Auxiliary Space: O(n) for `path` and the recursion call stack.'
    ],
    tips: [
      'Forgetting `path[:]` is the #1 Python backtracking bug — storing `path` stores a reference to the single mutating list.',
      'To prune duplicate subsets when duplicates exist in `nums`, sort first and skip `i > start and nums[i] == nums[i - 1]`.'
    ],
    visualizer: 'recursion',
    pointerNames: ['start', 'i'],
    primaryVars: ['path', 'res'],
    debugCode: `def subsets(nums):
    res, path = [], []
    def dfs(start):
        res.append(path[:])
        for i in range(start, len(nums)):
            path.append(nums[i])
            dfs(i + 1)
            path.pop()
    dfs(0)
    return res

print(subsets([1, 2, 3]))`,
    testCases: [
      { id: '1', name: 'Three elements', inputDisplay: '[1, 2, 3]', pythonCall: 'sorted(subsets([1, 2, 3]))', expectedPython: '[[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]]' },
      { id: '2', name: 'Single element', inputDisplay: '[0]', pythonCall: 'sorted(subsets([0]))', expectedPython: '[[], [0]]', isHidden: true },
    ],
  }),

  makeGuideLesson({
    id: 'g-permutations',
    order: 72,
    category: M11,
    difficultyTag: 'Medium',
    title: 'Permutations',
    tagline: 'Generate every ordering of distinct items by tracking used slots or in-place swaps.',
    prompt: 'Given an array `nums` of distinct integers, return all possible permutations in sorted order.',
    constraints: ['1 <= len(nums) <= 6', 'All integers of nums are unique'],
    starterCode: `def permute(nums: list[int]) -> list[list[int]]:
    pass
`,
    defaultCustomInput: 'print(permute([1, 2, 3]))',
    entryFunction: 'permute',
    explanation: [
      'Unlike subsets where order does not matter and we only advance forward (`i + 1`), permutations allow choosing ANY unused element at each position.',
      'Use a boolean `used` list of size `n` (or swap `nums[idx]` with `nums[i]` in-place and swap back on return).',
      'There are `n!` leaf permutations, and building each leaf copies `n` elements -> `O(n * n!)` total work.'
    ],
    syntax: [
      {
        title: 'Used-Array Backtracking',
        code: `used = [False] * len(nums)\ndef dfs():\n    if len(path) == len(nums):\n        res.append(path[:]); return\n    for i, x in enumerate(nums):\n        if used[i]: continue\n        used[i] = True; path.append(x)\n        dfs()\n        path.pop(); used[i] = False`,
        notes: 'Order-preserving when `nums` is sorted; easy to adapt for duplicates (`Permutations II`).'
      },
      {
        title: 'Standard Library Helper',
        code: `from itertools import permutations\n[list(p) for p in permutations(nums)]`,
        notes: 'Great for verification or scripts; write backtracking by hand in interviews.'
      }
    ],
    pseudocode: `dfs(path, used):
  if len(path) == n: res.append(copy(path)); return
  for i in 0..n-1:
    if not used[i]:
      used[i] = true; path.append(nums[i])
      dfs(path, used)
      path.pop(); used[i] = false`,
    completeCode: `def permute(nums: list[int]) -> list[list[int]]:
    nums = sorted(nums)
    res: list[list[int]] = []
    path: list[int] = []
    used = [False] * len(nums)

    def dfs() -> None:
        if len(path) == len(nums):
            res.append(path[:])
            return
        for i, val in enumerate(nums):
            if used[i]:
                continue
            used[i] = True
            path.append(val)
            dfs()
            path.pop()
            used[i] = False

    dfs()
    return res`,
    bruteCode: `from itertools import permutations

def permute(nums: list[int]) -> list[list[int]]:
    return sorted(list(p) for p in permutations(nums))`,
    bruteTime: 'O(n * n!)',
    bruteSpace: 'O(n * n!)',
    bruteNotes: 'Using `itertools.permutations` directly without manual recursion.',
    optCode: `def permute(nums: list[int]) -> list[list[int]]:
    res: list[list[int]] = []
    arr = sorted(nums)

    def backtrack(first: int) -> None:
        if first == len(arr):
            res.append(arr[:])
            return
        for i in range(first, len(arr)):
            arr[first], arr[i] = arr[i], arr[first]
            backtrack(first + 1)
            arr[first], arr[i] = arr[i], arr[first]

    backtrack(0)
    return sorted(res)`,
    optTime: 'O(n * n!)',
    optSpace: 'O(n) auxiliary',
    optNotes: 'In-place swapping eliminates the `used` boolean array.',
    complexityBreakdown: [
      'Time: O(n * n!) — `n!` leaves, each cloned in O(n).',
      'Space: O(n) recursion depth + `used` array.'
    ],
    tips: [
      'With duplicates (`Permutations II`), sort `nums` and enforce `if i > 0 and nums[i] == nums[i-1] and not used[i-1]: continue`.',
      'Keep `n <= 8` in backtracking permutation problems because `9! = 362,880`.'
    ],
    visualizer: 'recursion',
    pointerNames: ['i'],
    primaryVars: ['path', 'used'],
    debugCode: `def permute(nums):
    res, path = [], []
    used = [False] * len(nums)
    def dfs():
        if len(path) == len(nums):
            res.append(path[:])
            return
        for i, val in enumerate(nums):
            if used[i]: continue
            used[i] = True
            path.append(val)
            dfs()
            path.pop()
            used[i] = False
    dfs()
    return res

print(permute([1, 2, 3]))`,
    testCases: [
      { id: '1', name: 'Three elements', inputDisplay: '[1, 2, 3]', pythonCall: 'permute([1, 2, 3])', expectedPython: '[[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]' },
      { id: '2', name: 'Two elements', inputDisplay: '[0, 1]', pythonCall: 'permute([0, 1])', expectedPython: '[[0, 1], [1, 0]]', isHidden: true },
    ],
  }),

  makeGuideLesson({
    id: 'g-n-queens',
    order: 73,
    category: M11,
    difficultyTag: 'Hard',
    title: 'N-Queens',
    tagline: 'Prune invalid queen placements in O(1) using column and diagonal sets.',
    prompt: 'Return the number of distinct ways to place `n` queens on an `n x n` chessboard so that no two queens attack each other.',
    constraints: ['1 <= n <= 9'],
    starterCode: `def total_n_queens(n: int) -> int:
    pass
`,
    defaultCustomInput: 'print(total_n_queens(4))',
    entryFunction: 'total_n_queens',
    explanation: [
      'Since every row can contain at most one queen, place queens row-by-row from `row = 0` to `n - 1` instead of scanning all `n^2` squares.',
      'Two squares `(r, c)` share a main diagonal if `r - c` is equal, and share an anti-diagonal if `r + c` is equal.',
      'Storing occupied `cols`, `diag1` (`r - c`), and `diag2` (`r + c`) sets lets us validate each square in `O(1)` before recursing!'
    ],
    syntax: [
      {
        title: 'O(1) Diagonal Conflict Sets',
        code: `cols, pos_diag, neg_diag = set(), set(), set()\nif c in cols or (r + c) in pos_diag or (r - c) in neg_diag:\n    continue`,
        notes: 'Main diagonals keep `r - c` constant; anti-diagonals keep `r + c` constant.'
      }
    ],
    pseudocode: `dfs(row):
  if row == n: count += 1; return
  for col in 0..n-1:
    if col in cols or (row-col) in d1 or (row+col) in d2: continue
    add col, row-col, row+col
    dfs(row + 1)
    remove col, row-col, row+col`,
    completeCode: `def total_n_queens(n: int) -> int:
    cols: set[int] = set()
    diag1: set[int] = set()
    diag2: set[int] = set()

    def dfs(r: int) -> int:
        if r == n:
            return 1
        total = 0
        for c in range(n):
            if c in cols or (r - c) in diag1 or (r + c) in diag2:
                continue
            cols.add(c)
            diag1.add(r - c)
            diag2.add(r + c)
            total += dfs(r + 1)
            cols.remove(c)
            diag1.remove(r - c)
            diag2.remove(r + c)
        return total

    return dfs(0)`,
    bruteCode: `from itertools import permutations

def total_n_queens(n: int) -> int:
    count = 0
    for cols in permutations(range(n)):
        if len({r - c for r, c in enumerate(cols)}) == n and len({r + c for r, c in enumerate(cols)}) == n:
            count += 1
    return count`,
    bruteTime: 'O(n * n!)',
    bruteSpace: 'O(n)',
    bruteNotes: 'Checks all `n!` rook placements for diagonal collisions.',
    optCode: `def total_n_queens(n: int) -> int:
    cols, d1, d2 = set(), set(), set()

    def dfs(r: int) -> int:
        if r == n:
            return 1
        ans = 0
        for c in range(n):
            if c not in cols and (r - c) not in d1 and (r + c) not in d2:
                cols.add(c); d1.add(r - c); d2.add(r + c)
                ans += dfs(r + 1)
                cols.remove(c); d1.remove(r - c); d2.remove(r + c)
        return ans

    return dfs(0)`,
    optTime: 'O(n!)',
    optSpace: 'O(n)',
    optNotes: 'Early pruning rejects attacked branches immediately.',
    complexityBreakdown: [
      'Time: Upper-bounded by O(n!), far smaller in practice thanks to diagonal pruning.',
      'Space: O(n) for recursion depth and three conflict sets.'
    ],
    tips: [
      'Assign one queen per row automatically eliminates row conflicts.',
      'Bitmask variants replace the three sets with integers `(cols, d1, d2)` using bit shifts for blazing speed.'
    ],
    visualizer: 'recursion',
    pointerNames: ['r', 'c'],
    primaryVars: ['cols', 'diag1', 'diag2'],
    debugCode: `def total_n_queens(n):
    cols, d1, d2 = set(), set(), set()
    def dfs(r):
        if r == n: return 1
        ans = 0
        for c in range(n):
            if c in cols or (r - c) in d1 or (r + c) in d2:
                continue
            cols.add(c); d1.add(r - c); d2.add(r + c)
            ans += dfs(r + 1)
            cols.remove(c); d1.remove(r - c); d2.remove(r + c)
        return ans
    return dfs(0)

print(total_n_queens(4))`,
    testCases: [
      { id: '1', name: '4-Queens', inputDisplay: 'n = 4', pythonCall: 'total_n_queens(4)', expectedPython: '2' },
      { id: '2', name: '8-Queens', inputDisplay: 'n = 8', pythonCall: 'total_n_queens(8)', expectedPython: '92', isHidden: true },
    ],
  }),

  makeGuideLesson({
    id: 'g-maze',
    order: 74,
    category: M11,
    difficultyTag: 'Medium',
    title: 'Solving a Maze',
    tagline: 'Navigate a 2D grid with DFS backtracking, marking cells visited and restoring state.',
    prompt: 'Given an `m x n` grid where `0` is open and `1` is a wall, return `True` if a path exists from `(0, 0)` to `(m - 1, n - 1)` moving up, down, left, or right.',
    constraints: ['1 <= m, n <= 20', 'grid[r][c] is 0 or 1'],
    starterCode: `def has_maze_path(grid: list[list[int]]) -> bool:
    pass
`,
    defaultCustomInput: 'print(has_maze_path([[0,0,1],[1,0,0],[1,1,0]]))',
    entryFunction: 'has_maze_path',
    explanation: [
      'A maze solver explores 4 orthogonal directions `(r+1, c)`, `(r-1, c)`, `(r, c+1)`, `(r, c-1)` from the start square.',
      'Mark `(r, c)` visited before recursing so DFS never loops in circles. If you want to enumerate ALL valid paths, unmark `(r, c)` on backtrack; for simple reachability, keeping it marked avoids revisiting dead ends!',
      'Check bounds and wall values cleanly at the top of `dfs(r, c)` for compact, readable code.'
    ],
    syntax: [
      {
        title: '4-Directional Grid DFS',
        code: `for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):\n    if dfs(r + dr, c + dc):\n        return True`,
        notes: 'Tuple of direction deltas eliminates 4 repetitive `if` blocks.'
      }
    ],
    pseudocode: `dfs(r, c):
  if out_of_bounds or grid[r][c] == 1 or (r,c) in visited: return False
  if (r, c) == target: return True
  visited.add((r, c))
  return any(dfs(r+dr, c+dc) for 4 dirs)`,
    completeCode: `def has_maze_path(grid: list[list[int]]) -> bool:
    rows, cols = len(grid), len(grid[0])
    if grid[0][0] == 1 or grid[rows - 1][cols - 1] == 1:
        return False
    visited: set[tuple[int, int]] = set()

    def dfs(r: int, c: int) -> bool:
        if not (0 <= r < rows and 0 <= c < cols) or grid[r][c] == 1 or (r, c) in visited:
            return False
        if r == rows - 1 and c == cols - 1:
            return True
        visited.add((r, c))
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if dfs(r + dr, c + dc):
                return True
        return False

    return dfs(0, 0)`,
    bruteCode: `def has_maze_path(grid: list[list[int]]) -> bool:
    rows, cols = len(grid), len(grid[0])
    path: set[tuple[int, int]] = set()

    def dfs(r: int, c: int) -> bool:
        if not (0 <= r < rows and 0 <= c < cols) or grid[r][c] == 1 or (r, c) in path:
            return False
        if (r, c) == (rows - 1, cols - 1):
            return True
        path.add((r, c))
        found = any(dfs(r + dr, c + dc) for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)))
        path.remove((r, c))
        return found

    return dfs(0, 0)`,
    bruteTime: 'O(4^(m*n)) worst case when unmarking dead ends',
    bruteSpace: 'O(m * n)',
    bruteNotes: 'Full backtracking removes `(r, c)` on failure, which re-explores dead ends unnecessarily for yes/no reachability.',
    optCode: `from collections import deque

def has_maze_path(grid: list[list[int]]) -> bool:
    rows, cols = len(grid), len(grid[0])
    if grid[0][0] == 1 or grid[rows - 1][cols - 1] == 1:
        return False
    q = deque([(0, 0)])
    seen = {(0, 0)}
    while q:
        r, c = q.popleft()
        if (r, c) == (rows - 1, cols - 1):
            return True
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == 0 and (nr, nc) not in seen:
                seen.add((nr, nc))
                q.append((nr, nc))
    return False`,
    optTime: 'O(m * n)',
    optSpace: 'O(m * n)',
    optNotes: 'Iterative BFS avoids recursion limits and also finds the shortest path if needed.',
    complexityBreakdown: [
      'Time: O(m * n) with permanent `visited` set (or O(m * n) BFS).',
      'Space: O(m * n) for `visited` / queue.'
    ],
    tips: [
      'Only unmark `visited` on backtrack when counting or returning ALL simple paths (like Word Search).',
      'Always verify start `(0, 0)` and goal `(rows-1, cols-1)` are open (`0`) before starting.'
    ],
    visualizer: 'recursion',
    pointerNames: ['r', 'c'],
    primaryVars: ['grid', 'visited'],
    debugCode: `def has_maze_path(grid):
    rows, cols = len(grid), len(grid[0])
    visited = set()
    def dfs(r, c):
        if not (0 <= r < rows and 0 <= c < cols) or grid[r][c] == 1 or (r, c) in visited:
            return False
        if (r, c) == (rows - 1, cols - 1):
            return True
        visited.add((r, c))
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if dfs(r + dr, c + dc):
                return True
        return False
    return dfs(0, 0)

print(has_maze_path([[0,0,1],[1,0,0],[1,1,0]]))`,
    testCases: [
      { id: '1', name: 'Valid path', inputDisplay: '[[0,0,1],[1,0,0],[1,1,0]]', pythonCall: 'has_maze_path([[0,0,1],[1,0,0],[1,1,0]])', expectedPython: 'True' },
      { id: '2', name: 'Blocked goal', inputDisplay: '[[0,0],[1,1]]', pythonCall: 'has_maze_path([[0,0],[1,1]])', expectedPython: 'False', isHidden: true },
    ],
  }),

  // ==================== 12. DYNAMIC PROGRAMMING (8) ====================
  makeGuideLesson({
    id: 'g-memoization',
    order: 75,
    category: M12,
    difficultyTag: 'Easy',
    title: 'Memoization',
    tagline: 'Turn exponential top-down recursion into linear/polynomial time by caching subproblem answers.',
    prompt: 'You can climb 1 or 2 steps at a time. Return the distinct ways to reach the top of `n` steps (`Climbing Stairs`).',
    constraints: ['1 <= n <= 45'],
    starterCode: `def climb_stairs(n: int) -> int:
    pass
`,
    defaultCustomInput: 'print(climb_stairs(6))',
    entryFunction: 'climb_stairs',
    explanation: [
      'Naive recursion `ways(n) = ways(n - 1) + ways(n - 2)` solves the exact same `ways(k)` subproblems exponentially many times (`O(2^n)`).',
      'Memoization keeps the intuitive top-down recursive structure and adds a cache dictionary `memo[k]` (or Python\'s `@functools.lru_cache(None)`) so each state `0..n` computes only once.',
      'Two requirements for DP: (1) overlapping subproblems and (2) optimal substructure.'
    ],
    syntax: [
      {
        title: 'Dict Memoization vs @lru_cache',
        code: `from functools import lru_cache\n@lru_cache(maxsize=None)\ndef ways(k: int) -> int:\n    if k <= 2: return k\n    return ways(k - 1) + ways(k - 2)`,
        notes: 'In Python 3.9+, `@functools.cache` is shorthand for `@lru_cache(maxsize=None)`.'
      }
    ],
    pseudocode: `ways(n, memo):
  if n <= 2: return n
  if n in memo: return memo[n]
  memo[n] = ways(n - 1) + ways(n - 2)
  return memo[n]`,
    completeCode: `def climb_stairs(n: int) -> int:
    memo: dict[int, int] = {}

    def dfs(k: int) -> int:
        if k <= 2:
            return k
        if k not in memo:
            memo[k] = dfs(k - 1) + dfs(k - 2)
        return memo[k]

    return dfs(n)`,
    bruteCode: `def climb_stairs(n: int) -> int:
    if n <= 2:
        return n
    return climb_stairs(n - 1) + climb_stairs(n - 2)`,
    bruteTime: 'O(2^n)',
    bruteSpace: 'O(n)',
    bruteNotes: 'Unmemoized recursion recomputes Fibonacci states exponentially.',
    optCode: `def climb_stairs(n: int) -> int:
    if n <= 2:
        return n
    a, b = 1, 2
    for _ in range(3, n + 1):
        a, b = b, a + b
    return b`,
    optTime: 'O(n)',
    optSpace: 'O(1)',
    optNotes: 'Rolling two variables eliminates recursion and cache table space.',
    complexityBreakdown: [
      'Memoized Time: O(n) — each state `1..n` solved once.',
      'Memoized Space: O(n) stack + O(n) dict.'
    ],
    tips: [
      'Only hashable arguments (ints, strings, tuples — not lists!) can be keys in `memo` or `@lru_cache`.',
      'Pass explicit `memo: dict` when demonstrating mechanics, or `@cache` for clean interview code.'
    ],
    visualizer: 'recursion',
    pointerNames: ['k'],
    primaryVars: ['memo'],
    debugCode: `def climb_stairs(n):
    memo = {}
    def dfs(k):
        if k <= 2:
            return k
        if k not in memo:
            memo[k] = dfs(k - 1) + dfs(k - 2)
        return memo[k]
    return dfs(n)

print(climb_stairs(6))`,
    testCases: [
      { id: '1', name: 'n = 6', inputDisplay: 'n = 6', pythonCall: 'climb_stairs(6)', expectedPython: '13' },
      { id: '2', name: 'n = 1', inputDisplay: 'n = 1', pythonCall: 'climb_stairs(1)', expectedPython: '1', isHidden: true },
    ],
  }),

  makeGuideLesson({
    id: 'g-tabulation',
    order: 76,
    category: M12,
    difficultyTag: 'Medium',
    title: 'Tabulation',
    tagline: 'Build bottom-up DP tables iteratively from base cases without recursion overhead.',
    prompt: 'Return the maximum money you can rob from `nums` houses along a street without robbing two adjacent houses (`House Robber`).',
    constraints: ['1 <= len(nums) <= 100'],
    starterCode: `def rob(nums: list[int]) -> int:
    pass
`,
    defaultCustomInput: 'print(rob([2, 7, 9, 3, 1]))',
    entryFunction: 'rob',
    explanation: [
      'Tabulation flips top-down recursion upside down: fill an array `dp[0..n-1]` iteratively starting from the smallest base cases.',
      'For House Robber, `dp[i]` is the maximum money using houses `0..i`: either skip house `i` (`dp[i - 1]`) or rob house `i` plus `dp[i - 2]` (`nums[i] + dp[i - 2]`).',
      'Because `dp[i]` only depends on the previous two entries `dp[i - 1]` and `dp[i - 2]`, you can compress the `O(n)` table down to `O(1)` space!'
    ],
    syntax: [
      {
        title: '1D Bottom-Up DP & O(1) Compression',
        code: `prev2, prev1 = 0, 0\nfor x in nums:\n    prev2, prev1 = prev1, max(prev1, prev2 + x)\nreturn prev1`,
        notes: 'Tuple unpacking avoids a temporary variable cleanly.'
      }
    ],
    pseudocode: `dp[0] = nums[0]; dp[1] = max(nums[0], nums[1])
for i from 2 to n - 1:
  dp[i] = max(dp[i - 1], dp[i - 2] + nums[i])
return dp[n - 1]`,
    completeCode: `def rob(nums: list[int]) -> int:
    if len(nums) == 1:
        return nums[0]
    dp = [0] * len(nums)
    dp[0] = nums[0]
    dp[1] = max(nums[0], nums[1])
    for i in range(2, len(nums)):
        dp[i] = max(dp[i - 1], dp[i - 2] + nums[i])
    return dp[-1]`,
    bruteCode: `def rob(nums: list[int]) -> int:
    def dfs(i: int) -> int:
        if i >= len(nums):
            return 0
        return max(dfs(i + 1), nums[i] + dfs(i + 2))
    return dfs(0)`,
    bruteTime: 'O(2^n)',
    bruteSpace: 'O(n)',
    bruteNotes: 'Unmemoized take-or-skip recursion.',
    optCode: `def rob(nums: list[int]) -> int:
    prev2, prev1 = 0, 0
    for money in nums:
        prev2, prev1 = prev1, max(prev1, prev2 + money)
    return prev1`,
    optTime: 'O(n)',
    optSpace: 'O(1)',
    optNotes: 'Rolling-state bottom-up DP.',
    complexityBreakdown: [
      'Time: O(n) single left-to-right scan.',
      'Space: O(n) for full `dp` table, O(1) when space-compressed.'
    ],
    tips: [
      'Write the full `dp` array first so transitions are crystal clear, then compress to rolling variables if asked.',
      'Avoid recursion depth limits (`RecursionError` at ~1000 frames in Python) by choosing tabulation for deep chains.'
    ],
    visualizer: 'dp-table',
    pointerNames: ['i'],
    primaryVars: ['nums', 'dp'],
    debugCode: `def rob(nums):
    if len(nums) == 1:
        return nums[0]
    dp = [0] * len(nums)
    dp[0] = nums[0]
    dp[1] = max(nums[0], nums[1])
    for i in range(2, len(nums)):
        dp[i] = max(dp[i - 1], dp[i - 2] + nums[i])
    return dp[-1]

print(rob([2, 7, 9, 3, 1]))`,
    testCases: [
      { id: '1', name: 'Standard street', inputDisplay: '[2, 7, 9, 3, 1]', pythonCall: 'rob([2, 7, 9, 3, 1])', expectedPython: '12' },
      { id: '2', name: 'Single house', inputDisplay: '[5]', pythonCall: 'rob([5])', expectedPython: '5', isHidden: true },
    ],
  }),

  makeGuideLesson({
    id: 'g-grid-paths',
    order: 77,
    category: M12,
    difficultyTag: 'Medium',
    title: 'Grid Paths',
    tagline: 'Compute 2D dynamic programming paths and minimum costs row by row.',
    prompt: 'A robot starts at `(0, 0)` of an `m x n` grid and can only move right or down. Return the number of unique paths to `(m - 1, n - 1)`.',
    constraints: ['1 <= m, n <= 100'],
    starterCode: `def unique_paths(m: int, n: int) -> int:
    pass
`,
    defaultCustomInput: 'print(unique_paths(3, 7))',
    entryFunction: 'unique_paths',
    explanation: [
      'Every cell `(r, c)` can only be entered from `(r - 1, c)` above or `(r, c - 1)` to its left.',
      'So `dp[r][c] = dp[r - 1][c] + dp[r][c - 1]`, with top row and left column initialized to `1`.',
      'Row compression keeps a single 1D row `dp = [1] * n` and updates `dp[c] += dp[c - 1]` for each remaining row!'
    ],
    syntax: [
      {
        title: '1D Compressed Grid DP',
        code: `dp = [1] * n\nfor _ in range(1, m):\n    for c in range(1, n):\n        dp[c] += dp[c - 1]\nreturn dp[-1]`,
        notes: '`dp[c]` before assignment holds the cell above; `dp[c-1]` holds the updated cell to the left.'
      }
    ],
    pseudocode: `dp = [1] * n
for r from 1 to m - 1:
  for c from 1 to n - 1:
    dp[c] = dp[c] + dp[c - 1]
return dp[n - 1]`,
    completeCode: `def unique_paths(m: int, n: int) -> int:
    dp = [[1] * n for _ in range(m)]
    for r in range(1, m):
        for c in range(1, n):
            dp[r][c] = dp[r - 1][c] + dp[r][c - 1]
    return dp[m - 1][n - 1]`,
    bruteCode: `def unique_paths(m: int, n: int) -> int:
    def dfs(r: int, c: int) -> int:
        if r == m - 1 or c == n - 1:
            return 1
        return dfs(r + 1, c) + dfs(r, c + 1)
    return dfs(0, 0)`,
    bruteTime: 'O(2^(m+n))',
    bruteSpace: 'O(m + n)',
    bruteNotes: 'Unmemoized path branching.',
    optCode: `import math

def unique_paths(m: int, n: int) -> int:
    return math.comb(m + n - 2, m - 1)`,
    optTime: 'O(min(m, n))',
    optSpace: 'O(1)',
    optNotes: 'Every path takes `m - 1` down steps and `n - 1` right steps in some order (`C(m+n-2, m-1)`).',
    complexityBreakdown: [
      '2D/1D DP Time: O(m * n).',
      '1D DP Space: O(n); Combinatorics `math.comb`: O(1) space.'
    ],
    tips: [
      'Never create a 2D array in Python using `[[1] * n] * m` — that duplicates references to the SAME row list! Always use `[[1] * n for _ in range(m)]`.',
      'Minimum Path Sum uses the exact same transition with `min(dp[r-1][c], dp[r][c-1]) + grid[r][c]`.'
    ],
    visualizer: 'dp-table',
    pointerNames: ['r', 'c'],
    primaryVars: ['dp'],
    debugCode: `def unique_paths(m, n):
    dp = [[1] * n for _ in range(m)]
    for r in range(1, m):
        for c in range(1, n):
            dp[r][c] = dp[r - 1][c] + dp[r][c - 1]
    return dp[m - 1][n - 1]

print(unique_paths(3, 4))`,
    testCases: [
      { id: '1', name: '3x7 grid', inputDisplay: 'm=3, n=7', pythonCall: 'unique_paths(3, 7)', expectedPython: '28' },
      { id: '2', name: '3x2 grid', inputDisplay: 'm=3, n=2', pythonCall: 'unique_paths(3, 2)', expectedPython: '3', isHidden: true },
    ],
  }),

  makeGuideLesson({
    id: 'g-knapsack',
    order: 78,
    category: M12,
    difficultyTag: 'Medium',
    title: 'Knapsack',
    tagline: 'Master 0/1 item selection with backward capacity iteration vs unbounded forward iteration.',
    prompt: 'Given `weights`, `values`, and bag `capacity`, return the maximum total value picking each item at most once (`0/1 Knapsack`).',
    constraints: ['1 <= len(weights) <= 100', '0 <= capacity <= 1000'],
    starterCode: `def knapsack_01(weights: list[int], values: list[int], capacity: int) -> int:
    pass
`,
    defaultCustomInput: 'print(knapsack_01([1, 3, 4, 5], [1, 4, 5, 7], 7))',
    entryFunction: 'knapsack_01',
    explanation: [
      'In 0/1 Knapsack, each item `i` can be taken at most once: `dp[w] = max(dp[w], values[i] + prev_dp[w - weights[i]])`.',
      'The golden rule of 1D Knapsack space compression: iterate `w` BACKWARDS from `capacity` down to `weights[i]` so `dp[w - weights[i]]` still holds the value BEFORE considering item `i`!',
      'Iterating forward instead turns it into Unbounded Knapsack (unlimited copies of each item, like Coin Change).'
    ],
    syntax: [
      {
        title: '0/1 Backward Capacity Loop',
        code: `dp = [0] * (capacity + 1)\nfor wt, val in zip(weights, values):\n    for w in range(capacity, wt - 1, -1):\n        dp[w] = max(dp[w], dp[w - wt] + val)`,
        notes: 'Descending loop guarantees each item is used at most once.'
      }
    ],
    pseudocode: `dp = [0] * (capacity + 1)
for (wt, val) in items:
  for w from capacity down to wt:
    dp[w] = max(dp[w], dp[w - wt] + val)
return dp[capacity]`,
    completeCode: `def knapsack_01(weights: list[int], values: list[int], capacity: int) -> int:
    dp = [0] * (capacity + 1)
    for wt, val in zip(weights, values):
        for w in range(capacity, wt - 1, -1):
            dp[w] = max(dp[w], dp[w - wt] + val)
    return dp[capacity]`,
    bruteCode: `def knapsack_01(weights: list[int], values: list[int], capacity: int) -> int:
    def dfs(i: int, rem: int) -> int:
        if i == len(weights) or rem == 0:
            return 0
        best = dfs(i + 1, rem)
        if weights[i] <= rem:
            best = max(best, values[i] + dfs(i + 1, rem - weights[i]))
        return best
    return dfs(0, capacity)`,
    bruteTime: 'O(2^n)',
    bruteSpace: 'O(n)',
    bruteNotes: 'Pure subset enumeration without memoization.',
    optCode: `def knapsack_01(weights: list[int], values: list[int], capacity: int) -> int:
    dp = [0] * (capacity + 1)
    for wt, val in zip(weights, values):
        for w in range(capacity, wt - 1, -1):
            if dp[w - wt] + val > dp[w]:
                dp[w] = dp[w - wt] + val
    return dp[capacity]`,
    optTime: 'O(n * capacity)',
    optSpace: 'O(capacity)',
    optNotes: '1D backward-sweep DP halves memory vs an `(n+1) x (capacity+1)` matrix.',
    complexityBreakdown: [
      'Time: O(n * capacity) pseudo-polynomial time.',
      'Space: O(capacity) with reverse capacity loop.'
    ],
    tips: [
      'Partition Equal Subset Sum is just 0/1 Knapsack where `capacity = sum(nums) // 2` and booleans replace values.',
      'Remember the loop direction mnemonic: **0/1 = backward**, **Unbounded = forward**.'
    ],
    visualizer: 'dp-table',
    pointerNames: ['w'],
    primaryVars: ['dp'],
    debugCode: `def knapsack_01(weights, values, capacity):
    dp = [0] * (capacity + 1)
    for wt, val in zip(weights, values):
        for w in range(capacity, wt - 1, -1):
            dp[w] = max(dp[w], dp[w - wt] + val)
    return dp[capacity]

print(knapsack_01([1, 3, 4], [15, 20, 30], 4))`,
    testCases: [
      { id: '1', name: 'Classic 4-item', inputDisplay: 'w=[1,3,4,5], v=[1,4,5,7], cap=7', pythonCall: 'knapsack_01([1, 3, 4, 5], [1, 4, 5, 7], 7)', expectedPython: '9' },
      { id: '2', name: 'Tight capacity', inputDisplay: 'w=[1,3,4], v=[15,20,30], cap=4', pythonCall: 'knapsack_01([1, 3, 4], [15, 20, 30], 4)', expectedPython: '35', isHidden: true },
    ],
  }),

  makeGuideLesson({
    id: 'g-coin-change',
    order: 79,
    category: M12,
    difficultyTag: 'Medium',
    title: 'Coin Change',
    tagline: 'Solve unbounded knapsack minimum coins using forward bottom-up DP.',
    prompt: 'Given coin denominations `coins` and `amount`, return the fewest coins needed to make `amount`, or `-1` if impossible.',
    constraints: ['1 <= len(coins) <= 12', '0 <= amount <= 10^4'],
    starterCode: `def coin_change(coins: list[int], amount: int) -> int:
    pass
`,
    defaultCustomInput: 'print(coin_change([1, 2, 5], 11))',
    entryFunction: 'coin_change',
    explanation: [
      'Why does greedy (always picking the largest coin) fail? Consider `coins = [1, 3, 4]` and `amount = 6`: greedy picks `4 + 1 + 1` (3 coins), while optimal is `3 + 3` (2 coins)!',
      'Define `dp[x]` as the minimum coins needed to reach amount `x`, initialized to `amount + 1` (impossible sentinel) with `dp[0] = 0`.',
      'For every `x` from `1` to `amount` and every coin `c <= x`, update `dp[x] = min(dp[x], dp[x - c] + 1)`.'
    ],
    syntax: [
      {
        title: 'Forward Unbounded DP',
        code: `dp = [amount + 1] * (amount + 1)\ndp[0] = 0\nfor x in range(1, amount + 1):\n    for c in coins:\n        if c <= x:\n            dp[x] = min(dp[x], dp[x - c] + 1)`,
        notes: 'Swap loop order (`for c in coins: for x in range(c, amount + 1)`) when counting combinations instead of minimum coins.'
      }
    ],
    pseudocode: `dp = [inf] * (amount + 1); dp[0] = 0
for c in coins:
  for x from c to amount:
    dp[x] = min(dp[x], dp[x - c] + 1)
return -1 if dp[amount] > amount else dp[amount]`,
    completeCode: `def coin_change(coins: list[int], amount: int) -> int:
    dp = [amount + 1] * (amount + 1)
    dp[0] = 0
    for c in coins:
        for x in range(c, amount + 1):
            if dp[x - c] + 1 < dp[x]:
                dp[x] = dp[x - c] + 1
    return -1 if dp[amount] > amount else dp[amount]`,
    bruteCode: `def coin_change(coins: list[int], amount: int) -> int:
    def dfs(rem: int) -> int:
        if rem == 0:
            return 0
        if rem < 0:
            return 10**9
        best = 10**9
        for c in coins:
            best = min(best, 1 + dfs(rem - c))
        return best
    ans = dfs(amount)
    return -1 if ans >= 10**9 else ans`,
    bruteTime: 'O(len(coins)^amount)',
    bruteSpace: 'O(amount)',
    bruteNotes: 'Exponential branching without memoization.',
    optCode: `def coin_change(coins: list[int], amount: int) -> int:
    dp = [amount + 1] * (amount + 1)
    dp[0] = 0
    for c in coins:
        for x in range(c, amount + 1):
            cand = dp[x - c] + 1
            if cand < dp[x]:
                dp[x] = cand
    return -1 if dp[amount] > amount else dp[amount]`,
    optTime: 'O(len(coins) * amount)',
    optSpace: 'O(amount)',
    optNotes: 'Iterative unbounded DP runs fast even for `amount = 10^4`.',
    complexityBreakdown: [
      'Time: O(len(coins) * amount).',
      'Space: O(amount) for `dp`.'
    ],
    tips: [
      'Use `amount + 1` as the infinity sentinel instead of `float("inf")` so every comparison stays a fast integer op.',
      'For Coin Change II (number of combinations), outer loop MUST be `for c in coins:` so order of coins doesn\'t double-count permutations.'
    ],
    visualizer: 'dp-table',
    pointerNames: ['x'],
    primaryVars: ['dp'],
    debugCode: `def coin_change(coins, amount):
    dp = [amount + 1] * (amount + 1)
    dp[0] = 0
    for c in coins:
        for x in range(c, amount + 1):
            if dp[x - c] + 1 < dp[x]:
                dp[x] = dp[x - c] + 1
    return -1 if dp[amount] > amount else dp[amount]

print(coin_change([1, 3, 4], 6))`,
    testCases: [
      { id: '1', name: 'Greedy counterexample', inputDisplay: '[1, 3, 4], 6', pythonCall: 'coin_change([1, 3, 4], 6)', expectedPython: '2' },
      { id: '2', name: 'Impossible', inputDisplay: '[2], 3', pythonCall: 'coin_change([2], 3)', expectedPython: '-1', isHidden: true },
    ],
  }),

  makeGuideLesson({
    id: 'g-lis',
    order: 80,
    category: M12,
    difficultyTag: 'Medium',
    title: 'Longest Increasing Subsequence',
    tagline: 'Compare O(n^2) DP ending-at-i with O(n log n) patience-sorting tails + bisect_left.',
    prompt: 'Return the length of the longest strictly increasing subsequence in `nums`.',
    constraints: ['1 <= len(nums) <= 2500'],
    starterCode: `def length_of_lis(nums: list[int]) -> int:
    pass
`,
    defaultCustomInput: 'print(length_of_lis([10, 9, 2, 5, 3, 7, 101, 18]))',
    entryFunction: 'length_of_lis',
    explanation: [
      'Method 1 (`O(n^2)` DP): Let `dp[i]` be the LIS length ending specifically at index `i`. Look back at every `j < i` with `nums[j] < nums[i]` and take `dp[i] = max(dp[i], dp[j] + 1)`.',
      'Method 2 (`O(n log n)` Patience Sorting): Maintain `tails`, where `tails[k]` is the smallest possible ending value of any increasing subsequence of length `k + 1`.',
      'Because `tails` stays strictly sorted, `bisect.bisect_left(tails, x)` tells us in `O(log n)` whether `x` extends `tails` or greedily lowers an existing tail for future elements!'
    ],
    syntax: [
      {
        title: 'O(n log n) Patience Tails with bisect_left',
        code: `import bisect\ntails = []\nfor x in nums:\n    idx = bisect.bisect_left(tails, x)\n    if idx == len(tails): tails.append(x)\n    else: tails[idx] = x\nreturn len(tails)`,
        notes: 'Use `bisect_right` instead if non-decreasing (`<=`) subsequences are allowed.'
      }
    ],
    pseudocode: `tails = []
for x in nums:
  pos = lower_bound(tails, x)
  if pos == len(tails): tails.append(x)
  else: tails[pos] = x
return len(tails)`,
    completeCode: `import bisect

def length_of_lis(nums: list[int]) -> int:
    tails: list[int] = []
    for x in nums:
        idx = bisect.bisect_left(tails, x)
        if idx == len(tails):
            tails.append(x)
        else:
            tails[idx] = x
    return len(tails)`,
    bruteCode: `def length_of_lis(nums: list[int]) -> int:
    n = len(nums)
    dp = [1] * n
    for i in range(n):
        for j in range(i):
            if nums[j] < nums[i]:
                dp[i] = max(dp[i], dp[j] + 1)
    return max(dp)`,
    bruteTime: 'O(n^2)',
    bruteSpace: 'O(n)',
    bruteNotes: 'Classic quadratic bottom-up DP.',
    optCode: `import bisect

def length_of_lis(nums: list[int]) -> int:
    tails: list[int] = []
    for x in nums:
        idx = bisect.bisect_left(tails, x)
        if idx == len(tails):
            tails.append(x)
        else:
            tails[idx] = x
    return len(tails)`,
    optTime: 'O(n log n)',
    optSpace: 'O(n)',
    optNotes: '`tails` length equals the LIS length (though `tails` itself is not the reconstructed subsequence).',
    complexityBreakdown: [
      'DP Time: O(n^2); Patience Sorting Time: O(n log n).',
      'Space: O(n) for `dp` or `tails`.'
    ],
    tips: [
      '`tails` gives the exact *length* of the LIS, not the actual subsequence elements; if asked to reconstruct the sequence, track parent pointers.',
      'Box Stacking and Russian Doll Envelopes reduce directly to LIS after sorting dimensions.'
    ],
    visualizer: 'dp-table',
    pointerNames: ['idx'],
    primaryVars: ['nums', 'tails'],
    debugCode: `import bisect

def length_of_lis(nums):
    tails = []
    for x in nums:
        idx = bisect.bisect_left(tails, x)
        if idx == len(tails):
            tails.append(x)
        else:
            tails[idx] = x
    return len(tails)

print(length_of_lis([10, 9, 2, 5, 3, 7, 101, 18]))`,
    testCases: [
      { id: '1', name: 'Classic array', inputDisplay: '[10,9,2,5,3,7,101,18]', pythonCall: 'length_of_lis([10, 9, 2, 5, 3, 7, 101, 18])', expectedPython: '4' },
      { id: '2', name: 'All equal', inputDisplay: '[7,7,7,7]', pythonCall: 'length_of_lis([7, 7, 7, 7])', expectedPython: '1', isHidden: true },
    ],
  }),

  makeGuideLesson({
    id: 'g-sequences',
    order: 81,
    category: M12,
    difficultyTag: 'Medium',
    title: 'Sequences',
    tagline: 'Align two sequences with 2D DP tables (Longest Common Subsequence).',
    prompt: 'Return the length of the Longest Common Subsequence (LCS) shared between strings `text1` and `text2`.',
    constraints: ['1 <= len(text1), len(text2) <= 1000'],
    starterCode: `def longest_common_subsequence(text1: str, text2: str) -> int:
    pass
`,
    defaultCustomInput: 'print(longest_common_subsequence("abcde", "ace"))',
    entryFunction: 'longest_common_subsequence',
    explanation: [
      'String-alignment DP compares prefixes `text1[:i]` and `text2[:j]` in a `(m + 1) x (n + 1)` grid `dp[i][j]`.',
      'If characters match (`text1[i-1] == text2[j-1]`), both advance diagonally: `dp[i][j] = 1 + dp[i-1][j-1]`.',
      'Otherwise skip one character from either string and keep the best: `dp[i][j] = max(dp[i-1][j], dp[i][j-1])`.'
    ],
    syntax: [
      {
        title: 'Two-String Prefix Alignment DP',
        code: `dp = [[0] * (n + 1) for _ in range(m + 1)]\nfor i in range(1, m + 1):\n    for j in range(1, n + 1):\n        if text1[i-1] == text2[j-1]: dp[i][j] = 1 + dp[i-1][j-1]\n        else: dp[i][j] = max(dp[i-1][j], dp[i][j-1])`,
        notes: 'Extra row/col 0 represents empty prefix `""`, avoiding boundary `if` checks inside the loop.'
      }
    ],
    pseudocode: `dp = (m+1) x (n+1) zeros
for i in 1..m, j in 1..n:
  if text1[i-1] == text2[j-1]: dp[i][j] = 1 + dp[i-1][j-1]
  else: dp[i][j] = max(dp[i-1][j], dp[i][j-1])
return dp[m][n]`,
    completeCode: `def longest_common_subsequence(text1: str, text2: str) -> int:
    m, n = len(text1), len(text2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if text1[i - 1] == text2[j - 1]:
                dp[i][j] = 1 + dp[i - 1][j - 1]
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]`,
    bruteCode: `def longest_common_subsequence(text1: str, text2: str) -> int:
    def dfs(i: int, j: int) -> int:
        if i == len(text1) or j == len(text2):
            return 0
        if text1[i] == text2[j]:
            return 1 + dfs(i + 1, j + 1)
        return max(dfs(i + 1, j), dfs(i, j + 1))
    return dfs(0, 0)`,
    bruteTime: 'O(2^(m+n))',
    bruteSpace: 'O(m + n)',
    bruteNotes: 'Unmemoized two-pointer recursion.',
    optCode: `def longest_common_subsequence(text1: str, text2: str) -> int:
    if len(text2) > len(text1):
        text1, text2 = text2, text1
    prev = [0] * (len(text2) + 1)
    for ch1 in text1:
        cur = [0] * (len(text2) + 1)
        for j, ch2 in enumerate(text2, 1):
            cur[j] = 1 + prev[j - 1] if ch1 == ch2 else max(prev[j], cur[j - 1])
        prev = cur
    return prev[-1]`,
    optTime: 'O(m * n)',
    optSpace: 'O(min(m, n))',
    optNotes: 'Two-row rolling compression on the shorter string.',
    complexityBreakdown: [
      'Time: O(m * n).',
      'Space: O(min(m, n)) compressed, O(m * n) full 2D table.'
    ],
    tips: [
      'Longest Palindromic Subsequence of `s` is literally `LCS(s, s[::-1])`!',
      'Using a `(m+1) x (n+1)` table padded with row 0 and col 0 makes the recurrence uniform.'
    ],
    visualizer: 'dp-table',
    pointerNames: ['i', 'j'],
    primaryVars: ['dp'],
    debugCode: `def longest_common_subsequence(text1, text2):
    m, n = len(text1), len(text2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if text1[i - 1] == text2[j - 1]:
                dp[i][j] = 1 + dp[i - 1][j - 1]
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp[m][n]

print(longest_common_subsequence("abcde", "ace"))`,
    testCases: [
      { id: '1', name: 'abcde vs ace', inputDisplay: '"abcde", "ace"', pythonCall: 'longest_common_subsequence("abcde", "ace")', expectedPython: '3' },
      { id: '2', name: 'No match', inputDisplay: '"abc", "def"', pythonCall: 'longest_common_subsequence("abc", "def")', expectedPython: '0', isHidden: true },
    ],
  }),

  makeGuideLesson({
    id: 'g-edit-distance',
    order: 82,
    category: M12,
    difficultyTag: 'Hard',
    title: 'Edit Distance',
    tagline: 'Compute minimum insertions, deletions, and replacements between two strings (Levenshtein DP).',
    prompt: 'Return the minimum number of operations (insert, delete, or replace one character) required to convert `word1` into `word2`.',
    constraints: ['0 <= len(word1), len(word2) <= 500'],
    starterCode: `def min_distance(word1: str, word2: str) -> int:
    pass
`,
    defaultCustomInput: 'print(min_distance("horse", "ros"))',
    entryFunction: 'min_distance',
    explanation: [
      'Let `dp[i][j]` be the minimum edits to convert `word1[:i]` into `word2[:j]`.',
      'Base cases: `dp[i][0] = i` (delete all `i` characters) and `dp[0][j] = j` (insert all `j` characters).',
      'If `word1[i-1] == word2[j-1]`, no operation is needed: `dp[i][j] = dp[i-1][j-1]`. Otherwise pay 1 edit and take `min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])` (delete, insert, replace).'
    ],
    syntax: [
      {
        title: 'Levenshtein Recurrence',
        code: `if word1[i - 1] == word2[j - 1]:\n    dp[i][j] = dp[i - 1][j - 1]\nelse:\n    dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])`,
        notes: 'Top (`i-1, j`) = delete from word1; Left (`i, j-1`) = insert into word1; Diagonal (`i-1, j-1`) = replace.'
      }
    ],
    pseudocode: `init dp[i][0] = i, dp[0][j] = j
for i in 1..m, j in 1..n:
  if word1[i-1] == word2[j-1]: dp[i][j] = dp[i-1][j-1]
  else: dp[i][j] = 1 + min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])
return dp[m][n]`,
    completeCode: `def min_distance(word1: str, word2: str) -> int:
    m, n = len(word1), len(word2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = i
    for j in range(n + 1):
        dp[0][j] = j
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if word1[i - 1] == word2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    return dp[m][n]`,
    bruteCode: `def min_distance(word1: str, word2: str) -> int:
    def dfs(i: int, j: int) -> int:
        if i == 0: return j
        if j == 0: return i
        if word1[i - 1] == word2[j - 1]:
            return dfs(i - 1, j - 1)
        return 1 + min(dfs(i - 1, j), dfs(i, j - 1), dfs(i - 1, j - 1))
    return dfs(len(word1), len(word2))`,
    bruteTime: 'O(3^(m+n))',
    bruteSpace: 'O(m + n)',
    bruteNotes: 'Unmemoized 3-way recursion.',
    optCode: `def min_distance(word1: str, word2: str) -> int:
    m, n = len(word1), len(word2)
    prev = list(range(n + 1))
    for i in range(1, m + 1):
        cur = [i] + [0] * n
        for j in range(1, n + 1):
            if word1[i - 1] == word2[j - 1]:
                cur[j] = prev[j - 1]
            else:
                cur[j] = 1 + min(prev[j], cur[j - 1], prev[j - 1])
        prev = cur
    return prev[n]`,
    optTime: 'O(m * n)',
    optSpace: 'O(n)',
    optNotes: 'Space-compressed 1D row rolling DP.',
    complexityBreakdown: [
      'Time: O(m * n).',
      'Space: O(n) with two rows, O(m * n) with full table.'
    ],
    tips: [
      'Remember both empty-string base axes: `dp[i][0] = i` AND `dp[0][j] = j`.',
      'Used inside spellcheckers, fuzzy search, and DNA sequence alignment.'
    ],
    visualizer: 'dp-table',
    pointerNames: ['i', 'j'],
    primaryVars: ['dp'],
    debugCode: `def min_distance(word1, word2):
    m, n = len(word1), len(word2)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1): dp[i][0] = i
    for j in range(n + 1): dp[0][j] = j
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if word1[i - 1] == word2[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]
            else:
                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])
    return dp[m][n]

print(min_distance("horse", "ros"))`,
    testCases: [
      { id: '1', name: 'horse -> ros', inputDisplay: '"horse", "ros"', pythonCall: 'min_distance("horse", "ros")', expectedPython: '3' },
      { id: '2', name: 'intention -> execution', inputDisplay: '"intention", "execution"', pythonCall: 'min_distance("intention", "execution")', expectedPython: '5', isHidden: true },
    ],
  }),

  // ==================== 13. BIT MANIPULATION (3) ====================
  makeGuideLesson({
    id: 'g-bits-masks',
    order: 83,
    category: M13,
    difficultyTag: 'Easy',
    title: 'Bits & Masks',
    tagline: 'Test, set, clear, and toggle individual bits in O(1) using shifts and masks.',
    prompt: 'Write a function returning `[count_set_bits(n), is_kth_bit_set(n, k), set_kth_bit(n, k)]` (returned as `[int, int, int]` where booleans are `1` or `0`) for non-negative integer `n` and 0-indexed bit position `k`.',
    constraints: ['0 <= n <= 2^31 - 1', '0 <= k < 31'],
    starterCode: `def bit_ops(n: int, k: int) -> list[int]:
    pass
`,
    defaultCustomInput: 'print(bit_ops(13, 1))',
    entryFunction: 'bit_ops',
    explanation: [
      'A mask `1 << k` puts a single `1` bit at position `k` (`k = 0` is the least-significant bit).',
      'Four essential operations: Test `(n >> k) & 1`, Set `n | (1 << k)`, Clear `n & ~(1 << k)`, and Toggle `n ^ (1 << k)`.',
      'Python integers have arbitrary precision (unlike 32-bit C/Java ints), so use `& 0xFFFFFFFF` whenever simulating fixed 32-bit two\'s complement wraparound.'
    ],
    syntax: [
      {
        title: 'Four Core Bitmask Expressions',
        code: `test   = (n >> k) & 1\nset_b  = n | (1 << k)\nclear  = n & ~(1 << k)\ntoggle = n ^ (1 << k)`,
        notes: 'In Python 3.10+, `n.bit_count()` counts 1-bits in C speed!'
      }
    ],
    pseudocode: `ones = n.bit_count()
is_set = (n >> k) & 1
with_set = n | (1 << k)
return [ones, is_set, with_set]`,
    completeCode: `def bit_ops(n: int, k: int) -> list[int]:
    ones = bin(n).count('1')
    is_set = (n >> k) & 1
    with_set = n | (1 << k)
    return [ones, is_set, with_set]`,
    bruteCode: `def bit_ops(n: int, k: int) -> list[int]:
    bits = bin(n)[2:].zfill(max(32, k + 1))
    ones = sum(1 for ch in bits if ch == '1')
    is_set = int(bits[-1 - k])
    with_set = int(bits[:-1 - k] + '1' + (bits[-k:] if k > 0 else ''), 2) if k < len(bits) else (n | (1 << k))
    return [ones, is_set, with_set]`,
    bruteTime: 'O(log n)',
    bruteSpace: 'O(log n)',
    bruteNotes: 'String conversion allocates temporary binary text.',
    optCode: `def bit_ops(n: int, k: int) -> list[int]:
    return [n.bit_count() if hasattr(n, 'bit_count') else bin(n).count('1'), (n >> k) & 1, n | (1 << k)]`,
    optTime: 'O(1) for fixed-width ints',
    optSpace: 'O(1)',
    optNotes: 'Direct bitwise shifts and mask ORs avoid string allocation.',
    complexityBreakdown: [
      'Time: O(1) machine bit operations (O(w) for w-bit arbitrary integers).',
      'Space: O(1).'
    ],
    tips: [
      '`bin(13)` is `"0b1101"`, and `f"{13:08b}"` pads to `"00001101"` for crisp binary debugging.',
      'Operator precedence trap: bitwise `&` and `|` have LOWER precedence than `==`, so always write `(n & mask) == 0`, not `n & mask == 0`!'
    ],
    visualizer: 'bits',
    pointerNames: ['k'],
    primaryVars: ['n'],
    debugCode: `def bit_ops(n, k):
    ones = bin(n).count('1')
    is_set = (n >> k) & 1
    with_set = n | (1 << k)
    return [ones, is_set, with_set]

print(bit_ops(13, 1))`,
    testCases: [
      { id: '1', name: '13 (1101b), k=1', inputDisplay: 'n=13, k=1', pythonCall: 'bit_ops(13, 1)', expectedPython: '[3, 0, 15]' },
      { id: '2', name: '10 (1010b), k=3', inputDisplay: 'n=10, k=3', pythonCall: 'bit_ops(10, 3)', expectedPython: '[2, 1, 10]', isHidden: true },
    ],
  }),

  makeGuideLesson({
    id: 'g-bit-tricks',
    order: 84,
    category: M13,
    difficultyTag: 'Medium',
    title: 'Bit Tricks',
    tagline: 'Apply XOR self-cancellation, Brian Kernighan n & (n - 1), and lowbit extraction.',
    prompt: 'Given `nums` where every element appears twice except for one unique element, return that single unique element (`Single Number`) in O(n) time and O(1) space.',
    constraints: ['1 <= len(nums) <= 3 * 10^4'],
    starterCode: `def single_number(nums: list[int]) -> int:
    pass
`,
    defaultCustomInput: 'print(single_number([4, 1, 2, 1, 2]))',
    entryFunction: 'single_number',
    explanation: [
      'XOR (`^`) obeys two magical laws: `x ^ x == 0` (pairs cancel completely) and `x ^ 0 == x` (order doesn\'t matter because XOR is commutative & associative).',
      'XORing every number in `nums` cancels every duplicate pair and leaves only the single odd-one-out in `O(1)` space!',
      'Two other powerhouse bit tricks: `n & (n - 1)` clears the lowest set bit (`(n > 0) and (n & (n - 1)) == 0` checks powers of 2!), and `n & -n` isolates the lowest set bit.'
    ],
    syntax: [
      {
        title: 'Classic Bit Tricks Cheat Sheet',
        code: `is_pow2 = n > 0 and (n & (n - 1)) == 0\nclear_lowest = n & (n - 1)\nisolate_lowest = n & -n\nxor_all = 0\nfor x in nums: xor_all ^= x`,
        notes: 'Every single pair cancels under XOR.'
      }
    ],
    pseudocode: `ans = 0
for x in nums:
  ans = ans ^ x
return ans`,
    completeCode: `def single_number(nums: list[int]) -> int:
    ans = 0
    for x in nums:
        ans ^= x
    return ans`,
    bruteCode: `from collections import Counter

def single_number(nums: list[int]) -> int:
    counts = Counter(nums)
    for k, v in counts.items():
        if v == 1:
            return k
    return -1`,
    bruteTime: 'O(n)',
    bruteSpace: 'O(n)',
    bruteNotes: 'Frequency map uses linear extra memory.',
    optCode: `from functools import reduce
from operator import xor

def single_number(nums: list[int]) -> int:
    return reduce(xor, nums, 0)`,
    optTime: 'O(n)',
    optSpace: 'O(1)',
    optNotes: 'Single register accumulator with zero extra memory.',
    complexityBreakdown: [
      'Time: O(n) single pass.',
      'Space: O(1).'
    ],
    tips: [
      'Brian Kernighan popcount loops only once per `1` bit (`while n: n &= n - 1; count += 1`), not 32 times.',
      'Fenwick / Binary Indexed Trees rely directly on `i += i & -i` and `i -= i & -i`.'
    ],
    visualizer: 'bits',
    pointerNames: ['x'],
    primaryVars: ['nums', 'ans'],
    debugCode: `def single_number(nums):
    ans = 0
    for x in nums:
        ans ^= x
    return ans

print(single_number([4, 1, 2, 1, 2]))`,
    testCases: [
      { id: '1', name: 'Mixed pairs', inputDisplay: '[4, 1, 2, 1, 2]', pythonCall: 'single_number([4, 1, 2, 1, 2])', expectedPython: '4' },
      { id: '2', name: 'Negative values', inputDisplay: '[-1, 5, 5]', pythonCall: 'single_number([-1, 5, 5])', expectedPython: '-1', isHidden: true },
    ],
  }),

  makeGuideLesson({
    id: 'g-bitsets',
    order: 85,
    category: M13,
    difficultyTag: 'Medium',
    title: 'Bitsets',
    tagline: 'Pack booleanDP or set membership into arbitrary-precision Python ints for bit-parallel speedups.',
    prompt: 'Given positive integers `nums` and `target`, return `True` if a subset of `nums` sums to `target`, using a Python integer bitset (`Subset Sum`).',
    constraints: ['1 <= len(nums) <= 200', '1 <= sum(nums) <= 10^4'],
    starterCode: `def subset_sum_bitset(nums: list[int], target: int) -> bool:
    pass
`,
    defaultCustomInput: 'print(subset_sum_bitset([1, 5, 11, 5], 11))',
    entryFunction: 'subset_sum_bitset',
    explanation: [
      'Because Python `int` grows dynamically to any number of bits, a single integer `bits` acts as an `O(1)`-word-parallel boolean array (a Bitset)!',
      'Bit `s` of `bits` is `1` iff sum `s` is achievable. Starting with `bits = 1` (sum `0` achievable), processing number `x` shifts every achievable sum up by `x` in ONE operation: `bits |= bits << x`!',
      'At the end, simply check `(bits >> target) & 1 == 1`. This crushes a `for` loop in speed and clarity!'
    ],
    syntax: [
      {
        title: 'Python Big-Int Bitset DP',
        code: `bits = 1\nfor x in nums:\n    bits |= bits << x\nreturn bool((bits >> target) & 1)`,
        notes: 'Mask with `& ((1 << (target + 1)) - 1)` if `sum(nums)` is huge while `target` is small.'
      }
    ],
    pseudocode: `bits = 1
mask = (1 << (target + 1)) - 1
for x in nums:
  bits = (bits | (bits << x)) & mask
return ((bits >> target) & 1) == 1`,
    completeCode: `def subset_sum_bitset(nums: list[int], target: int) -> bool:
    bits = 1
    mask = (1 << (target + 1)) - 1
    for x in nums:
        bits = (bits | (bits << x)) & mask
    return bool((bits >> target) & 1)`,
    bruteCode: `def subset_sum_bitset(nums: list[int], target: int) -> bool:
    dp = [False] * (target + 1)
    dp[0] = True
    for x in nums:
        for s in range(target, x - 1, -1):
            if dp[s - x]:
                dp[s] = True
    return dp[target]`,
    bruteTime: 'O(n * target) Python loops',
    bruteSpace: 'O(target)',
    bruteNotes: 'Explicit boolean array 0/1 Knapsack loop.',
    optCode: `def subset_sum_bitset(nums: list[int], target: int) -> bool:
    bits = 1
    mask = (1 << (target + 1)) - 1
    for x in nums:
        bits = (bits | (bits << x)) & mask
    return bool((bits >> target) & 1)`,
    optTime: 'O(n * target / w) in C big-int ops',
    optSpace: 'O(target / 8) bytes',
    optNotes: 'Shifts 30/64 bits per CPU word inside CPython/Pyodide.',
    complexityBreakdown: [
      'Time: O(n * target / w) bit-parallel C word operations.',
      'Space: O(target) bits.'
    ],
    tips: [
      'Pruning with `& mask` (`(1 << (target + 1)) - 1`) stops `bits` from growing past `target`.',
      'Bitsets also speed up Partition Equal Subset Sum (`target = total // 2`) and small-universe graph reachability!'
    ],
    visualizer: 'bits',
    pointerNames: ['x'],
    primaryVars: ['bits'],
    debugCode: `def subset_sum_bitset(nums, target):
    bits = 1
    mask = (1 << (target + 1)) - 1
    for x in nums:
        bits = (bits | (bits << x)) & mask
    return bool((bits >> target) & 1)

print(subset_sum_bitset([1, 5, 11, 5], 11))`,
    testCases: [
      { id: '1', name: 'Partitionable', inputDisplay: '[1,5,11,5], 11', pythonCall: 'subset_sum_bitset([1, 5, 11, 5], 11)', expectedPython: 'True' },
      { id: '2', name: 'Unreachable', inputDisplay: '[1,2,5], 4', pythonCall: 'subset_sum_bitset([1, 2, 5], 4)', expectedPython: 'False', isHidden: true },
    ],
  }),

  // ==================== 14. HARD PROBLEMS (1) ====================
  makeGuideLesson({
    id: 'g-p-vs-np',
    order: 86,
    category: M14,
    difficultyTag: 'Hard',
    title: 'P vs NP',
    tagline: 'Contrast polynomial-time verification (NP) with exponential search on NP-complete problems like 3-SAT.',
    prompt: 'Given `n` boolean variables (`0..n-1`) and `clauses` (each a list of signed 1-based literals, where `k > 0` requires `var[k-1] == True` and `k < 0` requires `var[-k-1] == False`), return `True` if there exists a truth assignment satisfying ALL clauses (`Boolean Satisfiability / SAT`).',
    constraints: ['1 <= n <= 16', '1 <= len(clauses) <= 64'],
    starterCode: `def can_satisfy(n: int, clauses: list[list[int]]) -> bool:
    pass
`,
    defaultCustomInput: 'print(can_satisfy(3, [[1, 2], [-1, 3], [-2, -3]]))',
    entryFunction: 'can_satisfy',
    explanation: [
      '**Class P** contains problems solvable in polynomial time (`O(n^k)`), such as sorting, Dijkstra, or 2-SAT. **Class NP** contains problems whose candidate solution can be *verified* in polynomial time.',
      'Checking whether a candidate truth assignment satisfies every clause takes `O(clauses)` — fast (`P`)! Finding a valid assignment for 3-SAT from scratch, however, has no known polynomial algorithm and is **NP-complete**.',
      'In practice, we solve small/medium NP-complete instances cleanly in Python using **Backtracking with early clause pruning** (stopping the moment any clause already has all its literals set to `False`).'
    ],
    syntax: [
      {
        title: 'Polynomial Verifier vs Exponential Solver',
        code: `# Verifier: O(total literals) -> in P!\ndef verify(assign: list[bool], clauses: list[list[int]]) -> bool:\n    return all(\n        any(assign[abs(lit) - 1] == (lit > 0) for lit in cl)\n        for cl in clauses\n    )`,
        notes: 'Verifying a witness is linear; finding one is exponential unless P = NP!'
      }
    ],
    pseudocode: `dfs(idx, assign):
  if any clause is already falsified by assign[:idx]: return False
  if idx == n: return all clauses satisfied
  return dfs(idx + 1, assign + [True]) or dfs(idx + 1, assign + [False])`,
    completeCode: `def can_satisfy(n: int, clauses: list[list[int]]) -> bool:
    assign: list[bool | None] = [None] * n

    def clauses_still_possible() -> bool:
        for cl in clauses:
            possible = False
            for lit in cl:
                val = assign[abs(lit) - 1]
                if val is None or val == (lit > 0):
                    possible = True
                    break
            if not possible:
                return False
        return True

    def dfs(idx: int) -> bool:
        if not clauses_still_possible():
            return False
        if idx == n:
            return True
        for b in (True, False):
            assign[idx] = b
            if dfs(idx + 1):
                return True
        assign[idx] = None
        return False

    return dfs(0)`,
    bruteCode: `def can_satisfy(n: int, clauses: list[list[int]]) -> bool:
    for mask in range(1 << n):
        ok = True
        for cl in clauses:
            if not any((((mask >> (abs(lit) - 1)) & 1) == 1) == (lit > 0) for lit in cl):
                ok = False
                break
        if ok:
            return True
    return False`,
    bruteTime: 'O(2^n * len(clauses))',
    bruteSpace: 'O(1)',
    bruteNotes: 'Exhaustively tests all `2^n` truth-table bitmasks without early pruning.',
    optCode: `def can_satisfy(n: int, clauses: list[list[int]]) -> bool:
    assign: list[bool | None] = [None] * n

    def possible() -> bool:
        for cl in clauses:
            if all(assign[abs(l) - 1] is not None and assign[abs(l) - 1] != (l > 0) for l in cl):
                return False
        return True

    def dfs(i: int) -> bool:
        if not possible():
            return False
        if i == n:
            return True
        for b in (True, False):
            assign[i] = b
            if dfs(i + 1):
                return True
        assign[i] = None
        return False

    return dfs(0)`,
    optTime: 'O(2^n * len(clauses)) worst-case, fast with pruning',
    optSpace: 'O(n)',
    optNotes: 'Backtracking with unit-conflict pruning cuts dead branches immediately (DPLL foundation).',
    complexityBreakdown: [
      'Verification Time: O(L) where L is total literals (polynomial -> NP).',
      'Worst-case Solver Time: O(2^n * L) (NP-complete; pruning makes realistic inputs vastly faster).'
    ],
    tips: [
      'When an interviewer hands you an NP-hard problem (TSP, 3-SAT, Subset Sum, Clique, Graph Coloring), immediately check constraints: small `n <= 20` signals Backtracking / Bitmask DP; bounded values signal Pseudo-polynomial DP or approximation/heuristics.',
      '2-SAT IS in `P` (`O(V + E)` via Strongly Connected Components!), whereas 3-SAT is NP-complete.'
    ],
    visualizer: 'recursion',
    pointerNames: ['idx'],
    primaryVars: ['assign'],
    debugCode: `def can_satisfy(n, clauses):
    assign = [None] * n
    def possible():
        for cl in clauses:
            if all(assign[abs(l) - 1] is not None and assign[abs(l) - 1] != (l > 0) for l in cl):
                return False
        return True
    def dfs(i):
        if not possible():
            return False
        if i == n:
            return True
        for b in (True, False):
            assign[i] = b
            if dfs(i + 1):
                return True
        assign[i] = None
        return False
    return dfs(0)

print(can_satisfy(3, [[1, 2], [-1, 3], [-2, -3]]))`,
    testCases: [
      { id: '1', name: 'Satisfiable 3-var formula', inputDisplay: 'n=3, [[1,2],[-1,3],[-2,-3]]', pythonCall: 'can_satisfy(3, [[1, 2], [-1, 3], [-2, -3]])', expectedPython: 'True' },
      { id: '2', name: 'Contradiction (x AND NOT x)', inputDisplay: 'n=1, [[1],[-1]]', pythonCall: 'can_satisfy(1, [[1], [-1]])', expectedPython: 'False', isHidden: true },
    ],
  }),
];
