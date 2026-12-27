import { Lesson, TrackId, TrackMeta, TrackModule } from '../types';

export const TRACKS: TrackMeta[] = [
  {
    id: 'dsa',
    title: 'Algorithms & DSA',
    shortTitle: 'Algorithms & DSA',
    tagline: 'Sorting, binary search, trees, shortest paths, and dynamic programming.',
    outcome: 'Design provably optimal solutions under strict time and memory budgets.',
    imageUrl: '',
    accentColor: '#34D399',
  },
  {
    id: 'c',
    title: 'C Systems',
    shortTitle: 'C Systems',
    tagline: 'Pointers, stack & heap memory, bit tricks, and fast cache-friendly structs.',
    outcome: 'Reason directly about bytes, stack frames, cache locality, and deterministic memory safety.',
    imageUrl: '',
    accentColor: '#38BDF8',
  },
  {
    id: 'csharp',
    title: 'C# & .NET',
    shortTitle: 'C# & .NET',
    tagline: 'Value vs. reference types, generics, LINQ pipelines, async, and Span<T>.',
    outcome: 'Architect high-throughput, type-safe applications with idiomatic modern C#.',
    imageUrl: '',
    accentColor: '#A78BFA',
  },
  {
    id: 'python',
    title: 'Python Mastery',
    shortTitle: 'Python Mastery',
    tagline: 'From clean Python basics to lazy generators, built-in tools, and speed.',
    outcome: 'Write expressive, high-clarity Python backed by deep knowledge of CPython performance.',
    imageUrl: '',
    accentColor: '#F59E0B',
  },
];

export const TRACK_MODULES: TrackModule[] = [
  // DSA Modules
  {
    id: 'dsa-m1',
    trackId: 'dsa',
    index: 1,
    title: 'Fast Arrays & Two Pointers',
    goal: 'Replace slow nested loops with fast single-pass pointers and sliding windows.',
    stage: 'Foundational',
  },
  {
    id: 'dsa-m2',
    trackId: 'dsa',
    index: 2,
    title: 'Sorting & Binary Search',
    goal: 'Master divide-and-conquer sorting, stability, and halving search spaces.',
    stage: 'Foundational',
  },
  {
    id: 'dsa-m3',
    trackId: 'dsa',
    index: 3,
    title: 'Linked Lists, Stacks & Queues',
    goal: 'Rewire pointers in constant memory and solve range queries with stacks.',
    stage: 'Intermediate',
  },
  {
    id: 'dsa-m4',
    trackId: 'dsa',
    index: 4,
    title: 'Trees, Graphs & Dynamic Programming',
    goal: 'Model trees, shortest paths, and overlapping subproblems step by step.',
    stage: 'Mastery',
  },

  // C Modules
  {
    id: 'c-m1',
    trackId: 'c',
    index: 1,
    title: 'Memory Model, Bits & Stack Frames',
    goal: 'Understand how C represents integers, bitmasks, and call stacks in hardware.',
    stage: 'Foundational',
  },
  {
    id: 'c-m2',
    trackId: 'c',
    index: 2,
    title: 'Pointers, Arrays & Pointer Arithmetic',
    goal: 'Master addresses, dereferencing, array decay, and const-correctness without undefined behavior.',
    stage: 'Intermediate',
  },
  {
    id: 'c-m3',
    trackId: 'c',
    index: 3,
    title: 'Heap Allocation, Structs & Systems Mastery',
    goal: 'Design cache-aligned structs, manual ownership lifetimes, and generic function-pointer callbacks.',
    stage: 'Mastery',
  },

  // C# Modules
  {
    id: 'cs-m1',
    trackId: 'csharp',
    index: 1,
    title: 'CLR Types: Structs, Classes & Records',
    goal: 'Distinguish stack-allocated value types from heap references and immutable records.',
    stage: 'Foundational',
  },
  {
    id: 'cs-m2',
    trackId: 'csharp',
    index: 2,
    title: 'Generics, Collections & Deferred LINQ',
    goal: 'Compose expressive LINQ pipelines while avoiding hidden O(n^2) re-enumeration traps.',
    stage: 'Intermediate',
  },
  {
    id: 'cs-m3',
    trackId: 'csharp',
    index: 3,
    title: 'Async State Machines & Zero-Copy Span<T>',
    goal: 'Build non-blocking concurrent workflows and allocation-free buffer parsers.',
    stage: 'Mastery',
  },

  // Python Modules
  {
    id: 'py-m1',
    trackId: 'python',
    index: 1,
    title: 'Python Data Model & Hash Table Internals',
    goal: 'Understand object references, mutability pitfalls, and O(1) dict/set amortization.',
    stage: 'Foundational',
  },
  {
    id: 'py-m2',
    trackId: 'python',
    index: 2,
    title: 'Generators, Closures & Algorithmic Stdlib',
    goal: 'Stream large datasets lazily and leverage heapq, bisect, deque, and Counter.',
    stage: 'Intermediate',
  },
  {
    id: 'py-m3',
    trackId: 'python',
    index: 3,
    title: 'Dunder Protocols, Memoization & Performance',
    goal: 'Craft idiomatic data types and eliminate recursive blowups with caching and profiling.',
    stage: 'Mastery',
  },
];

export const LESSONS: Lesson[] = [
  // ==================== DSA TRACK ====================
  {
    id: 'dsa-two-pointers',
    trackId: 'dsa',
    moduleId: 'dsa-m1',
    moduleTitle: 'Fast Arrays & Two Pointers',
    order: 1,
    title: 'Two Pointers: Fast Pair Search',
    stage: 'Foundational',
    durationMin: 12,
    xp: 120,
    summary: 'Skip slow nested loops on sorted arrays by closing in from both ends.',
    keyTakeaway: 'Each pointer move rules out an entire row or column of pairs at once, turning a slow O(n²) scan into a single O(n) pass.',
    complexityOrSpec: 'Time O(n) · Space O(1)',
    predict: {
      prompt: 'Before running: what indices does this two-pointer loop return for arr = [2, 5, 9, 14, 21] and target = 19?',
      language: 'python',
      code: `def pair_sum(arr, target):
    l, r = 0, len(arr) - 1
    while l < r:
        s = arr[l] + arr[r]
        if s == target:
            return (l, r)
        if s < target:
            l += 1
        else:
            r -= 1
    return (-1, -1)`,
      options: ['(1, 3)', '(0, 4)', '(2, 3)', '(-1, -1)'],
      correctIndex: 0,
      explanation: 'Start: 2+21=23 > 19 (r->3). Next: 2+14=16 < 19 (l->1). Next: 5+14=19 == target -> returns (1, 3).',
    },
    investigateLanguage: 'python',
    investigateCode: `l, r = 0, len(arr) - 1
while l < r:
    total = arr[l] + arr[r]
    if total == target:
        return (l, r)
    elif total < target:
        l += 1  # arr[l] + anything <= arr[r] is still too small
    else:
        r -= 1  # anything >= arr[l] + arr[r] is still too large`,
    traceTable: [
      { step: 'Init', state: 'l=0 (2), r=4 (21)', note: 'Sum 23 > 19: eliminate r=4 completely' },
      { step: 'Step 2', state: 'l=0 (2), r=3 (14)', note: 'Sum 16 < 19: eliminate l=0 completely' },
      { step: 'Step 3', state: 'l=1 (5), r=3 (14)', note: 'Sum 19 == 19: invariant guarantees match found' },
    ],
    modify: {
      prompt: 'How would you modify the loop to count ALL unique pairs that sum to target when duplicate values exist?',
      starterSnippet: 'if total == target:\n    count += 1\n    l += 1\n    r -= 1',
      expectedInsight: 'After recording a match, advance l while arr[l] == arr[l-1] and decrement r while arr[r] == arr[r+1] so duplicate values are not recounted.',
      solutionSnippet: 'if total == target:\n    count += 1\n    l += 1; r -= 1\n    while l < r and arr[l] == arr[l - 1]: l += 1\n    while l < r and arr[r] == arr[r + 1]: r -= 1',
    },
    linkedVisualizerId: 'twopointers',
    linkedProblemId: 'two-sum-sorted',
  },
  {
    id: 'dsa-kadane-window',
    trackId: 'dsa',
    moduleId: 'dsa-m1',
    moduleTitle: 'Fast Arrays & Two Pointers',
    order: 2,
    title: 'Sliding Windows & Best Subarray',
    stage: 'Foundational',
    durationMin: 14,
    xp: 120,
    summary: 'Track optimal contiguous subarrays in a single pass by discarding negative prefixes immediately.',
    keyTakeaway: 'A negative running sum can never help a future subarray; resetting cur = max(x, cur + x) preserves global optimality.',
    complexityOrSpec: 'Time O(n) · Space O(1)',
    predict: {
      prompt: 'What is the maximum contiguous subarray sum returned for [-2, 1, -3, 4, -1, 2, 1, -5, 4]?',
      language: 'python',
      code: `cur = best = nums[0]
for x in nums[1:]:
    cur = max(x, cur + x)
    best = max(best, cur)`,
      options: ['5', '6', '7', '4'],
      correctIndex: 1,
      explanation: 'The contiguous slice [4, -1, 2, 1] sums to 6, which outperforms extending earlier negative prefixes.',
    },
    investigateLanguage: 'python',
    investigateCode: `def max_subarray(nums):
    cur = best = nums[0]
    for x in nums[1:]:
        # Choice: start fresh at x, or extend previous subarray
        cur = max(x, cur + x)
        best = max(best, cur)
    return best`,
    traceTable: [
      { step: 'x = 4', state: 'cur = max(4, -2+4) = 4', note: 'Drop negative prefix [-2, 1, -3]; start fresh at 4' },
      { step: 'x = -1', state: 'cur = 3, best = 4', note: 'Keep positive prefix 3 because it still helps future elements' },
      { step: 'x = 2, 1', state: 'cur = 6, best = 6', note: 'Peak subarray [4, -1, 2, 1] captured' },
    ],
    modify: {
      prompt: 'What breaks if you initialize best = 0 instead of best = nums[0]?',
      starterSnippet: 'cur = best = 0\nfor x in nums:\n    cur = max(0, cur + x)\n    best = max(best, cur)',
      expectedInsight: 'If every number in nums is negative (e.g. [-8, -3, -5]), initializing to 0 returns 0 instead of the true non-empty maximum -3.',
      solutionSnippet: 'cur = best = nums[0]\nfor x in nums[1:]:\n    cur = max(x, cur + x)\n    best = max(best, cur)',
    },
    linkedProblemId: 'max-subarray-kadane',
  },
  {
    id: 'dsa-quicksort-partition',
    trackId: 'dsa',
    moduleId: 'dsa-m2',
    moduleTitle: 'Sorting & Binary Search on Answer',
    order: 3,
    title: 'Quick Sort: Split & Conquer',
    stage: 'Foundational',
    durationMin: 15,
    xp: 140,
    summary: 'Understand why Lomuto and Hoare partitioning place a pivot into its exact final rank in linear time.',
    keyTakeaway: 'Quick Sort does all its work before recursing (partition), whereas Merge Sort does all its work after recursing (merge).',
    complexityOrSpec: 'Time O(n log n) avg · Space O(log n)',
    predict: {
      prompt: 'After one Lomuto partition of [7, 2, 9, 4, 5] using pivot = 5 (last element), what index holds 5?',
      language: 'python',
      code: `pivot = arr[hi]
i = lo
for j in range(lo, hi):
    if arr[j] <= pivot:
        arr[i], arr[j] = arr[j], arr[i]
        i += 1
arr[i], arr[hi] = arr[hi], arr[i]`,
      options: ['Index 1', 'Index 2', 'Index 3', 'Index 4'],
      correctIndex: 1,
      explanation: 'Two elements (2 and 4) are <= 5, so i increments twice from 0 to 2. Swapping arr[2] and arr[4] puts 5 at index 2.',
    },
    investigateLanguage: 'c',
    investigateCode: `int partition(int *a, int lo, int hi) {
    int pivot = a[hi], i = lo;
    for (int j = lo; j < hi; j++) {
        if (a[j] <= pivot) {
            int tmp = a[i]; a[i] = a[j]; a[j] = tmp;
            i++;
        }
    }
    int tmp = a[i]; a[i] = a[hi]; a[hi] = tmp;
    return i;
}`,
    traceTable: [
      { step: 'j=0 (7)', state: '[7, 2, 9, 4, 5], i=0', note: '7 > 5: no swap' },
      { step: 'j=1 (2)', state: '[2, 7, 9, 4, 5], i=1', note: '2 <= 5: swap idx 0 and 1' },
      { step: 'j=3 (4)', state: '[2, 4, 9, 7, 5], i=2', note: '4 <= 5: swap idx 1 and 3' },
      { step: 'Final', state: '[2, 4, 5, 7, 9]', note: 'Swap pivot into index 2; left <= 5 < right' },
    ],
    modify: {
      prompt: 'Why does picking arr[hi] as pivot degrade to O(n^2) on an already sorted array, and how do you fix it in one line?',
      starterSnippet: 'int pivot = a[hi];',
      expectedInsight: 'Sorted inputs create unbalanced 0 vs n-1 partitions every step. Swap a random or median-of-three index with a[hi] before partitioning.',
      solutionSnippet: 'int mid = lo + (hi - lo) / 2;\nswap(&a[mid], &a[hi]);\nint pivot = a[hi];',
    },
    linkedVisualizerId: 'quicksort',
    linkedProblemId: 'kth-largest',
  },
  {
    id: 'dsa-binary-search',
    trackId: 'dsa',
    moduleId: 'dsa-m2',
    moduleTitle: 'Sorting & Binary Search on Answer',
    order: 4,
    title: 'Binary Search & Rotated Arrays',
    stage: 'Intermediate',
    durationMin: 15,
    xp: 150,
    summary: 'Eliminate off-by-one bugs forever by formulating Binary Search around a strict monotonic predicate.',
    keyTakeaway: 'Even in a rotated sorted array, at least one half [lo..mid] or [mid..hi] is strictly sorted on every iteration.',
    complexityOrSpec: 'Time O(log n) · Space O(1)',
    predict: {
      prompt: 'In C and C#, why do experienced engineers write mid = left + (right - left) / 2 instead of (left + right) / 2?',
      language: 'c',
      code: `int mid = left + (right - left) / 2;`,
      options: [
        'It runs faster on ARM CPUs',
        'It prevents signed 32-bit integer overflow when left + right > INT_MAX',
        'It rounds upward instead of downward',
        'It is required by the C11 standard',
      ],
      correctIndex: 1,
      explanation: 'When left and right exceed 1.1 billion, left + right overflows signed 32-bit int into a negative index; left + (right - left) / 2 never overflows.',
    },
    investigateLanguage: 'csharp',
    investigateCode: `int lo = 0, hi = nums.Length - 1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] == target) return mid;
    if (nums[lo] <= nums[mid]) {
        if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
        else lo = mid + 1;
    } else {
        if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
        else hi = mid - 1;
    }
}`,
    traceTable: [
      { step: 'Init', state: 'nums=[4,5,6,7,0,1,2], target=0', note: 'lo=0, hi=6, mid=3 (val 7)' },
      { step: 'Check Left', state: 'nums[0]=4 <= nums[3]=7', note: 'Left half [4,5,6,7] is sorted; 0 is outside [4..7]' },
      { step: 'Narrow', state: 'lo=4, hi=6, mid=5 (val 1)', note: 'Right half [0,1,2] sorted; target 0 < 1 -> hi=4 -> match!' },
    ],
    modify: {
      prompt: 'What changes if you need the FIRST index where nums[i] >= target (lower_bound) instead of exact equality?',
      starterSnippet: 'while (lo < hi) { ... }',
      expectedInsight: 'Keep hi = mid when nums[mid] >= target (since mid might be the answer), and lo = mid + 1 when nums[mid] < target.',
      solutionSnippet: 'int lo = 0, hi = nums.Length;\nwhile (lo < hi) {\n    int mid = lo + (hi - lo) / 2;\n    if (nums[mid] >= target) hi = mid;\n    else lo = mid + 1;\n}\nreturn lo;',
    },
    linkedVisualizerId: 'binarysearch',
    linkedProblemId: 'search-rotated',
  },
  {
    id: 'dsa-linked-stack',
    trackId: 'dsa',
    moduleId: 'dsa-m3',
    moduleTitle: 'Linear Structures: Lists, Stacks & Queues',
    order: 5,
    title: 'Linked Lists & Smart Stacks',
    stage: 'Intermediate',
    durationMin: 16,
    xp: 160,
    summary: 'Reverse linked structures with zero allocation and find next-greater elements in amortized O(n).',
    keyTakeaway: 'Every element enters and leaves a monotonic stack at most once, guaranteeing O(n) total work despite the inner while loop.',
    complexityOrSpec: 'Time O(n) amortized · Space O(n)',
    predict: {
      prompt: 'For temperatures = [73, 74, 75, 71, 69, 72, 76], how many indices are popped from the decreasing stack when 72 arrives?',
      language: 'python',
      code: `stack = []
ans = [0] * len(temps)
for i, t in enumerate(temps):
    while stack and temps[stack[-1]] < t:
        idx = stack.pop()
        ans[idx] = i - idx
    stack.append(i)`,
      options: ['0 indices', '1 index (69)', '2 indices (69 and 71)', '3 indices (69, 71, and 75)'],
      correctIndex: 2,
      explanation: 'Before 72 arrives, the stack holds indices for [75, 71, 69]. 72 is greater than 69 and 71, popping both, then stops at 75.',
    },
    investigateLanguage: 'python',
    investigateCode: `stack = []  # stores indices whose warmer day is not yet found
for i, temp in enumerate(temps):
    while stack and temps[stack[-1]] < temp:
        prev_day = stack.pop()
        ans[prev_day] = i - prev_day
    stack.append(i)`,
    traceTable: [
      { step: 'i=2 (75)', state: 'stack=[2]', note: '75 resolved 74; stack stays monotonically decreasing' },
      { step: 'i=3,4 (71,69)', state: 'stack=[2, 3, 4]', note: 'Cooler days wait on stack' },
      { step: 'i=5 (72)', state: 'pops 4 & 3 -> stack=[2, 5]', note: 'ans[4]=1, ans[3]=2 resolved in O(1) each' },
    ],
    modify: {
      prompt: 'How do you adapt the monotonic stack to find the Previous Smaller Element instead of Next Greater Element?',
      starterSnippet: 'while stack and arr[stack[-1]] < x:\n    stack.pop()',
      expectedInsight: 'Reverse the comparison to pop elements >= x; the remaining stack top (if any) is immediately the previous smaller element.',
      solutionSnippet: 'while stack and arr[stack[-1]] >= x:\n    stack.pop()\nprev_smaller[i] = arr[stack[-1]] if stack else -1\nstack.append(i)',
    },
    linkedVisualizerId: 'linkedlist',
    linkedProblemId: 'valid-brackets',
  },
  {
    id: 'dsa-graphs-dp',
    trackId: 'dsa',
    moduleId: 'dsa-m4',
    moduleTitle: 'Trees, Graphs & Dynamic Programming',
    order: 6,
    title: 'Shortest Paths (BFS/Dijkstra) & DP State Tables',
    stage: 'Mastery',
    durationMin: 20,
    xp: 200,
    summary: 'Bridge graph relaxation and dynamic programming as shortest-path computations over state DAGs.',
    keyTakeaway: 'BFS solves unweighted shortest paths in O(V+E), Dijkstra solves non-negative weights in O((V+E) log V), and DP solves optimal decisions over acyclic subproblem states.',
    complexityOrSpec: 'Dijkstra O((V+E) log V) · Knapsack O(nW)',
    predict: {
      prompt: 'Why does standard Dijkstra fail when a graph contains negative edge weights?',
      language: 'python',
      code: `d, u = heapq.heappop(pq)
if d > dist[u]:
    continue  # assumes dist[u] can never improve later`,
      options: [
        'Priority queues cannot store negative numbers',
        'Popping u assumes no future path through remaining vertices can reduce dist[u], which negative edges violate',
        'Adjacency lists cannot represent negative integers',
        'Dijkstra visits vertices in DFS order',
      ],
      correctIndex: 1,
      explanation: 'Dijkstra relies on non-negative weights ensuring path length is monotonically non-decreasing. A negative edge could later create a shorter path to an already settled node.',
    },
    investigateLanguage: 'python',
    investigateCode: `dp = [0] * (W + 1)
for weight, value in items:
    # Iterate capacity backwards so each item is used at most once
    for w in range(W, weight - 1, -1):
        dp[w] = max(dp[w], value + dp[w - weight])`,
    traceTable: [
      { step: 'Item (w=2, v=25)', state: 'dp[2..6] = 25', note: 'Backward sweep reads strictly from previous item row' },
      { step: 'Item (w=3, v=42)', state: 'dp[5]=67, dp[6]=67', note: 'Combines w=2 (25) + w=3 (42) = 67' },
      { step: 'Space Opt', state: 'O(n*W) -> O(W)', note: '1D rolling array eliminates full 2D matrix allocation' },
    ],
    modify: {
      prompt: 'What happens in 1D Knapsack if you iterate capacity w FORWARD (from weight to W) instead of backward?',
      starterSnippet: 'for w in range(weight, W + 1):\n    dp[w] = max(dp[w], value + dp[w - weight])',
      expectedInsight: 'Forward iteration reads already-updated values from the SAME item row, turning 0/1 Knapsack into Unbounded Knapsack (allowing infinite copies of each item)!',
      solutionSnippet: '# 0/1 Knapsack -> reverse loop; Unbounded Knapsack / Coin Change -> forward loop\nfor w in range(W, weight - 1, -1):\n    dp[w] = max(dp[w], value + dp[w - weight])',
    },
    linkedVisualizerId: 'dijkstra',
    linkedProblemId: 'knapsack-01',
  },

  // ==================== C SYSTEMS TRACK ====================
  {
    id: 'c-memory-bits',
    trackId: 'c',
    moduleId: 'c-m1',
    moduleTitle: 'Memory Model, Bits & Stack Frames',
    order: 1,
    title: 'Two’s Complement, Bitmasks & Stack Frames',
    stage: 'Foundational',
    durationMin: 14,
    xp: 130,
    summary: 'Manipulate raw hardware bits in O(1) and trace how local variables live and die on the call stack.',
    keyTakeaway: 'n & (n - 1) clears the lowest set 1-bit in a single CPU cycle, powering O(popcount) bit counting and O(1) power-of-two checks.',
    complexityOrSpec: 'C11 · Bitwise O(1) / O(k)',
    predict: {
      prompt: 'For unsigned int n = 12 (binary 1100), what value does n & (n - 1) evaluate to?',
      language: 'c',
      code: `unsigned int n = 12; // 1100
unsigned int r = n & (n - 1);`,
      options: ['0 (0000)', '4 (0100)', '8 (1000)', '11 (1011)'],
      correctIndex: 2,
      explanation: '12 is 1100 and 11 is 1011. Their bitwise AND is 1000 (8), clearing only the lowest set bit!',
    },
    investigateLanguage: 'c',
    investigateCode: `int popcount(unsigned int n) {
    int count = 0;
    while (n != 0) {
        n &= (n - 1);  // Kernighan's trick: clear lowest set bit
        count++;
    }
    return count;
}`,
    traceTable: [
      { step: 'Iter 1', state: 'n = 1100 (12), n-1 = 1011', note: 'n becomes 1000 (8), count = 1' },
      { step: 'Iter 2', state: 'n = 1000 (8), n-1 = 0111', note: 'n becomes 0000 (0), count = 2' },
      { step: 'Exit', state: 'returns 2', note: 'Loops only for set bits, not all 32 bit positions' },
    ],
    modify: {
      prompt: 'How do you write a branch-free C expression returning 1 if positive n is a power of two, and 0 otherwise?',
      starterSnippet: 'int is_pow2(unsigned int n) {\n    return (n & (n - 1)) == 0;\n}',
      expectedInsight: 'Guard against n == 0! Zero satisfies (0 & -1) == 0 even though 0 is not a power of two.',
      solutionSnippet: 'int is_pow2(unsigned int n) {\n    return n > 0 && (n & (n - 1)) == 0;\n}',
    },
    linkedProblemId: 'c-bit-popcount',
  },
  {
    id: 'c-pointers-decay',
    trackId: 'c',
    moduleId: 'c-m2',
    moduleTitle: 'Pointers, Arrays & Pointer Arithmetic',
    order: 2,
    title: 'Pointer Arithmetic, Array Decay & Const Safety',
    stage: 'Intermediate',
    durationMin: 16,
    xp: 160,
    summary: 'See why a[i] is syntactic sugar for *(a + i), how pointer stride scales by sizeof(T), and how to guard buffers.',
    keyTakeaway: 'Adding 1 to an int* advances the address by sizeof(int) (4 bytes), never 1 byte. Always pass array length alongside decayed pointers.',
    complexityOrSpec: 'C11 · Zero-Overhead Addressing',
    predict: {
      prompt: 'If int arr[4] = {10, 20, 30, 40} starts at address 0x1000 (4-byte ints), what are *(arr + 2) and (arr + 2)?',
      language: 'c',
      code: `int arr[4] = {10, 20, 30, 40};
int *p = arr + 2;
printf("%d", *p);`,
      options: [
        'Value 20 at address 0x1002',
        'Value 30 at address 0x1008',
        'Value 30 at address 0x1002',
        'Undefined behavior',
      ],
      correctIndex: 1,
      explanation: 'Pointer arithmetic scales by sizeof(int) = 4 bytes: 0x1000 + 2 * 4 = 0x1008, which stores arr[2] = 30.',
    },
    investigateLanguage: 'c',
    investigateCode: `void reverse_in_place(char *s) {
    char *l = s;
    char *r = s;
    while (*r != '\\0') r++;
    if (r == s) return;
    r--; // point to last character before null terminator
    while (l < r) {
        char tmp = *l;
        *l++ = *r;
        *r-- = tmp;
    }
}`,
    traceTable: [
      { step: 'Scan', state: 'l -> "a", r -> "\\0" then r--', note: 'r lands on last valid char without overflowing' },
      { step: 'Swap 1', state: '*l <-> *r, l++, r--', note: 'Post-increment advances both pointers in one step' },
      { step: 'Stop', state: 'l >= r', note: 'Null terminator untouched; O(n) time, O(1) space' },
    ],
    modify: {
      prompt: 'Why is sizeof(arr) inside void f(int arr[]) usually 8 bytes instead of the array byte size?',
      starterSnippet: 'void f(int arr[]) {\n    size_t n = sizeof(arr) / sizeof(arr[0]);\n}',
      expectedInsight: 'Array parameters decay to raw pointers (int *arr), so sizeof(arr) yields sizeof(int*) (8 bytes on 64-bit). Pass size_t n explicitly.',
      solutionSnippet: 'void f(const int *arr, size_t n) {\n    for (size_t i = 0; i < n; i++) { /* safe bounds */ }\n}',
    },
    linkedVisualizerId: 'linkedlist',
    linkedProblemId: 'c-reverse-string',
  },
  {
    id: 'c-heap-structs',
    trackId: 'c',
    moduleId: 'c-m3',
    moduleTitle: 'Heap Allocation, Structs & Systems Mastery',
    order: 3,
    title: 'Heap Ownership, Struct Padding & Generic qsort',
    stage: 'Mastery',
    durationMin: 18,
    xp: 190,
    summary: 'Control exact struct memory alignment, prevent dangling pointers, and pass type-erased void* comparators.',
    keyTakeaway: 'Ordering struct fields from largest alignment to smallest eliminates wasted padding bytes and boosts CPU L1 cache density.',
    complexityOrSpec: 'C11 · Manual RAII Discipline',
    predict: {
      prompt: 'On a 64-bit machine (char=1, int=4, double=8), which struct uses LESS memory?',
      language: 'c',
      code: `struct A { char c; double d; int i; };
struct B { double d; int i; char c; };`,
      options: [
        'Both are 13 bytes',
        'struct A (16 bytes) is smaller than struct B (24 bytes)',
        'struct B (16 bytes) is smaller than struct A (24 bytes)',
        'Both are 24 bytes',
      ],
      correctIndex: 2,
      explanation: 'struct A needs 7 bytes padding after c and 4 bytes tail padding = 24 bytes. struct B packs d(8)+i(4)+c(1)+3 tail padding = 16 bytes!',
    },
    investigateLanguage: 'c',
    investigateCode: `int cmp_int(const void *a, const void *b) {
    int x = *(const int *)a;
    int y = *(const int *)b;
    return (x > y) - (x < y); // overflow-safe comparison!
}`,
    traceTable: [
      { step: 'Cast', state: 'const void* -> const int*', note: 'Preserve constness before dereferencing' },
      { step: 'Compare', state: '(x > y) - (x < y)', note: 'Avoids signed overflow bug of returning x - y' },
      { step: 'Result', state: '-1, 0, or +1', note: 'Matches standard qsort / bsearch contract exactly' },
    ],
    modify: {
      prompt: 'Why is returning (x - y) inside a qsort comparator dangerous for arbitrary 32-bit integers?',
      starterSnippet: 'return *(const int *)a - *(const int *)b;',
      expectedInsight: 'If x = INT_MIN (-2147483648) and y = 1, x - y triggers signed overflow (UB) and wraps positive, corrupting the sort order.',
      solutionSnippet: 'int x = *(const int *)a, y = *(const int *)b;\nreturn (x > y) - (x < y);',
    },
    linkedProblemId: 'c-prefix-sum',
  },

  // ==================== C# & .NET TRACK ====================
  {
    id: 'cs-types-records',
    trackId: 'csharp',
    moduleId: 'cs-m1',
    moduleTitle: 'CLR Types: Structs, Classes & Records',
    order: 1,
    title: 'Value vs Reference Semantics, Records & Pattern Matching',
    stage: 'Foundational',
    durationMin: 14,
    xp: 130,
    summary: 'Master how the .NET CLR allocates structs vs classes, structural equality in records, and switch expressions.',
    keyTakeaway: 'Use readonly record struct for small, allocation-free value data and record class for immutable domain entities with structural equality.',
    complexityOrSpec: 'C# 12 · Value vs Reference Semantics',
    predict: {
      prompt: 'What does Console.WriteLine(a.X) print when Point is declared as a struct vs a class?',
      language: 'csharp',
      code: `struct Point { public int X; }
var a = new Point { X = 10 };
var b = a;
b.X = 99;
Console.WriteLine(a.X);`,
      options: ['99', '10', '0', 'Compile error'],
      correctIndex: 1,
      explanation: 'Structs are copied by value in C#. Assigning var b = a creates an independent copy, so mutating b.X leaves a.X at 10.',
    },
    investigateLanguage: 'csharp',
    investigateCode: `public readonly record struct Interval(int Start, int End) {
    public int Length => End - Start;
}

string Classify(Interval iv) => iv.Length switch {
    <= 0 => "Empty",
    <= 10 => "Compact",
    _ => "Wide"
};`,
    traceTable: [
      { step: 'Allocation', state: 'readonly record struct', note: 'Lives inline on stack/array with zero GC pressure' },
      { step: 'Equality', state: 'a == b compares Start & End', note: 'Compiler synthesizes value-based Equals & GetHashCode' },
      { step: 'Pattern', state: 'Relational switch expression', note: 'Exhaustive compile-time safety without verbose if chains' },
    ],
    modify: {
      prompt: 'Why can mutating a struct inside a List<Point> via list[0].X = 5 fail to compile in C#?',
      starterSnippet: 'var pts = new List<Point> { new Point { X = 1 } };\npts[0].X = 5; // CS1612!',
      expectedInsight: 'List<T> indexer returns a temporary COPY of the struct. Mutating that copy would be silently lost, so C# forbids it: use immutable structs and reassign pts[0] = ...',
      solutionSnippet: 'pts[0] = pts[0] with { X = 5 };',
    },
    linkedProblemId: 'cs-balanced-brackets',
  },
  {
    id: 'cs-generics-linq',
    trackId: 'csharp',
    moduleId: 'cs-m2',
    moduleTitle: 'Generics, Collections & Deferred LINQ',
    order: 2,
    title: 'Deferred LINQ Execution & Dictionary Pipelines',
    stage: 'Intermediate',
    durationMin: 16,
    xp: 160,
    summary: 'Compose crisp data transformations with LINQ while understanding lazy IEnumerable<T> evaluation and hash lookups.',
    keyTakeaway: 'LINQ queries do not execute when defined; they execute each time they are enumerated. Materialize once with .ToArray() when reusing results.',
    complexityOrSpec: 'C# · IEnumerable<T> & O(1) Hash Tables',
    predict: {
      prompt: 'How many times does the Where predicate execute in this snippet?',
      language: 'csharp',
      code: `var nums = new[] { 1, 2, 3 };
var evens = nums.Where(x => x % 2 == 0);
int c = evens.Count();
int s = evens.Sum();`,
      options: [
        '3 times (cached automatically)',
        '6 times (enumerated once for Count and again for Sum)',
        '0 times',
        '2 times',
      ],
      correctIndex: 1,
      explanation: 'Where returns a lazy iterator, not a cached list. Calling both Count() and Sum() enumerates nums twice (6 predicate checks).',
    },
    investigateLanguage: 'csharp',
    investigateCode: `var freq = new Dictionary<string, int>();
foreach (var word in words) {
    freq[word] = freq.GetValueOrDefault(word, 0) + 1;
}
var top = freq.Keys
    .OrderByDescending(w => freq[w])
    .Take(k)
    .ToArray();`,
    traceTable: [
      { step: 'Count Pass', state: 'Dictionary<string, int>', note: 'O(n) amortized insertion via hash buckets' },
      { step: 'OrderBy', state: 'Stable sort O(u log u)', note: 'Sorts unique keys by descending frequency' },
      { step: 'Take(k)', state: 'Materialize top k', note: 'Single .ToArray() avoids repeated enumeration' },
    ],
    modify: {
      prompt: 'How can you compute Count and Sum in a single pass without double-enumerating an expensive IEnumerable<int>?',
      starterSnippet: 'var q = source.Where(IsValid);\nreturn (q.Count(), q.Sum());',
      expectedInsight: 'Materialize once (var list = source.Where(IsValid).ToList()) or accumulate both values inside a single foreach loop for O(1) extra memory.',
      solutionSnippet: 'int count = 0, sum = 0;\nforeach (var x in source) if (IsValid(x)) { count++; sum += x; }',
    },
    linkedProblemId: 'cs-top-k-freq',
  },
  {
    id: 'cs-async-span',
    trackId: 'csharp',
    moduleId: 'cs-m3',
    moduleTitle: 'Async State Machines & Zero-Copy Span<T>',
    order: 3,
    title: 'Async/Await State Machines & Zero-Copy Span<T>',
    stage: 'Mastery',
    durationMin: 18,
    xp: 190,
    summary: 'Write non-blocking async services without deadlocks and slice buffers in zero heap allocations using ReadOnlySpan<char>.',
    keyTakeaway: 'String.Substring allocates a new heap string every call; ReadOnlySpan<char>.Slice creates a stack-only pointer+length view in O(1) with 0 bytes allocated.',
    complexityOrSpec: 'C# · Zero-Alloc Slicing & Task<T>',
    predict: {
      prompt: 'What is the main danger of calling task.Result or task.Wait() inside an async application?',
      language: 'csharp',
      code: `public string FetchSync() {
    return FetchAsync().Result; // Anti-pattern!
}`,
      options: [
        'It makes the method return null',
        'It blocks the calling thread and can deadlock synchronization contexts or starve the thread pool',
        'It skips exception handling completely',
        'It allocates double the memory',
      ],
      correctIndex: 1,
      explanation: 'Sync-over-async blocks thread-pool threads and deadlocks single-threaded SynchronizationContexts waiting for continuations to resume.',
    },
    investigateLanguage: 'csharp',
    investigateCode: `// Zero-allocation line slicing with ReadOnlySpan<char>
int SumCsv(ReadOnlySpan<char> line) {
    int total = 0;
    while (!line.IsEmpty) {
        int comma = line.IndexOf(',');
        var token = comma < 0 ? line : line.Slice(0, comma);
        total += int.Parse(token);
        line = comma < 0 ? ReadOnlySpan<char>.Empty : line.Slice(comma + 1);
    }
    return total;
}`,
    traceTable: [
      { step: 'IndexOf', state: 'SIMD vectorized scan', note: 'Finds delimiter directly in original buffer' },
      { step: 'Slice', state: 'ptr + length on stack', note: 'Zero heap strings created compared to line.Split(",")' },
      { step: 'Parse', state: 'int.Parse(ReadOnlySpan<char>)', note: 'Parses digits in-place without GC allocations' },
    ],
    modify: {
      prompt: 'Why cannot a Span<T> be stored as a field on a regular heap class or live across an await boundary?',
      starterSnippet: 'class Holder { Span<byte> _buf; } // Compile error!',
      expectedInsight: 'Span<T> is a ref struct restricted strictly to the stack for memory safety. Use Memory<T> when you must store slices on the heap or across await points.',
      solutionSnippet: 'class Holder { Memory<byte> _buf; }',
    },
    linkedProblemId: 'cs-anagram-groups',
  },

  // ==================== PYTHON MASTERY TRACK ====================
  {
    id: 'py-data-model',
    trackId: 'python',
    moduleId: 'py-m1',
    moduleTitle: 'Python Data Model & Hash Table Internals',
    order: 1,
    title: 'Object References, Mutability & Dict/Set Complexity',
    stage: 'Foundational',
    durationMin: 13,
    xp: 120,
    summary: 'Eliminate subtle aliasing bugs and harness Python’s compact hash tables for O(1) lookups.',
    keyTakeaway: 'Python variables are labels bound to objects, not memory boxes. Mutable default arguments and shallow list multiplication ([[]]*n) share one object reference!',
    complexityOrSpec: 'CPython 3.11 · O(1) Avg Hash Lookup',
    predict: {
      prompt: 'What does grid print after executing grid[0].append(1)?',
      language: 'python',
      code: `grid = [[]] * 3
grid[0].append(1)
print(grid)`,
      options: ['[[1], [], []]', '[[1], [1], [1]]', '[1, [], []]', 'TypeError'],
      correctIndex: 1,
      explanation: '[[]] * 3 copies the SAME inner list reference three times! Mutating grid[0] mutates all three slots. Always use [[] for _ in range(3)].',
    },
    investigateLanguage: 'python',
    investigateCode: `# Safe independent lists + O(1) set membership
adj = [[] for _ in range(n)]
seen = set()
for item in stream:
    if item not in seen:   # O(1) average vs O(n) for list!
        seen.add(item)`,
    traceTable: [
      { step: 'Comprehension', state: 'n distinct list objects', note: 'Each iteration constructs a fresh list in memory' },
      { step: 'Membership', state: 'x in set -> O(1)', note: 'Checking x in list inside a loop silently causes O(n^2) TLE' },
      { step: 'Default Arg', state: 'def f(items=None):', note: 'Never write def f(items=[]): evaluate once at import time' },
    ],
    modify: {
      prompt: 'Fix this classic Python default-argument bug so each call without arguments gets a clean list.',
      starterSnippet: 'def append_log(entry, history=[]):\n    history.append(entry)\n    return history',
      expectedInsight: 'Default parameter values are evaluated once when def runs. Use None as sentinel and instantiate inside the body.',
      solutionSnippet: 'def append_log(entry, history=None):\n    if history is None:\n        history = []\n    history.append(entry)\n    return history',
    },
    linkedProblemId: 'py-longest-unique',
  },
  {
    id: 'py-stdlib-algos',
    trackId: 'python',
    moduleId: 'py-m2',
    moduleTitle: 'Generators, Closures & Algorithmic Stdlib',
    order: 2,
    title: 'Algorithmic Standard Library: deque, heapq & bisect',
    stage: 'Intermediate',
    durationMin: 16,
    xp: 160,
    summary: 'Avoid hidden O(n) list operations by choosing the exact C-accelerated data structure from Python’s stdlib.',
    keyTakeaway: 'list.pop(0) shifts every remaining element in O(n). collections.deque.popleft() is O(1), heapq gives O(log n) priority queues, and bisect gives O(log n) binary search.',
    complexityOrSpec: 'CPython C-Extensions · O(1) / O(log n)',
    predict: {
      prompt: 'Why is list.pop(0) inside a BFS loop over 100,000 nodes dramatically slower than collections.deque.popleft()?',
      language: 'python',
      code: `from collections import deque
q = deque([start])
node = q.popleft()  # vs queue.pop(0)`,
      options: [
        'deque uses multi-threading internally',
        'list.pop(0) shifts all remaining elements left in O(n), turning BFS into O(V^2); deque.popleft() is O(1)',
        'list cannot hold integers above 100,000',
        'deque compresses elements in RAM',
      ],
      correctIndex: 1,
      explanation: 'Python lists are contiguous dynamic arrays, so removing index 0 requires memmoving n-1 pointers. deque is a doubly linked list of blocks with O(1) ends.',
    },
    investigateLanguage: 'python',
    investigateCode: `import heapq
from collections import Counter

def top_k_frequent(words, k):
    counts = Counter(words)
    # Negate count for max-heap behavior with Python's min-heap heapq
    return heapq.nsmallest(k, counts.keys(), key=lambda w: (-counts[w], w))`,
    traceTable: [
      { step: 'Counter', state: 'C-level tally O(n)', note: 'Faster than manual Python dict increment loops' },
      { step: 'Key Tuple', state: '(-freq, word)', note: 'Primary sort by descending frequency, tie-break alphabetically' },
      { step: 'nsmallest', state: 'O(u log k)', note: 'Maintains a bounded heap of size k instead of sorting all u items' },
    ],
    modify: {
      prompt: 'Python’s heapq is strictly a MIN-heap. How do you maintain a MAX-heap of integers cleanly?',
      starterSnippet: 'heapq.heappush(h, x)\nmax_val = heapq.heappop(h)',
      expectedInsight: 'Push negated values (-x) into the heap and negate again upon popping (-heapq.heappop(h)).',
      solutionSnippet: 'heapq.heappush(h, -x)\nmax_val = -heapq.heappop(h)',
    },
    linkedVisualizerId: 'bfs',
    linkedProblemId: 'py-freq-sort',
  },
  {
    id: 'py-protocols-memo',
    trackId: 'python',
    moduleId: 'py-m3',
    moduleTitle: 'Dunder Protocols, Memoization & Performance',
    order: 3,
    title: 'Generators, @lru_cache & Dunder Protocols',
    stage: 'Mastery',
    durationMin: 17,
    xp: 190,
    summary: 'Turn exponential recursion into linear time with functools.cache and stream gigabytes in O(1) memory with yield.',
    keyTakeaway: 'Combining clean recursive state definitions with @functools.lru_cache(None) gives top-down DP in minutes, while generators decouple iteration from memory.',
    complexityOrSpec: 'CPython · Lazy Evaluation & Memoization',
    predict: {
      prompt: 'What is the time complexity of naive fib(n) vs fib(n) decorated with @lru_cache(maxsize=None)?',
      language: 'python',
      code: `from functools import lru_cache

@lru_cache(maxsize=None)
def fib(n):
    if n <= 1: return n
    return fib(n - 1) + fib(n - 2)`,
      options: [
        'Both are O(n)',
        'O(2^n) naive vs O(n) cached',
        'O(n^2) naive vs O(log n) cached',
        'O(n!) naive vs O(n^2) cached',
      ],
      correctIndex: 1,
      explanation: 'Without caching, fib recomputes overlapping subproblems exponentially O(2^n). With lru_cache, each integer 0..n is computed exactly once -> O(n).',
    },
    investigateLanguage: 'python',
    investigateCode: `def sliding_chunks(iterable, size):
    buf = []
    for item in iterable:
        buf.append(item)
        if len(buf) == size:
            yield buf
            buf = []
    if buf:
        yield buf`,
    traceTable: [
      { step: 'yield', state: 'Pauses stack frame', note: 'Produces one chunk at a time without loading entire input into RAM' },
      { step: 'Memory', state: 'O(size) peak', note: 'Constant memory regardless of stream length' },
      { step: 'Composability', state: 'Works with sum/any/zip', note: 'Integrates seamlessly with Python iterator protocol' },
    ],
    modify: {
      prompt: 'Why does @lru_cache raise TypeError if you pass a Python list into the cached function?',
      starterSnippet: '@lru_cache(None)\ndef solve(nums): ... # TypeError: unhashable type: list',
      expectedInsight: 'lru_cache stores arguments as dictionary keys, which must be immutable and hashable. Pass a tuple or an integer index instead.',
      solutionSnippet: '@lru_cache(None)\ndef solve(index: int, remaining: int):\n    # Reference outer nums by immutable integer index!',
    },
    linkedVisualizerId: 'knapsack',
    linkedProblemId: 'climbing-stairs',
  },
];

export const LESSON_TRACK_MAP: Record<string, TrackId> = Object.fromEntries(
  LESSONS.map((lesson) => [lesson.id, lesson.trackId])
);
