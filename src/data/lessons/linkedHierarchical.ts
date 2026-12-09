import type { DsaLesson } from '../../types/dsa';

export const linkedHierarchicalLessons: DsaLesson[] = [
  {
    id: 'linked-lists',
    order: 8,
    title: 'Linked Lists (Python Classes & Pointers)',
    shortTitle: 'Linked Lists',
    category: 'Linked & Hierarchical',
    difficulty: 'Intermediate',
    tagline: 'Model nodes with Python classes, manipulate object references safely, and reverse pointers in O(1) space.',
    beginnerExplanation: [
      'Python does not have raw C-style pointers, because **every Python variable is already an object reference**. A singly linked list is implemented cleanly with a `ListNode` class holding `self.val` and `self.next` (defaulting to `None`).',
      'Assigning `curr = head` does not copy any nodes — both `curr` and `head` point to the exact same `ListNode` instance in memory! Mutating `curr.next = prev` changes that node’s outgoing link directly.',
      'Reversing a linked list in-place uses three references: `prev = None`, `curr = head`, and `nxt = curr.next` (saved before breaking the link so we don’t lose the rest of the list).'
    ],
    syntaxAndBuiltins: [
      {
        title: 'ListNode Class & Dummy Head Pattern',
        code: `class ListNode:
    def __init__(self, val: int = 0, next: "ListNode | None" = None):
        self.val = val
        self.next = next

dummy = ListNode(0)     # Dummy sentinel avoids empty-head edge cases
tail = dummy
for x in [1, 2, 3]:
    tail.next = ListNode(x)
    tail = tail.next
head = dummy.next`,
        notes: 'Using a `dummy = ListNode(0)` sentinel eliminates special cases when inserting or deleting at the head.'
      }
    ],
    pseudocode: `function reverse_list(head):
    prev <- None
    curr <- head
    while curr is not None:
        nxt <- curr.next
        curr.next <- prev
        prev <- curr
        curr <- nxt
    return prev`,
    problemTitle: 'Reverse Linked List',
    problemPrompt:
      'Given the `head` of a singly linked list defined with `class ListNode(val=0, next=None)`, reverse the list in-place and return the new head.',
    constraints: [
      '0 <= number of nodes <= 5000',
      '-5000 <= Node.val <= 5000',
      'Implement iteratively in O(1) extra space (and optionally recursively).'
    ],
    starterCode: `class ListNode:
    def __init__(self, val: int = 0, next=None):
        self.val = val
        self.next = next

def reverse_list(head: ListNode | None) -> ListNode | None:
    """
    Reverse a singly linked list in-place and return the new head.
    """
    # Write your Python solution here
    pass
`,
    defaultCustomInput: `# Helper to build and print list
def to_list(node):
    out = []
    while node:
        out.append(node.val)
        node = node.next
    return out

head = ListNode(1, ListNode(2, ListNode(3, ListNode(4))))
print(to_list(reverse_list(head)))`,
    entryFunction: 'reverse_list',
    completeImplementation: {
      title: 'Iterative Three-Pointer Reversal',
      explanation:
        'Maintains `prev` and `curr`. In each step, saves `nxt = curr.next`, flips `curr.next = prev`, and advances `prev, curr = curr, nxt`.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      code: `class ListNode:
    def __init__(self, val: int = 0, next=None):
        self.val = val
        self.next = next

def reverse_list(head: ListNode | None) -> ListNode | None:
    prev = None
    curr = head
    while curr is not None:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    return prev`
    },
    bruteForceSolution: {
      title: 'Extra-Space Stack / Array Rebuild',
      explanation:
        'Collects all node values in a Python `list`, then rebuilds a brand-new linked list in reverse order.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      code: `class ListNode:
    def __init__(self, val: int = 0, next=None):
        self.val = val
        self.next = next

def reverse_list(head: ListNode | None) -> ListNode | None:
    vals = []
    curr = head
    while curr is not None:
        vals.append(curr.val)
        curr = curr.next
    dummy = ListNode(0)
    tail = dummy
    for v in reversed(vals):
        tail.next = ListNode(v)
        tail = tail.next
    return dummy.next`
    },
    optimizedSolution: {
      title: 'Optimized (In-Place Pointer Flip)',
      explanation:
        'Reuses existing `ListNode` objects in O(1) auxiliary space by redirecting `.next` references.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(1)',
      code: `class ListNode:
    def __init__(self, val: int = 0, next=None):
        self.val = val
        self.next = next

def reverse_list(head: ListNode | None) -> ListNode | None:
    prev, curr = None, head
    while curr:
        curr.next, prev, curr = prev, curr, curr.next
    return prev`
    },
    complexityAnalysis: {
      time: 'O(n)',
      space: 'O(1)',
      breakdown: [
        'Each node is visited once in the `while curr:` loop -> O(n) time.',
        'Only three references (`prev`, `curr`, `nxt`) are used -> O(1) space (whereas recursion uses O(n) call stack space).'
      ]
    },
    interviewTips: [
      'Avoid simultaneous chained assignment `curr.next, prev, curr = prev, curr, curr.next` unless you are 100% sure of Python’s left-to-right target evaluation order — explicit `nxt = curr.next` is clearer and bug-proof!',
      'Always test `head is None` (empty list) and a 1-node list.',
      'For cycle detection (`has_cycle`), use `slow` and `fast` pointers moving 1 and 2 steps, checking `while fast and fast.next:`.'
    ],
    interactiveDebug: {
      title: 'Linked List Pointer Reversal Trace',
      description: 'Watch `prev`, `curr`, and `nxt` references rewire `ListNode.next` links in memory.',
      visualizer: 'linked-list',
      pointerNames: ['head', 'prev', 'curr', 'nxt'],
      primaryVars: ['head', 'prev', 'curr'],
      code: `class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def reverse_list(head):
    prev = None
    curr = head
    while curr is not None:
        nxt = curr.next
        curr.next = prev
        prev = curr
        curr = nxt
    return prev

head = ListNode(10, ListNode(20, ListNode(30, ListNode(40))))
new_head = reverse_list(head)
print("New head val:", new_head.val)`
    },
    testCases: [
      {
        id: 'll-1',
        name: 'Four-node list',
        inputDisplay: '[1, 2, 3, 4]',
        pythonCall: '(lambda h: (lambda fn: fn(fn, reverse_list(h)))(lambda s, n: [] if n is None else [n.val] + s(s, n.next)))(ListNode(1, ListNode(2, ListNode(3, ListNode(4)))))',
        expectedPython: '[4, 3, 2, 1]'
      },
      {
        id: 'll-2',
        name: 'Two-node list',
        inputDisplay: '[1, 2]',
        pythonCall: '(lambda h: (lambda fn: fn(fn, reverse_list(h)))(lambda s, n: [] if n is None else [n.val] + s(s, n.next)))(ListNode(1, ListNode(2)))',
        expectedPython: '[2, 1]'
      },
      {
        id: 'll-3',
        name: 'Empty list (None)',
        inputDisplay: 'None',
        pythonCall: 'reverse_list(None)',
        expectedPython: 'None'
      },
      {
        id: 'll-4',
        name: 'Single node (Hidden)',
        inputDisplay: '[99]',
        pythonCall: '(lambda h: (lambda fn: fn(fn, reverse_list(h)))(lambda s, n: [] if n is None else [n.val] + s(s, n.next)))(ListNode(99))',
        expectedPython: '[99]',
        isHidden: true
      }
    ]
  },

  {
    id: 'trees-bst',
    order: 9,
    title: 'Binary Trees & BST (Classes & Traversals)',
    shortTitle: 'Binary Trees & BST',
    category: 'Linked & Hierarchical',
    difficulty: 'Intermediate',
    tagline: 'Represent trees with TreeNode classes and traverse using recursive DFS bounds or deque BFS.',
    beginnerExplanation: [
      'A binary tree node in Python is a simple `TreeNode` class with `val`, `left`, and `right` attributes. Every tree problem can be broken down into: what does a node return to its parent, or what bounds `(low, high)` does a parent pass down to its children?',
      'A **Binary Search Tree (BST)** guarantees that for every node: **all** values in its left subtree are strictly smaller (`< node.val`), and **all** values in its right subtree are strictly greater (`> node.val`).',
      'A classic beginner trap is checking only `node.left.val < node.val < node.right.val` — that fails when a deep right-child of a left subtree violates an ancestor’s bound! Passing `(low, high)` bounds (`float("-inf")` and `float("inf")`) catches every violation.'
    ],
    syntaxAndBuiltins: [
      {
        title: 'TreeNode & DFS/BFS Templates',
        code: `class TreeNode:
    def __init__(self, val: int = 0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

# Python infinity bounds for BST validation
low, high = float("-inf"), float("inf")`,
        notes: '`float("-inf")` and `float("inf")` work cleanly with integer comparisons in Python.'
      }
    ],
    pseudocode: `function is_valid_bst(node, low = -inf, high = +inf):
    if node is None:
        return True
    if not (low < node.val < high):
        return False
    return (is_valid_bst(node.left, low, node.val) and
            is_valid_bst(node.right, node.val, high))`,
    problemTitle: 'Validate Binary Search Tree',
    problemPrompt:
      'Given the `root` of a binary tree (`TreeNode(val, left, right)`), return `True` if it is a valid Binary Search Tree (BST), or `False` otherwise.',
    constraints: [
      '1 <= number of nodes <= 10^4',
      '-2^31 <= Node.val <= 2^31 - 1',
      'Strictly less on left subtree, strictly greater on right subtree.'
    ],
    starterCode: `class TreeNode:
    def __init__(self, val: int = 0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def is_valid_bst(root: TreeNode | None) -> bool:
    """
    Return True if root is a valid Binary Search Tree.
    """
    # Write your Python solution here
    pass
`,
    defaultCustomInput: `root = TreeNode(5, TreeNode(3), TreeNode(8, TreeNode(6), TreeNode(9)))
print(is_valid_bst(root))`,
    entryFunction: 'is_valid_bst',
    completeImplementation: {
      title: 'Recursive DFS with (low, high) Bounds',
      explanation:
        'Passes shrinking valid `(low, high)` bounds down the recursion tree, verifying `low < node.val < high` at every node.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(h)',
      code: `class TreeNode:
    def __init__(self, val: int = 0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def is_valid_bst(root: TreeNode | None) -> bool:
    def validate(node: TreeNode | None, low: float, high: float) -> bool:
        if node is None:
            return True
        if not (low < node.val < high):
            return False
        return (
            validate(node.left, low, node.val)
            and validate(node.right, node.val, high)
        )

    return validate(root, float("-inf"), float("inf"))`
    },
    bruteForceSolution: {
      title: 'In-Order Traversal Collect + Sorted Check',
      explanation:
        'Performs an in-order traversal into a Python `list` and checks that every element is strictly greater than the previous one.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(n)',
      code: `class TreeNode:
    def __init__(self, val: int = 0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def is_valid_bst(root: TreeNode | None) -> bool:
    order = []
    def inorder(node):
        if not node:
            return
        inorder(node.left)
        order.append(node.val)
        inorder(node.right)
    inorder(root)
    return all(order[i] < order[i + 1] for i in range(len(order) - 1))`
    },
    optimizedSolution: {
      title: 'Optimized (Bounded DFS / Iterative In-Order)',
      explanation:
        'Validates bounds top-down without storing the entire traversal list, using O(h) recursion stack space.',
      timeComplexity: 'O(n)',
      spaceComplexity: 'O(h)',
      code: `class TreeNode:
    def __init__(self, val: int = 0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def is_valid_bst(root: TreeNode | None) -> bool:
    def dfs(node, low, high):
        if not node:
            return True
        if not (low < node.val < high):
            return False
        return dfs(node.left, low, node.val) and dfs(node.right, node.val, high)
    return dfs(root, float("-inf"), float("inf"))`
    },
    complexityAnalysis: {
      time: 'O(n)',
      space: 'O(h)',
      breakdown: [
        'Each of the `n` nodes is visited once -> O(n) time.',
        'Recursion depth equals tree height `h` (`O(log n)` balanced, `O(n)` skewed) -> O(h) space.'
      ]
    },
    interviewTips: [
      'Python supports chained comparisons cleanly: `if not (low < node.val < high):`!',
      'Watch out for duplicate values: standard BST definitions require strict inequality `<`, not `<=`.',
      'In very deep skewed trees (depth > 1000), Python’s default recursion limit (`sys.getrecursionlimit() == 1000`) can hit `RecursionError`; mention an iterative stack traversal as an alternative.'
    ],
    interactiveDebug: {
      title: 'BST Validation Recursive Trace',
      description: 'Inspect the binary tree structure, active `node` pointer, and `(low, high)` bounds across recursive calls.',
      visualizer: 'tree',
      pointerNames: ['node', 'root'],
      primaryVars: ['root', 'node'],
      code: `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

def validate(node, low, high):
    if node is None:
        return True
    if not (low < node.val < high):
        return False
    left_ok = validate(node.left, low, node.val)
    right_ok = validate(node.right, node.val, high)
    return left_ok and right_ok

root = TreeNode(5, TreeNode(3, TreeNode(1), TreeNode(4)), TreeNode(8, TreeNode(6), TreeNode(9)))
ans = validate(root, float("-inf"), float("inf"))
print("Valid BST:", ans)`
    },
    testCases: [
      {
        id: 'tb-1',
        name: 'Valid 3-level BST',
        inputDisplay: 'Tree(5, left=3, right=8(6, 9))',
        pythonCall: 'is_valid_bst(TreeNode(5, TreeNode(3), TreeNode(8, TreeNode(6), TreeNode(9))))',
        expectedPython: 'True'
      },
      {
        id: 'tb-2',
        name: 'Deep violation in right subtree',
        inputDisplay: 'Tree(5, left=1, right=4(3, 6))',
        pythonCall: 'is_valid_bst(TreeNode(5, TreeNode(1), TreeNode(4, TreeNode(3), TreeNode(6))))',
        expectedPython: 'False'
      },
      {
        id: 'tb-3',
        name: 'Duplicate node value',
        inputDisplay: 'Tree(2, left=2, right=2)',
        pythonCall: 'is_valid_bst(TreeNode(2, TreeNode(2), TreeNode(2)))',
        expectedPython: 'False'
      },
      {
        id: 'tb-4',
        name: 'Empty tree (Hidden)',
        inputDisplay: 'None',
        pythonCall: 'is_valid_bst(None)',
        expectedPython: 'True',
        isHidden: true
      }
    ]
  },

  {
    id: 'heaps',
    order: 10,
    title: 'Heaps & Priority Queues (heapq)',
    shortTitle: 'Heaps (heapq)',
    category: 'Linked & Hierarchical',
    difficulty: 'Intermediate',
    tagline: 'Use Python’s heapq min-heap on lists, simulate max-heaps via negation, and solve Top-K in O(n log k).',
    beginnerExplanation: [
      'Python’s `heapq` module implements a **min-heap** directly on top of a regular Python `list`! The smallest item is always at `heap[0]`, `heapq.heappush(heap, x)` inserts in O(log n), and `heapq.heappop(heap)` pops the smallest in O(log n).',
      'Turning an existing list into a valid heap with `heapq.heapify(arr)` takes **O(n)** linear time (faster than pushing `n` items one by one in O(n log n)).',
      'Python has no separate `max_heap` class — to build a **max-heap** for numbers, negate values when pushing (`-x`) and negate again when popping (`-heapq.heappop(h)`). For Finding the Kth Largest element, keeping a **min-heap of size k** is even smarter: `heap[0]` is always the Kth largest!'
    ],
    syntaxAndBuiltins: [
      {
        title: 'heapq Core Operations',
        code: `import heapq

h = [5, 2, 8, 1]
heapq.heapify(h)                # In-place O(n) -> [1, 2, 8, 5]
heapq.heappush(h, 3)            # O(log n)
smallest = heapq.heappop(h)     # 1 - O(log n)
# Max-heap trick for numbers: push -x, pop -heapq.heappop(max_h)`,
        notes: 'You can also push tuples like `(priority, item)` — `heapq` compares tuples lexicographically!'
      }
    ],
    pseudocode: `function find_kth_largest(nums, k):
    min_heap <- []
    for num in nums:
        heapq.heappush(min_heap, num)
        if len(min_heap) > k:
            heapq.heappop(min_heap)
    return min_heap[0]`,
    problemTitle: 'Kth Largest Element in an Array',
    problemPrompt:
      'Given an integer list `nums` and an integer `k`, return the `k`-th largest element in sorted order (not the `k`-th distinct element) using `heapq`.',
    constraints: [
      '1 <= k <= len(nums) <= 10^5',
      '-10^4 <= nums[i] <= 10^4'
    ],
    starterCode: `import heapq

def find_kth_largest(nums: list[int], k: int) -> int:
    """
    Return the kth largest element in nums using heapq.
    """
    # Write your Python solution here
    pass
`,
    defaultCustomInput: 'print(find_kth_largest([3, 2, 1, 5, 6, 4], 2))',
    entryFunction: 'find_kth_largest',
    completeImplementation: {
      title: 'Fixed-Size Min-Heap of Size k',
      explanation:
        'Maintains a min-heap of the `k` largest elements seen so far. Whenever `len(min_heap) > k`, `heappop` evicts the smallest, leaving the `k`-th largest at `min_heap[0]`.',
      timeComplexity: 'O(n log k)',
      spaceComplexity: 'O(k)',
      code: `import heapq

def find_kth_largest(nums: list[int], k: int) -> int:
    min_heap: list[int] = []
    for num in nums:
        if len(min_heap) < k:
            heapq.heappush(min_heap, num)
        elif num > min_heap[0]:
            heapq.heapreplace(min_heap, num)
    return min_heap[0]`
    },
    bruteForceSolution: {
      title: 'Sort Descending & Index',
      explanation: 'Sorts the entire list in O(n log n) and returns `sorted(nums, reverse=True)[k - 1]`.',
      timeComplexity: 'O(n log n)',
      spaceComplexity: 'O(n)',
      code: `def find_kth_largest(nums: list[int], k: int) -> int:
    return sorted(nums, reverse=True)[k - 1]`
    },
    optimizedSolution: {
      title: 'Optimized (heapq.heapreplace Min-Heap of Size k)',
      explanation:
        'Using `heapq.heapreplace` avoids a separate push+pop when replacing the heap root, using only O(k) space.',
      timeComplexity: 'O(n log k)',
      spaceComplexity: 'O(k)',
      code: `import heapq

def find_kth_largest(nums: list[int], k: int) -> int:
    heap = nums[:k]
    heapq.heapify(heap)
    for num in nums[k:]:
        if num > heap[0]:
            heapq.heapreplace(heap, num)
    return heap[0]`
    },
    complexityAnalysis: {
      time: 'O(n log k)',
      space: 'O(k)',
      breakdown: [
        '`heapify(nums[:k])` takes O(k) time, followed by at most `n - k` heap updates of cost O(log k) -> O(n log k).',
        'Only `k` elements are kept in `heap`, giving O(k) space.'
      ]
    },
    interviewTips: [
      'When pushing `(priority, obj)` tuples into `heapq`, if `priority` can tie and `obj` is not comparable (like a `ListNode`), insert a tie-breaker counter: `(priority, idx, obj)`!',
      '`heapq.heapreplace(h, x)` pops and pushes in a single sift operation — faster than `heappush` + `heappop`.',
      'If `k` is close to `n`, a negated max-heap (`heapify([-x for x in nums])`) or Quickselect can also be discussed.'
    ],
    interactiveDebug: {
      title: 'Min-Heap Size-K Trace',
      description: 'Watch the binary min-heap `heap` maintain the top `k` largest numbers with `heap[0]` as the kth largest.',
      visualizer: 'heap',
      pointerNames: ['idx'],
      primaryVars: ['heap', 'nums'],
      code: `import heapq

def find_kth_largest(nums, k):
    heap = []
    for idx, num in enumerate(nums):
        heapq.heappush(heap, num)
        if len(heap) > k:
            heapq.heappop(heap)
    return heap[0]

ans = find_kth_largest([3, 2, 1, 5, 6, 4], 2)
print("2nd largest:", ans)`
    },
    testCases: [
      {
        id: 'hp-1',
        name: 'Standard array k=2',
        inputDisplay: 'nums = [3, 2, 1, 5, 6, 4], k = 2',
        pythonCall: 'find_kth_largest([3, 2, 1, 5, 6, 4], 2)',
        expectedPython: '5'
      },
      {
        id: 'hp-2',
        name: 'Duplicates present',
        inputDisplay: 'nums = [3, 2, 3, 1, 2, 4, 5, 5, 6], k = 4',
        pythonCall: 'find_kth_largest([3, 2, 3, 1, 2, 4, 5, 5, 6], 4)',
        expectedPython: '4'
      },
      {
        id: 'hp-3',
        name: 'Negative values',
        inputDisplay: 'nums = [-1, -5, 0, -2], k = 2',
        pythonCall: 'find_kth_largest([-1, -5, 0, -2], 2)',
        expectedPython: '-1'
      },
      {
        id: 'hp-4',
        name: 'Single element (Hidden)',
        inputDisplay: 'nums = [42], k = 1',
        pythonCall: 'find_kth_largest([42], 1)',
        expectedPython: '42',
        isHidden: true
      }
    ]
  },

  {
    id: 'graphs',
    order: 11,
    title: 'Graphs (Adjacency Lists, BFS & DFS)',
    shortTitle: 'Graphs (Adj Lists)',
    category: 'Linked & Hierarchical',
    difficulty: 'Intermediate',
    tagline: 'Represent sparse graphs with defaultdict(list) and find shortest unweighted paths with deque BFS.',
    beginnerExplanation: [
      'In Python interviews, graphs are almost always represented as an **adjacency list** using `collections.defaultdict(list)`, where `adj[u]` holds all neighbors of node `u`. For an undirected edge `(u, v)`, append to both `adj[u].append(v)` and `adj[v].append(u)`.',
      'Always keep a `visited = set()` so cycles in a graph never cause infinite loops!',
      '**Breadth-First Search (BFS)** with `collections.deque` explores nodes level-by-level in order of distance from `start`, making BFS guaranteed to find the **shortest path** (minimum edge count) in any unweighted graph.'
    ],
    syntaxAndBuiltins: [
      {
        title: 'Building an Adjacency List + BFS',
        code: `from collections import defaultdict, deque

adj = defaultdict(list)
for u, v in edges:
    adj[u].append(v)
    adj[v].append(u)

q = deque([(start, 0)])
visited = {start}`,
        notes: 'Mark `visited.add(neighbor)` AT ENQUEUE TIME (before `q.append`), not when popping — otherwise the same node gets queued multiple times!'
      }
    ],
    pseudocode: `function shortest_path(n, edges, src, dst):
    if src == dst: return 0
    adj <- defaultdict(list)
    for u, v in edges:
        adj[u].append(v); adj[v].append(u)
    q <- deque([(src, 0)])
    visited <- {src}
    while q:
        node, dist <- q.popleft()
        for nei in adj[node]:
            if nei == dst: return dist + 1
            if nei not in visited:
                visited.add(nei)
                q.append((nei, dist + 1))
    return -1`,
    problemTitle: 'Shortest Path in Unweighted Graph',
    problemPrompt:
      'Given `n` vertices (`0` to `n - 1`), an undirected `edges` list of `[u, v]` pairs, and `src`, `dst` vertices, return the length (number of edges) of the shortest path from `src` to `dst`, or `-1` if unreachable.',
    constraints: [
      '1 <= n <= 10^4',
      '0 <= len(edges) <= 2 * 10^4',
      '0 <= src, dst < n'
    ],
    starterCode: `from collections import defaultdict, deque

def shortest_path(n: int, edges: list[list[int]], src: int, dst: int) -> int:
    """
    Return the minimum number of edges between src and dst, or -1 if unreachable.
    """
    # Write your Python solution here
    pass
`,
    defaultCustomInput: 'print(shortest_path(6, [[0,1],[0,2],[1,3],[2,3],[3,4],[4,5]], 0, 5))',
    entryFunction: 'shortest_path',
    completeImplementation: {
      title: 'Adjacency List + Level-Order deque BFS',
      explanation:
        'Builds `adj = defaultdict(list)` from `edges`, then runs BFS from `src` tracking `(node, dist)` tuples and marking `visited` on enqueue.',
      timeComplexity: 'O(V + E)',
      spaceComplexity: 'O(V + E)',
      code: `from collections import defaultdict, deque

def shortest_path(n: int, edges: list[list[int]], src: int, dst: int) -> int:
    if src == dst:
        return 0

    adj: defaultdict[int, list[int]] = defaultdict(list)
    for u, v in edges:
        adj[u].append(v)
        adj[v].append(u)

    queue = deque([(src, 0)])
    visited = {src}

    while queue:
        node, dist = queue.popleft()
        for nei in adj[node]:
            if nei == dst:
                return dist + 1
            if nei not in visited:
                visited.add(nei)
                queue.append((nei, dist + 1))

    return -1`
    },
    bruteForceSolution: {
      title: 'Recursive DFS Exploring All Simple Paths',
      explanation:
        'Explores all simple paths via DFS backtracking to take the minimum length. Exponential in the worst case on dense graphs.',
      timeComplexity: 'O(V!)',
      spaceComplexity: 'O(V)',
      code: `from collections import defaultdict

def shortest_path(n: int, edges: list[list[int]], src: int, dst: int) -> int:
    adj = defaultdict(list)
    for u, v in edges:
        adj[u].append(v)
        adj[v].append(u)
    best = float("inf")
    def dfs(u, seen, dist):
        nonlocal best
        if dist >= best:
            return
        if u == dst:
            best = dist
            return
        for nei in adj[u]:
            if nei not in seen:
                seen.add(nei)
                dfs(nei, seen, dist + 1)
                seen.remove(nei)
    dfs(src, {src}, 0)
    return -1 if best == float("inf") else int(best)`
    },
    optimizedSolution: {
      title: 'Optimized (BFS with Early Target Check)',
      explanation:
        'BFS guarantees the very first time `dst` is discovered is along a shortest path, visiting each vertex and edge at most once.',
      timeComplexity: 'O(V + E)',
      spaceComplexity: 'O(V + E)',
      code: `from collections import defaultdict, deque

def shortest_path(n: int, edges: list[list[int]], src: int, dst: int) -> int:
    if src == dst:
        return 0
    adj = defaultdict(list)
    for u, v in edges:
        adj[u].append(v)
        adj[v].append(u)
    q = deque([(src, 0)])
    visited = {src}
    while q:
        u, d = q.popleft()
        for v in adj[u]:
            if v == dst:
                return d + 1
            if v not in visited:
                visited.add(v)
                q.append((v, d + 1))
    return -1`
    },
    complexityAnalysis: {
      time: 'O(V + E)',
      space: 'O(V + E)',
      breakdown: [
        'Building `adj` processes E edges; BFS visits each of V vertices and 2E directed adjacency entries once -> O(V + E).',
        '`adj`, `visited`, and `queue` together take O(V + E) space.'
      ]
    },
    interviewTips: [
      'Always clarify whether the graph is **directed or undirected**, and whether **disconnected components** or **self-loops** can occur.',
      'Mark nodes visited **when pushing to the queue**, never when popping, to avoid duplicate queue entries.',
      'For weighted graphs with non-negative weights, switch from `deque` BFS to `heapq` Dijkstra!'
    ],
    interactiveDebug: {
      title: 'Adjacency List & BFS Traversal Trace',
      description: 'Watch `adj` (adjacency list), `queue`, and `visited` expand wave-by-wave from `src` to `dst`.',
      visualizer: 'graph',
      pointerNames: ['node', 'nei'],
      primaryVars: ['adj', 'queue', 'visited'],
      code: `from collections import defaultdict, deque

def shortest_path(edges, src, dst):
    adj = defaultdict(list)
    for u, v in edges:
        adj[u].append(v)
        adj[v].append(u)
    queue = deque([(src, 0)])
    visited = {src}
    while queue:
        node, dist = queue.popleft()
        for nei in adj[node]:
            if nei == dst:
                return dist + 1
            if nei not in visited:
                visited.add(nei)
                queue.append((nei, dist + 1))
    return -1

ans = shortest_path([[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 5]], 0, 5)
print("Shortest distance:", ans)`
    },
    testCases: [
      {
        id: 'gr-1',
        name: 'Connected shortest path',
        inputDisplay: 'n=6, edges=[[0,1],[0,2],[1,3],[2,3],[3,4],[4,5]], src=0, dst=5',
        pythonCall: 'shortest_path(6, [[0,1],[0,2],[1,3],[2,3],[3,4],[4,5]], 0, 5)',
        expectedPython: '4'
      },
      {
        id: 'gr-2',
        name: 'Unreachable target',
        inputDisplay: 'n=4, edges=[[0,1],[2,3]], src=0, dst=3',
        pythonCall: 'shortest_path(4, [[0,1],[2,3]], 0, 3)',
        expectedPython: '-1'
      },
      {
        id: 'gr-3',
        name: 'Source equals destination',
        inputDisplay: 'n=3, edges=[[0,1]], src=2, dst=2',
        pythonCall: 'shortest_path(3, [[0,1]], 2, 2)',
        expectedPython: '0'
      },
      {
        id: 'gr-4',
        name: 'Shortcut edge (Hidden)',
        inputDisplay: 'n=5, edges=[[0,1],[1,2],[2,3],[3,4],[0,4]], src=0, dst=4',
        pythonCall: 'shortest_path(5, [[0,1],[1,2],[2,3],[3,4],[0,4]], 0, 4)',
        expectedPython: '1',
        isHidden: true
      }
    ]
  }
];
