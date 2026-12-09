import type { DsaLesson } from '../types/dsa';

export interface PatternInfo {
  patternName: string;
  patternFamily: string;
  howToIdentify: string[];
  triggerKeywords: string[];
  keyInvariant: string;
}

const EXACT_PATTERNS: Record<string, PatternInfo> = {
  // === 143 ROADMAP TOPIC PROBLEMS ===
  'p-two-sum': {
    patternName: 'Hash Map Complement Lookup',
    patternFamily: 'Hashing & O(1) Lookup',
    howToIdentify: [
      'Unsorted array asking for a pair adding up to a target.',
      'Brute-force uses two nested loops checking nums[i] + nums[j] == target.',
      'Rewriting as "have I already seen (target - nums[i])?" collapses O(n^2) into O(n).',
    ],
    triggerKeywords: ['pair sums to target', 'unsorted array', 'return indices'],
    keyInvariant: 'Store seen[value] = index AFTER checking if (target - value) is already in seen.',
  },
  'p-best-time-stock': {
    patternName: 'Single-Pass Running Minimum Greedy',
    patternFamily: 'Prefix Tracking & Greedy',
    howToIdentify: [
      'Maximize difference arr[j] - arr[i] with j > i (must buy before selling).',
      'Only the lowest price seen BEFORE day j matters when selling on day j.',
    ],
    triggerKeywords: ['one transaction', 'buy before sell', 'max difference j > i'],
    keyInvariant: 'Track min_price so far and update max_profit = max(max_profit, price - min_price).',
  },
  'p-contains-duplicate': {
    patternName: 'HashSet Membership / Early Exit',
    patternFamily: 'Hashing & O(1) Lookup',
    howToIdentify: [
      'Asks whether ANY element appears at least twice with no ordering constraint.',
      'Need O(1) average "seen before?" check.',
    ],
    triggerKeywords: ['appears twice', 'distinct check', 'any duplicate'],
    keyInvariant: 'Insert elements into a set one by one and return True on the first collision.',
  },
  'p-valid-anagram': {
    patternName: 'Frequency Map (Counter) Equality',
    patternFamily: 'Hashing & Frequency Counting',
    howToIdentify: [
      'Strings or arrays contain the exact same multiset of items in any order.',
      'Order does not matter — only character/element counts matter.',
    ],
    triggerKeywords: ['rearrange letters', 'anagram', 'same frequencies'],
    keyInvariant: 'Check len(s) == len(t) first, then compare Counter(s) == Counter(t).',
  },
  'p-product-except-self': {
    patternName: 'Prefix & Suffix Running Product',
    patternFamily: 'Prefix Sums / Products',
    howToIdentify: [
      'Result at index i depends on all elements BEFORE i combined with all elements AFTER i.',
      'Division is forbidden (or zeros break division).',
    ],
    triggerKeywords: ['except self', 'without division', 'left * right'],
    keyInvariant: 'Left-to-right pass writes prefix products; right-to-left pass multiplies suffix products in-place.',
  },
  'p-max-subarray': {
    patternName: "Kadane's Algorithm (Local vs Global Best)",
    patternFamily: 'Greedy / 1D DP on Subarrays',
    howToIdentify: [
      'Maximize sum of a contiguous subarray inside an array with negative numbers.',
      'If your running sum ever drops below 0, keeping it can only hurt the next element.',
    ],
    triggerKeywords: ['contiguous subarray', 'largest sum', 'negative integers allowed'],
    keyInvariant: 'curr = max(x, curr + x); best = max(best, curr).',
  },
  'p-move-zeroes': {
    patternName: 'Same-Direction Read / Write Two Pointers',
    patternFamily: 'In-Place Array Partitioning',
    howToIdentify: [
      'Modify array in-place while preserving relative order of non-target elements.',
      'Write pointer tracks next slot for valid items while Read pointer scans ahead.',
    ],
    triggerKeywords: ['in-place', 'preserve relative order', 'shift zeroes'],
    keyInvariant: 'Swap nums[write] and nums[read] whenever nums[read] != 0, then increment write.',
  },
  'p-merge-sorted-array': {
    patternName: 'Backwards Write-Pointer Merge',
    patternFamily: 'Two Pointers',
    howToIdentify: [
      'Two sorted arrays where the first has empty buffer space at its END.',
      'Writing from front would overwrite unread elements; writing from the BACK is collision-free.',
    ],
    triggerKeywords: ['extra buffer at end', 'merge in-place', 'two sorted arrays'],
    keyInvariant: 'Compare tails p1, p2 and place the larger element at write = m + n - 1 moving backward.',
  },
  'p-rotate-array': {
    patternName: 'Triple Reversal Trick',
    patternFamily: 'In-Place Array Manipulation',
    howToIdentify: [
      'Cyclic shift right/left by k steps in O(1) extra memory.',
      'Reversing whole array moves suffix to front; reversing prefix and suffix fixes internal order.',
    ],
    triggerKeywords: ['rotate by k', 'O(1) extra space', 'cyclic shift'],
    keyInvariant: 'k %= n; reverse(0, n-1); reverse(0, k-1); reverse(k, n-1).',
  },
  'p-majority-element': {
    patternName: 'Boyer-Moore Majority Voting',
    patternFamily: 'Greedy / Streaming Invariant',
    howToIdentify: [
      'One element appears strictly MORE than floor(n / 2) times.',
      'Requires O(1) space — cannot allocate a frequency Counter.',
    ],
    triggerKeywords: ['appears > n/2 times', 'O(1) space', 'majority element'],
    keyInvariant: 'Pair off distinct values; every cancellation removes at most one majority copy, leaving the winner.',
  },
  'p-valid-palindrome': {
    patternName: 'Opposite-End Converging Two Pointers',
    patternFamily: 'Two Pointers',
    howToIdentify: [
      'Symmetry check comparing front and back ends of a string or array.',
      'Skip unwanted characters without allocating a filtered copy.',
    ],
    triggerKeywords: ['reads same forward/backward', 'symmetry', 'alphanumeric only'],
    keyInvariant: 'Advance left / retreat right past non-alphanumeric chars and verify s[l].lower() == s[r].lower().',
  },
  'p-reverse-string': {
    patternName: 'Opposite-End In-Place Swap',
    patternFamily: 'Two Pointers',
    howToIdentify: [
      'Reverse sequence in O(1) extra memory without slice allocation.',
    ],
    triggerKeywords: ['reverse in-place', 'O(1) memory'],
    keyInvariant: 'Swap s[l], s[r] = s[r], s[l] while moving l += 1 and r -= 1.',
  },
  'p-two-sum-ii': {
    patternName: 'Sorted Opposite-End Two Pointers',
    patternFamily: 'Two Pointers',
    howToIdentify: [
      'Input array is ALREADY sorted and asks for two elements summing to target in O(1) space.',
      'If sum < target, left must increase; if sum > target, right must decrease.',
    ],
    triggerKeywords: ['sorted array', 'O(1) space', 'two numbers sum to target'],
    keyInvariant: 'Sorted order makes pointer movement monotonic: never miss a valid pair.',
  },
  'p-3sum': {
    patternName: 'Sort + Fixed Anchor + Two Pointers + Dedup',
    patternFamily: 'Two Pointers',
    howToIdentify: [
      'Find unique k-tuples (triplets/quadruplets) summing to target without duplicate output lists.',
      'Sorting enables O(n^2) outer anchor + inner 2-pointer squeeze AND O(1) duplicate skipping.',
    ],
    triggerKeywords: ['triplets sum to 0', 'no duplicate triplets', 'sorted two pointers'],
    keyInvariant: 'Sort nums; fix i (skip duplicates), squeeze l < r (skip duplicates on hit).',
  },
  'p-container-most-water': {
    patternName: 'Greedy Shrink-Shorter-Wall Two Pointers',
    patternFamily: 'Two Pointers',
    howToIdentify: [
      'Maximize area/width*min(h[l], h[r]) between two boundary lines.',
      'Width strictly shrinks each step, so keeping the shorter wall can NEVER increase min-height.',
    ],
    triggerKeywords: ['two vertical lines', 'most water', 'area width * min height'],
    keyInvariant: 'Always advance whichever pointer has the smaller height.',
  },
  'p-sort-colors': {
    patternName: 'Dutch National Flag (3-Way Partition)',
    patternFamily: 'Two Pointers / Partitioning',
    howToIdentify: [
      'Sort an array containing only 3 distinct categories (0, 1, 2) in one single pass.',
    ],
    triggerKeywords: ['three values 0, 1, 2', 'single pass', 'in-place partition'],
    keyInvariant: 'Maintain [0..low-1]=0, [low..mid-1]=1, [mid..high]=unknown, [high+1..]=2; do NOT increment mid when swapping with high.',
  },
  'p-longest-substring-no-repeat': {
    patternName: 'Variable Sliding Window + Last-Seen Dict',
    patternFamily: 'Sliding Window',
    howToIdentify: [
      'Longest contiguous substring/subarray satisfying a uniqueness or distinct-count rule.',
      'Window expands right continuously and shrinks left when constraint breaks.',
    ],
    triggerKeywords: ['longest substring', 'without repeating', 'contiguous window'],
    keyInvariant: 'When duplicate ch is inside [left..right], jump left = last_seen[ch] + 1 directly.',
  },
  'p-longest-repeating-char-replacement': {
    patternName: 'Variable Sliding Window (Non-Shrinking MaxFreq)',
    patternFamily: 'Sliding Window',
    howToIdentify: [
      'Subarray validity depends on (window_length - max_frequency_in_window) <= k.',
      'You never need to shrink window smaller than the best width found so far!',
    ],
    triggerKeywords: ['replace at most k', 'same character', 'longest substring'],
    keyInvariant: 'Valid window holds iff (r - l + 1) - max_freq <= k; shrink l by 1 when invalid.',
  },
  'p-permutation-in-string': {
    patternName: 'Fixed-Size Sliding Window + Match Counter',
    patternFamily: 'Sliding Window',
    howToIdentify: [
      'Check if string s2 contains ANY permutation/anagram of s1 as a contiguous substring.',
      'Window width is fixed to exactly len(s1).',
    ],
    triggerKeywords: ['permutation in string', 'fixed window len(s1)', 'anagram substring'],
    keyInvariant: 'Slide window of size len(s1) tracking matches across 26 letters so each slide is O(1).',
  },
  'p-find-all-anagrams': {
    patternName: 'Fixed-Size Sliding Window + Frequency Array',
    patternFamily: 'Sliding Window',
    howToIdentify: [
      'Collect ALL start indices where a fixed-length substring is an anagram of pattern p.',
    ],
    triggerKeywords: ['all start indices', 'anagrams of p', 'fixed window'],
    keyInvariant: 'Maintain running Counter/26-int window of size len(p) and compare in O(1) or O(26).',
  },
  'p-max-consecutive-ones-iii': {
    patternName: 'At-Most-K-Zeros Sliding Window',
    patternFamily: 'Sliding Window',
    howToIdentify: [
      'Flip at most k items in a binary array to maximize a contiguous run.',
      'Equivalent to finding the longest subarray containing at most k zeros.',
    ],
    triggerKeywords: ['flip at most k', 'consecutive ones', 'longest contiguous'],
    keyInvariant: 'Expand right; increment zeros; while zeros > k, shrink left.',
  },
  'p-fruit-into-baskets': {
    patternName: 'At-Most-K-Distinct Sliding Window (K=2)',
    patternFamily: 'Sliding Window',
    howToIdentify: [
      'Word problem reduces cleanly to "longest contiguous subarray with at most 2 distinct values".',
    ],
    triggerKeywords: ['two baskets', 'at most 2 types', 'contiguous'],
    keyInvariant: 'Maintain freq Counter; while len(freq) > 2, decrement left and delete key when count hits 0.',
  },
  'p-3sum-closest': {
    patternName: 'Sort + Fixed Anchor + Closest Two Pointers',
    patternFamily: 'Two Pointers',
    howToIdentify: [
      'Pick 3 numbers whose sum has minimum |sum - target|.',
    ],
    triggerKeywords: ['3 integers closest to target', 'sorted squeeze'],
    keyInvariant: 'Update best_sum whenever abs(cur - target) < abs(best - target); steer l/r by sign of cur - target.',
  },
  'p-squares-sorted-array': {
    patternName: 'Outside-In Two Pointers Filling From Back',
    patternFamily: 'Two Pointers',
    howToIdentify: [
      'Sorted array contains negatives so largest squares sit at the OUTER ends (l or r).',
    ],
    triggerKeywords: ['sorted with negatives', 'squares sorted', 'O(n)'],
    keyInvariant: 'Compare |nums[l]| vs |nums[r]| and write larger square backwards from res[n-1] down to res[0].',
  },
  'p-group-anagrams': {
    patternName: 'Canonical Key Grouping (defaultdict(list))',
    patternFamily: 'Hashing & Bucketing',
    howToIdentify: [
      'Bucket strings/objects that share the same invariant signature (sorted tuple or 26-char count tuple).',
    ],
    triggerKeywords: ['group together', 'anagrams', 'canonical signature'],
    keyInvariant: 'Use immutable 26-count tuple (or tuple(sorted(w))) as dict key in defaultdict(list).',
  },
  'p-top-k-frequent': {
    patternName: 'Counter + Bucket Sort / Min-Heap Size K',
    patternFamily: 'Hashing & Bucket Sort / Heap',
    howToIdentify: [
      'Need the top k most frequent items faster than O(n log n) sorting.',
      'Frequencies range strictly from 1..n, enabling O(n) frequency buckets!',
    ],
    triggerKeywords: ['k most frequent', 'better than O(n log n)', 'frequencies bounded by n'],
    keyInvariant: 'Map count -> list[val] in buckets[0..n] and walk backwards collecting k items.',
  },
  'p-longest-consecutive': {
    patternName: 'HashSet Sequence-Start Expansion',
    patternFamily: 'Hashing',
    howToIdentify: [
      'Longest consecutive value chain in an UNSORTED array in strict O(n) time.',
      'Sorting takes O(n log n) -> forbidden! Only start counting from x if (x - 1) is NOT in the set.',
    ],
    triggerKeywords: ['consecutive elements sequence', 'unsorted', 'O(n) time'],
    keyInvariant: 'Only enter while-loop when (x - 1) not in s, so every number is visited at most twice total.',
  },
  'p-subarray-sum-k': {
    patternName: 'Prefix Sum + HashMap Frequency Counts',
    patternFamily: 'Prefix Sum + Hashing',
    howToIdentify: [
      'Count subarrays with exact sum K when NEGATIVE numbers exist (sliding window fails!).',
      'subarray(i..j) == k  <=>  prefix[j] - prefix[i-1] == k  <=>  seen prefix == cur - k.',
    ],
    triggerKeywords: ['count subarrays sum equals k', 'negatives allowed', 'prefix difference'],
    keyInvariant: 'Seed prefix_counts = {0: 1}; ans += prefix_counts[cur - k]; prefix_counts[cur] += 1.',
  },
  'p-valid-parentheses': {
    patternName: 'LIFO Matching Stack',
    patternFamily: 'Stack & Bracket Matching',
    howToIdentify: [
      'Most recently opened nested structure must close first (brackets, tags, folders).',
    ],
    triggerKeywords: ['balanced brackets', 'most recent open', 'valid nesting'],
    keyInvariant: 'Push opens; on close check stack non-empty and stack.pop() matches pair; return not stack.',
  },
  'p-min-stack': {
    patternName: 'Augmented Parallel Minimum Stack',
    patternFamily: 'Stack Design',
    howToIdentify: [
      'Need O(1) min/max alongside LIFO stack push and pop.',
      'When top pops, min reverts to what it was right before that push -> store (val, min_so_far) pairs!',
    ],
    triggerKeywords: ['getMin in O(1)', 'stack push pop top'],
    keyInvariant: 'Every node in stack stores `(val, min(val, top_min))` so pop restores the previous min automatically.',
  },
  'p-daily-temperatures': {
    patternName: 'Monotonic Decreasing Stack (Next Greater)',
    patternFamily: 'Monotonic Stack',
    howToIdentify: [
      'For each element i, find the FIRST later element strictly greater (warmer) or smaller.',
      'Store indices on the stack (not just values!) so distance = cur_i - prev_i.',
    ],
    triggerKeywords: ['next greater', 'how many days until warmer', 'first larger to right'],
    keyInvariant: 'Maintain stack indices with decreasing temps; pop whenever temps[i] > temps[stack[-1]].',
  },
  'p-sliding-window-max': {
    patternName: 'Monotonic Decreasing Deque',
    patternFamily: 'Monotonic Queue / Deque',
    howToIdentify: [
      'Repeatedly query max/min over a sliding window of width k in O(n) total.',
      'Older smaller values behind a newer larger value can NEVER become max and get evicted immediately.',
    ],
    triggerKeywords: ['maximum in each window of size k', 'sliding range max'],
    keyInvariant: 'Pop back while nums[dq[-1]] <= nums[i]; pop front when dq[0] <= i - k; answer is nums[dq[0]].',
  },
  'p-largest-rectangle-histogram': {
    patternName: 'Monotonic Increasing Stack (Nearest Smaller Bounds)',
    patternFamily: 'Monotonic Stack',
    howToIdentify: [
      'Maximize height * span width where a bar extends left/right until hitting a SHORTER bar.',
    ],
    triggerKeywords: ['histogram', 'largest rectangle', 'nearest smaller left & right'],
    keyInvariant: 'Pop bar height h when smaller bar arrives at right index i; left bound is new stack[-1], width = i - left - 1.',
  },
  'p-reverse-linked-list': {
    patternName: 'Three-Pointer Iterative Rewiring',
    patternFamily: 'Linked List',
    howToIdentify: [
      'Reverse singly linked pointers in O(1) space without losing `curr.next`.',
    ],
    triggerKeywords: ['reverse singly list', 'prev curr nxt', 'in-place'],
    keyInvariant: 'Save `nxt = curr.next`, point `curr.next = prev`, advance `prev, curr = curr, nxt`.',
  },
  'p-linked-list-cycle': {
    patternName: "Floyd's Tortoise & Hare (Fast & Slow Pointers)",
    patternFamily: 'Linked List / Fast-Slow',
    howToIdentify: [
      'Detect a loop or find the middle node of a linked list in O(1) memory.',
    ],
    triggerKeywords: ['cycle detection', 'O(1) memory', 'fast moves 2x'],
    keyInvariant: 'Slow moves 1 step, fast moves 2 steps; if fast reaches None there is no cycle, if slow == fast there is a cycle.',
  },
  'p-lru-cache': {
    patternName: 'HashMap + Doubly Linked List + Sentinel Nodes',
    patternFamily: 'Data Structure Design',
    howToIdentify: [
      'Both O(1) key lookup AND O(1) recency reordering/eviction at ends.',
      'Python bonus: `collections.OrderedDict` implements this natively.',
    ],
    triggerKeywords: ['O(1) get and put', 'evict least recently used', 'OrderedDict'],
    keyInvariant: 'Map key -> Node in dict; keep dummy head/tail so remove() and insert_front() need zero null checks.',
  },
  'p-coin-change': {
    patternName: 'Unbounded Knapsack Min-Cost DP',
    patternFamily: 'Dynamic Programming (Unbounded)',
    howToIdentify: [
      'Unlimited reuse of items/coins to reach a target sum minimizing count (greedy fails on [1,3,4]->6).',
    ],
    triggerKeywords: ['fewest coins', 'infinite supply', 'amount target'],
    keyInvariant: 'dp[a] = min(dp[a], dp[a - c] + 1) sweeping forward for a from c to amount.',
  },
  'p-coin-change-ii': {
    patternName: 'Unbounded Knapsack Combinations DP',
    patternFamily: 'Dynamic Programming (Unbounded)',
    howToIdentify: [
      'Count number of unordered COMBINATIONS (order does not matter) summing to amount.',
    ],
    triggerKeywords: ['number of combinations', 'unordered coin counts'],
    keyInvariant: 'Outer loop MUST iterate over coins and inner loop over amount so coins are added in fixed order (no duplicates).',
  },
  'p-trapping-rain-water': {
    patternName: 'Converging Two Pointers (Bounded By Shorter Max Wall)',
    patternFamily: 'Two Pointers / Monotonic Stack',
    howToIdentify: [
      'Water above index i depends on min(max_left[i], max_right[i]) - height[i].',
      'Whoever has the smaller side max already determines the min-wall bottleneck!',
    ],
    triggerKeywords: ['trapped water', 'elevation map', 'min(left_max, right_max)'],
    keyInvariant: 'Advance smaller max side (`left_max < right_max`), updating its running max and adding `side_max - height[ptr]`.',
  },
  'p-median-two-sorted-arrays': {
    patternName: 'Binary Search on Partition Cut',
    patternFamily: 'Binary Search',
    howToIdentify: [
      'Median of two sorted arrays in strict O(log(min(m, n))) without merging.',
    ],
    triggerKeywords: ['O(log(m+n))', 'two sorted arrays', 'median cut'],
    keyInvariant: 'Binary search partition index i in shorter array A; compute j = half - i in B; verify A[i-1] <= B[j] and B[j-1] <= A[i].',
  },
};

function inferFromGuideOrProblem(lesson: DsaLesson): PatternInfo {
  const exact = EXACT_PATTERNS[lesson.id];
  if (exact) return exact;

  const text = `${lesson.title} ${lesson.category} ${lesson.problemPrompt} ${lesson.tagline}`.toLowerCase();
  const cat = lesson.category.toLowerCase();
  const vis = lesson.interactiveDebug.visualizer;

  // Course Guides (g-*) & specific topic pattern inference
  if (lesson.id === 'g-big-o' || text.includes('big-o') || text.includes('complexity')) {
    return {
      patternName: 'Asymptotic Dominance & Growth Analysis',
      patternFamily: 'Algorithmic Foundations',
      howToIdentify: [
        'Constraint bounds tell you the required target time complexity (n <= 10^5 needs O(n log n) or O(n); n <= 20 allows O(2^n)).',
        'Nested loops over independent indices indicate O(n * m); halving search space each step indicates O(log n).',
      ],
      triggerKeywords: ['constraints -> complexity', 'drop constants', 'worst-case growth'],
      keyInvariant: 'Match input size constraints cleanly: 10^8 ops/sec budget determines if O(n^2) passes or TLEs.',
    };
  }
  if (lesson.id === 'g-memory-pointers' || text.includes('memory') || text.includes('mutability')) {
    return {
      patternName: 'Object Reference & Aliasing Awareness',
      patternFamily: 'Python Memory Model',
      howToIdentify: [
        'Nested lists created with `[[]] * n` mutate together because all slots reference the same list ID.',
        'Mutable default parameters or missing `path[:]` copies silently corrupt shared state.',
      ],
      triggerKeywords: ['id() / is aliasing', 'shallow copy path[:]', 'mutable vs immutable'],
      keyInvariant: 'Variables in Python bind names to heap objects — copy slices (`arr[:]`) whenever storing snapshots.',
    };
  }
  if (lesson.id === 'g-recursion' || lesson.id === 'g-divide-conquer') {
    return {
      patternName: 'Base Case + Subproblem Decomposition',
      patternFamily: 'Recursion & Divide-and-Conquer',
      howToIdentify: [
        'Problem naturally breaks into smaller identical instances (trees, sorted halves, combinatorial choices).',
        'Ask: what is the smallest trivial input (base case) and how do subproblem results combine?',
      ],
      triggerKeywords: ['self-similar subproblems', 'base case', 'call stack frames'],
      keyInvariant: 'Every recursive path must strictly shrink the input toward a halting base case.',
    };
  }
  if (cat.includes('sliding window') || text.includes('sliding window') || text.includes('substring') || text.includes('window')) {
    return {
      patternName: 'Sliding Window (Expand Right, Shrink Left)',
      patternFamily: 'Two Pointers & Sliding Window',
      howToIdentify: [
        'Asks for longest/shortest/count of a CONTIGUOUS subarray or substring.',
        'All numbers/counts are monotonic when adding/removing ends (non-negative values or frequency counts).',
      ],
      triggerKeywords: ['contiguous subarray/substring', 'longest / shortest', 'window state'],
      keyInvariant: 'Expand `right` to satisfy constraint; shrink `left` while restoring validity or optimizing length.',
    };
  }
  if (cat.includes('two pointers') || text.includes('two pointers') || text.includes('palindrome') || text.includes('two sum ii')) {
    return {
      patternName: 'Two Pointers (Converging or Fast/Slow)',
      patternFamily: 'Two Pointers',
      howToIdentify: [
        'Input is sorted, symmetric, or asks for pair/triplet relationships in O(1) extra space.',
        'Moving one pointer monotonically rules out impossible combinations in linear time.',
      ],
      triggerKeywords: ['sorted array', 'in-place O(1) space', 'pair / symmetry'],
      keyInvariant: 'Maintain invariant on `[left..right]` so each pointer moves at most `n` steps total.',
    };
  }
  if (text.includes('prefix sum') || text.includes('subarray sum')) {
    return {
      patternName: 'Prefix Sum + Differential Lookup',
      patternFamily: 'Prefix & Difference Arrays',
      howToIdentify: [
        'Repeated immutable range sum queries `[l..r]` or subarray target sums with negative numbers.',
      ],
      triggerKeywords: ['range sum query', 'subarray equals k', 'pre[r+1] - pre[l]'],
      keyInvariant: 'Build `pre[i+1] = pre[i] + nums[i]` so any slice sum computes in O(1).',
    };
  }
  if (text.includes('interval') || text.includes('meeting room') || text.includes('non-overlapping')) {
    return {
      patternName: 'Sort Intervals (Start for Merge / End for Greedy)',
      patternFamily: 'Intervals & Greedy',
      howToIdentify: [
        'Input consists of `[start, end]` pairs asking to merge overlaps, count conflicts, or pick max non-overlapping intervals.',
      ],
      triggerKeywords: ['[start, end] pairs', 'overlap check', 'sort before sweep'],
      keyInvariant: 'Merge overlaps -> sort by `start`; maximize non-overlapping count -> sort by `end`.',
  };
  }
  if (text.includes('kmp') || text.includes('pattern matching') || text.includes('needle')) {
    return {
      patternName: 'Prefix-Function / Rolling String Matching',
      patternFamily: 'String Pattern Matching',
      howToIdentify: [
        'Find occurrences of needle string inside haystack without re-scanning matched prefixes.',
      ],
      triggerKeywords: ['substring search', 'LPS failure table', 'no backtracking on text'],
      keyInvariant: 'Precompute longest proper prefix == suffix (`lps`) so mismatches fall back in amortized O(1).',
    };
  }
  if (text.includes('matrix') || text.includes('2d array') || text.includes('rotate image') || text.includes('spiral')) {
    return {
      patternName: '2D Boundary / Layer Traversal',
      patternFamily: 'Matrix & Grid Indexing',
      howToIdentify: [
        'In-place matrix transformations, diagonals, or layer-by-layer spiral boundaries.',
      ],
      triggerKeywords: ['rows x cols', 'top/bottom/left/right bounds', 'transpose + reverse'],
      keyInvariant: 'Decompose complex 2D rotations into simple transpose + row-reversal or four shrinking walls.',
    };
  }
  if (vis === 'linked-list' || cat.includes('linked list')) {
    const isFastSlow = text.includes('middle') || text.includes('cycle') || text.includes('nth') || text.includes('palindrome') || text.includes('reorder');
    return {
      patternName: isFastSlow ? 'Dummy Head + Fast/Slow Two Pointers' : 'Dummy Head Pointer Rewiring',
      patternFamily: 'Linked Lists',
      howToIdentify: [
        'Head itself might be deleted, merged, or reordered -> create `dummy = ListNode(0, head)` to avoid head edge cases.',
        isFastSlow
          ? 'Need relative distance (`n` steps gap) or midpoint/cycle without a length pass -> advance `fast` ahead of `slow`.'
          : 'Rewiring nodes in O(1) space -> save `nxt = curr.next` BEFORE mutating `.next`.',
      ],
      triggerKeywords: ['ListNode next pointers', 'dummy sentinel', 'O(1) rewiring'],
      keyInvariant: 'Use `dummy` sentinel so `dummy.next` always points to the valid result head.',
    };
  }
  if (vis === 'stack-queue' || cat.includes('stack') || cat.includes('queue')) {
    const isMono = text.includes('monotonic') || text.includes('greater') || text.includes('temperature') || text.includes('histogram') || text.includes('window maximum');
    return {
      patternName: isMono ? 'Monotonic Stack / Deque' : 'LIFO Stack / FIFO Deque Simulation',
      patternFamily: 'Stacks & Queues',
      howToIdentify: [
        isMono
          ? 'Find nearest larger/smaller element to the left/right, or keep running window extremes.'
          : 'Match nested structures, undo operations, reverse polish expressions, or process items strictly in arrival order.',
      ],
      triggerKeywords: isMono
        ? ['next greater/smaller', 'monotonic invariant', 'store indices']
        : ['LIFO / FIFO', 'collections.deque', 'amortized O(1) popleft'],
      keyInvariant: isMono
        ? 'Evict dominated elements on push so candidates remain strictly monotonic.'
        : 'Use Python list for stacks (`append`/`pop`) and `collections.deque` for queues (`append`/`popleft`).',
    };
  }
  if (vis === 'dict-set' || cat.includes('hashing') || text.includes('hash') || text.includes('bloom') || text.includes('isomorphic') || text.includes('ransom') || text.includes('word pattern') || text.includes('happy number')) {
    return {
      patternName: 'O(1) Hash Map / Hash Set Lookup & Bijection',
      patternFamily: 'Hashing & Dictionaries',
      howToIdentify: [
        'Trade O(n) extra memory to eliminate nested O(n) search loops or verify 1-to-1 mappings.',
        'Cycle detection in numeric sequences (`Happy Number`) -> track visited values in a `set`.',
      ],
      triggerKeywords: ['O(1) membership', 'bijection mapping', 'frequency Counter'],
      keyInvariant: 'Choose `dict` for key->value association, `set` for uniqueness, and `Counter` for multiset counts.',
    };
  }
  if (vis === 'tree' || cat.includes('tree')) {
    if (text.includes('trie') || text.includes('prefix tree')) {
      return {
        patternName: 'Prefix Trie (Multi-Way Character Dict)',
        patternFamily: 'Trees & Tries',
        howToIdentify: [
          'Fast prefix lookup, autocomplete, or simultaneous word-grid search across a shared dictionary.',
        ],
        triggerKeywords: ['startsWith prefix', 'TrieNode children dict', 'is_end flag'],
        keyInvariant: 'Each edge represents one character; `children: dict[str, TrieNode]` shares prefixes cleanly.',
      };
    }
    if (text.includes('segment tree')) {
      return {
        patternName: 'Bottom-Up Iterative Segment Tree',
        patternFamily: 'Range Query Trees',
        howToIdentify: [
          'Both frequent point updates AND frequent range queries (sum/min/max) in O(log n) each.',
        ],
        triggerKeywords: ['mutable array + range query', 'O(log n) update & query', '2*n array'],
        keyInvariant: 'Store leaves at indices `[n..2n-1]` and internal aggregates upward down to `tree[1]`.',
      };
    }
    if (text.includes('level') || text.includes('zigzag')) {
      return {
        patternName: 'BFS Level-Order Queue Snapshot',
        patternFamily: 'Trees (BFS)',
        howToIdentify: [
          'Process tree row by row (`for _ in range(len(q)):`), depth-aware aggregation, or zigzag reversal.',
        ],
        triggerKeywords: ['level by level', 'deque snapshot len(q)', 'tree width/depth'],
        keyInvariant: 'Capture `level_size = len(q)` before the inner loop so each iteration handles exactly one tree level.',
      };
    }
    if (text.includes('bst') || text.includes('binary search tree') || text.includes('kth smallest')) {
      return {
        patternName: 'BST Ordering / Bounds / In-Order Sorted DFS',
        patternFamily: 'Binary Search Trees',
        howToIdentify: [
          'Exploit `left < root < right` to prune half the tree (`O(h)`) or obtain sorted order via In-Order DFS.',
        ],
        triggerKeywords: ['BST property', 'inorder gives sorted', '(low, high) bounds'],
        keyInvariant: 'Pass `(low, high)` down to validate; prune left/right comparison in LCA/search.',
      };
    }
    return {
      patternName: 'Recursive Tree DFS (Combine Left & Right)',
      patternFamily: 'Binary Trees',
      howToIdentify: [
        'Every subtree solves the exact same problem on `node.left` and `node.right`.',
        'Decide between Top-Down (pass bounds/depth down) vs Bottom-Up (return height/diameter/lca up).',
      ],
      triggerKeywords: ['if not node: return base', 'left + right subtrees', 'preorder / postorder'],
      keyInvariant: 'Handle `None` cleanly in the first line, compute left/right results, and combine at the parent.',
    };
  }
  if (vis === 'heap' || cat.includes('heap')) {
    const isTwoHeaps = text.includes('median') || text.includes('ipo');
    return {
      patternName: isTwoHeaps ? 'Dual Balanced Heaps (Max-Heap + Min-Heap)' : 'Bounded Min-Heap / Priority Queue (`heapq`)',
      patternFamily: 'Heaps & Priority Queues',
      howToIdentify: [
        isTwoHeaps
          ? 'Dynamic running median or dual-constraint selection requires fast access to the middle/split boundary.'
          : 'Repeatedly extract the min/max, merge k sorted streams, or retain only the Top-K largest elements.',
      ],
      triggerKeywords: isTwoHeaps
        ? ['streaming median', 'negate values for max-heap', 'size diff <= 1']
        : ['Kth largest / smallest', 'k sorted lists', 'heapq min-heap'],
      keyInvariant: isTwoHeaps
        ? 'Keep `len(low) == len(high)` or `len(low) == len(high) + 1` after balancing negations.'
        : 'Push into min-heap and `heappop()` whenever `len(heap) > k` to keep top K largest in O(n log k).',
    };
  }
  if (vis === 'graph' || cat.includes('graph')) {
    if (text.includes('topological') || text.includes('course schedule')) {
      return {
        patternName: "Kahn's Topological Sort (Indegree BFS)",
        patternFamily: 'Directed Graphs (DAG)',
        howToIdentify: [
          'Prerequisites, build dependencies, or directed ordering constraints (`u` must come before `v`).',
        ],
        triggerKeywords: ['prerequisites', 'DAG cycle / order', 'indegree == 0'],
        keyInvariant: 'Enqueue nodes with `indegree == 0`, pop and decrement neighbor indegrees; visited < n implies a cycle!',
      };
    }
    if (text.includes('union-find') || text.includes('valid tree') || text.includes('connected components') || text.includes('kruskal') || text.includes('spanning tree')) {
      return {
        patternName: 'Union-Find (Disjoint Set + Path Compression)',
        patternFamily: 'Graph Connectivity',
        howToIdentify: [
          'Repeatedly merge edges and check if two nodes already belong to the same component or create a cycle.',
        ],
        triggerKeywords: ['dynamic components', 'cycle in undirected graph', 'find/union'],
        keyInvariant: 'Compress paths in `find(x)` and merge smaller rank/size under larger; cycle occurs iff `find(u) == find(v)`.',
      };
    }
    if (text.includes('shortest') || text.includes('delay') || text.includes('bellman') || text.includes('floyd') || text.includes('cheapest flights') || text.includes('prim')) {
      return {
        patternName: 'Weighted Graph Relaxation / Dijkstra Min-Heap',
        patternFamily: 'Weighted Graph Paths & MST',
        howToIdentify: [
          'Positive edge weights -> Dijkstra `heapq` (O((V+E) log V)); negative weights or `<= k` stops -> Bellman-Ford; all-pairs -> Floyd-Warshall.',
        ],
        triggerKeywords: ['weighted edges', 'min total cost / delay', 'relaxation'],
        keyInvariant: 'Greedy-pop shortest settled distance in Dijkstra, skipping stale heap entries via `if d > dist[u]: continue`.',
      };
    }
    return {
      patternName: 'Graph / Grid Traversal (BFS Shortest / DFS Explore)',
      patternFamily: 'Graphs (BFS / DFS)',
      howToIdentify: [
        'Entities connected by relationships or 4-directional 2D grid neighbors (`islands`, `flood fill`, `word ladder`).',
        'Shortest steps on unweighted graph/grid -> BFS; full component/cycle exploration -> DFS.',
      ],
      triggerKeywords: ['visited set', '4-dir grid / adj list', 'BFS shortest steps vs DFS'],
      keyInvariant: 'Mark visited AT ENQUEUE time in BFS (not on pop) so nodes never enter the queue multiple times.',
    };
  }
  if (cat.includes('binary search') || cat.includes('sorting') || text.includes('binary search') || text.includes('rotated') || text.includes('koko') || text.includes('sort') || text.includes('quickselect')) {
    if (text.includes('koko') || text.includes('answer') || text.includes('ship')) {
      return {
        patternName: 'Binary Search on the Answer Space',
        patternFamily: 'Binary Search',
        howToIdentify: [
          'Asks for MINIMUM capacity/speed or MAXIMUM gap such that a feasibility helper flips monotonically `False..False -> True..True`.',
        ],
        triggerKeywords: ['minimum X such that', 'monotonic feasible(mid)', 'search range [lo..hi]'],
        keyInvariant: 'Write boolean `feasible(mid)` first; binary search smallest valid `mid`.',
      };
    }
    if (text.includes('sort') || text.includes('quickselect') || text.includes('radix') || text.includes('stability') || text.includes('kth largest')) {
      return {
        patternName: 'Divide-and-Conquer Sort / Hoare Quickselect',
        patternFamily: 'Sorting & Selection',
        howToIdentify: [
          'Order items or extract kth order statistic cleanly without full sorting.',
        ],
        triggerKeywords: ['merge / partition', 'kth order statistic', 'Timsort stable O(n log n)'],
        keyInvariant: 'Merge Sort splits evenly (`O(n log n)` worst-case); Quickselect recurses into ONE partition half (`O(n)` average).',
      };
    }
    return {
      patternName: 'Monotonic Bounds Binary Search (`bisect` / `[l, r]`)',
      patternFamily: 'Binary Search',
      howToIdentify: [
        'Sorted array (or partially rotated sorted array where one half is always sorted) requiring O(log n) lookup.',
      ],
      triggerKeywords: ['O(log n)', 'sorted / rotated', 'left <= right or bisect_left'],
      keyInvariant: 'Determine which half stays sorted/monotonic around `mid` and discard the impossible half safely.',
    };
  }
  if (cat.includes('greedy') || text.includes('jump game') || text.includes('gas station') || text.includes('huffman') || text.includes('greedy')) {
    return {
      patternName: 'Locally Optimal Greedy Invariant',
      patternFamily: 'Greedy Algorithms',
      howToIdentify: [
        'Local optimal choice (farthest jump reach, earliest finish time, resetting negative tank) never blocks a globally optimal solution.',
      ],
      triggerKeywords: ['earliest finish / farthest reach', 'single pass O(1) space', 'verify exchange argument'],
      keyInvariant: 'Prove why swapping a non-greedy step for the greedy step can never worsen the answer.',
    };
  }
  if (cat.includes('backtracking') || vis === 'recursion') {
    return {
      patternName: 'Choose -> Explore -> Undo Backtracking DFS',
      patternFamily: 'Recursion & Backtracking',
      howToIdentify: [
        'Enumerate ALL valid subsets, permutations, combinations, partitions, or board placements.',
        'Small constraints (`n <= 20` or board size `<= 9`) signal exponential search with pruning.',
      ],
      triggerKeywords: ['return all valid combinations', 'n <= 15..20', 'copy path[:] & pop()'],
      keyInvariant: 'Append `path[:]`, explore deeper choices, then undo mutation (`path.pop()` / unmark visited) cleanly.',
    };
  }
  if (vis === 'dp-table' || cat.includes('dynamic programming') || cat.includes('dp')) {
    return {
      patternName: 'State Transition DP (Subproblem -> Table)',
      patternFamily: 'Dynamic Programming',
      howToIdentify: [
        'Counts total ways OR optimizes min/max cost across overlapping decisions where greedy fails.',
        'Define `dp[state]` clearly in plain English, write base cases, then relate `dp[state]` to smaller states.',
      ],
      triggerKeywords: ['optimal min/max or count ways', 'overlapping subproblems', 'memoize or tabulate'],
      keyInvariant: 'Check loop dependency direction carefully (forward for unbounded/prefix; backward for 0/1 space compression).',
    };
  }
  if (vis === 'bits' || cat.includes('bit')) {
    return {
      patternName: 'Bitwise Masks, XOR Cancellation & Bitsets',
      patternFamily: 'Bit Manipulation',
      howToIdentify: [
        'Exact duplicate pairs (`XOR`), subset state compression (`1 << n`), or O(1) power-of-2 / parity checks.',
      ],
      triggerKeywords: ['XOR self-cancel x^x=0', 'mask (1 << k)', 'n & (n - 1)'],
      keyInvariant: 'Wrap mask shifts in parentheses before `==` because `&` / `|` have lower precedence than comparisons!',
    };
  }

  return {
    patternName: 'Structured Python Problem Solving',
    patternFamily: lesson.category,
    howToIdentify: [
      'Trace small examples manually to spot repeated work or monotonic invariants.',
      'Pick the matching Python collection (`list`, `dict`, `set`, `deque`, `heapq`) to make the bottleneck O(1) or O(log n).',
    ],
    triggerKeywords: ['brute force -> bottleneck', 'Python built-ins', 'invariant'],
    keyInvariant: 'Write the clear baseline solution first, isolate its inner bottleneck, then upgrade the data structure.',
  };
}

export function getLessonPattern(lesson: DsaLesson): PatternInfo {
  return inferFromGuideOrProblem(lesson);
}
