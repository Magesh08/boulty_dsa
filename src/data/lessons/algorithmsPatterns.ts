import type { DsaLesson } from '../../types/dsa';

export const algorithmsPatternsLessons: DsaLesson[] = [
  {
    id: 'recursion-backtracking',
    order: 12,
    title: 'Recursion & Backtracking',
    shortTitle: 'Recursion & Backtracking',
    category: 'Algorithms & Patterns',
    difficulty: 'Intermediate',
    tagline: 'Explore decision trees systematically with choose -> explore -> unchoose, and copy mutable paths safely.',
    beginnerExplanation: [
      'Recursion solves a problem by breaking it into smaller subproblems of the same shape, guarded by a **base case** that stops the call stack from growing forever.',
      '**Backtracking** builds solutions step-by-step on a shared mutable `path` list: **choose** an element (`path.append(x)`), **explore** deeper recursively (`dfs(i + 1)`), and **unchoose** (`path.pop()`) so the same list can be reused for the next branch.',
      'Crucial Python rule: when recording a valid `path` into `result`, always append a **copy** (`result.append(path.copy())` or `path[:]`)! Appending `path` directly stores a reference that will be mutated to `[]` as backtracking pops everything off.'
    ],
    syntaxAndBuiltins: [
      {
        title: 'Choose / Explore / Unchoose Template',
        code: `res = []
path = []
def backtrack(i):
    if i == len(nums):
        res.append(path[:])      # MUST copy! path.copy() or list(path)
        return
    # Choice 1: include nums[i]
    path.append(nums[i])
    backtrack(i + 1)
    path.pop()                  # Undo choice before next branch
    # Choice 2: skip nums[i]
    backtrack(i + 1)`,
        notes: 'You can inspect `sys.getrecursionlimit()` (default 1000 in Python) and raise it with `sys.setrecursionlimit(10**5)` for deep inputs if needed.'
      }
    ],
    pseudocode: `function subsets(nums):
    res <- []
    path <- []
    function dfs(idx):
        if idx == len(nums):
            res.append(copy(path))
            return
        path.append(nums[idx])
        dfs(idx + 1)
        path.pop()
        dfs(idx + 1)
    dfs(0)
    return res`,
    problemTitle: 'Subsets (Power Set)',
    problemPrompt:
      'Given a list of unique integers `nums`, return all possible subsets (the power set). The solution must not contain duplicate subsets.',
    constraints: [
      '1 <= len(nums) <= 10',
      '-10 <= nums[i] <= 10',
      'All integers in nums are unique.'
    ],
    starterCode: `def subsets(nums: list[int]) -> list[list[int]]:
    """
    Return all subsets (the power set) of unique integers nums.
    """
    # Write your Python solution here
    pass
`,
    defaultCustomInput: 'print(subsets([1, 2, 3]))',
    entryFunction: 'subsets',
    completeImplementation: {
      title: 'Recursive Backtracking (Choose / Unchoose)',
      explanation:
        'At index `i`, branches on either including `nums[i]` in `path` or skipping it, copying `path[:]` at leaf index `len(nums)`.',
      timeComplexity: 'O(n * 2^n)',
      spaceComplexity: 'O(n)',
      code: `def subsets(nums: list[int]) -> list[list[int]]:
    res: list[list[int]] = []
    path: list[int] = []

    def dfs(i: int) -> None:
        if i == len(nums):
            res.append(path.copy())
            return
        # Include nums[i]
        path.append(nums[i])
        dfs(i + 1)
        path.pop()
        # Exclude nums[i]
        dfs(i + 1)

    dfs(0)
    return res`
    },
    bruteForceSolution: {
      title: 'Iterative Cascading / Bitmask Enumeration',
      explanation:
        'Starts with `[[]]` and for each number `num`, duplicates existing subsets with `num` appended (`res += [curr + [num] for curr in res]`).',
      timeComplexity: 'O(n * 2^n)',
      spaceComplexity: 'O(n * 2^n)',
      code: `def subsets(nums: list[int]) -> list[list[int]]:
    res = [[]]
    for num in nums:
        res += [curr + [num] for curr in res]
    return res`
    },
    optimizedSolution: {
      title: 'Optimized (In-Place Backtracking with Pruning Template)',
      explanation:
        'Uses a single shared `path` list and only copies at each valid state, keeping auxiliary working memory to O(n) call stack depth.',
      timeComplexity: 'O(n * 2^n)',
      spaceComplexity: 'O(n)',
      code: `def subsets(nums: list[int]) -> list[list[int]]:
    res = []
    path = []
    def backtrack(start):
        res.append(path[:])
        for j in range(start, len(nums)):
            path.append(nums[j])
            backtrack(j + 1)
            path.pop()
    backtrack(0)
    return res`
    },
    complexityAnalysis: {
      time: 'O(n * 2^n)',
      space: 'O(n)',
      breakdown: [
        'There are `2^n` subsets and copying each subset takes up to O(n) -> O(n * 2^n) total time.',
        'Ignoring the output list, `path` and the recursion call stack reach depth `n` -> O(n) auxiliary space.'
      ]
    },
    interviewTips: [
      'Always say out loud: "I’m appending `path.copy()` (or `path[:]`), not `path`, because Python passes list references!"',
      'Watch out for **mutable default arguments** like `def dfs(i, path=[]):` — Python evaluates default arguments ONCE at function definition time, sharing `path` across calls! Always default to `None` or use an enclosing variable.',
      'For inputs with duplicates (Subsets II), `nums.sort()` first and skip `if j > start and nums[j] == nums[j - 1]: continue`.'
    ],
    interactiveDebug: {
      title: 'Backtracking Call Stack & Recursion Depth Trace',
      description: 'Step through recursive `dfs` calls, watch `recursionDepth` rise and fall, and see `path.append` / `path.pop` update `res`.',
      visualizer: 'recursion',
      pointerNames: ['i'],
      primaryVars: ['path', 'res'],
      code: `def subsets(nums):
    res = []
    path = []
    def dfs(i):
        if i == len(nums):
            res.append(path.copy())
            return
        path.append(nums[i])
        dfs(i + 1)
        path.pop()
        dfs(i + 1)
    dfs(0)
    return res

ans = subsets([1, 2])
print("Subsets:", ans)`
    },
    testCases: [
      {
        id: 'rb-1',
        name: 'Three elements',
        inputDisplay: 'nums = [1, 2, 3]',
        pythonCall: 'sorted(subsets([1, 2, 3]))',
        expectedPython: 'sorted([[], [1], [2], [1, 2], [3], [1, 3], [2, 3], [1, 2, 3]])'
      },
      {
        id: 'rb-2',
        name: 'Single element',
        inputDisplay: 'nums = [0]',
        pythonCall: 'sorted(subsets([0]))',
        expectedPython: '[[], [0]]'
      },
      {
        id: 'rb-3',
        name: 'Two negative elements',
        inputDisplay: 'nums = [-1, 2]',
        pythonCall: 'sorted(subsets([-1, 2]))',
        expectedPython: 'sorted([[], [-1], [2], [-1, 2]])'
      },
      {
        id: 'rb-4',
        name: 'Empty input list (Hidden)',
        inputDisplay: 'nums = []',
        pythonCall: 'subsets([])',
        expectedPython: '[[]]',
        isHidden: true
      }
    ]
  },

  {
    id: 'sorting-searching',
    order: 13,
    title: 'Sorting & Binary Search (Timsort & bisect)',
    shortTitle: 'Sorting & Searching',
    category: 'Algorithms & Patterns',
    difficulty: 'Beginner',
    tagline: 'Halve the search space in O(log n) without integer overflow, and harness Python’s Timsort & bisect module.',
    beginnerExplanation: [
      'Python’s built-in `list.sort()` and `sorted()` use **Timsort** (a hybrid of Merge Sort and Insertion Sort) that runs in O(n log n) worst-case, is **stable** (preserves relative order of ties), and runs in O(n) on already-sorted arrays.',
      '**Binary Search** locates a target in a sorted list in **O(log n)** time by checking `mid = (left + right) // 2` (Python integers have arbitrary precision, so `left + right` never overflows!) and discarding half the range each step.',
      'Python’s `bisect` module provides C-implemented `bisect_left(arr, x)` (first index >= x) and `bisect_right(arr, x)` (first index > x) for sorted lists.'
    ],
    syntaxAndBuiltins: [
      {
        title: 'Python Binary Search & bisect',
        code: `import bisect

nums = [1, 3, 3, 5, 8]
idx_l = bisect.bisect_left(nums, 3)   # 1 (first 3)
idx_r = bisect.bisect_right(nums, 3)  # 3 (past last 3)

# Custom key sorting with Timsort
words = ["pear", "fig", "apple"]
words.sort(key=lambda w: (len(w), w)) # ['fig', 'pear', 'apple']`,
        notes: 'In Python, `//` is floor division (`5 // 2 == 2`), whereas `/` always returns a `float` (`5 / 2 == 2.5`). Always use `//` for indices!'
      }
    ],
    pseudocode: `function binary_search(nums, target):
    left <- 0
    right <- len(nums) - 1
    while left <= right:
        mid <- (left + right) // 2
        if nums[mid] == target:
            return mid
        elif nums[mid] < target:
            left <- mid + 1
        else:
            right <- mid - 1
    return -1`,
    problemTitle: 'Binary Search',
    problemPrompt:
      'Given a sorted list of unique integers `nums` in ascending order and an integer `target`, return the index of `target` if it exists in `nums`, or `-1` otherwise. Must run in O(log n) time.',
    constraints: [
      '1 <= len(nums) <= 10^4',
      '-10^4 < nums[i], target < 10^4',
      'All integers in nums are unique and sorted ascending.'
    ],
    starterCode: `def binary_search(nums: list[int], target: int) -> int:
    """
    Return the index of target in sorted list nums, or -1 if not found.
    """
    # Write your Python solution here
    pass
`,
    defaultCustomInput: 'print(binary_search([-1, 0, 3, 5, 9, 12], 9))',
    entryFunction: 'binary_search',
    completeImplementation: {
      title: 'Standard Closed-Interval Binary Search',
      explanation:
        'Maintains an inclusive `[left, right]` range with `while left <= right:`, checking `mid = (left + right) // 2` and narrowing by `mid + 1` or `mid - 1`.',
      timeComplexity: 'O(log n)',
      spaceComplexity: 'O(1)',
      code: `def binary_search(nums: list[int], target: int) -> int:
    left, right = 0, len(nums) - 1
    while left <= right:
        mid = (left + right) // 2
        if nums[mid] == target:
            return mid
        elif nums[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1`
    },
    bruteForceSolution: {
      title: 'Linear Scan',
      explanation: 'Checks every element from left to right using `enumerate(nums)` in O(n) time.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      code: `def binary_search(nums: list[int], target: int) -> int:
    for i, val in enumerate(nums):
        if val == target:
            return i
    return -1`
    },
    optimizedSolution: {
      title: 'Optimized (O(log n) Binary Search / bisect_left)',
      explanation:
        'Uses `bisect.bisect_left` in C speed to find the insertion point and verifies `idx < len(nums) and nums[idx] == target`.',
      timeComplexity: 'O(log n)',
      spaceComplexity: 'O(1)',
      code: `import bisect

def binary_search(nums: list[int], target: int) -> int:
    idx = bisect.bisect_left(nums, target)
    if idx < len(nums) and nums[idx] == target:
        return idx
    return -1`
    },
    complexityAnalysis: {
      time: 'O(log n)',
      space: 'O(1)',
      breakdown: [
        'Search window halves each iteration (`n -> n/2 -> n/4 -> ... -> 1`), taking at most `floor(log2(n)) + 1` steps.',
        'Uses only constant variables `left`, `right`, `mid` -> O(1) extra space.'
      ]
    },
    interviewTips: [
      'Always use `//` (integer floor division) for `mid = (left + right) // 2`; `/` produces a `float` and throws `TypeError: list indices must be integers`.',
      'Double-check loop condition (`left <= right` for inclusive `[left, right]` vs `left < right` for half-open `[left, right)`).',
      'For Binary Search on Answer (e.g., Koko Eating Bananas), check the minimum/maximum monotonic boundary with `while left < right:`.'
    ],
    interactiveDebug: {
      title: 'Binary Search Window Shrinking Trace',
      description: 'Watch `left`, `mid`, and `right` pointers narrow down `nums` in logarithmic steps.',
      visualizer: 'array',
      pointerNames: ['left', 'mid', 'right'],
      primaryVars: ['nums'],
      code: `def binary_search(nums, target):
    left = 0
    right = len(nums) - 1
    while left <= right:
        mid = (left + right) // 2
        if nums[mid] == target:
            return mid
        elif nums[mid] < target:
            left = mid + 1
        else:
            right = mid - 1
    return -1

idx = binary_search([-5, -1, 0, 3, 5, 9, 12, 18], 9)
print("Found at index:", idx)`
    },
    testCases: [
      {
        id: 'ss-1',
        name: 'Target present',
        inputDisplay: 'nums = [-1, 0, 3, 5, 9, 12], target = 9',
        pythonCall: 'binary_search([-1, 0, 3, 5, 9, 12], 9)',
        expectedPython: '4'
      },
      {
        id: 'ss-2',
        name: 'Target missing',
        inputDisplay: 'nums = [-1, 0, 3, 5, 9, 12], target = 2',
        pythonCall: 'binary_search([-1, 0, 3, 5, 9, 12], 2)',
        expectedPython: '-1'
      },
      {
        id: 'ss-3',
        name: 'Single element hit',
        inputDisplay: 'nums = [5], target = 5',
        pythonCall: 'binary_search([5], 5)',
        expectedPython: '0'
      },
      {
        id: 'ss-4',
        name: 'Target at index 0 (Hidden)',
        inputDisplay: 'nums = [2, 4, 6, 8, 10], target = 2',
        pythonCall: 'binary_search([2, 4, 6, 8, 10], 2)',
        expectedPython: '0',
        isHidden: true
      }
    ]
  },

  {
    id: 'dynamic-programming',
    order: 14,
    title: 'Dynamic Programming (Memoization & Tabulation)',
    shortTitle: 'Dynamic Programming',
    category: 'Algorithms & Patterns',
    difficulty: 'Advanced',
    tagline: 'Cache overlapping subproblems with @functools.lru_cache or bottom-up DP tables in O(1) space.',
    beginnerExplanation: [
      'Dynamic Programming (DP) turns exponential brute-force recursion into polynomial time whenever a problem has **overlapping subproblems** and **optimal substructure**.',
      'Python offers two super clean ways to write DP: **Top-Down Memoization** using `@functools.lru_cache(None)` (or `@functools.cache`) on a recursive function, and **Bottom-Up Tabulation** filling a `dp` list iteratively.',
      'In **House Robber**, at house `i` you either skip it (keeping `dp[i - 1]`) or rob it (taking `nums[i] + dp[i - 2]`). Since each state only reads the previous two values, we can compress the DP table to just two variables: `prev2, prev1` in O(1) space!'
    ],
    syntaxAndBuiltins: [
      {
        title: 'Top-Down @lru_cache vs Bottom-Up Table',
        code: `from functools import lru_cache

@lru_cache(maxsize=None)
def solve(i: int) -> int:
    if i < 0:
        return 0
    return max(solve(i - 1), nums[i] + solve(i - 2))

# Bottom-up 1D DP initialization
dp = [0] * (n + 1)`,
        notes: 'Remember: arguments to `@lru_cache` must be hashable (ints, strings, tuples — never lists!).'
      }
    ],
    pseudocode: `function rob(nums):
    prev2 <- 0
    prev1 <- 0
    for money in nums:
        curr <- max(prev1, prev2 + money)
        prev2 <- prev1
        prev1 <- curr
    return prev1`,
    problemTitle: 'House Robber',
    problemPrompt:
      'Given an integer list `nums` representing the amount of money in each house along a street, return the maximum amount of money you can rob without robbing two adjacent houses.',
    constraints: [
      '1 <= len(nums) <= 100',
      '0 <= nums[i] <= 400'
    ],
    starterCode: `def rob(nums: list[int]) -> int:
    """
    Return the maximum money you can rob without alerting adjacent houses.
    """
    # Write your Python solution here
    pass
`,
    defaultCustomInput: 'print(rob([2, 7, 9, 3, 1]))',
    entryFunction: 'rob',
    completeImplementation: {
      title: 'Bottom-Up DP Table + Space-Optimized Rolling Variables',
      explanation:
        'Computes the DP recurrence `dp[i] = max(dp[i - 1], dp[i - 2] + nums[i])` using rolling variables `prev2` and `prev1` in O(n) time and O(1) space.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      code: `def rob(nums: list[int]) -> int:
    prev2, prev1 = 0, 0
    for money in nums:
        curr = max(prev1, prev2 + money)
        prev2 = prev1
        prev1 = curr
    return prev1`
    },
    bruteForceSolution: {
      title: 'Brute Force (Unmemoized Recursion)',
      explanation:
        'Tries both rob (`i + 2`) and skip (`i + 1`) recursively without caching repeated states.',
      timeComplexity: 'O(2^n)',
      spaceComplexity: 'O(n)',
      code: `def rob(nums: list[int]) -> int:
    def dfs(i: int) -> int:
        if i >= len(nums):
            return 0
        return max(dfs(i + 1), nums[i] + dfs(i + 2))
    return dfs(0)`
    },
    optimizedSolution: {
      title: 'Optimized (O(1)-Space Bottom-Up DP)',
      explanation:
        'Replaces the O(n) `dp` table with two rolling integers (`prev2`, `prev1`) updated left-to-right.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      code: `def rob(nums: list[int]) -> int:
    prev2 = prev1 = 0
    for x in nums:
        prev2, prev1 = prev1, max(prev1, prev2 + x)
    return prev1`
    },
    complexityAnalysis: {
      time: 'O(n)',
      space: 'O(1)',
      breakdown: [
        'Iterates through `nums` once doing O(1) `max` arithmetic per house -> O(n) time.',
        'Rolling state variables `prev2, prev1` eliminate the `dp` array -> O(1) auxiliary space.'
      ]
    },
    interviewTips: [
      'Walk interviewers through the 3 steps: (1) Brute-force recurrence, (2) `@lru_cache(None)` top-down memoization, (3) Bottom-up `dp` table + space compression.',
      'For 2D DP tables, always initialize with `[[0] * cols for _ in range(rows)]`, NEVER `[[0] * cols] * rows` (which aliases every row to the same list!).',
      'Inside nested DP functions, call `solve.cache_clear()` if running multiple test cases inside the same outer scope.'
    ],
    interactiveDebug: {
      title: 'Bottom-Up DP Table Trace',
      description: 'Watch `dp[i]` fill step-by-step from subproblems `dp[i - 1]` and `dp[i - 2] + nums[i]`.',
      visualizer: 'dp-table',
      pointerNames: ['i'],
      primaryVars: ['dp', 'nums'],
      code: `def rob(nums):
    if not nums:
        return 0
    n = len(nums)
    dp = [0] * (n + 1)
    dp[1] = nums[0]
    for i in range(2, n + 1):
        skip = dp[i - 1]
        take = dp[i - 2] + nums[i - 1]
        dp[i] = max(skip, take)
    return dp[n]

best = rob([2, 7, 9, 3, 1])
print("Max loot:", best)`
    },
    testCases: [
      {
        id: 'dp-1',
        name: 'Standard street',
        inputDisplay: 'nums = [2, 7, 9, 3, 1]',
        pythonCall: 'rob([2, 7, 9, 3, 1])',
        expectedPython: '12'
      },
      {
        id: 'dp-2',
        name: 'Two non-adjacent max',
        inputDisplay: 'nums = [2, 1, 1, 2]',
        pythonCall: 'rob([2, 1, 1, 2])',
        expectedPython: '4'
      },
      {
        id: 'dp-3',
        name: 'Single house',
        inputDisplay: 'nums = [10]',
        pythonCall: 'rob([10])',
        expectedPython: '10'
      },
      {
        id: 'dp-4',
        name: 'All zeros (Hidden)',
        inputDisplay: 'nums = [0, 0, 0, 0]',
        pythonCall: 'rob([0, 0, 0, 0])',
        expectedPython: '0',
        isHidden: true
      }
    ]
  },

  {
    id: 'bit-manipulation',
    order: 15,
    title: 'Bit Manipulation (&, |, ^, <<, >>)',
    shortTitle: 'Bit Manipulation',
    category: 'Algorithms & Patterns',
    difficulty: 'Intermediate',
    tagline: 'Exploit XOR cancellation, bitmasks, and n & (n - 1) tricks for O(1)-space binary algorithms.',
    beginnerExplanation: [
      'Bitwise operators manipulate numbers directly at the binary bit level: `&` (AND), `|` (OR), `^` (XOR), `<<` (left shift = multiply by 2), and `>>` (right shift = integer divide by 2).',
      '**XOR (`^`)** has two magical properties: `x ^ x == 0` (identical pairs cancel out!) and `x ^ 0 == x`, and XOR is both commutative and associative. XOR-ing every number in an array where every element appears twice except one leaves only the **single unique number** in O(1) space!',
      'Note one important Python nuance: Python integers have **arbitrary precision** (no fixed 32-bit sign bit!). For positive numbers, `n & (n - 1)` clears the lowest set bit, and `bin(n).count("1")` (or `n.bit_count()` in Python 3.10+) counts set bits in C speed.'
    ],
    syntaxAndBuiltins: [
      {
        title: 'Essential Python Bitwise Idioms',
        code: `x = 13                          # 0b1101
is_odd = (x & 1) == 1           # Check lowest bit
bit_k = (x >> 2) & 1            # Read bit at index 2 (1)
cleared = x & (x - 1)           # Clears lowest set 1-bit -> 12 (0b1100)
popcount = x.bit_count()        # 3 (Python 3.10+ built-in!)
binary_str = format(x, "08b")   # "00001101"`,
        notes: 'In Python 3.10+, `n.bit_count()` is a fast built-in method on `int`! Also watch operator precedence: `==` binds tighter than `&`, so always write `(x & 1) == 1`.'
      }
    ],
    pseudocode: `function single_number(nums):
    acc <- 0
    for num in nums:
        acc <- acc ^ num
    return acc`,
    problemTitle: 'Single Number (XOR Cancellation)',
    problemPrompt:
      'Given a non-empty list of integers `nums` where every element appears **twice** except for one, find and return that single unique element in O(n) time and O(1) extra space.',
    constraints: [
      '1 <= len(nums) <= 3 * 10^4',
      '-3 * 10^4 <= nums[i] <= 3 * 10^4',
      'Each element appears twice except for one element which appears once.'
    ],
    starterCode: `def single_number(nums: list[int]) -> int:
    """
    Find the element that appears once while all others appear twice.
    """
    # Write your Python solution here
    pass
`,
    defaultCustomInput: 'print(single_number([4, 1, 2, 1, 2]))',
    entryFunction: 'single_number',
    completeImplementation: {
      title: 'XOR Accumulation (O(1) Space)',
      explanation:
        'Accumulates `acc ^= num` across all integers. Every duplicate pair cancels via `a ^ a == 0`, leaving only the unique number.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      code: `def single_number(nums: list[int]) -> int:
    acc = 0
    for num in nums:
        acc ^= num
    return acc`
    },
    bruteForceSolution: {
      title: 'Hash Set / Counter Frequency Check',
      explanation:
        'Counts frequencies with `collections.Counter` and returns the key with count `1`. Uses O(n) extra memory.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      code: `from collections import Counter

def single_number(nums: list[int]) -> int:
    counts = Counter(nums)
    for num, freq in counts.items():
        if freq == 1:
            return num
    return 0`
    },
    optimizedSolution: {
      title: 'Optimized (Bitwise XOR Fold)',
      explanation:
        'Achieves O(n) time and strictly O(1) extra space using bitwise XOR `^`.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      code: `def single_number(nums: list[int]) -> int:
    res = 0
    for n in nums:
        res ^= n
    return res`
    },
    complexityAnalysis: {
      time: 'O(n)',
      space: 'O(1)',
      breakdown: [
        'Performs one constant-time XOR operation per element -> O(n) time.',
        'Uses a single integer accumulator `acc` -> O(1) space.'
      ]
    },
    interviewTips: [
      'Remember Python `int` has no 32-bit overflow, so for two’s complement 32-bit problems (like adding two ints without `+`), mask with `0xFFFFFFFF`!',
      'Always parenthesize bitwise expressions like `(n & 1) == 0` because `==` and `!=` have higher precedence than `&`, `|`, `^` in Python.',
      '`n > 0 and (n & (n - 1)) == 0` tests if `n` is a power of two in O(1).'
    ],
    interactiveDebug: {
      title: 'Bitwise XOR Register Trace',
      description: 'Inspect the binary bit representation of `acc` and `num` as pairs cancel out via XOR.',
      visualizer: 'bits',
      pointerNames: ['idx'],
      primaryVars: ['acc', 'num', 'nums'],
      code: `def single_number(nums):
    acc = 0
    for idx, num in enumerate(nums):
        acc = acc ^ num
    return acc

unique = single_number([4, 1, 2, 1, 2])
print("Single number:", unique)`
    },
    testCases: [
      {
        id: 'bm-1',
        name: 'Standard array',
        inputDisplay: 'nums = [4, 1, 2, 1, 2]',
        pythonCall: 'single_number([4, 1, 2, 1, 2])',
        expectedPython: '4'
      },
      {
        id: 'bm-2',
        name: 'Single element',
        inputDisplay: 'nums = [1]',
        pythonCall: 'single_number([1])',
        expectedPython: '1'
      },
      {
        id: 'bm-3',
        name: 'Negative integers',
        inputDisplay: 'nums = [-7, 5, -7, 9, 5]',
        pythonCall: 'single_number([-7, 5, -7, 9, 5])',
        expectedPython: '9'
      },
      {
        id: 'bm-4',
        name: 'Zero as unique element (Hidden)',
        inputDisplay: 'nums = [8, 0, 8]',
        pythonCall: 'single_number([8, 0, 8])',
        expectedPython: '0',
        isHidden: true
      }
    ]
  }
];
