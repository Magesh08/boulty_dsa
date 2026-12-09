import type { DsaLesson } from '../../types/dsa';

export const collectionsModuleLessons: DsaLesson[] = [
  {
    id: 'deque',
    order: 5,
    title: 'collections.deque (Double-Ended Queue)',
    shortTitle: 'collections.deque',
    category: 'Collections Module',
    difficulty: 'Intermediate',
    tagline: 'Use Python’s doubly-linked block queue for O(1) appendleft/popleft, BFS, and monotonic sliding windows.',
    beginnerExplanation: [
      '`collections.deque` ("deck") is Python’s built-in double-ended queue implemented in C as a doubly-linked list of fixed-size blocks. Unlike `list`, both ends support O(1) push and pop: `append`, `pop`, `appendleft`, and `popleft`.',
      'Because `deque` supports O(1) operations at both ends, it is the gold standard for **Breadth-First Search (BFS)** queues and **Monotonic Deque** sliding window problems.',
      'In Sliding Window Maximum, we store *indices* in a `deque` in decreasing order of their values. Indices falling out of the left edge of the window are dropped with `popleft()`, while smaller elements at the right are evicted with `pop()`, keeping the window maximum at `dq[0]` in O(1) amortized time per step.'
    ],
    syntaxAndBuiltins: [
      {
        title: 'Essential deque Methods',
        code: `from collections import deque

dq = deque([10, 20, 30])
dq.append(40)           # [10, 20, 30, 40]  - O(1)
dq.appendleft(5)        # [5, 10, 20, 30, 40] - O(1)
front = dq.popleft()    # 5  - O(1)
back = dq.pop()         # 40 - O(1)
dq.rotate(1)            # Rotate right by 1`,
        notes: 'You can also create a fixed-size ring buffer with `deque(maxlen=k)`, which automatically drops the oldest item when full.'
      }
    ],
    pseudocode: `function max_sliding_window(nums, k):
    dq <- empty deque of indices
    ans <- []
    for i, num in enumerate(nums):
        if dq and dq[0] <= i - k:
            dq.popleft()
        while dq and nums[dq[-1]] <= num:
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            ans.append(nums[dq[0]])
    return ans`,
    problemTitle: 'Sliding Window Maximum',
    problemPrompt:
      'Given an integer list `nums` and a window size `k`, slide a window of size `k` from left to right and return a list of the maximum value in each window.',
    constraints: [
      '1 <= len(nums) <= 10^5',
      '1 <= k <= len(nums)'
    ],
    starterCode: `from collections import deque

def max_sliding_window(nums: list[int], k: int) -> list[int]:
    """
    Return the maximum value in every contiguous subarray of size k.
    """
    # Write your Python solution here
    pass
`,
    defaultCustomInput: 'print(max_sliding_window([1, 3, -1, -3, 5, 3, 6, 7], 3))',
    entryFunction: 'max_sliding_window',
    completeImplementation: {
      title: 'Monotonic Decreasing deque',
      explanation:
        'Maintains a monotonic decreasing `deque` of indices. Out-of-window indices are removed from the front with `popleft()`, and smaller trailing values are popped from the back with `pop()`.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(k)',
      code: `from collections import deque

def max_sliding_window(nums: list[int], k: int) -> list[int]:
    dq: deque[int] = deque()
    result: list[int] = []

    for i, val in enumerate(nums):
        if dq and dq[0] <= i - k:
            dq.popleft()

        while dq and nums[dq[-1]] <= val:
            dq.pop()

        dq.append(i)

        if i >= k - 1:
            result.append(nums[dq[0]])

    return result`
    },
    bruteForceSolution: {
      title: 'Brute Force (max() Over Each Slice)',
      explanation: 'Computes `max(nums[i : i + k])` for every window starting position `i`.',
      timeComplexity: 'O(n * k)',
      spaceComplexity: 'O(1)',
      code: `def max_sliding_window(nums: list[int], k: int) -> list[int]:
    return [max(nums[i : i + k]) for i in range(len(nums) - k + 1)]`
    },
    optimizedSolution: {
      title: 'Optimized (O(n) Monotonic deque)',
      explanation:
        'Each index enters and leaves `dq` at most once, turning O(n * k) into strictly linear O(n) time.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(k)',
      code: `from collections import deque

def max_sliding_window(nums: list[int], k: int) -> list[int]:
    dq = deque()
    res = []
    for i, x in enumerate(nums):
        if dq and dq[0] <= i - k:
            dq.popleft()
        while dq and nums[dq[-1]] <= x:
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            res.append(nums[dq[0]])
    return res`
    },
    complexityAnalysis: {
      time: 'O(n)',
      space: 'O(k)',
      breakdown: [
        'Every index is appended to `dq` once and popped at most once (`pop()` or `popleft()`), so total deque operations <= 2n -> O(n).',
        'At most `k` indices exist inside `dq` at any time -> O(k) auxiliary space.'
      ]
    },
    interviewTips: [
      'Always store **indices** (not raw values) inside a monotonic `deque` so you can easily check `dq[0] <= i - k` for expiration.',
      'Never slice a `deque` (`dq[1:3]` raises `TypeError`); `deque` is optimized for ends, not random slicing.',
      'In BFS problems, `deque([start])` + `popleft()` is strictly faster and cleaner than `list`.'
    ],
    interactiveDebug: {
      title: 'Monotonic deque Window Trace',
      description: 'Observe `dq` (storing indices) pop expired front items and smaller rear items as `i` slides right.',
      visualizer: 'stack-queue',
      pointerNames: ['i'],
      primaryVars: ['dq', 'result', 'nums'],
      code: `from collections import deque

def max_sliding_window(nums, k):
    dq = deque()
    result = []
    for i, val in enumerate(nums):
        if dq and dq[0] <= i - k:
            dq.popleft()
        while dq and nums[dq[-1]] <= val:
            dq.pop()
        dq.append(i)
        if i >= k - 1:
            result.append(nums[dq[0]])
    return result

out = max_sliding_window([1, 3, -1, -3, 5, 3, 6], 3)
print("Window maxes:", out)`
    },
    testCases: [
      {
        id: 'dq-1',
        name: 'Standard sliding window',
        inputDisplay: 'nums = [1, 3, -1, -3, 5, 3, 6, 7], k = 3',
        pythonCall: 'max_sliding_window([1, 3, -1, -3, 5, 3, 6, 7], 3)',
        expectedPython: '[3, 3, 5, 5, 6, 7]'
      },
      {
        id: 'dq-2',
        name: 'Window size 1',
        inputDisplay: 'nums = [4, -2, 7], k = 1',
        pythonCall: 'max_sliding_window([4, -2, 7], 1)',
        expectedPython: '[4, -2, 7]'
      },
      {
        id: 'dq-3',
        name: 'Decreasing array',
        inputDisplay: 'nums = [9, 7, 5, 3, 1], k = 2',
        pythonCall: 'max_sliding_window([9, 7, 5, 3, 1], 2)',
        expectedPython: '[9, 7, 5, 3]'
      },
      {
        id: 'dq-4',
        name: 'Window equals array length (Hidden)',
        inputDisplay: 'nums = [2, 8, 4], k = 3',
        pythonCall: 'max_sliding_window([2, 8, 4], 3)',
        expectedPython: '[8]',
        isHidden: true
      }
    ]
  },

  {
    id: 'counter',
    order: 6,
    title: 'collections.Counter (Frequency Maps)',
    shortTitle: 'collections.Counter',
    category: 'Collections Module',
    difficulty: 'Beginner',
    tagline: 'Count frequencies in one line, query missing keys safely, and extract top-k items effortlessly.',
    beginnerExplanation: [
      '`collections.Counter` is a specialized `dict` subclass for tallying hashable objects. Passing any iterable (`Counter("banana")` or `Counter(nums)`) builds a frequency table in O(n) time.',
      'Unlike a regular `dict`, accessing a missing key in a `Counter` returns `0` instead of raising `KeyError`! You can also add, subtract, or intersect two `Counter` objects directly (`c1 == c2` checks anagram equivalence in one expression).',
      '`Counter.most_common(k)` returns the `k` highest-frequency `(element, count)` tuples, making Top-K frequency problems concise and readable.'
    ],
    syntaxAndBuiltins: [
      {
        title: 'Counter Construction & Methods',
        code: `from collections import Counter

freq = Counter([1, 1, 1, 2, 2, 3])
print(freq[99])                 # 0 (no KeyError!)
top_two = freq.most_common(2)   # [(1, 3), (2, 2)]
anagram = Counter("listen") == Counter("silent")  # True`,
        notes: 'Remember: `Counter.most_common(k)` uses a heap internally in O(n log k), or O(n log n) when `k` is omitted.'
      }
    ],
    pseudocode: `function top_k_frequent(nums, k):
    counts <- Counter(nums)
    buckets <- list of (len(nums) + 1) empty lists
    for num, freq in counts.items():
        buckets[freq].append(num)
    res <- []
    for freq from len(nums) down to 1:
        for num in buckets[freq]:
            res.append(num)
            if len(res) == k:
                return res
    return res`,
    problemTitle: 'Top K Frequent Elements',
    problemPrompt:
      'Given an integer list `nums` and an integer `k`, return the `k` most frequent elements. You may return the answer in any order.',
    constraints: [
      '1 <= len(nums) <= 10^5',
      '1 <= k <= number of unique elements in nums',
      'Aim for better than O(n log n) time using Counter + bucket sort.'
    ],
    starterCode: `from collections import Counter

def top_k_frequent(nums: list[int], k: int) -> list[int]:
    """
    Return the k most frequent integers in nums.
    """
    # Write your Python solution here
    pass
`,
    defaultCustomInput: 'print(top_k_frequent([1, 1, 1, 2, 2, 3], 2))',
    entryFunction: 'top_k_frequent',
    completeImplementation: {
      title: 'Counter + O(n) Bucket Sort',
      explanation:
        'Tallies counts with `Counter(nums)`, groups numbers by frequency into `buckets[freq]`, and collects from highest frequency down to 1 in O(n) time.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      code: `from collections import Counter

def top_k_frequent(nums: list[int], k: int) -> list[int]:
    counts = Counter(nums)
    buckets: list[list[int]] = [[] for _ in range(len(nums) + 1)]

    for num, freq in counts.items():
        buckets[freq].append(num)

    res: list[int] = []
    for freq in range(len(buckets) - 1, 0, -1):
        for num in buckets[freq]:
            res.append(num)
            if len(res) == k:
                return res
    return res`
    },
    bruteForceSolution: {
      title: 'Sorting Counter Items',
      explanation:
        'Counts items with `Counter(nums)` and uses `counts.most_common(k)` (which sorts or uses a heap).',
      timeComplexity: 'O(n log n)',
      spaceComplexity: 'O(n)',
      code: `from collections import Counter

def top_k_frequent(nums: list[int], k: int) -> list[int]:
    counts = Counter(nums)
    return [num for num, _ in counts.most_common(k)]`
    },
    optimizedSolution: {
      title: 'Optimized (Counter + Frequency Buckets)',
      explanation:
        'Since max possible frequency is `len(nums)`, bucket sorting frequencies avoids O(n log n) sorting altogether.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      code: `from collections import Counter

def top_k_frequent(nums: list[int], k: int) -> list[int]:
    counts = Counter(nums)
    buckets = [[] for _ in range(len(nums) + 1)]
    for num, freq in counts.items():
        buckets[freq].append(num)
    res = []
    for freq in range(len(nums), 0, -1):
        res.extend(buckets[freq])
        if len(res) >= k:
            return res[:k]
    return res`
    },
    complexityAnalysis: {
      time: 'O(n)',
      space: 'O(n)',
      breakdown: [
        'Building `Counter(nums)` takes O(n) time.',
        'Populating and scanning `len(nums) + 1` buckets visits each unique element once -> O(n) total time and space.'
      ]
    },
    interviewTips: [
      'Mention `Counter(nums).most_common(k)` as a quick Pythonic baseline, then explain how bucket sort or `heapq.nlargest` optimizes it!',
      'Be careful when initializing buckets: `[[] for _ in range(n + 1)]` creates distinct lists, whereas `[[]] * (n + 1)` aliases the SAME list object!',
      'Decreasing counts in `Counter` can leave zero/negative keys unless you delete them (`del c[k]`) or use `+c`.'
    ],
    interactiveDebug: {
      title: 'Counter & Bucket Sort Trace',
      description: 'Inspect `counts` (a `Counter`) and watch elements land in frequency `buckets`.',
      visualizer: 'dict-set',
      pointerNames: ['freq'],
      primaryVars: ['counts', 'buckets', 'res'],
      code: `from collections import Counter

def top_k_frequent(nums, k):
    counts = Counter(nums)
    buckets = [[] for _ in range(len(nums) + 1)]
    for num, count in counts.items():
        buckets[count].append(num)
    res = []
    for freq in range(len(buckets) - 1, 0, -1):
        for num in buckets[freq]:
            res.append(num)
            if len(res) == k:
                return res
    return res

ans = top_k_frequent([4, 1, -1, 2, -1, 2, 3], 2)
print("Top K:", ans)`
    },
    testCases: [
      {
        id: 'ct-1',
        name: 'Distinct top frequencies',
        inputDisplay: 'nums = [1, 1, 1, 2, 2, 3], k = 2',
        pythonCall: 'sorted(top_k_frequent([1, 1, 1, 2, 2, 3], 2))',
        expectedPython: '[1, 2]'
      },
      {
        id: 'ct-2',
        name: 'Single element',
        inputDisplay: 'nums = [1], k = 1',
        pythonCall: 'top_k_frequent([1], 1)',
        expectedPython: '[1]'
      },
      {
        id: 'ct-3',
        name: 'Negative values',
        inputDisplay: 'nums = [4, 1, -1, 2, -1, 2, 3], k = 2',
        pythonCall: 'sorted(top_k_frequent([4, 1, -1, 2, -1, 2, 3], 2))',
        expectedPython: '[-1, 2]'
      },
      {
        id: 'ct-4',
        name: 'All elements returned (Hidden)',
        inputDisplay: 'nums = [5, 6, 7], k = 3',
        pythonCall: 'sorted(top_k_frequent([5, 6, 7], 3))',
        expectedPython: '[5, 6, 7]',
        isHidden: true
      }
    ]
  },

  {
    id: 'defaultdict',
    order: 7,
    title: 'collections.defaultdict (Auto-Initialized Maps)',
    shortTitle: 'collections.defaultdict',
    category: 'Collections Module',
    difficulty: 'Beginner',
    tagline: 'Eliminate KeyError boilerplate when grouping items, building buckets, or constructing graph adjacency lists.',
    beginnerExplanation: [
      '`collections.defaultdict(factory)` behaves like a standard Python `dict`, except when you access a missing key it automatically calls `factory()` (such as `list`, `set`, or `int`) and stores the result.',
      'For example, with `groups = defaultdict(list)`, writing `groups[key].append(word)` works cleanly even the very first time `key` is encountered — no `if key not in groups: groups[key] = []` needed!',
      'This makes `defaultdict(list)` indispensable for **Group Anagrams**, **Graph Adjacency Lists**, and **Invert Index** problems.'
    ],
    syntaxAndBuiltins: [
      {
        title: 'Common defaultdict Factories',
        code: `from collections import defaultdict

adj = defaultdict(list)         # Missing keys start as []
adj["A"].append("B")

counts = defaultdict(int)       # Missing keys start as 0
counts["x"] += 1

sets = defaultdict(set)         # Missing keys start as set()
sets[1].add(2)`,
        notes: 'Be careful: simply *reading* `d[missing]` inside an `if` check inserts `missing` into `d`! Use `key in d` to check existence without mutating.'
      }
    ],
    pseudocode: `function group_anagrams(strs):
    groups <- defaultdict(list)
    for word in strs:
        sig <- tuple of 26 letter counts for word
        groups[sig].append(word)
    return list(groups.values())`,
    problemTitle: 'Group Anagrams',
    problemPrompt:
      'Given a list of lowercase strings `strs`, group the anagrams together. Return a list of groups (lists of strings).',
    constraints: [
      '1 <= len(strs) <= 10^4',
      '0 <= len(strs[i]) <= 100',
      'strs[i] consists of lowercase English letters.'
    ],
    starterCode: `from collections import defaultdict

def group_anagrams(strs: list[str]) -> list[list[str]]:
    """
    Group strings that are anagrams of each other.
    """
    # Write your Python solution here
    pass
`,
    defaultCustomInput: 'print(group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"]))',
    entryFunction: 'group_anagrams',
    completeImplementation: {
      title: 'defaultdict(list) with 26-Tuple Signature',
      explanation:
        'Computes a 26-element character count tuple (hashable!) for each word and appends the word to `groups[tuple(count)]` in O(N * K) time.',
      timeComplexity: 'O(N * K)',
      spaceComplexity: 'O(N * K)',
      code: `from collections import defaultdict

def group_anagrams(strs: list[str]) -> list[list[str]]:
    groups: defaultdict[tuple[int, ...], list[str]] = defaultdict(list)

    for word in strs:
        count = [0] * 26
        for ch in word:
            count[ord(ch) - ord('a')] += 1
        groups[tuple(count)].append(word)

    return list(groups.values())`
    },
    bruteForceSolution: {
      title: 'Sorted-Word Key Grouping',
      explanation:
        'Sorts each word (`"".join(sorted(word))`) as the dictionary key. Simpler to write, taking O(N * K log K) time.',
      timeComplexity: 'O(N * K log K)',
      spaceComplexity: 'O(N * K)',
      code: `from collections import defaultdict

def group_anagrams(strs: list[str]) -> list[list[str]]:
    groups = defaultdict(list)
    for word in strs:
        key = "".join(sorted(word))
        groups[key].append(word)
    return list(groups.values())`
    },
    optimizedSolution: {
      title: 'Optimized (O(N * K) Frequency Tuple Key)',
      explanation:
        'Replaces O(K log K) per-word sorting with a fixed 26-letter count converted to an immutable, hashable `tuple`.',
      timeComplexity: 'O(N * K)',
      spaceComplexity: 'O(N * K)',
      code: `from collections import defaultdict

def group_anagrams(strs: list[str]) -> list[list[str]]:
    groups = defaultdict(list)
    for word in strs:
        freq = [0] * 26
        for ch in word:
            freq[ord(ch) - 97] += 1
        groups[tuple(freq)].append(word)
    return list(groups.values())`
    },
    complexityAnalysis: {
      time: 'O(N * K)',
      space: 'O(N * K)',
      breakdown: [
        'N is `len(strs)` and K is max string length. Counting characters per word takes O(K), avoiding O(K log K) sorting.',
        'Storing all strings across `groups` uses O(N * K) total space.'
      ]
    },
    interviewTips: [
      'A Python `list` (`freq`) cannot be a dictionary key (`TypeError: unhashable type: "list"`), so convert it with `tuple(freq)`.',
      'Return `list(groups.values())` instead of `groups.values()` because `dict_values` is a view object, not a `list`.',
      'For Unicode inputs, `"".join(sorted(word))` is safer than a fixed 26-letter array.'
    ],
    interactiveDebug: {
      title: 'defaultdict(list) Anagram Grouping Trace',
      description: 'Watch `groups` auto-create lists for each sorted anagram key as words are processed.',
      visualizer: 'dict-set',
      pointerNames: ['idx'],
      primaryVars: ['groups'],
      code: `from collections import defaultdict

def group_anagrams(strs):
    groups = defaultdict(list)
    for idx, word in enumerate(strs):
        key = "".join(sorted(word))
        groups[key].append(word)
    return list(groups.values())

res = group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"])
print("Groups:", res)`
    },
    testCases: [
      {
        id: 'dd-1',
        name: 'Multiple anagram groups',
        inputDisplay: '["eat", "tea", "tan", "ate", "nat", "bat"]',
        pythonCall: 'sorted([sorted(g) for g in group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"])])',
        expectedPython: '[["ate", "eat", "tea"], ["bat"], ["nat", "tan"]]'
      },
      {
        id: 'dd-2',
        name: 'Empty string',
        inputDisplay: '[""]',
        pythonCall: 'group_anagrams([""])',
        expectedPython: '[[""]]'
      },
      {
        id: 'dd-3',
        name: 'Single word',
        inputDisplay: '["python"]',
        pythonCall: 'group_anagrams(["python"])',
        expectedPython: '[["python"]]'
      },
      {
        id: 'dd-4',
        name: 'Repeated identical words (Hidden)',
        inputDisplay: '["ab", "ba", "ab"]',
        pythonCall: 'sorted([sorted(g) for g in group_anagrams(["ab", "ba", "ab"])])',
        expectedPython: '[["ab", "ab", "ba"]]',
        isHidden: true
      }
    ]
  }
];
