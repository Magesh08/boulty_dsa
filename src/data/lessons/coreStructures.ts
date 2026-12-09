import type { DsaLesson } from '../../types/dsa';

export const coreStructureLessons: DsaLesson[] = [
  {
    id: 'lists-strings',
    order: 1,
    title: 'Lists & Strings (Two Pointers)',
    shortTitle: 'Lists & Strings',
    category: 'Core Structures',
    difficulty: 'Beginner',
    tagline: 'Master Python dynamic arrays, slicing, immutability, and two-pointer scans.',
    beginnerExplanation: [
      'In Python, a `list` is a dynamic array that stores references to objects in contiguous memory. Appending to the end (`arr.append(x)`) takes amortized O(1) time, while inserting or deleting at the front (`arr.insert(0, x)` or `arr.pop(0)`) takes O(n) because every remaining element shifts.',
      'A `str` (string) in Python is an **immutable** sequence of Unicode characters. Because strings cannot be modified in-place, repeated string concatenation inside a loop (`res += ch`) can degrade to O(n²). Instead, accumulate characters in a `list` and combine them once with `"".join(chars)`.',
      'Two pointers is one of the cleanest patterns on Python lists and strings: place `left = 0` at the start and `right = len(s) - 1` at the end, then move them inward based on a condition. This solves palindrome checks, sorted pair sums, and in-place reversals in O(n) time and O(1) extra space.'
    ],
    syntaxAndBuiltins: [
      {
        title: 'List Slicing, Indexing & Comprehension',
        code: `nums = [10, 20, 30, 40, 50]
first, last = nums[0], nums[-1]     # 10, 50
sub = nums[1:4]                     # [20, 30, 40] (creates a copy)
rev = nums[::-1]                    # [50, 40, 30, 20, 10]
squares = [x * x for x in nums if x > 20]`,
        notes: 'Negative indices count from the end. Slicing creates a shallow copy in O(k) time and space.'
      },
      {
        title: 'String Immutability & Building Strings',
        code: `s = "A man, a plan, a canal: Panama"
cleaned = [ch.lower() for ch in s if ch.isalnum()]
joined = "".join(cleaned)           # O(n) total time
# s[0] = "a" -> TypeError: 'str' object does not support item assignment`,
        notes: 'Use `ch.isalnum()`, `ch.isalpha()`, `ch.isdigit()`, and `"".join(list_of_chars)` in interviews.'
      }
    ],
    pseudocode: `function is_palindrome(s):
    left <- 0
    right <- length(s) - 1
    while left < right:
        while left < right and not s[left].isalnum():
            left <- left + 1
        while left < right and not s[right].isalnum():
            right <- right - 1
        if s[left].lower() != s[right].lower():
            return False
        left <- left + 1
        right <- right - 1
    return True`,
    problemTitle: 'Valid Palindrome (Alphanumeric)',
    problemPrompt:
      'Given a Python string `s`, return `True` if it is a palindrome after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, or `False` otherwise.',
    constraints: [
      '0 <= len(s) <= 2 * 10^5',
      's consists of printable ASCII characters.',
      'Aim for O(n) time and O(1) auxiliary space using two pointers.'
    ],
    starterCode: `def is_palindrome(s: str) -> bool:
    """
    Return True if s is an alphanumeric palindrome (case-insensitive).
    """
    # Write your Python solution here
    pass
`,
    defaultCustomInput: 's = "Race a car"\nprint(is_palindrome(s))',
    entryFunction: 'is_palindrome',
    completeImplementation: {
      title: 'Complete Two-Pointer Implementation',
      explanation:
        'Uses two indices `left` and `right` moving inward, skipping punctuation with `str.isalnum()` and comparing `str.lower()` without allocating a filtered string.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      code: `def is_palindrome(s: str) -> bool:
    left, right = 0, len(s) - 1

    while left < right:
        while left < right and not s[left].isalnum():
            left += 1
        while left < right and not s[right].isalnum():
            right -= 1

        if s[left].lower() != s[right].lower():
            return False

        left += 1
        right -= 1

    return True`
    },
    bruteForceSolution: {
      title: 'Brute Force (Filter + Reverse Slice)',
      explanation:
        'Builds a cleaned lowercase string using a list comprehension and compares it to its reversed copy `cleaned[::-1]`.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      code: `def is_palindrome(s: str) -> bool:
    cleaned = [ch.lower() for ch in s if ch.isalnum()]
    return cleaned == cleaned[::-1]`
    },
    optimizedSolution: {
      title: 'Optimized (In-Place Two Pointers)',
      explanation:
        'Avoids allocating any extra list or reversed copy by advancing `left` and `right` pointers directly on `s`.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      code: `def is_palindrome(s: str) -> bool:
    left, right = 0, len(s) - 1
    while left < right:
        while left < right and not s[left].isalnum():
            left += 1
        while left < right and not s[right].isalnum():
            right -= 1
        if s[left].lower() != s[right].lower():
            return False
        left += 1
        right -= 1
    return True`
    },
    complexityAnalysis: {
      time: 'O(n)',
      space: 'O(1)',
      breakdown: [
        'Each character is visited at most once by either `left` or `right`, giving O(n) time.',
        'Only two integer index variables (`left`, `right`) are maintained, giving O(1) extra space.'
      ]
    },
    interviewTips: [
      'Always mention why `"".join(chars)` beats `res += ch` inside a loop in Python (O(n) vs O(n²) worst-case).',
      'Remember `nums[::-1]` creates a copy (O(n) space), whereas `reversed(nums)` returns a lazy O(1)-space iterator.',
      'Be careful with `list.pop(0)`: it is O(n). Use `collections.deque` whenever you pop from the left.'
    ],
    interactiveDebug: {
      title: 'Two-Pointer Palindrome Trace',
      description: 'Watch `left` and `right` converge on a Python character list while skipping non-alphanumeric characters.',
      visualizer: 'array',
      pointerNames: ['left', 'right'],
      primaryVars: ['chars'],
      code: `def is_palindrome(s):
    chars = list(s)
    left = 0
    right = len(chars) - 1
    while left < right:
        while left < right and not chars[left].isalnum():
            left += 1
        while left < right and not chars[right].isalnum():
            right -= 1
        if chars[left].lower() != chars[right].lower():
            return False
        left += 1
        right -= 1
    return True

ans = is_palindrome("A man, a plan: nam a")
print("Palindrome:", ans)`
    },
    testCases: [
      {
        id: 'ls-1',
        name: 'Classic phrase with punctuation',
        inputDisplay: 's = "A man, a plan, a canal: Panama"',
        pythonCall: 'is_palindrome("A man, a plan, a canal: Panama")',
        expectedPython: 'True'
      },
      {
        id: 'ls-2',
        name: 'Non-palindrome',
        inputDisplay: 's = "race a car"',
        pythonCall: 'is_palindrome("race a car")',
        expectedPython: 'False'
      },
      {
        id: 'ls-3',
        name: 'Empty / whitespace string',
        inputDisplay: 's = "   "',
        pythonCall: 'is_palindrome("   ")',
        expectedPython: 'True'
      },
      {
        id: 'ls-4',
        name: 'Alphanumeric mix (Hidden)',
        inputDisplay: 's = "0P"',
        pythonCall: 'is_palindrome("0P")',
        expectedPython: 'False',
        isHidden: true
      }
    ]
  },

  {
    id: 'dicts-sets',
    order: 2,
    title: 'Dictionaries & Sets (Hash Maps)',
    shortTitle: 'Dicts & Sets',
    category: 'Core Structures',
    difficulty: 'Beginner',
    tagline: 'Achieve O(1) average-case lookups, complement checks, and deduplication with Python dicts and sets.',
    beginnerExplanation: [
      'A Python `dict` is a hash table mapping **hashable** keys (like `int`, `str`, or `tuple`) to values in O(1) average time for lookup (`k in d`), insertion (`d[k] = v`), and deletion (`del d[k]`). Since Python 3.7+, dictionaries also preserve insertion order.',
      'A Python `set` is a hash table of unique keys with no values. Checking membership (`x in seen`) is O(1) average time — dramatically faster than `x in my_list`, which is O(n).',
      'Whenever a brute-force solution checks "have I seen this value before?" inside a nested loop, replacing the inner scan with a `dict` or `set` typically drops time complexity from O(n²) down to O(n).'
    ],
    syntaxAndBuiltins: [
      {
        title: 'Safe Dict Lookups & Iteration',
        code: `seen = {}
val = seen.get("apple", 0)      # Returns 0 instead of KeyError
for k, v in seen.items():       # Iterates key-value pairs in insertion order
    pass
exists = "apple" in seen        # O(1) average membership check`,
        notes: 'Prefer `in dict` over `in dict.keys()` — both are O(1), and `in dict` is more Pythonic.'
      },
      {
        title: 'Set Operations in Python',
        code: `a, b = {1, 2, 3}, {2, 3, 4}
union_set = a | b               # {1, 2, 3, 4}
inter_set = a & b               # {2, 3}
diff_set = a - b                # {1}
empty_set = set()               # Note: {} creates an empty dict, NOT a set!`,
        notes: 'Classic Python gotcha: `{}` is an empty `dict`; always write `set()` for an empty set.'
      }
    ],
    pseudocode: `function two_sum(nums, target):
    seen <- empty dict  # value -> index
    for idx, num in enumerate(nums):
        complement <- target - num
        if complement in seen:
            return [seen[complement], idx]
        seen[num] <- idx
    return []`,
    problemTitle: 'Two Sum',
    problemPrompt:
      'Given a list of integers `nums` and an integer `target`, return indices `[i, j]` of the two numbers such that `nums[i] + nums[j] == target` (`i != j`). Assume each input has exactly one valid solution.',
    constraints: [
      '2 <= len(nums) <= 10^4',
      '-10^9 <= nums[i], target <= 10^9',
      'Return the two indices in a list `[i, j]`.'
    ],
    starterCode: `def two_sum(nums: list[int], target: int) -> list[int]:
    """
    Return the indices of two numbers in nums that add up to target.
    """
    # Write your Python solution here
    pass
`,
    defaultCustomInput: 'print(two_sum([2, 7, 11, 15], 9))',
    entryFunction: 'two_sum',
    completeImplementation: {
      title: 'Single-Pass Hash Map (dict)',
      explanation:
        'Iterates once with `enumerate(nums)`. For each number, checks if `target - num` already exists in `seen` before inserting `seen[num] = i`.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      code: `def two_sum(nums: list[int], target: int) -> list[int]:
    seen: dict[int, int] = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []`
    },
    bruteForceSolution: {
      title: 'Brute Force (Nested Loops)',
      explanation: 'Checks every pair `(i, j)` with `i < j` to see if `nums[i] + nums[j] == target`.',
      timeComplexity: 'O(n²)',
      spaceComplexity: 'O(1)',
      code: `def two_sum(nums: list[int], target: int) -> list[int]:
    n = len(nums)
    for i in range(n):
        for j in range(i + 1, n):
            if nums[i] + nums[j] == target:
                return [i, j]
    return []`
    },
    optimizedSolution: {
      title: 'Optimized (One-Pass dict Lookup)',
      explanation:
        'Stores `value -> index` in a Python `dict` so finding the complement takes O(1) average time instead of an O(n) inner loop.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      code: `def two_sum(nums: list[int], target: int) -> list[int]:
    seen = {}
    for i, num in enumerate(nums):
        comp = target - num
        if comp in seen:
            return [seen[comp], i]
        seen[num] = i
    return []`
    },
    complexityAnalysis: {
      time: 'O(n)',
      space: 'O(n)',
      breakdown: [
        'We traverse `nums` once; each `dict` lookup and insertion is O(1) average.',
        'At most `n` entries are stored in `seen`, giving O(n) space.'
      ]
    },
    interviewTips: [
      'Check `if complement in seen:` BEFORE storing `seen[num] = i` so an element cannot pair with itself (e.g., `nums=[3, 3], target=6`).',
      'Only hashable types (`int`, `str`, `tuple` of hashables) can be keys in a `dict` or elements in a `set`. Lists cannot!',
      'Using `enumerate(nums)` is cleaner and less error-prone than `for i in range(len(nums))`.'
    ],
    interactiveDebug: {
      title: 'Two Sum Hash Map Trace',
      description: 'Inspect how `seen` (a Python `dict`) grows step-by-step until `complement in seen` hits.',
      visualizer: 'dict-set',
      pointerNames: ['i'],
      primaryVars: ['nums', 'seen'],
      code: `def two_sum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in seen:
            return [seen[complement], i]
        seen[num] = i
    return []

result = two_sum([3, 8, 2, 11, 7], 9)
print("Indices:", result)`
    },
    testCases: [
      {
        id: 'ds-1',
        name: 'Standard pair',
        inputDisplay: 'nums = [2, 7, 11, 15], target = 9',
        pythonCall: 'sorted(two_sum([2, 7, 11, 15], 9))',
        expectedPython: '[0, 1]'
      },
      {
        id: 'ds-2',
        name: 'Duplicate values',
        inputDisplay: 'nums = [3, 3], target = 6',
        pythonCall: 'sorted(two_sum([3, 3], 6))',
        expectedPython: '[0, 1]'
      },
      {
        id: 'ds-3',
        name: 'Negative numbers',
        inputDisplay: 'nums = [-3, 4, 3, 90], target = 0',
        pythonCall: 'sorted(two_sum([-3, 4, 3, 90], 0))',
        expectedPython: '[0, 2]'
      },
      {
        id: 'ds-4',
        name: 'Pair at end (Hidden)',
        inputDisplay: 'nums = [1, 5, 8, 12, 4], target = 16',
        pythonCall: 'sorted(two_sum([1, 5, 8, 12, 4], 16))',
        expectedPython: '[3, 4]',
        isHidden: true
      }
    ]
  },

  {
    id: 'tuples',
    order: 3,
    title: 'Tuples & Structural Unpacking',
    shortTitle: 'Tuples',
    category: 'Core Structures',
    difficulty: 'Beginner',
    tagline: 'Leverage immutable tuples for multi-key sorting, hashable coordinates, and clean tuple unpacking.',
    beginnerExplanation: [
      'A `tuple` in Python is an **ordered, immutable** sequence written with parentheses like `(1, 5)` or `(x, y)`. Once created, its elements cannot be reassigned.',
      'Because tuples are immutable (when all their elements are immutable), tuples are **hashable**! That makes them ideal as keys in a `dict` or elements in a `set` — for example, storing grid coordinates `(r, c)` in a `visited` set during BFS/DFS, or memoizing `(index, remaining)` states in dynamic programming.',
      'Python also compares tuples lexicographically (element by element) when sorting! Calling `intervals.sort(key=lambda x: (x[0], x[1]))` sorts by start first, then breaks ties by end automatically.'
    ],
    syntaxAndBuiltins: [
      {
        title: 'Tuple Creation, Unpacking & Swapping',
        code: `point = (3, 4)
x, y = point                    # Tuple unpacking
single = (42,)                  # Trailing comma required for 1-element tuple!
a, b = 10, 20
a, b = b, a                     # Pythonic swap via tuple packing/unpacking`,
        notes: 'Forgetting the comma in `(42)` evaluates to the integer `42`, not a tuple.'
      },
      {
        title: 'Tuples as Dict/Set Keys & Sort Keys',
        code: `visited = {(0, 0), (0, 1)}
if (0, 1) in visited:
    print("Already visited!")
pairs = [(2, 4), (1, 9), (1, 3)]
pairs.sort()                    # [(1, 3), (1, 9), (2, 4)]`,
        notes: 'Tuples sort lexicographically in C speed with zero custom comparator boilerplate.'
      }
    ],
    pseudocode: `function merge_intervals(intervals):
    convert each interval to tuple and sort by (start, end)
    merged <- [intervals[0]]
    for (start, end) in intervals[1:]:
        prev_start, prev_end <- merged[-1]
        if start <= prev_end:
            merged[-1] <- (prev_start, max(prev_end, end))
        else:
            merged.append((start, end))
    return merged`,
    problemTitle: 'Merge Overlapping Intervals',
    problemPrompt:
      'Given a list of intervals where each interval is a tuple `(start, end)`, merge all overlapping intervals and return a sorted list of non-overlapping `(start, end)` tuples.',
    constraints: [
      '1 <= len(intervals) <= 10^4',
      'intervals[i] is a 2-tuple (start, end) with start <= end.'
    ],
    starterCode: `def merge_intervals(intervals: list[tuple[int, int]]) -> list[tuple[int, int]]:
    """
    Merge overlapping (start, end) tuples and return sorted non-overlapping tuples.
    """
    # Write your Python solution here
    pass
`,
    defaultCustomInput: 'print(merge_intervals([(1, 3), (2, 6), (8, 10), (15, 18)]))',
    entryFunction: 'merge_intervals',
    completeImplementation: {
      title: 'Sort + Linear Tuple Merge',
      explanation:
        'Sorts the list of `(start, end)` tuples lexicographically, then unpacks `prev_start, prev_end = merged[-1]` and updates `merged[-1]` with a new immutable tuple whenever `start <= prev_end`.',
      timeComplexity: 'O(n log n)',
      spaceComplexity: 'O(n)',
      code: `def merge_intervals(intervals: list[tuple[int, int]]) -> list[tuple[int, int]]:
    if not intervals:
        return []

    sorted_iv = sorted(intervals)
    merged: list[tuple[int, int]] = [sorted_iv[0]]

    for start, end in sorted_iv[1:]:
        prev_start, prev_end = merged[-1]
        if start <= prev_end:
            merged[-1] = (prev_start, max(prev_end, end))
        else:
            merged.append((start, end))

    return merged`
    },
    bruteForceSolution: {
      title: 'Brute Force (Repeated Pairwise Merging)',
      explanation:
        'Repeatedly scans for any two overlapping intervals and merges them until no overlaps remain.',
      timeComplexity: 'O(n²)',
      spaceComplexity: 'O(n)',
      code: `def merge_intervals(intervals: list[tuple[int, int]]) -> list[tuple[int, int]]:
    items = list(intervals)
    changed = True
    while changed:
        changed = False
        next_items = []
        used = [False] * len(items)
        for i in range(len(items)):
            if used[i]:
                continue
            s1, e1 = items[i]
            for j in range(i + 1, len(items)):
                if used[j]:
                    continue
                s2, e2 = items[j]
                if max(s1, s2) <= min(e1, e2):
                    s1, e1 = min(s1, s2), max(e1, e2)
                    used[j] = True
                    changed = True
            next_items.append((s1, e1))
        items = next_items
    return sorted(items)`
    },
    optimizedSolution: {
      title: 'Optimized (Sort by Tuple Key + Single Scan)',
      explanation:
        'Sorting `(start, end)` tuples ensures any interval overlapping `merged[-1]` must appear immediately next in the scan.',
      timeComplexity: 'O(n log n)',
      spaceComplexity: 'O(n)',
      code: `def merge_intervals(intervals: list[tuple[int, int]]) -> list[tuple[int, int]]:
    if not intervals:
        return []
    ordered = sorted(intervals)
    merged = [ordered[0]]
    for start, end in ordered[1:]:
        p_start, p_end = merged[-1]
        if start <= p_end:
            merged[-1] = (p_start, max(p_end, end))
        else:
            merged.append((start, end))
    return merged`
    },
    complexityAnalysis: {
      time: 'O(n log n)',
      space: 'O(n)',
      breakdown: [
        'Sorting `n` tuples takes O(n log n) via Python Timsort.',
        'The single linear merge pass takes O(n) time and stores at most `n` tuples in `merged`.'
      ]
    },
    interviewTips: [
      'Notice how clean tuple unpacking `for start, end in ordered[1:]:` is compared to indexing `iv[0]`, `iv[1]`.',
      'Because tuples are immutable, you replace `merged[-1] = (p_start, new_end)` rather than mutating `merged[-1][1]`.',
      'Remember `sorted(intervals)` creates a new sorted list without mutating the caller’s input.'
    ],
    interactiveDebug: {
      title: 'Tuple Sorting & Interval Merge Trace',
      description: 'Trace tuple sorting, unpacking `(start, end)`, and building the `merged` list.',
      visualizer: 'array',
      pointerNames: ['idx'],
      primaryVars: ['ordered', 'merged'],
      code: `def merge_intervals(intervals):
    ordered = sorted(intervals)
    merged = [ordered[0]]
    for idx in range(1, len(ordered)):
        start, end = ordered[idx]
        p_start, p_end = merged[-1]
        if start <= p_end:
            merged[-1] = (p_start, max(p_end, end))
        else:
            merged.append((start, end))
    return merged

res = merge_intervals([(8, 10), (1, 3), (2, 6), (15, 18)])
print("Merged:", res)`
    },
    testCases: [
      {
        id: 'tp-1',
        name: 'Standard overlap',
        inputDisplay: '[(1, 3), (2, 6), (8, 10), (15, 18)]',
        pythonCall: 'merge_intervals([(1, 3), (2, 6), (8, 10), (15, 18)])',
        expectedPython: '[(1, 6), (8, 10), (15, 18)]'
      },
      {
        id: 'tp-2',
        name: 'Touching boundaries',
        inputDisplay: '[(1, 4), (4, 5)]',
        pythonCall: 'merge_intervals([(1, 4), (4, 5)])',
        expectedPython: '[(1, 5)]'
      },
      {
        id: 'tp-3',
        name: 'Unsorted nested interval',
        inputDisplay: '[(5, 7), (1, 10), (2, 3)]',
        pythonCall: 'merge_intervals([(5, 7), (1, 10), (2, 3)])',
        expectedPython: '[(1, 10)]'
      },
      {
        id: 'tp-4',
        name: 'Single interval (Hidden)',
        inputDisplay: '[(0, 0)]',
        pythonCall: 'merge_intervals([(0, 0)])',
        expectedPython: '[(0, 0)]',
        isHidden: true
      }
    ]
  },

  {
    id: 'stacks-queues',
    order: 4,
    title: 'Stacks & Queues',
    shortTitle: 'Stacks & Queues',
    category: 'Core Structures',
    difficulty: 'Beginner',
    tagline: 'Build LIFO stacks with Python lists and FIFO queues without O(n) front-removal pitfalls.',
    beginnerExplanation: [
      'A **Stack** follows **LIFO** (Last-In, First-Out). In Python, a regular `list` is already an optimal stack: `stack.append(x)` pushes onto the top in amortized O(1), `stack.pop()` pops from the top in O(1), and `stack[-1]` peeks at the top.',
      'A **Queue** follows **FIFO** (First-In, First-Out). While you *could* call `list.pop(0)`, that shifts every element left in O(n) time! For queues, Python provides `collections.deque` (or two-stack queues) for true O(1) enqueue (`append`) and dequeue (`popleft`).',
      'Stacks shine whenever you need to remember the "most recent unmatched thing" — matching brackets, undo history, expression evaluation, and monotonic stacks for next-greater-element problems.'
    ],
    syntaxAndBuiltins: [
      {
        title: 'Python List as an O(1) Stack',
        code: `stack = []
stack.append("(")               # Push: O(1) amortized
top = stack[-1]                 # Peek: O(1)
val = stack.pop()               # Pop: O(1)
is_empty = not stack            # Pythonic emptiness check`,
        notes: 'Always check `if stack:` before calling `stack.pop()` or `stack[-1]` to avoid `IndexError`.'
      },
      {
        title: 'Queue Using Two Stacks (or deque)',
        code: `from collections import deque
q = deque()
q.append("job1")                # Enqueue at rear: O(1)
first = q.popleft()             # Dequeue from front: O(1)`,
        notes: 'Avoid `list.pop(0)` in interview code — interviewers specifically watch for that O(n) trap.'
      }
    ],
    pseudocode: `function is_valid_parentheses(s):
    pairs <- {')': '(', ']': '[', '}': '{'}
    stack <- []
    for ch in s:
        if ch in pairs:
            if stack is empty or stack[-1] != pairs[ch]:
                return False
            stack.pop()
        else:
            stack.append(ch)
    return len(stack) == 0`,
    problemTitle: 'Valid Parentheses',
    problemPrompt:
      'Given a string `s` containing only `(`, `)`, `{`, `}`, `[`, and `]`, determine if the input string is valid: open brackets must be closed by the same type of brackets in the correct order.',
    constraints: [
      '1 <= len(s) <= 10^4',
      's consists only of parentheses characters "()[]{}".'
    ],
    starterCode: `def is_valid(s: str) -> bool:
    """
    Return True if all brackets in s are properly matched and nested.
    """
    # Write your Python solution here
    pass
`,
    defaultCustomInput: 'print(is_valid("{[()]}"))',
    entryFunction: 'is_valid',
    completeImplementation: {
      title: 'Stack + Closing-to-Opening Dict',
      explanation:
        'Uses a `dict` mapping each closing bracket to its matching opening bracket and a `list` stack to track unmatched openers.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      code: `def is_valid(s: str) -> bool:
    pairs = {')': '(', ']': '[', '}': '{'}
    stack: list[str] = []

    for ch in s:
        if ch in pairs:
            if not stack or stack[-1] != pairs[ch]:
                return False
            stack.pop()
        else:
            stack.append(ch)

    return not stack`
    },
    bruteForceSolution: {
      title: 'Brute Force (Repeated String Replacement)',
      explanation:
        'Repeatedly deletes adjacent `"()"`, `"[]"`, `"{}"` substrings until the string stops shrinking.',
      timeComplexity: 'O(n²)',
      spaceComplexity: 'O(n)',
      code: `def is_valid(s: str) -> bool:
    prev_len = -1
    while len(s) != prev_len:
        prev_len = len(s)
        s = s.replace("()", "").replace("[]", "").replace("{}", "")
    return s == ""`
    },
    optimizedSolution: {
      title: 'Optimized (Single-Pass Stack)',
      explanation:
        'Each character is pushed and popped at most once on the Python `list` stack in O(n) total time.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      code: `def is_valid(s: str) -> bool:
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for ch in s:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)
    return not stack`
    },
    complexityAnalysis: {
      time: 'O(n)',
      space: 'O(n)',
      breakdown: [
        'Each bracket is pushed onto `stack` at most once and popped at most once -> O(n) time.',
        'In the worst case (all opening brackets `"(((("`), `stack` holds `n` characters -> O(n) space.'
      ]
    },
    interviewTips: [
      'Early exit optimization: if `len(s) % 2 == 1`, an odd-length bracket string can never be valid — `return False` immediately!',
      'Using `if not stack:` is idiomatic Python and avoids `len(stack) == 0`.',
      'Don’t forget the final `return not stack` — inputs like `"(("` finish the loop without mismatching, so an empty-stack check is essential.'
    ],
    interactiveDebug: {
      title: 'Stack Push/Pop Trace',
      description: 'Watch characters get pushed to `stack` and popped when matching closing brackets arrive.',
      visualizer: 'stack-queue',
      pointerNames: ['idx'],
      primaryVars: ['stack'],
      code: `def is_valid(s):
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for idx, ch in enumerate(s):
        if ch in pairs:
            if not stack or stack[-1] != pairs[ch]:
                return False
            stack.pop()
        else:
            stack.append(ch)
    return len(stack) == 0

ok = is_valid("{[()]}")
print("Valid:", ok)`
    },
    testCases: [
      {
        id: 'sq-1',
        name: 'Nested valid brackets',
        inputDisplay: 's = "{[()]}"',
        pythonCall: 'is_valid("{[()]}")',
        expectedPython: 'True'
      },
      {
        id: 'sq-2',
        name: 'Mismatched order',
        inputDisplay: 's = "([)]"',
        pythonCall: 'is_valid("([)]")',
        expectedPython: 'False'
      },
      {
        id: 'sq-3',
        name: 'Unclosed openers',
        inputDisplay: 's = "((("',
        pythonCall: 'is_valid("(((")',
        expectedPython: 'False'
      },
      {
        id: 'sq-4',
        name: 'Leading closer (Hidden)',
        inputDisplay: 's = "]()"',
        pythonCall: 'is_valid("]()")',
        expectedPython: 'False',
        isHidden: true
      }
    ]
  }
];
