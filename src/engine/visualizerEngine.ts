import { LanguageId, VisualizerId } from '../types';

export type VisualizerCategory = 'sorting' | 'search' | 'linkedlist' | 'tree' | 'graph' | 'dp';

export interface VisualizerMeta {
  id: VisualizerId;
  title: string;
  category: VisualizerCategory;
  categoryLabel: string;
  timeComplexity: string;
  spaceComplexity: string;
  summary: string;
  invariant: string;
  code: Record<LanguageId, string[]>;
}

export interface SortingStep {
  kind: 'sorting';
  array: number[];
  comparing: number[];
  swapping: number[];
  sorted: number[];
  pivotIndex?: number;
  range?: [number, number];
  pointers: Record<string, number>;
  comparisons: number;
  swaps: number;
  line: number;
  explanation: string;
}

export interface SearchStep {
  kind: 'search';
  array: number[];
  target: number;
  left: number;
  right: number;
  mid?: number;
  foundIndex?: number;
  foundPair?: [number, number];
  eliminated: number[];
  comparisons: number;
  line: number;
  explanation: string;
}

export interface LinkedListNodeState {
  id: string;
  value: number;
  nextId: string | null;
}

export interface LinkedListStep {
  kind: 'linkedlist';
  nodes: LinkedListNodeState[];
  prevId: string | null;
  currId: string | null;
  nextId: string | null;
  reversedIds: string[];
  line: number;
  explanation: string;
}

export interface TreeNodeLayout {
  id: string;
  value: number;
  x: number;
  y: number;
  leftId: string | null;
  rightId: string | null;
}

export interface TreeStep {
  kind: 'tree';
  nodes: TreeNodeLayout[];
  activeId: string | null;
  visitedIds: string[];
  frontierIds: string[];
  targetValue?: number;
  outputOrder: number[];
  line: number;
  explanation: string;
}

export interface GraphNodeDef {
  id: string;
  label: string;
  x: number;
  y: number;
}

export interface GraphEdgeDef {
  from: string;
  to: string;
  weight: number;
}

export interface GraphStep {
  kind: 'graph';
  nodes: GraphNodeDef[];
  edges: GraphEdgeDef[];
  currentId: string | null;
  visitedIds: string[];
  frontier: Array<{ id: string; priority: number }>;
  distances: Record<string, number | null>;
  parent: Record<string, string | null>;
  activeEdge: [string, string] | null;
  shortestPath: string[];
  line: number;
  explanation: string;
}

export interface DpStep {
  kind: 'dp';
  items: Array<{ name: string; weight: number; value: number }>;
  capacity: number;
  table: (number | null)[][];
  activeCell: [number, number] | null;
  dependencyCells: Array<[number, number]>;
  chosenItems: number[];
  formulaText: string;
  line: number;
  explanation: string;
}

export type VisualizerStep =
  | SortingStep
  | SearchStep
  | LinkedListStep
  | TreeStep
  | GraphStep
  | DpStep;

export const VISUALIZER_CATALOG: VisualizerMeta[] = [
  {
    id: 'quicksort',
    title: 'Quick Sort (Lomuto Partition)',
    category: 'sorting',
    categoryLabel: 'Sorting',
    timeComplexity: 'O(n log n) avg',
    spaceComplexity: 'O(log n)',
    summary: 'Partitions an array around a pivot so smaller values move left and larger values move right, then recursively sorts both partitions.',
    invariant: 'Values left of i stay ≤ pivot; values from i to j stay > pivot.',
    code: {
      python: [
        'def partition(arr, lo, hi):',
        '    pivot = arr[hi]',
        '    i = lo',
        '    for j in range(lo, hi):',
        '        if arr[j] <= pivot:',
        '            arr[i], arr[j] = arr[j], arr[i]',
        '            i += 1',
        '    arr[i], arr[hi] = arr[hi], arr[i]',
        '    return i',
      ],
      c: [
        'int partition(int arr[], int lo, int hi) {',
        '    int pivot = arr[hi];',
        '    int i = lo;',
        '    for (int j = lo; j < hi; j++) {',
        '        if (arr[j] <= pivot) {',
        '            swap(&arr[i], &arr[j]);',
        '            i++;',
        '        }',
        '    }',
        '    swap(&arr[i], &arr[hi]);',
        '    return i;',
        '}',
      ],
      csharp: [
        'int Partition(int[] arr, int lo, int hi) {',
        '    int pivot = arr[hi];',
        '    int i = lo;',
        '    for (int j = lo; j < hi; j++) {',
        '        if (arr[j] <= pivot) {',
        '            (arr[i], arr[j]) = (arr[j], arr[i]);',
        '            i++;',
        '        }',
        '    }',
        '    (arr[i], arr[hi]) = (arr[hi], arr[i]);',
        '    return i;',
        '}',
      ],
    },
  },
  {
    id: 'mergesort',
    title: 'Merge Sort',
    category: 'sorting',
    categoryLabel: 'Sorting',
    timeComplexity: 'O(n log n) worst',
    spaceComplexity: 'O(n)',
    summary: 'Recursively splits the array in half until size 1, then merges sorted halves in linear time with guaranteed stability.',
    invariant: 'Both left[lo..mid] and right[mid+1..hi] are sorted before merging.',
    code: {
      python: [
        'def merge_sort(arr, lo, hi):',
        '    if lo >= hi: return',
        '    mid = (lo + hi) // 2',
        '    merge_sort(arr, lo, mid)',
        '    merge_sort(arr, mid + 1, hi)',
        '    merge(arr, lo, mid, hi)',
      ],
      c: [
        'void merge_sort(int arr[], int lo, int hi) {',
        '    if (lo >= hi) return;',
        '    int mid = lo + (hi - lo) / 2;',
        '    merge_sort(arr, lo, mid);',
        '    merge_sort(arr, mid + 1, hi);',
        '    merge(arr, lo, mid, hi);',
        '}',
      ],
      csharp: [
        'void MergeSort(int[] arr, int lo, int hi) {',
        '    if (lo >= hi) return;',
        '    int mid = lo + (hi - lo) / 2;',
        '    MergeSort(arr, lo, mid);',
        '    MergeSort(arr, mid + 1, hi);',
        '    Merge(arr, lo, mid, hi);',
        '}',
      ],
    },
  },
  {
    id: 'insertionsort',
    title: 'Insertion Sort',
    category: 'sorting',
    categoryLabel: 'Sorting',
    timeComplexity: 'O(n^2) / O(n) best',
    spaceComplexity: 'O(1)',
    summary: 'Builds a sorted prefix one element at a time by shifting larger elements rightward. Fast on small or nearly sorted data.',
    invariant: 'Prefix arr[0..i-1] is always sorted at the start of iteration i.',
    code: {
      python: [
        'for i in range(1, len(arr)):',
        '    key = arr[i]',
        '    j = i - 1',
        '    while j >= 0 and arr[j] > key:',
        '        arr[j + 1] = arr[j]',
        '        j -= 1',
        '    arr[j + 1] = key',
      ],
      c: [
        'for (int i = 1; i < n; i++) {',
        '    int key = arr[i];',
        '    int j = i - 1;',
        '    while (j >= 0 && arr[j] > key) {',
        '        arr[j + 1] = arr[j];',
        '        j--;',
        '    }',
        '    arr[j + 1] = key;',
        '}',
      ],
      csharp: [
        'for (int i = 1; i < arr.Length; i++) {',
        '    int key = arr[i];',
        '    int j = i - 1;',
        '    while (j >= 0 && arr[j] > key) {',
        '        arr[j + 1] = arr[j];',
        '        j--;',
        '    }',
        '    arr[j + 1] = key;',
        '}',
      ],
    },
  },
  {
    id: 'binarysearch',
    title: 'Binary Search',
    category: 'search',
    categoryLabel: 'Search & Pointers',
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    summary: 'Halves the monotonic search space on every comparison by comparing the midpoint value against the target.',
    invariant: 'If target exists, it is guaranteed to lie inside [left..right].',
    code: {
      python: [
        'left, right = 0, len(arr) - 1',
        'while left <= right:',
        '    mid = left + (right - left) // 2',
        '    if arr[mid] == target:',
        '        return mid',
        '    elif arr[mid] < target:',
        '        left = mid + 1',
        '    else:',
        '        right = mid - 1',
      ],
      c: [
        'int left = 0, right = n - 1;',
        'while (left <= right) {',
        '    int mid = left + (right - left) / 2;',
        '    if (arr[mid] == target) return mid;',
        '    else if (arr[mid] < target) left = mid + 1;',
        '    else right = mid - 1;',
        '}',
      ],
      csharp: [
        'int left = 0, right = arr.Length - 1;',
        'while (left <= right) {',
        '    int mid = left + (right - left) / 2;',
        '    if (arr[mid] == target) return mid;',
        '    else if (arr[mid] < target) left = mid + 1;',
        '    else right = mid - 1;',
        '}',
      ],
    },
  },
  {
    id: 'twopointers',
    title: 'Two Pointers (Pair Sum)',
    category: 'search',
    categoryLabel: 'Search & Pointers',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    summary: 'Converges opposite pointers on a sorted array to find a target sum in one linear pass without extra hash memory.',
    invariant: 'No valid pair exists outside [left..right].',
    code: {
      python: [
        'left, right = 0, len(arr) - 1',
        'while left < right:',
        '    total = arr[left] + arr[right]',
        '    if total == target: return (left, right)',
        '    elif total < target: left += 1',
        '    else: right -= 1',
      ],
      c: [
        'int left = 0, right = n - 1;',
        'while (left < right) {',
        '    int total = arr[left] + arr[right];',
        '    if (total == target) break;',
        '    else if (total < target) left++;',
        '    else right--;',
        '}',
      ],
      csharp: [
        'int left = 0, right = arr.Length - 1;',
        'while (left < right) {',
        '    int total = arr[left] + arr[right];',
        '    if (total == target) return (left, right);',
        '    else if (total < target) left++;',
        '    else right--;',
        '}',
      ],
    },
  },
  {
    id: 'linkedlist',
    title: 'In-Place Linked List Reversal',
    category: 'linkedlist',
    categoryLabel: 'Linear Structures',
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    summary: 'Rewires next pointers one node at a time using three rolling references: prev, curr, and saved next.',
    invariant: 'All nodes behind prev form a valid reversed prefix; curr starts the untouched suffix.',
    code: {
      python: [
        'prev, curr = None, head',
        'while curr is not None:',
        '    nxt = curr.next',
        '    curr.next = prev',
        '    prev = curr',
        '    curr = nxt',
        'return prev',
      ],
      c: [
        'Node *prev = NULL, *curr = head;',
        'while (curr != NULL) {',
        '    Node *nxt = curr->next;',
        '    curr->next = prev;',
        '    prev = curr;',
        '    curr = nxt;',
        '}',
      ],
      csharp: [
        'Node? prev = null, curr = head;',
        'while (curr != null) {',
        '    Node? nxt = curr.Next;',
        '    curr.Next = prev;',
        '    prev = curr;',
        '    curr = nxt;',
        '}',
      ],
    },
  },
  {
    id: 'bst',
    title: 'Binary Search Tree Traversal',
    category: 'tree',
    categoryLabel: 'Trees & Heaps',
    timeComplexity: 'O(n) traversal / O(h) search',
    spaceComplexity: 'O(h)',
    summary: 'Traverses a Binary Search Tree in-order (Left, Node, Right), yielding all keys in strictly ascending sorted order.',
    invariant: 'For every node x, all keys in left(x) < key(x) < all keys in right(x).',
    code: {
      python: [
        'def inorder(node):',
        '    if node is None: return',
        '    inorder(node.left)',
        '    visit(node.val)',
        '    inorder(node.right)',
      ],
      c: [
        'void inorder(TreeNode *node) {',
        '    if (node == NULL) return;',
        '    inorder(node->left);',
        '    visit(node->val);',
        '    inorder(node->right);',
        '}',
      ],
      csharp: [
        'void InOrder(TreeNode? node) {',
        '    if (node == null) return;',
        '    InOrder(node.Left);',
        '    Visit(node.Val);',
        '    InOrder(node.Right);',
        '}',
      ],
    },
  },
  {
    id: 'dijkstra',
    title: "Dijkstra's Shortest Path",
    category: 'graph',
    categoryLabel: 'Graphs',
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V)',
    summary: 'Greedily settles the closest unsettled vertex from a min-priority queue and relaxes outgoing weighted edges.',
    invariant: 'Once vertex u is popped from the priority queue, dist[u] is permanently optimal.',
    code: {
      python: [
        'dist[src] = 0; pq = [(0, src)]',
        'while pq:',
        '    d, u = heapq.heappop(pq)',
        '    if d > dist[u]: continue',
        '    for v, w in graph[u]:',
        '        if dist[u] + w < dist[v]:',
        '            dist[v] = dist[u] + w',
        '            heapq.heappush(pq, (dist[v], v))',
      ],
      c: [
        'dist[src] = 0; pq_push(pq, 0, src);',
        'while (!pq_empty(pq)) {',
        '    Pair cur = pq_pop(pq);',
        '    if (cur.d > dist[cur.u]) continue;',
        '    for (size_t i = 0; i < adj[cur.u].len; i++) {',
        '        Edge e = adj[cur.u].edges[i];',
        '        if (dist[cur.u] + e.w < dist[e.v]) {',
        '            dist[e.v] = dist[cur.u] + e.w;',
        '            pq_push(pq, dist[e.v], e.v);',
        '        }',
        '    }',
        '}',
      ],
      csharp: [
        'dist[src] = 0; pq.Enqueue(src, 0);',
        'while (pq.TryDequeue(out var u, out var d)) {',
        '    if (d > dist[u]) continue;',
        '    foreach (var (v, w) in graph[u]) {',
        '        if (dist[u] + w < dist[v]) {',
        '            dist[v] = dist[u] + w;',
        '            pq.Enqueue(v, dist[v]);',
        '        }',
        '    }',
        '}',
      ],
    },
  },
  {
    id: 'bfs',
    title: 'Breadth-First Search (Shortest Hops)',
    category: 'graph',
    categoryLabel: 'Graphs',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    summary: 'Explores vertices in concentric distance waves using a FIFO queue, guaranteeing minimum edge count in unweighted graphs.',
    invariant: 'Vertices enter the FIFO queue in non-decreasing order of hop distance from source.',
    code: {
      python: [
        'queue = deque([src]); dist[src] = 0',
        'while queue:',
        '    u = queue.popleft()',
        '    for v in graph[u]:',
        '        if v not in dist:',
        '            dist[v] = dist[u] + 1',
        '            queue.append(v)',
      ],
      c: [
        'enqueue(&q, src); dist[src] = 0;',
        'while (!empty(&q)) {',
        '    int u = dequeue(&q);',
        '    for (size_t i = 0; i < adj[u].len; i++) {',
        '        int v = adj[u].neighbors[i];',
        '        if (dist[v] == -1) {',
        '            dist[v] = dist[u] + 1;',
        '            enqueue(&q, v);',
        '        }',
        '    }',
        '}',
      ],
      csharp: [
        'var q = new Queue<string>(); q.Enqueue(src);',
        'while (q.Count > 0) {',
        '    var u = q.Dequeue();',
        '    foreach (var v in graph[u]) {',
        '        if (!dist.ContainsKey(v)) {',
        '            dist[v] = dist[u] + 1;',
        '            q.Enqueue(v);',
        '        }',
        '    }',
        '}',
      ],
    },
  },
  {
    id: 'knapsack',
    title: '0/1 Knapsack Dynamic Programming',
    category: 'dp',
    categoryLabel: 'Dynamic Programming',
    timeComplexity: 'O(n * W)',
    spaceComplexity: 'O(n * W)',
    summary: 'Tabulates optimal value for each prefix of items and remaining capacity by comparing skip vs. take subproblems.',
    invariant: 'dp[i][w] stores the maximum value achievable using the first i items within capacity w.',
    code: {
      python: [
        'dp = [[0] * (W + 1) for _ in range(n + 1)]',
        'for i in range(1, n + 1):',
        '    for w in range(W + 1):',
        '        dp[i][w] = dp[i - 1][w]',
        '        if wt[i - 1] <= w:',
        '            dp[i][w] = max(dp[i][w], val[i - 1] + dp[i - 1][w - wt[i - 1]])',
      ],
      c: [
        'for (int i = 1; i <= n; i++) {',
        '    for (int w = 0; w <= W; w++) {',
        '        dp[i][w] = dp[i - 1][w];',
        '        if (wt[i - 1] <= w) {',
        '            int take = val[i - 1] + dp[i - 1][w - wt[i - 1]];',
        '            if (take > dp[i][w]) dp[i][w] = take;',
        '        }',
        '    }',
        '}',
      ],
      csharp: [
        'for (int i = 1; i <= n; i++) {',
        '    for (int w = 0; w <= W; w++) {',
        '        dp[i, w] = dp[i - 1, w];',
        '        if (wt[i - 1] <= w) {',
        '            dp[i, w] = Math.Max(dp[i, w], val[i - 1] + dp[i - 1, w - wt[i - 1]]);',
        '        }',
        '    }',
        '}',
      ],
    },
  },
];

export function generateQuickSortSteps(input: number[]): SortingStep[] {
  const arr = [...input];
  const steps: SortingStep[] = [];
  const sortedSet = new Set<number>();
  let comparisons = 0;
  let swaps = 0;

  const snap = (
    line: number,
    explanation: string,
    opts: Partial<Omit<SortingStep, 'kind' | 'array' | 'comparisons' | 'swaps' | 'line' | 'explanation'>> = {}
  ) => {
    steps.push({
      kind: 'sorting',
      array: [...arr],
      comparing: opts.comparing ?? [],
      swapping: opts.swapping ?? [],
      sorted: Array.from(sortedSet),
      pivotIndex: opts.pivotIndex,
      range: opts.range,
      pointers: opts.pointers ?? {},
      comparisons,
      swaps,
      line,
      explanation,
    });
  };

  snap(0, `Quick Sort ready: comparing arr[0] = ${arr[0]} against pivot ${arr[arr.length - 1]} at index ${arr.length - 1}.`, {
    comparing: [0],
    pivotIndex: arr.length - 1,
    range: [0, arr.length - 1],
    pointers: { i: 0, j: 0, pivot: arr.length - 1 },
  });

  function quicksort(lo: number, hi: number) {
    if (lo > hi) return;
    if (lo === hi) {
      sortedSet.add(lo);
      snap(8, `Single-element subarray at index ${lo} (${arr[lo]}) is already in its final sorted position.`);
      return;
    }

    const pivot = arr[hi];
    let i = lo;
    snap(1, `Select pivot ${pivot} at index ${hi} for subarray [${lo}..${hi}].`, {
      pivotIndex: hi,
      range: [lo, hi],
      pointers: { i, pivot: hi },
    });

    for (let j = lo; j < hi; j++) {
      comparisons++;
      snap(4, `Compare arr[${j}] = ${arr[j]} against pivot ${pivot}.`, {
        comparing: [j, hi],
        pivotIndex: hi,
        range: [lo, hi],
        pointers: { i, j, pivot: hi },
      });

      if (arr[j] <= pivot) {
        if (i !== j) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          swaps++;
          snap(5, `${arr[i]} <= ${pivot}: swap index ${i} and index ${j} to expand the <= pivot region.`, {
            swapping: [i, j],
            pivotIndex: hi,
            range: [lo, hi],
            pointers: { i, j, pivot: hi },
          });
        }
        i++;
      }
    }

    if (i !== hi) {
      [arr[i], arr[hi]] = [arr[hi], arr[i]];
      swaps++;
    }
    sortedSet.add(i);
    snap(7, `Place pivot ${pivot} into its exact sorted slot at index ${i}.`, {
      swapping: [i, hi],
      pivotIndex: i,
      range: [lo, hi],
      pointers: { pivot: i },
    });

    quicksort(lo, i - 1);
    quicksort(i + 1, hi);
  }

  quicksort(0, arr.length - 1);
  for (let k = 0; k < arr.length; k++) sortedSet.add(k);
  snap(8, `Quick Sort complete in ${comparisons} comparisons and ${swaps} swaps.`);
  return steps;
}

export function generateMergeSortSteps(input: number[]): SortingStep[] {
  const arr = [...input];
  const steps: SortingStep[] = [];
  const sortedSet = new Set<number>();
  let comparisons = 0;
  let swaps = 0;

  const snap = (
    line: number,
    explanation: string,
    opts: Partial<Omit<SortingStep, 'kind' | 'array' | 'comparisons' | 'swaps' | 'line' | 'explanation'>> = {}
  ) => {
    steps.push({
      kind: 'sorting',
      array: [...arr],
      comparing: opts.comparing ?? [],
      swapping: opts.swapping ?? [],
      sorted: Array.from(sortedSet),
      range: opts.range,
      pointers: opts.pointers ?? {},
      comparisons,
      swaps,
      line,
      explanation,
    });
  };

  snap(0, `Merge Sort ready: split [${0}..${arr.length - 1}] at midpoint ${Math.floor((arr.length - 1) / 2)}.`, {
    range: [0, arr.length - 1],
    pointers: { lo: 0, mid: Math.floor((arr.length - 1) / 2), hi: arr.length - 1 },
  });

  function sort(lo: number, hi: number) {
    if (lo >= hi) return;
    const mid = Math.floor((lo + hi) / 2);
    snap(2, `Split range [${lo}..${hi}] into left [${lo}..${mid}] and right [${mid + 1}..${hi}].`, {
      range: [lo, hi],
      pointers: { lo, mid, hi },
    });
    sort(lo, mid);
    sort(mid + 1, hi);

    const left = arr.slice(lo, mid + 1);
    const right = arr.slice(mid + 1, hi + 1);
    let i = 0;
    let j = 0;
    let k = lo;

    while (i < left.length && j < right.length) {
      comparisons++;
      snap(5, `Merge [${lo}..${hi}]: compare left ${left[i]} vs right ${right[j]}.`, {
        comparing: [lo + i, mid + 1 + j],
        range: [lo, hi],
        pointers: { write: k },
      });
      if (left[i] <= right[j]) {
        arr[k] = left[i++];
      } else {
        arr[k] = right[j++];
      }
      swaps++;
      snap(5, `Write smaller value ${arr[k]} into position ${k}.`, {
        swapping: [k],
        range: [lo, hi],
        pointers: { write: k },
      });
      k++;
    }

    while (i < left.length) {
      arr[k] = left[i++];
      swaps++;
      snap(5, `Copy remaining left value ${arr[k]} into position ${k}.`, {
        swapping: [k],
        range: [lo, hi],
        pointers: { write: k },
      });
      k++;
    }

    while (j < right.length) {
      arr[k] = right[j++];
      swaps++;
      snap(5, `Copy remaining right value ${arr[k]} into position ${k}.`, {
        swapping: [k],
        range: [lo, hi],
        pointers: { write: k },
      });
      k++;
    }

    if (lo === 0 && hi === arr.length - 1) {
      for (let idx = 0; idx < arr.length; idx++) sortedSet.add(idx);
    }
  }

  sort(0, arr.length - 1);
  for (let idx = 0; idx < arr.length; idx++) sortedSet.add(idx);
  snap(5, `Merge Sort complete with ${comparisons} comparisons and ${swaps} writes.`);
  return steps;
}

export function generateInsertionSortSteps(input: number[]): SortingStep[] {
  const arr = [...input];
  const steps: SortingStep[] = [];
  let comparisons = 0;
  let swaps = 0;

  const snap = (
    line: number,
    explanation: string,
    sortedUntil: number,
    opts: Partial<Omit<SortingStep, 'kind' | 'array' | 'comparisons' | 'swaps' | 'line' | 'explanation' | 'sorted'>> = {}
  ) => {
    const sorted = Array.from({ length: sortedUntil }, (_, idx) => idx);
    steps.push({
      kind: 'sorting',
      array: [...arr],
      comparing: opts.comparing ?? [],
      swapping: opts.swapping ?? [],
      sorted,
      pivotIndex: opts.pivotIndex,
      pointers: opts.pointers ?? {},
      comparisons,
      swaps,
      line,
      explanation,
    });
  };

  snap(0, `Element at index 0 (${arr[0]}) forms the initial 1-element sorted prefix.`, 1);

  for (let i = 1; i < arr.length; i++) {
    const key = arr[i];
    let j = i - 1;
    snap(1, `Pick key = ${key} at index ${i} to insert into sorted prefix [0..${i - 1}].`, i, {
      pivotIndex: i,
      pointers: { i, j },
    });

    while (j >= 0) {
      comparisons++;
      snap(3, `Compare sorted element arr[${j}] = ${arr[j]} with key = ${key}.`, i, {
        comparing: [j, j + 1],
        pointers: { i, j },
      });
      if (arr[j] > key) {
        arr[j + 1] = arr[j];
        swaps++;
        snap(4, `${arr[j]} > ${key}: shift ${arr[j]} right to index ${j + 1}.`, i, {
          swapping: [j, j + 1],
          pointers: { i, j },
        });
        j--;
      } else {
        break;
      }
    }

    arr[j + 1] = key;
    snap(6, `Insert key ${key} at index ${j + 1}. Prefix [0..${i}] is now sorted.`, i + 1, {
      swapping: [j + 1],
      pointers: { inserted: j + 1 },
    });
  }

  snap(6, `Insertion Sort complete in ${comparisons} comparisons and ${swaps} shifts.`, arr.length);
  return steps;
}

export function generateBinarySearchSteps(input: number[], target: number): SearchStep[] {
  const arr = [...input].sort((a, b) => a - b);
  const steps: SearchStep[] = [];
  let left = 0;
  let right = arr.length - 1;
  let comparisons = 0;

  const getEliminated = (l: number, r: number) =>
    arr.map((_, idx) => idx).filter((idx) => idx < l || idx > r);

  steps.push({
    kind: 'search',
    array: arr,
    target,
    left,
    right,
    eliminated: [],
    comparisons,
    line: 0,
    explanation: `Search sorted array for target ${target} within active interval [${left}..${right}].`,
  });

  while (left <= right) {
    const mid = left + Math.floor((right - left) / 2);
    comparisons++;
    steps.push({
      kind: 'search',
      array: arr,
      target,
      left,
      right,
      mid,
      eliminated: getEliminated(left, right),
      comparisons,
      line: 2,
      explanation: `Inspect midpoint mid = ${mid} (value ${arr[mid]}) against target ${target}.`,
    });

    if (arr[mid] === target) {
      steps.push({
        kind: 'search',
        array: arr,
        target,
        left,
        right,
        mid,
        foundIndex: mid,
        eliminated: getEliminated(left, right),
        comparisons,
        line: 4,
        explanation: `Match found! arr[${mid}] == ${target} after ${comparisons} comparisons.`,
      });
      return steps;
    }

    if (arr[mid] < target) {
      left = mid + 1;
      steps.push({
        kind: 'search',
        array: arr,
        target,
        left,
        right,
        mid,
        eliminated: getEliminated(left, right),
        comparisons,
        line: 6,
        explanation: `${arr[mid]} < ${target}: discard left half [0..${mid}] and advance left to ${left}.`,
      });
    } else {
      right = mid - 1;
      steps.push({
        kind: 'search',
        array: arr,
        target,
        left,
        right,
        mid,
        eliminated: getEliminated(left, right),
        comparisons,
        line: 8,
        explanation: `${arr[mid]} > ${target}: discard right half [${mid}..${arr.length - 1}] and move right to ${right}.`,
      });
    }
  }

  steps.push({
    kind: 'search',
    array: arr,
    target,
    left,
    right,
    eliminated: arr.map((_, idx) => idx),
    comparisons,
    line: 1,
    explanation: `Interval collapsed (left > right). Target ${target} is not present in the array.`,
  });

  return steps;
}

export function generateTwoPointersSteps(input: number[], target: number): SearchStep[] {
  const arr = [...input].sort((a, b) => a - b);
  const steps: SearchStep[] = [];
  let left = 0;
  let right = arr.length - 1;
  let comparisons = 0;

  const getEliminated = (l: number, r: number) =>
    arr.map((_, idx) => idx).filter((idx) => idx < l || idx > r);

  steps.push({
    kind: 'search',
    array: arr,
    target,
    left,
    right,
    eliminated: [],
    comparisons,
    line: 0,
    explanation: `Find two numbers summing to ${target}. Start with left = 0 and right = ${right}.`,
  });

  while (left < right) {
    const sum = arr[left] + arr[right];
    comparisons++;
    if (sum === target) {
      steps.push({
        kind: 'search',
        array: arr,
        target,
        left,
        right,
        foundPair: [left, right],
        eliminated: getEliminated(left, right),
        comparisons,
        line: 3,
        explanation: `Found pair! arr[${left}] (${arr[left]}) + arr[${right}] (${arr[right]}) = ${target}.`,
      });
      return steps;
    }

    if (sum < target) {
      steps.push({
        kind: 'search',
        array: arr,
        target,
        left,
        right,
        eliminated: getEliminated(left, right),
        comparisons,
        line: 4,
        explanation: `Sum ${arr[left]} + ${arr[right]} = ${sum} < ${target}. Move left pointer rightward to increase sum.`,
      });
      left++;
    } else {
      steps.push({
        kind: 'search',
        array: arr,
        target,
        left,
        right,
        eliminated: getEliminated(left, right),
        comparisons,
        line: 5,
        explanation: `Sum ${arr[left]} + ${arr[right]} = ${sum} > ${target}. Move right pointer leftward to decrease sum.`,
      });
      right--;
    }
  }

  steps.push({
    kind: 'search',
    array: arr,
    target,
    left,
    right,
    eliminated: arr.map((_, idx) => idx),
    comparisons,
    line: 1,
    explanation: `Pointers met at index ${left}. No pair sums to ${target}.`,
  });
  return steps;
}

export function generateLinkedListSteps(values: number[] = [12, 27, 41, 58, 74]): LinkedListStep[] {
  const nodes: LinkedListNodeState[] = values.map((v, idx) => ({
    id: `n${idx}`,
    value: v,
    nextId: idx < values.length - 1 ? `n${idx + 1}` : null,
  }));

  const cloneNodes = () => nodes.map((n) => ({ ...n }));
  const steps: LinkedListStep[] = [];
  const reversedIds: string[] = [];

  let prevIdx: number | null = null;
  let currIdx: number | null = 0;

  steps.push({
    kind: 'linkedlist',
    nodes: cloneNodes(),
    prevId: null,
    currId: nodes[0]?.id ?? null,
    nextId: null,
    reversedIds: [],
    line: 0,
    explanation: `Initialize prev = null and curr = head (${nodes[0]?.value}).`,
  });

  while (currIdx !== null) {
    const currNode = nodes[currIdx];
    const nextIdx: number | null = currIdx + 1 < nodes.length ? currIdx + 1 : null;
    const nextNodeId = nextIdx !== null ? nodes[nextIdx].id : null;

    steps.push({
      kind: 'linkedlist',
      nodes: cloneNodes(),
      prevId: prevIdx !== null ? nodes[prevIdx].id : null,
      currId: currNode.id,
      nextId: nextNodeId,
      reversedIds: [...reversedIds],
      line: 2,
      explanation: `Save nxt = curr.next (${nextIdx !== null ? nodes[nextIdx].value : 'null'}) so the rest of the list is not lost.`,
    });

    currNode.nextId = prevIdx !== null ? nodes[prevIdx].id : null;
    reversedIds.push(currNode.id);

    steps.push({
      kind: 'linkedlist',
      nodes: cloneNodes(),
      prevId: prevIdx !== null ? nodes[prevIdx].id : null,
      currId: currNode.id,
      nextId: nextNodeId,
      reversedIds: [...reversedIds],
      line: 3,
      explanation: `Reverse pointer: set node ${currNode.value}.next to ${prevIdx !== null ? nodes[prevIdx].value : 'null'}.`,
    });

    prevIdx = currIdx;
    currIdx = nextIdx;

    steps.push({
      kind: 'linkedlist',
      nodes: cloneNodes(),
      prevId: nodes[prevIdx].id,
      currId: currIdx !== null ? nodes[currIdx].id : null,
      nextId: null,
      reversedIds: [...reversedIds],
      line: 4,
      explanation: `Advance pointers: prev -> ${nodes[prevIdx].value}, curr -> ${currIdx !== null ? nodes[currIdx].value : 'null'}.`,
    });
  }

  steps.push({
    kind: 'linkedlist',
    nodes: cloneNodes(),
    prevId: prevIdx !== null ? nodes[prevIdx].id : null,
    currId: null,
    nextId: null,
    reversedIds: [...reversedIds],
    line: 6,
    explanation: `Reversal complete! Return prev (${prevIdx !== null ? nodes[prevIdx].value : 'null'}) as the new head in O(1) space.`,
  });

  return steps;
}

export function generateBstSteps(): TreeStep[] {
  const nodes: TreeNodeLayout[] = [
    { id: 't50', value: 50, x: 300, y: 52, leftId: 't30', rightId: 't70' },
    { id: 't30', value: 30, x: 165, y: 140, leftId: 't20', rightId: 't40' },
    { id: 't70', value: 70, x: 435, y: 140, leftId: 't60', rightId: 't85' },
    { id: 't20', value: 20, x: 100, y: 230, leftId: null, rightId: null },
    { id: 't40', value: 40, x: 230, y: 230, leftId: null, rightId: null },
    { id: 't60', value: 60, x: 370, y: 230, leftId: null, rightId: null },
    { id: 't85', value: 85, x: 500, y: 230, leftId: null, rightId: null },
  ];
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const steps: TreeStep[] = [];
  const visited: string[] = [];
  const callStack: string[] = [];
  const outputOrder: number[] = [];

  steps.push({
    kind: 'tree',
    nodes,
    activeId: 't50',
    visitedIds: [],
    frontierIds: ['t50'],
    outputOrder: [],
    line: 0,
    explanation: 'Start In-Order DFS traversal at root node 50 (Left -> Visit -> Right).',
  });

  function dfs(id: string | null) {
    if (!id) return;
    const node = nodeMap.get(id)!;
    callStack.push(id);

    if (node.leftId) {
      steps.push({
        kind: 'tree',
        nodes,
        activeId: id,
        visitedIds: [...visited],
        frontierIds: [...callStack],
        outputOrder: [...outputOrder],
        line: 2,
        explanation: `At node ${node.value}: descend into left subtree first.`,
      });
      dfs(node.leftId);
    }

    visited.push(id);
    outputOrder.push(node.value);
    steps.push({
      kind: 'tree',
      nodes,
      activeId: id,
      visitedIds: [...visited],
      frontierIds: [...callStack],
      outputOrder: [...outputOrder],
      line: 3,
      explanation: `Visit node ${node.value} and append to sorted output: [${outputOrder.join(', ')}].`,
    });

    if (node.rightId) {
      steps.push({
        kind: 'tree',
        nodes,
        activeId: id,
        visitedIds: [...visited],
        frontierIds: [...callStack],
        outputOrder: [...outputOrder],
        line: 4,
        explanation: `Finished left & self for ${node.value}: now explore right subtree.`,
      });
      dfs(node.rightId);
    }

    callStack.pop();
  }

  dfs('t50');
  steps.push({
    kind: 'tree',
    nodes,
    activeId: null,
    visitedIds: [...visited],
    frontierIds: [],
    outputOrder: [...outputOrder],
    line: 1,
    explanation: `In-Order traversal complete! Output is strictly sorted: [${outputOrder.join(', ')}].`,
  });
  return steps;
}

const DEFAULT_GRAPH_NODES: GraphNodeDef[] = [
  { id: 'A', label: 'A', x: 90, y: 150 },
  { id: 'B', label: 'B', x: 230, y: 65 },
  { id: 'C', label: 'C', x: 230, y: 235 },
  { id: 'D', label: 'D', x: 380, y: 65 },
  { id: 'E', label: 'E', x: 380, y: 235 },
  { id: 'F', label: 'F', x: 520, y: 150 },
];

const DEFAULT_GRAPH_EDGES: GraphEdgeDef[] = [
  { from: 'A', to: 'B', weight: 4 },
  { from: 'A', to: 'C', weight: 2 },
  { from: 'B', to: 'C', weight: 1 },
  { from: 'B', to: 'D', weight: 5 },
  { from: 'C', to: 'E', weight: 11 },
  { from: 'C', to: 'D', weight: 10 },
  { from: 'D', to: 'E', weight: 2 },
  { from: 'D', to: 'F', weight: 6 },
  { from: 'E', to: 'F', weight: 3 },
];

function buildAdjacency() {
  const adj: Record<string, Array<{ to: string; weight: number }>> = {};
  for (const n of DEFAULT_GRAPH_NODES) adj[n.id] = [];
  for (const e of DEFAULT_GRAPH_EDGES) {
    adj[e.from].push({ to: e.to, weight: e.weight });
    adj[e.to].push({ to: e.from, weight: e.weight });
  }
  return adj;
}

function reconstructPath(parent: Record<string, string | null>, target: string): string[] {
  const path: string[] = [];
  let cur: string | null = target;
  while (cur) {
    path.unshift(cur);
    cur = parent[cur] ?? null;
  }
  return path;
}

export function generateDijkstraSteps(source = 'A', target = 'F'): GraphStep[] {
  const adj = buildAdjacency();
  const dist: Record<string, number | null> = {};
  const parent: Record<string, string | null> = {};
  for (const n of DEFAULT_GRAPH_NODES) {
    dist[n.id] = null;
    parent[n.id] = null;
  }
  dist[source] = 0;

  const visited = new Set<string>();
  const pq: Array<{ id: string; priority: number }> = [{ id: source, priority: 0 }];
  const steps: GraphStep[] = [];

  const pushStep = (
    line: number,
    explanation: string,
    currentId: string | null,
    activeEdge: [string, string] | null = null,
    shortestPath: string[] = []
  ) => {
    steps.push({
      kind: 'graph',
      nodes: DEFAULT_GRAPH_NODES,
      edges: DEFAULT_GRAPH_EDGES,
      currentId,
      visitedIds: Array.from(visited),
      frontier: [...pq].sort((a, b) => a.priority - b.priority),
      distances: { ...dist },
      parent: { ...parent },
      activeEdge,
      shortestPath,
      line,
      explanation,
    });
  };

  pushStep(0, `Initialize dist[${source}] = 0 and push (${source}, 0) into the min-priority queue.`, source);

  while (pq.length > 0) {
    pq.sort((a, b) => a.priority - b.priority);
    const { id: u, priority: d } = pq.shift()!;
    if (visited.has(u)) continue;
    visited.add(u);

    pushStep(2, `Pop minimum vertex ${u} with settled shortest distance ${d}.`, u);

    for (const { to: v, weight } of adj[u]) {
      if (visited.has(v)) continue;
      const cand = d + weight;
      const currentV = dist[v];
      if (currentV === null || cand < currentV) {
        dist[v] = cand;
        parent[v] = u;
        pq.push({ id: v, priority: cand });
        pushStep(
          6,
          `Relax edge ${u} -> ${v} (weight ${weight}): update dist[${v}] from ${currentV ?? '∞'} to ${cand}.`,
          u,
          [u, v]
        );
      } else {
        pushStep(
          5,
          `Inspect edge ${u} -> ${v} (weight ${weight}): ${cand} >= current dist[${v}] (${currentV}), keep existing path.`,
          u,
          [u, v]
        );
      }
    }
  }

  const finalPath = reconstructPath(parent, target);
  pushStep(
    7,
    `Shortest path from ${source} to ${target} settled: ${finalPath.join(' -> ')} with total cost ${dist[target]}.`,
    null,
    null,
    finalPath
  );
  return steps;
}

export function generateBfsSteps(source = 'A', target = 'F'): GraphStep[] {
  const adj = buildAdjacency();
  const dist: Record<string, number | null> = {};
  const parent: Record<string, string | null> = {};
  for (const n of DEFAULT_GRAPH_NODES) {
    dist[n.id] = null;
    parent[n.id] = null;
  }
  dist[source] = 0;

  const visited = new Set<string>([source]);
  const queue: Array<{ id: string; priority: number }> = [{ id: source, priority: 0 }];
  const steps: GraphStep[] = [];

  const pushStep = (
    line: number,
    explanation: string,
    currentId: string | null,
    activeEdge: [string, string] | null = null,
    shortestPath: string[] = []
  ) => {
    steps.push({
      kind: 'graph',
      nodes: DEFAULT_GRAPH_NODES,
      edges: DEFAULT_GRAPH_EDGES,
      currentId,
      visitedIds: Array.from(visited),
      frontier: [...queue],
      distances: { ...dist },
      parent: { ...parent },
      activeEdge,
      shortestPath,
      line,
      explanation,
    });
  };

  pushStep(0, `Enqueue start node ${source} at hop distance 0.`, source);

  while (queue.length > 0) {
    const { id: u } = queue.shift()!;
    pushStep(2, `Dequeue ${u} (hop distance ${dist[u]}) and inspect its neighbors.`, u);

    for (const { to: v } of adj[u]) {
      if (!visited.has(v)) {
        visited.add(v);
        dist[v] = (dist[u] ?? 0) + 1;
        parent[v] = u;
        queue.push({ id: v, priority: dist[v]! });
        pushStep(5, `Discover unvisited neighbor ${v}: set hops[${v}] = ${dist[v]} and enqueue.`, u, [u, v]);
      }
    }
  }

  const finalPath = reconstructPath(parent, target);
  pushStep(
    6,
    `BFS complete! Minimum-hop path ${source} -> ${target}: ${finalPath.join(' -> ')} (${dist[target]} hops).`,
    null,
    null,
    finalPath
  );
  return steps;
}

export function generateKnapsackSteps(): DpStep[] {
  const items = [
    { name: 'Compass', weight: 1, value: 15 },
    { name: 'Lens', weight: 2, value: 25 },
    { name: 'Battery', weight: 3, value: 42 },
    { name: 'Sensor', weight: 4, value: 55 },
  ];
  const W = 6;
  const n = items.length;
  const table: (number | null)[][] = Array.from({ length: n + 1 }, (_, i) =>
    Array.from({ length: W + 1 }, (_, w) => (i === 0 || w === 0 ? 0 : null))
  );
  const steps: DpStep[] = [];
  const cloneTable = () => table.map((row) => [...row]);

  steps.push({
    kind: 'dp',
    items,
    capacity: W,
    table: cloneTable(),
    activeCell: null,
    dependencyCells: [],
    chosenItems: [],
    formulaText: 'dp[0][w] = 0, dp[i][0] = 0',
    line: 0,
    explanation: `Initialize base cases: 0 items or 0 capacity always yields value 0.`,
  });

  for (let i = 1; i <= n; i++) {
    const item = items[i - 1];
    for (let w = 1; w <= W; w++) {
      const skip = table[i - 1][w] ?? 0;
      const deps: Array<[number, number]> = [[i - 1, w]];
      let best = skip;
      let formula = `dp[${i}][${w}] = skip dp[${i - 1}][${w}] = ${skip}`;
      let explanation = `${item.name} (wt ${item.weight}) exceeds capacity ${w}: inherit ${skip} from above.`;
      let line = 3;

      if (item.weight <= w) {
        const takeBase = table[i - 1][w - item.weight] ?? 0;
        const take = item.value + takeBase;
        deps.push([i - 1, w - item.weight]);
        best = Math.max(skip, take);
        formula = `max(skip ${skip}, take ${item.value} + dp[${i - 1}][${w - item.weight}](${takeBase}) = ${take}) = ${best}`;
        explanation =
          take > skip
            ? `Taking ${item.name} (+${item.value}) beats skipping (${take} > ${skip}).`
            : `Skipping ${item.name} (${skip}) is at least as good as taking (${take}).`;
        line = 5;
      }

      table[i][w] = best;
      steps.push({
        kind: 'dp',
        items,
        capacity: W,
        table: cloneTable(),
        activeCell: [i, w],
        dependencyCells: deps,
        chosenItems: [],
        formulaText: formula,
        line,
        explanation,
      });
    }
  }

  // Backtrack chosen items
  const chosen: number[] = [];
  let remW = W;
  for (let i = n; i >= 1; i--) {
    if ((table[i][remW] ?? 0) !== (table[i - 1][remW] ?? 0)) {
      chosen.unshift(i - 1);
      remW -= items[i - 1].weight;
    }
  }

  steps.push({
    kind: 'dp',
    items,
    capacity: W,
    table: cloneTable(),
    activeCell: [n, W],
    dependencyCells: [],
    chosenItems: chosen,
    formulaText: `Optimal Value = dp[${n}][${W}] = ${table[n][W]}`,
    line: 5,
    explanation: `Backtracking optimal items: ${chosen.map((idx) => items[idx].name).join(' + ')} for total value ${table[n][W]}.`,
  });

  return steps;
}

export type DatasetPresetId = 'random' | 'nearly-sorted' | 'reverse' | 'duplicates';

export const ADVERSARIAL_PRESETS: Record<DatasetPresetId, { label: string; values: number[]; note: string }> = {
  random: {
    label: 'Balanced Random',
    values: [38, 17, 64, 23, 51, 9, 45, 29],
    note: 'Typical average-case distribution across partitions.',
  },
  'nearly-sorted': {
    label: 'Nearly Sorted',
    values: [10, 18, 22, 19, 34, 41, 48, 45],
    note: 'Insertion Sort approaches O(n); naive Lomuto Quick Sort degrades toward O(n²).',
  },
  reverse: {
    label: 'Reverse Order',
    values: [78, 65, 54, 43, 31, 22, 14, 7],
    note: 'Worst-case adversarial input for Insertion Sort and last-element pivot Quick Sort.',
  },
  duplicates: {
    label: 'Many Duplicates',
    values: [30, 12, 30, 48, 12, 30, 48, 12],
    note: 'Exposes Lomuto partition imbalance on equal keys compared to 3-way Dutch Flag.',
  },
};

const CODE_LINE_MAP: Partial<Record<VisualizerId, Partial<Record<LanguageId, Record<number, number>>>>> = {
  quicksort: {
    c: { 0: 0, 1: 1, 4: 4, 5: 5, 7: 9, 8: 10 },
    csharp: { 0: 0, 1: 1, 4: 4, 5: 5, 7: 9, 8: 10 },
  },
  insertionsort: {
    c: { 0: 0, 1: 1, 3: 3, 4: 4, 6: 7 },
    csharp: { 0: 0, 1: 1, 3: 3, 4: 4, 6: 7 },
  },
  binarysearch: {
    c: { 0: 0, 1: 1, 2: 2, 4: 3, 6: 4, 8: 5 },
    csharp: { 0: 0, 1: 1, 2: 2, 4: 3, 6: 4, 8: 5 },
  },
  dijkstra: {
    c: { 0: 0, 2: 2, 5: 6, 6: 7, 7: 8 },
    csharp: { 0: 0, 2: 1, 5: 4, 6: 5, 7: 6 },
  },
  bfs: {
    c: { 0: 0, 2: 2, 5: 6, 6: 7 },
    csharp: { 0: 0, 2: 2, 5: 5, 6: 6 },
  },
  knapsack: {
    c: { 0: 0, 3: 2, 5: 5 },
    csharp: { 0: 0, 3: 2, 5: 4 },
  },
};

export function resolveCodeLine(id: VisualizerId, lang: LanguageId, baseLine: number): number {
  const mapped = CODE_LINE_MAP[id]?.[lang]?.[baseLine];
  if (mapped !== undefined) return mapped;
  const meta = VISUALIZER_CATALOG.find((v) => v.id === id);
  const maxIdx = Math.max(0, (meta?.code[lang].length ?? 1) - 1);
  return Math.max(0, Math.min(baseLine, maxIdx));
}

export interface PredictionCheckpoint {
  question: string;
  options: string[];
  correctIndex: number;
  rationale: string;
}

/**
 * Generates an authentic Naps Level 3 branch-point prediction prompt comparing the current step to the next step.
 */
export function buildPredictionCheckpoint(
  current: VisualizerStep,
  next: VisualizerStep | undefined
): PredictionCheckpoint | null {
  if (!next) return null;

  if (current.kind === 'sorting' && next.kind === 'sorting' && current.comparing.length === 2) {
    const [a, b] = current.comparing;
    const va = current.array[a];
    const vb = current.array[b];
    const didSwap = next.swaps > current.swaps;
    return {
      question: `Comparing index ${a} (${va}) and index ${b} (${vb}): what happens on the very next step?`,
      options: [
        'Swap or shift elements to restore the invariant',
        'Keep positions unchanged and advance the scan pointer',
      ],
      correctIndex: didSwap ? 0 : 1,
      rationale: next.explanation,
    };
  }

  if (current.kind === 'search' && next.kind === 'search' && current.mid !== undefined && next.foundIndex === undefined) {
    const midVal = current.array[current.mid];
    const movedLeft = next.left > current.left;
    const movedRight = next.right < current.right;
    if (movedLeft || movedRight) {
      return {
        question: `Midpoint arr[${current.mid}] = ${midVal} vs target ${current.target}. Which half is discarded next?`,
        options: [
          `Discard left half (move left -> ${current.mid + 1})`,
          `Discard right half (move right -> ${current.mid - 1})`,
        ],
        correctIndex: movedLeft ? 0 : 1,
        rationale: next.explanation,
      };
    }
  }

  if (current.kind === 'search' && next.kind === 'search' && current.mid === undefined && !next.foundPair) {
    const movedLeft = next.left > current.left;
    const movedRight = next.right < current.right;
    if (movedLeft || movedRight) {
      const sum = current.array[current.left] + current.array[current.right];
      return {
        question: `Current sum ${current.array[current.left]} + ${current.array[current.right]} = ${sum} vs target ${current.target}. Which pointer moves?`,
        options: [
          'Increment left pointer (need a larger sum)',
          'Decrement right pointer (need a smaller sum)',
        ],
        correctIndex: movedLeft ? 0 : 1,
        rationale: next.explanation,
      };
    }
  }

  if (current.kind === 'graph' && next.kind === 'graph' && next.activeEdge) {
    const [u, v] = next.activeEdge;
    const relaxed = next.distances[v] !== current.distances[v];
    return {
      question: `Inspecting edge ${u} -> ${v}. Will this edge improve dist[${v}]?`,
      options: [
        `Yes: relax edge and update dist[${v}]`,
        `No: existing distance to ${v} is already better or equal`,
      ],
      correctIndex: relaxed ? 0 : 1,
      rationale: next.explanation,
    };
  }

  return null;
}

export function generateVisualizerSteps(
  id: VisualizerId,
  options?: { array?: number[]; target?: number }
): VisualizerStep[] {
  const defaultArr = options?.array && options.array.length >= 4 ? options.array : [38, 17, 64, 23, 51, 9, 45, 29];
  const defaultTarget = options?.target ?? 45;

  switch (id) {
    case 'quicksort':
      return generateQuickSortSteps(defaultArr);
    case 'mergesort':
      return generateMergeSortSteps(defaultArr);
    case 'insertionsort':
      return generateInsertionSortSteps(defaultArr);
    case 'binarysearch':
      return generateBinarySearchSteps(defaultArr, defaultTarget);
    case 'twopointers': {
      const tpArr = options?.array && options.array.length >= 4 ? options.array : [6, 11, 17, 23, 29, 34, 42, 55];
      return generateTwoPointersSteps(tpArr, options?.target ?? 51);
    }
    case 'linkedlist':
      return generateLinkedListSteps(defaultArr.slice(0, 6));
    case 'bst':
      return generateBstSteps();
    case 'dijkstra':
      return generateDijkstraSteps('A', 'F');
    case 'bfs':
      return generateBfsSteps('A', 'F');
    case 'knapsack':
      return generateKnapsackSteps();
  }
}
