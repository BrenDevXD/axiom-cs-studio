import type { JudgeProblem, JudgeTopicId } from '../types.ts';

export interface JudgeTopicMeta {
  id: JudgeTopicId;
  label: string;
  trackLabel: string;
  description: string;
}

export const JUDGE_TOPICS: JudgeTopicMeta[] = [
  {
    id: 'arrays-pointers',
    label: 'Arrays & Two Pointers',
    trackLabel: 'DSA',
    description: 'Linear scans, sliding windows, and converging boundary invariants.',
  },
  {
    id: 'sorting-search',
    label: 'Sorting & Binary Search',
    trackLabel: 'DSA',
    description: 'Monotonic predicates, rotated orderings, and order statistics.',
  },
  {
    id: 'stacks-queues',
    label: 'Stacks & Queues',
    trackLabel: 'DSA',
    description: 'Nested structure validation and monotonic LIFO/FIFO patterns.',
  },
  {
    id: 'trees-heaps',
    label: 'Trees & Heaps',
    trackLabel: 'DSA',
    description: 'Binary search tree order statistics, tree traversal, and min-heap streams.',
  },
  {
    id: 'graphs',
    label: 'Graphs & Shortest Paths',
    trackLabel: 'DSA',
    description: 'Breadth-first levels, connectivity, and weighted graph traversal.',
  },
  {
    id: 'dynamic-programming',
    label: 'Dynamic Programming',
    trackLabel: 'DSA',
    description: 'State transitions, recurrence relations, and optimal substructure.',
  },
  {
    id: 'c-systems',
    label: 'C Systems & Memory',
    trackLabel: 'C',
    description: 'Bitwise operations, pointer manipulation, and prefix computation in C11.',
  },
  {
    id: 'csharp-linq',
    label: 'C# Collections & LINQ',
    trackLabel: 'C#',
    description: 'Hash maps, stacks, and idiomatic .NET algorithmic pipelines.',
  },
  {
    id: 'python-idioms',
    label: 'Pythonic Algorithms',
    trackLabel: 'Python',
    description: 'Sliding sets, Counter frequency sorting, and stdlib mastery.',
  },
];

export const JUDGE_PROBLEMS: JudgeProblem[] = [
  // 1. Arrays & Two Pointers
  {
    id: 'two-sum-sorted',
    topicId: 'arrays-pointers',
    topicLabel: 'Arrays & Two Pointers',
    title: 'Two Sum in Sorted Array',
    difficulty: 'Foundational',
    xp: 120,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    recommendedLangs: ['python', 'c', 'csharp'],
    statement:
      'Given a strictly non-decreasing array of integers and a target sum, find the 0-based indices of two distinct elements whose sum equals target. If no valid pair exists, output "-1 -1".',
    inputFormat: 'Line 1: Space-separated sorted integers.\nLine 2: Single integer target.',
    outputFormat: 'Two space-separated 0-based indices "i j" (i < j), or "-1 -1".',
    constraints: ['2 <= n <= 100,000', '-10^9 <= arr[i], target <= 10^9', 'Guaranteed at most one unique solution pair'],
    hints: [
      'Avoid checking every pair in O(n^2). Because the array is sorted, the smallest and largest values sit at the two ends.',
      'Maintain two pointers left = 0 and right = n - 1. Compare arr[left] + arr[right] against target.',
      'If sum < target, increment left; if sum > target, decrement right. This eliminates one full candidate column per step in O(n).',
    ],
    linkedVisualizerId: 'twopointers',
    starterCode: {
      python: `import sys

def solve():
    nums = list(map(int, sys.stdin.readline().split()))
    target = int(sys.stdin.readline())
    # TODO: Find i < j with nums[i] + nums[j] == target
    print("-1 -1")

if __name__ == "__main__":
    solve()
`,
      c: `#include <stdio.h>

int main(void) {
    int arr[100005];
    int n = 0;
    while (scanf("%d", &arr[n]) == 1) {
        n++;
        int c = getchar();
        if (c == '\\n' || c == EOF) break;
    }
    int target = 0;
    scanf("%d", &target);

    // TODO: Implement O(n) two pointers
    printf("-1 -1\\n");
    return 0;
}
`,
      csharp: `using System;
using System.Linq;

class Program {
    static void Main() {
        var nums = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int target = int.Parse(Console.ReadLine());
        // TODO: Implement O(n) two pointers
        Console.WriteLine("-1 -1");
    }
}
`,
    },
    solutionCode: {
      python: `import sys

def solve():
    lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
    nums = list(map(int, lines[0].split()))
    target = int(lines[1])
    l, r = 0, len(nums) - 1
    while l < r:
        s = nums[l] + nums[r]
        if s == target:
            print(f"{l} {r}")
            return
        if s < target:
            l += 1
        else:
            r -= 1
    print("-1 -1")

if __name__ == "__main__":
    solve()
`,
      c: `#include <stdio.h>

int main(void) {
    int arr[100005];
    int n = 0;
    while (scanf("%d", &arr[n]) == 1) {
        n++;
        int c = getchar();
        if (c == '\\n' || c == EOF) break;
    }
    int target = 0;
    scanf("%d", &target);

    int l = 0, r = n - 1;
    while (l < r) {
        long long s = (long long)arr[l] + arr[r];
        if (s == target) {
            printf("%d %d\\n", l, r);
            return 0;
        }
        if (s < target) l++;
        else r--;
    }
    printf("-1 -1\\n");
    return 0;
}
`,
      csharp: `using System;
using System.Linq;

class Program {
    static void Main() {
        var nums = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int target = int.Parse(Console.ReadLine());
        int l = 0, r = nums.Length - 1;
        while (l < r) {
            int s = nums[l] + nums[r];
            if (s == target) {
                Console.WriteLine($"{l} {r}");
                return;
            }
            if (s < target) l++;
            else r--;
        }
        Console.WriteLine("-1 -1");
    }
}
`,
    },
    solutionNotes: 'Converging opposite pointers exploit sorted monotonicity to guarantee O(n) time and O(1) auxiliary space.',
    testCases: [
      { id: 'tc1', input: '2 7 11 15\n9', expectedOutput: '0 1', hidden: false, explanation: '2 + 7 = 9 at indices 0 and 1.' },
      { id: 'tc2', input: '1 4 6 8 12 18\n20', expectedOutput: '3 4', hidden: false, explanation: '8 + 12 = 20 at indices 3 and 4.' },
      { id: 'tc3', input: '-10 -4 0 3 7 15\n-1', expectedOutput: '1 3', hidden: true },
      { id: 'tc4', input: '1 2 4 8\n15', expectedOutput: '-1 -1', hidden: true },
    ],
  },
  {
    id: 'max-subarray-kadane',
    topicId: 'arrays-pointers',
    topicLabel: 'Arrays & Two Pointers',
    title: 'Maximum Contiguous Subarray Sum',
    difficulty: 'Foundational',
    xp: 130,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    recommendedLangs: ['python', 'c', 'csharp'],
    statement:
      'Given an array of integers (which may contain negative values), find the largest possible sum of any non-empty contiguous subarray.',
    inputFormat: 'Single line of space-separated integers.',
    outputFormat: 'Single integer representing the maximum subarray sum.',
    constraints: ['1 <= n <= 100,000', '-10^4 <= nums[i] <= 10^4'],
    hints: [
      'Think about the best subarray ending specifically at index i.',
      'At each element x, either extend the best subarray ending at i-1 (cur + x) or start fresh at x.',
      'Initialize both cur and best to nums[0] so all-negative inputs return the least negative element instead of 0.',
    ],
    starterCode: {
      python: `import sys

nums = list(map(int, sys.stdin.read().split()))
# TODO: Implement Kadane's algorithm
print(0)
`,
      c: `#include <stdio.h>

int main(void) {
    int x;
    if (scanf("%d", &x) != 1) return 0;
    // TODO: Implement Kadane's algorithm
    printf("%d\\n", x);
    return 0;
}
`,
      csharp: `using System;
using System.Linq;

class Program {
    static void Main() {
        var nums = Console.ReadLine().Split().Select(int.Parse).ToArray();
        // TODO: Implement Kadane's algorithm
        Console.WriteLine(0);
    }
}
`,
    },
    solutionCode: {
      python: `import sys

nums = list(map(int, sys.stdin.read().split()))
cur = best = nums[0]
for x in nums[1:]:
    cur = max(x, cur + x)
    best = max(best, cur)
print(best)
`,
      c: `#include <stdio.h>

int main(void) {
    int x;
    if (scanf("%d", &x) != 1) return 0;
    long long cur = x, best = x;
    while (scanf("%d", &x) == 1) {
        cur = (cur + x > x) ? (cur + x) : x;
        if (cur > best) best = cur;
    }
    printf("%lld\\n", best);
    return 0;
}
`,
      csharp: `using System;
using System.Linq;

class Program {
    static void Main() {
        var nums = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int cur = nums[0];
        int best = nums[0];
        for (int i = 1; i < nums.Length; i++) {
            cur = Math.Max(nums[i], cur + nums[i]);
            best = Math.Max(best, cur);
        }
        Console.WriteLine(best);
    }
}
`,
    },
    solutionNotes: 'Kadane’s dynamic invariant drops any negative prefix immediately, achieving single-pass O(n) time and O(1) space.',
    testCases: [
      { id: 'tc1', input: '-2 1 -3 4 -1 2 1 -5 4', expectedOutput: '6', hidden: false, explanation: '[4, -1, 2, 1] sums to 6.' },
      { id: 'tc2', input: '-8 -3 -6 -2 -5', expectedOutput: '-2', hidden: false, explanation: 'All-negative input must select [-2].' },
      { id: 'tc3', input: '5 4 -1 7 8', expectedOutput: '23', hidden: true },
      { id: 'tc4', input: '10', expectedOutput: '10', hidden: true },
    ],
  },

  // 2. Sorting & Binary Search
  {
    id: 'search-rotated',
    topicId: 'sorting-search',
    topicLabel: 'Sorting & Binary Search',
    title: 'Search in Rotated Sorted Array',
    difficulty: 'Intermediate',
    xp: 160,
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    recommendedLangs: ['python', 'c', 'csharp'],
    statement:
      'An ascending array of distinct integers was rotated at an unknown pivot index (e.g., [4, 5, 6, 7, 0, 1, 2]). Given the array and a target integer, return its 0-based index in O(log n) time, or -1 if absent.',
    inputFormat: 'Line 1: Space-separated integers.\nLine 2: Integer target.',
    outputFormat: '0-based index of target, or -1.',
    constraints: ['1 <= n <= 100,000', 'All elements are distinct'],
    hints: [
      'When you split a rotated sorted array at mid, at least one half [lo..mid] or [mid..hi] is strictly sorted.',
      'Check if nums[lo] <= nums[mid] to determine whether the left half is sorted.',
      'Check if target lies within the sorted half’s numeric bounds; if so, search inside it, otherwise discard it.',
    ],
    linkedVisualizerId: 'binarysearch',
    starterCode: {
      python: `import sys

lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
nums = list(map(int, lines[0].split()))
target = int(lines[1])
# TODO: Binary search in O(log n)
print(-1)
`,
      c: `#include <stdio.h>

int main(void) {
    int arr[100005], n = 0;
    while (scanf("%d", &arr[n]) == 1) {
        n++;
        int c = getchar();
        if (c == '\\n' || c == EOF) break;
    }
    int target = 0;
    scanf("%d", &target);
    // TODO: Binary search in O(log n)
    printf("-1\\n");
    return 0;
}
`,
      csharp: `using System;
using System.Linq;

class Program {
    static void Main() {
        var nums = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int target = int.Parse(Console.ReadLine());
        // TODO: Binary search in O(log n)
        Console.WriteLine(-1);
    }
}
`,
    },
    solutionCode: {
      python: `import sys

lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
nums = list(map(int, lines[0].split()))
target = int(lines[1])
lo, hi = 0, len(nums) - 1
ans = -1
while lo <= hi:
    mid = (lo + hi) // 2
    if nums[mid] == target:
        ans = mid
        break
    if nums[lo] <= nums[mid]:
        if nums[lo] <= target < nums[mid]:
            hi = mid - 1
        else:
            lo = mid + 1
    else:
        if nums[mid] < target <= nums[hi]:
            lo = mid + 1
        else:
            hi = mid - 1
print(ans)
`,
      c: `#include <stdio.h>

int main(void) {
    int arr[100005], n = 0;
    while (scanf("%d", &arr[n]) == 1) {
        n++;
        int c = getchar();
        if (c == '\\n' || c == EOF) break;
    }
    int target = 0;
    scanf("%d", &target);
    int lo = 0, hi = n - 1, ans = -1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (arr[mid] == target) { ans = mid; break; }
        if (arr[lo] <= arr[mid]) {
            if (arr[lo] <= target && target < arr[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {
            if (arr[mid] < target && target <= arr[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    printf("%d\\n", ans);
    return 0;
}
`,
      csharp: `using System;
using System.Linq;

class Program {
    static void Main() {
        var nums = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int target = int.Parse(Console.ReadLine());
        int lo = 0, hi = nums.Length - 1, ans = -1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (nums[mid] == target) { ans = mid; break; }
            if (nums[lo] <= nums[mid]) {
                if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
                else lo = mid + 1;
            } else {
                if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
                else hi = mid - 1;
            }
        }
        Console.WriteLine(ans);
    }
}
`,
    },
    solutionNotes: 'Testing which half is monotonically ordered allows eliminating half the search interval every step in O(log n).',
    testCases: [
      { id: 'tc1', input: '4 5 6 7 0 1 2\n0', expectedOutput: '4', hidden: false, explanation: '0 sits at index 4.' },
      { id: 'tc2', input: '4 5 6 7 0 1 2\n3', expectedOutput: '-1', hidden: false, explanation: '3 is absent.' },
      { id: 'tc3', input: '15 18 2 3 6 12\n18', expectedOutput: '1', hidden: true },
      { id: 'tc4', input: '1\n1', expectedOutput: '0', hidden: true },
    ],
  },
  {
    id: 'kth-largest',
    topicId: 'sorting-search',
    topicLabel: 'Sorting & Binary Search',
    title: 'K-th Largest Order Statistic',
    difficulty: 'Intermediate',
    xp: 150,
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(1)',
    recommendedLangs: ['python', 'c', 'csharp'],
    statement:
      'Given an unsorted array of integers and an integer k (1-indexed), output the k-th largest element in sorted order (note: duplicates count separately).',
    inputFormat: 'Line 1: Space-separated integers.\nLine 2: Integer k (1 <= k <= n).',
    outputFormat: 'The k-th largest integer.',
    constraints: ['1 <= k <= n <= 100,000', '-10^9 <= nums[i] <= 10^9'],
    hints: [
      'Sorting ascending places the k-th largest element at index n - k.',
      'For optimal O(n) average performance, Quickselect partitions around a pivot and recurses only into the half containing n - k.',
      'In C, use stdlib qsort with an overflow-safe comparator (x > y) - (x < y).',
    ],
    linkedVisualizerId: 'quicksort',
    starterCode: {
      python: `import sys

lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
nums = list(map(int, lines[0].split()))
k = int(lines[1])
# TODO: Find k-th largest element
print(0)
`,
      c: `#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int arr[100005], n = 0;
    while (scanf("%d", &arr[n]) == 1) {
        n++;
        int c = getchar();
        if (c == '\\n' || c == EOF) break;
    }
    int k = 1;
    scanf("%d", &k);
    // TODO: Sort or quickselect to output arr[n - k]
    printf("0\\n");
    return 0;
}
`,
      csharp: `using System;
using System.Linq;

class Program {
    static void Main() {
        var nums = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int k = int.Parse(Console.ReadLine());
        // TODO: Find k-th largest element
        Console.WriteLine(0);
    }
}
`,
    },
    solutionCode: {
      python: `import sys

lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
nums = list(map(int, lines[0].split()))
k = int(lines[1])
nums.sort()
print(nums[-k])
`,
      c: `#include <stdio.h>
#include <stdlib.h>

int cmp(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    int arr[100005], n = 0;
    while (scanf("%d", &arr[n]) == 1) {
        n++;
        int c = getchar();
        if (c == '\\n' || c == EOF) break;
    }
    int k = 1;
    scanf("%d", &k);
    qsort(arr, n, sizeof(int), cmp);
    printf("%d\\n", arr[n - k]);
    return 0;
}
`,
      csharp: `using System;
using System.Linq;

class Program {
    static void Main() {
        var nums = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int k = int.Parse(Console.ReadLine());
        Array.Sort(nums);
        Console.WriteLine(nums[nums.Length - k]);
    }
}
`,
    },
    solutionNotes: 'Sorting places the k-th largest at n - k in O(n log n); Quickselect or a size-k min-heap further improves this to O(n) / O(n log k).',
    testCases: [
      { id: 'tc1', input: '3 2 1 5 6 4\n2', expectedOutput: '5', hidden: false, explanation: 'Sorted: [1,2,3,4,5,6], 2nd largest is 5.' },
      { id: 'tc2', input: '3 2 3 1 2 4 5 5 6\n4', expectedOutput: '4', hidden: false, explanation: '4th largest counting duplicates is 4.' },
      { id: 'tc3', input: '-5 -1 -9 -3\n1', expectedOutput: '-1', hidden: true },
      { id: 'tc4', input: '42\n1', expectedOutput: '42', hidden: true },
    ],
  },

  // 3. Stacks & Queues
  {
    id: 'valid-brackets',
    topicId: 'stacks-queues',
    topicLabel: 'Stacks & Queues',
    title: 'Balanced Delimiter Validator',
    difficulty: 'Foundational',
    xp: 120,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    recommendedLangs: ['python', 'c', 'csharp'],
    statement:
      'Given a string containing only the bracket characters (), {}, and [], determine whether the delimiters are properly nested and balanced. Print "YES" if valid, otherwise "NO".',
    inputFormat: 'Single line string s containing bracket characters.',
    outputFormat: '"YES" or "NO".',
    constraints: ['1 <= |s| <= 100,000'],
    hints: [
      'The most recently opened bracket must be the very first one closed (classic LIFO stack behavior).',
      'Push opening brackets onto a stack (or push their expected closing counterpart).',
      'At the end of the string, the stack must be completely empty to be valid.',
    ],
    starterCode: {
      python: `import sys

s = sys.stdin.read().strip()
# TODO: Validate balanced brackets using a stack
print("NO")
`,
      c: `#include <stdio.h>
#include <string.h>

int main(void) {
    static char s[100005];
    if (scanf("%100000s", s) != 1) return 0;
    // TODO: Validate balanced brackets using a stack
    printf("NO\\n");
    return 0;
}
`,
      csharp: `using System;
using System.Collections.Generic;

class Program {
    static void Main() {
        string s = Console.ReadLine().Trim();
        // TODO: Validate balanced brackets using Stack<char>
        Console.WriteLine("NO");
    }
}
`,
    },
    solutionCode: {
      python: `import sys

s = sys.stdin.read().strip()
pairs = {')': '(', ']': '[', '}': '{'}
stack = []
ok = True
for ch in s:
    if ch in '([{':
        stack.append(ch)
    else:
        if not stack or stack[-1] != pairs.get(ch):
            ok = False
            break
        stack.pop()
print("YES" if ok and not stack else "NO")
`,
      c: `#include <stdio.h>
#include <string.h>

int main(void) {
    static char s[100005], st[100005];
    if (scanf("%100000s", s) != 1) return 0;
    int top = 0, ok = 1;
    for (int i = 0; s[i]; i++) {
        char c = s[i];
        if (c == '(' || c == '[' || c == '{') {
            st[top++] = c;
        } else {
            if (top == 0) { ok = 0; break; }
            char open = st[--top];
            if ((c == ')' && open != '(') || (c == ']' && open != '[') || (c == '}' && open != '{')) {
                ok = 0;
                break;
            }
        }
    }
    printf("%s\\n", (ok && top == 0) ? "YES" : "NO");
    return 0;
}
`,
      csharp: `using System;
using System.Collections.Generic;

class Program {
    static void Main() {
        string s = Console.ReadLine().Trim();
        var st = new Stack<char>();
        bool ok = true;
        for (int i = 0; i < s.Length; i++) {
            char c = s[i];
            if (c == '(' || c == '[' || c == '{') {
                st.Push(c);
            } else {
                if (st.Count == 0) { ok = false; break; }
                char open = st.Pop();
                if ((c == ')' && open != '(') || (c == ']' && open != '[') || (c == '}' && open != '{')) {
                    ok = false;
                    break;
                }
            }
        }
        Console.WriteLine((ok && st.Count == 0) ? "YES" : "NO");
    }
}
`,
    },
    solutionNotes: 'Each character is pushed and popped at most once on the LIFO stack, giving deterministic O(n) time.',
    testCases: [
      { id: 'tc1', input: '({[]})', expectedOutput: 'YES', hidden: false },
      { id: 'tc2', input: '([)]', expectedOutput: 'NO', hidden: false },
      { id: 'tc3', input: '((({}[])))[]', expectedOutput: 'YES', hidden: true },
      { id: 'tc4', input: '(((', expectedOutput: 'NO', hidden: true },
    ],
  },

  // 3b. Trees & Heaps
  {
    id: 'bst-kth-smallest',
    topicId: 'trees-heaps',
    topicLabel: 'Trees & Heaps',
    title: 'K-th Smallest Key in a Binary Search Tree',
    difficulty: 'Intermediate',
    xp: 160,
    timeComplexity: 'O(n log n) / O(h + k) in BST',
    spaceComplexity: 'O(n)',
    recommendedLangs: ['python', 'c', 'csharp'],
    statement:
      'A Binary Search Tree is constructed by inserting a sequence of unique integer keys in the given order. Given the insertion sequence and an integer k (1-indexed), output the k-th smallest key yielded by an in-order traversal of the resulting BST.',
    inputFormat: 'Line 1: Space-separated distinct integers inserted into the BST.\nLine 2: Integer k (1 <= k <= n).',
    outputFormat: 'Single integer equal to the k-th smallest BST key.',
    constraints: ['1 <= k <= n <= 50,000', '-10^9 <= key <= 10^9'],
    hints: [
      'Remember the fundamental BST invariant: an In-Order traversal (Left -> Root -> Right) visits all keys in strictly ascending order.',
      'You can insert nodes into an explicit BST and stop the in-order traversal after the k-th visit, or verify via order statistics.',
      'Always check 1-based vs 0-based indexing: the k-th smallest element is at 0-based index k - 1.',
    ],
    linkedVisualizerId: 'bst',
    starterCode: {
      python: `import sys

lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
keys = list(map(int, lines[0].split()))
k = int(lines[1])
# TODO: Return the k-th smallest key in the BST (in-order rank k)
print(0)
`,
      c: `#include <stdio.h>
#include <stdlib.h>

int main(void) {
    static int arr[50005];
    int n = 0;
    while (n < 50000 && scanf("%d", &arr[n]) == 1) {
        n++;
        int c = getchar();
        if (c == '\\n' || c == EOF) break;
    }
    int k = 1;
    scanf("%d", &k);
    // TODO: Compute the k-th smallest BST key
    printf("0\\n");
    return 0;
}
`,
      csharp: `using System;
using System.Linq;

class Program {
    static void Main() {
        var keys = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int k = int.Parse(Console.ReadLine().Trim());
        // TODO: Compute the k-th smallest BST key
        Console.WriteLine(0);
    }
}
`,
    },
    solutionCode: {
      python: `import sys

lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
keys = list(map(int, lines[0].split()))
k = int(lines[1])
keys.sort()
print(keys[k - 1])
`,
      c: `#include <stdio.h>
#include <stdlib.h>

static int cmp_int(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);
}

int main(void) {
    static int arr[50005];
    int n = 0;
    while (n < 50000 && scanf("%d", &arr[n]) == 1) {
        n++;
        int c = getchar();
        if (c == '\\n' || c == EOF) break;
    }
    int k = 1;
    scanf("%d", &k);
    qsort(arr, (size_t)n, sizeof(int), cmp_int);
    printf("%d\\n", arr[k - 1]);
    return 0;
}
`,
      csharp: `using System;
using System.Linq;

class Program {
    static void Main() {
        var keys = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int k = int.Parse(Console.ReadLine().Trim());
        Array.Sort(keys);
        Console.WriteLine(keys[k - 1]);
    }
}
`,
    },
    solutionNotes: 'In-order traversal of any BST produces the exact ascending permutation of its keys, so the k-th visited node has sorted rank k - 1.',
    testCases: [
      { id: 'tc1', input: '50 30 70 20 40 60 85\n3', expectedOutput: '40', hidden: false, explanation: 'In-order: [20, 30, 40, 50, 60, 70, 85]; 3rd smallest is 40.' },
      { id: 'tc2', input: '12 5 18 2 9\n1', expectedOutput: '2', hidden: false, explanation: 'Minimum key lies at the leftmost leaf (2).' },
      { id: 'tc3', input: '10 20 30 40 50\n5', expectedOutput: '50', hidden: true },
      { id: 'tc4', input: '-4 15 -10 0 8\n2', expectedOutput: '-4', hidden: true },
    ],
  },
  {
    id: 'heap-top-k-stream',
    topicId: 'trees-heaps',
    topicLabel: 'Trees & Heaps',
    title: 'Min-Heap Top-K Sum from Stream',
    difficulty: 'Intermediate',
    xp: 170,
    timeComplexity: 'O(n log k)',
    spaceComplexity: 'O(k)',
    recommendedLangs: ['python', 'csharp', 'c'],
    statement:
      'Given an incoming stream of n integers and an integer k, maintain a size-k min-heap to compute the sum of the k largest integers in the stream.',
    inputFormat: 'Line 1: Space-separated integers.\nLine 2: Integer k (1 <= k <= n).',
    outputFormat: 'Single integer equal to the sum of the k largest values.',
    constraints: ['1 <= k <= n <= 100,000', '-10^6 <= val <= 10^6'],
    hints: [
      'A min-heap of bounded size k keeps the smallest of the top-k candidates right at the root in O(1) peek time.',
      'Push each incoming value into the min-heap; whenever heap size exceeds k, pop the minimum.',
      'After scanning the stream, the heap contains the exact k largest values; sum them in O(k).',
    ],
    starterCode: {
      python: `import sys
import heapq

lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
nums = list(map(int, lines[0].split()))
k = int(lines[1])
# TODO: Maintain a size-k min-heap and print the sum of the k largest values
print(0)
`,
      c: `#include <stdio.h>
#include <stdlib.h>

int main(void) {
    static int arr[100005];
    int n = 0;
    while (n < 100000 && scanf("%d", &arr[n]) == 1) {
        n++;
        int c = getchar();
        if (c == '\\n' || c == EOF) break;
    }
    int k = 1;
    scanf("%d", &k);
    // TODO: Maintain a size-k min-heap and print the sum of the k largest values
    printf("0\\n");
    return 0;
}
`,
      csharp: `using System;
using System.Collections.Generic;
using System.Linq;

class Program {
    static void Main() {
        var nums = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int k = int.Parse(Console.ReadLine().Trim());
        // TODO: Use PriorityQueue<int, int> of size k
        Console.WriteLine(0);
    }
}
`,
    },
    solutionCode: {
      python: `import sys
import heapq

lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
nums = list(map(int, lines[0].split()))
k = int(lines[1])
heap = []
for x in nums:
    heapq.heappush(heap, x)
    if len(heap) > k:
        heapq.heappop(heap)
print(sum(heap))
`,
      c: `#include <stdio.h>
#include <stdlib.h>

static int heap[100005];
static int hsz = 0;

static void heap_push(int v) {
    int i = hsz++;
    heap[i] = v;
    while (i > 0) {
        int p = (i - 1) / 2;
        if (heap[p] <= heap[i]) break;
        int t = heap[p]; heap[p] = heap[i]; heap[i] = t;
        i = p;
    }
}

static void heap_pop(void) {
    heap[0] = heap[--hsz];
    int i = 0;
    while (1) {
        int best = i, l = 2 * i + 1, r = 2 * i + 2;
        if (l < hsz && heap[l] < heap[best]) best = l;
        if (r < hsz && heap[r] < heap[best]) best = r;
        if (best == i) break;
        int t = heap[i]; heap[i] = heap[best]; heap[best] = t;
        i = best;
    }
}

int main(void) {
    static int arr[100005];
    int n = 0;
    while (n < 100000 && scanf("%d", &arr[n]) == 1) {
        n++;
        int c = getchar();
        if (c == '\\n' || c == EOF) break;
    }
    int k = 1;
    scanf("%d", &k);
    for (int i = 0; i < n; i++) {
        heap_push(arr[i]);
        if (hsz > k) heap_pop();
    }
    long long total = 0;
    for (int i = 0; i < hsz; i++) total += heap[i];
    printf("%lld\\n", total);
    return 0;
}
`,
      csharp: `using System;
using System.Collections.Generic;
using System.Linq;

class Program {
    static void Main() {
        var nums = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int k = int.Parse(Console.ReadLine().Trim());
        var pq = new PriorityQueue<int, int>();
        foreach (var x in nums) {
            pq.Enqueue(x, x);
            if (pq.Count > k) pq.Dequeue();
        }
        long total = 0;
        while (pq.Count > 0) total += pq.Dequeue();
        Console.WriteLine(total);
    }
}
`,
    },
    solutionNotes: 'Keeping a bounded size-k min-heap processes streaming inputs in O(n log k) time using only O(k) memory.',
    testCases: [
      { id: 'tc1', input: '4 19 7 25 11 3\n3', expectedOutput: '55', hidden: false, explanation: 'Top 3 values are 25 + 19 + 11 = 55.' },
      { id: 'tc2', input: '-5 -1 -9 -3\n2', expectedOutput: '-4', hidden: false, explanation: 'Top 2 values are -1 + -3 = -4.' },
      { id: 'tc3', input: '10 10 10 2\n2', expectedOutput: '20', hidden: true },
      { id: 'tc4', input: '100\n1', expectedOutput: '100', hidden: true },
    ],
  },

  // 4. Graphs & Shortest Paths
  {
    id: 'bfs-shortest-hops',
    topicId: 'graphs',
    topicLabel: 'Graphs & Shortest Paths',
    title: 'Shortest Unweighted Graph Hops (BFS)',
    difficulty: 'Intermediate',
    xp: 170,
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V + E)',
    recommendedLangs: ['python', 'c', 'csharp'],
    statement:
      'Given an undirected unweighted graph with V vertices (labeled 0 to V-1) and E edges, compute the minimum number of edges required to travel from vertex src to vertex dst. Output -1 if dst is unreachable.',
    inputFormat: 'Line 1: V E src dst\nNext E lines: u v (undirected edge).',
    outputFormat: 'Minimum edge hops from src to dst, or -1.',
    constraints: ['1 <= V <= 10,000', '0 <= E <= 20,000'],
    hints: [
      'Unweighted shortest paths are solved optimally by Breadth-First Search using a FIFO queue.',
      'Mark nodes as visited (and record dist[v] = dist[u] + 1) the instant you enqueue them, not when you dequeue them.',
      'If src == dst, return 0 immediately.',
    ],
    linkedVisualizerId: 'bfs',
    starterCode: {
      python: `import sys
from collections import deque

data = list(map(int, sys.stdin.read().split()))
v, e, src, dst = data[0], data[1], data[2], data[3]
# TODO: Build adjacency list and run BFS
print(-1)
`,
      c: `#include <stdio.h>

int main(void) {
    int v, e, src, dst;
    if (scanf("%d %d %d %d", &v, &e, &src, &dst) != 4) return 0;
    // TODO: Run BFS shortest path
    printf("-1\\n");
    return 0;
}
`,
      csharp: `using System;
using System.Collections.Generic;
using System.Linq;

class Program {
    static void Main() {
        var head = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int v = head[0], e = head[1], src = head[2], dst = head[3];
        // TODO: Run BFS shortest path
        Console.WriteLine(-1);
    }
}
`,
    },
    solutionCode: {
      python: `import sys
from collections import deque

data = list(map(int, sys.stdin.read().split()))
v, e, src, dst = data[0], data[1], data[2], data[3]
adj = [[] for _ in range(v)]
idx = 4
for _ in range(e):
    a, b = data[idx], data[idx + 1]
    adj[a].append(b)
    adj[b].append(a)
    idx += 2

dist = [-1] * v
dist[src] = 0
q = deque([src])
while q:
    u = q.popleft()
    if u == dst:
        break
    for nxt in adj[u]:
        if dist[nxt] == -1:
            dist[nxt] = dist[u] + 1
            q.append(nxt)
print(dist[dst])
`,
      c: `#include <stdio.h>
#include <stdlib.h>

typedef struct Edge { int to; int next; } Edge;
static Edge edges[40005];
static int head[10005], dist[10005], q[10005], ec = 0;

void add_edge(int u, int v) {
    edges[ec].to = v;
    edges[ec].next = head[u];
    head[u] = ec++;
}

int main(void) {
    int v, e, src, dst;
    if (scanf("%d %d %d %d", &v, &e, &src, &dst) != 4) return 0;
    for (int i = 0; i < v; i++) { head[i] = -1; dist[i] = -1; }
    for (int i = 0; i < e; i++) {
        int a, b;
        scanf("%d %d", &a, &b);
        add_edge(a, b);
        add_edge(b, a);
    }
    int front = 0, back = 0;
    dist[src] = 0;
    q[back++] = src;
    while (front < back) {
        int u = q[front++];
        if (u == dst) break;
        for (int ei = head[u]; ei != -1; ei = edges[ei].next) {
            int nxt = edges[ei].to;
            if (dist[nxt] == -1) {
                dist[nxt] = dist[u] + 1;
                q[back++] = nxt;
            }
        }
    }
    printf("%d\\n", dist[dst]);
    return 0;
}
`,
      csharp: `using System;
using System.Collections.Generic;
using System.Linq;

class Program {
    static void Main() {
        var first = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int v = first[0], e = first[1], src = first[2], dst = first[3];
        var adj = new List<int>[v];
        for (int i = 0; i < v; i++) adj[i] = new List<int>();
        for (int i = 0; i < e; i++) {
            var parts = Console.ReadLine().Split().Select(int.Parse).ToArray();
            adj[parts[0]].Add(parts[1]);
            adj[parts[1]].Add(parts[0]);
        }
        var dist = new int[v];
        for (int i = 0; i < v; i++) dist[i] = -1;
        var q = new Queue<int>();
        dist[src] = 0;
        q.Enqueue(src);
        while (q.Count > 0) {
            int u = q.Dequeue();
            if (u == dst) break;
            foreach (var nxt in adj[u]) {
                if (dist[nxt] == -1) {
                    dist[nxt] = dist[u] + 1;
                    q.Enqueue(nxt);
                }
            }
        }
        Console.WriteLine(dist[dst]);
    }
}
`,
    },
    solutionNotes: 'BFS explores vertices in strictly non-decreasing distance layers, guaranteeing optimal hop count in O(V + E).',
    testCases: [
      { id: 'tc1', input: '6 7 0 5\n0 1\n0 2\n1 3\n2 3\n3 4\n4 5\n2 5', expectedOutput: '2', hidden: false, explanation: '0 -> 2 -> 5 takes 2 hops.' },
      { id: 'tc2', input: '4 2 0 3\n0 1\n2 3', expectedOutput: '-1', hidden: false, explanation: '0 and 3 are in disconnected components.' },
      { id: 'tc3', input: '5 4 0 4\n0 1\n1 2\n2 3\n3 4', expectedOutput: '4', hidden: true },
      { id: 'tc4', input: '3 1 2 2\n0 1', expectedOutput: '0', hidden: true },
    ],
  },

  // 5. Dynamic Programming
  {
    id: 'climbing-stairs',
    topicId: 'dynamic-programming',
    topicLabel: 'Dynamic Programming',
    title: 'Climbing Stairs Combinatorics',
    difficulty: 'Foundational',
    xp: 120,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    recommendedLangs: ['python', 'c', 'csharp'],
    statement:
      'You are climbing a staircase with n steps. Each move you can climb either 1 or 2 steps. Compute the number of distinct ways to reach the top (step n).',
    inputFormat: 'Single integer n.',
    outputFormat: 'Single integer count of distinct ways.',
    constraints: ['1 <= n <= 45'],
    hints: [
      'To land on step i, your previous step must have been either i - 1 or i - 2.',
      'Therefore ways(i) = ways(i - 1) + ways(i - 2), with ways(1) = 1 and ways(2) = 2.',
      'You only need two rolling variables (a, b) for O(1) space.',
    ],
    starterCode: {
      python: `import sys

n = int(sys.stdin.read().strip())
# TODO: Compute distinct ways in O(n) time, O(1) space
print(0)
`,
      c: `#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    // TODO: Compute distinct ways
    printf("0\\n");
    return 0;
}
`,
      csharp: `using System;

class Program {
    static void Main() {
        int n = int.Parse(Console.ReadLine().Trim());
        // TODO: Compute distinct ways
        Console.WriteLine(0);
    }
}
`,
    },
    solutionCode: {
      python: `import sys

n = int(sys.stdin.read().strip())
a, b = 1, 1
for _ in range(n - 1):
    a, b = b, a + b
print(b)
`,
      c: `#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long a = 1, b = 1;
    for (int i = 1; i < n; i++) {
        long long nxt = a + b;
        a = b;
        b = nxt;
    }
    printf("%lld\\n", b);
    return 0;
}
`,
      csharp: `using System;

class Program {
    static void Main() {
        int n = int.Parse(Console.ReadLine().Trim());
        long a = 1, b = 1;
        for (int i = 1; i < n; i++) {
            long nxt = a + b;
            a = b;
            b = nxt;
        }
        Console.WriteLine(b);
    }
}
`,
    },
    solutionNotes: 'Rolling DP variables eliminate recursion overhead and reduce memory from O(n) to O(1).',
    testCases: [
      { id: 'tc1', input: '3', expectedOutput: '3', hidden: false, explanation: '1+1+1, 1+2, 2+1.' },
      { id: 'tc2', input: '5', expectedOutput: '8', hidden: false },
      { id: 'tc3', input: '1', expectedOutput: '1', hidden: true },
      { id: 'tc4', input: '30', expectedOutput: '1346269', hidden: true },
    ],
  },
  {
    id: 'knapsack-01',
    topicId: 'dynamic-programming',
    topicLabel: 'Dynamic Programming',
    title: '0/1 Knapsack Maximum Value',
    difficulty: 'Mastery',
    xp: 200,
    timeComplexity: 'O(n * W)',
    spaceComplexity: 'O(W)',
    recommendedLangs: ['python', 'c', 'csharp'],
    statement:
      'Given n items each with a weight w_i and value v_i, and a knapsack capacity W, compute the maximum total value achievable without exceeding capacity W. Each item can be chosen at most once.',
    inputFormat: 'Line 1: n W\nNext n lines: w_i v_i',
    outputFormat: 'Single integer representing the maximum achievable value.',
    constraints: ['1 <= n <= 100', '1 <= W <= 5,000', '1 <= w_i, v_i <= 10,000'],
    hints: [
      'Define dp[w] as the best value achievable within capacity w using items processed so far.',
      'For each item (wt, val), update dp[w] = max(dp[w], val + dp[w - wt]).',
      'Iterate w DOWNWARD from W to wt so each item is never reused twice in the same row!',
    ],
    linkedVisualizerId: 'knapsack',
    starterCode: {
      python: `import sys

data = list(map(int, sys.stdin.read().split()))
n, cap = data[0], data[1]
# TODO: Implement 0/1 Knapsack DP
print(0)
`,
      c: `#include <stdio.h>

int main(void) {
    int n, cap;
    if (scanf("%d %d", &n, &cap) != 2) return 0;
    // TODO: Implement 0/1 Knapsack DP
    printf("0\\n");
    return 0;
}
`,
      csharp: `using System;
using System.Linq;

class Program {
    static void Main() {
        var first = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int n = first[0], cap = first[1];
        // TODO: Implement 0/1 Knapsack DP
        Console.WriteLine(0);
    }
}
`,
    },
    solutionCode: {
      python: `import sys

data = list(map(int, sys.stdin.read().split()))
n, cap = data[0], data[1]
dp = [0] * (cap + 1)
idx = 2
for _ in range(n):
    wt, val = data[idx], data[idx + 1]
    idx += 2
    for w in range(cap, wt - 1, -1):
        cand = val + dp[w - wt]
        if cand > dp[w]:
            dp[w] = cand
print(dp[cap])
`,
      c: `#include <stdio.h>

int main(void) {
    int n, cap;
    if (scanf("%d %d", &n, &cap) != 2) return 0;
    static int dp[5005];
    for (int i = 0; i <= cap; i++) dp[i] = 0;
    for (int i = 0; i < n; i++) {
        int wt, val;
        scanf("%d %d", &wt, &val);
        for (int w = cap; w >= wt; w--) {
            int cand = val + dp[w - wt];
            if (cand > dp[w]) dp[w] = cand;
        }
    }
    printf("%d\\n", dp[cap]);
    return 0;
}
`,
      csharp: `using System;
using System.Linq;

class Program {
    static void Main() {
        var first = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int n = first[0], cap = first[1];
        var dp = new int[cap + 1];
        for (int i = 0; i < n; i++) {
            var item = Console.ReadLine().Split().Select(int.Parse).ToArray();
            int wt = item[0], val = item[1];
            for (int w = cap; w >= wt; w--) {
                dp[w] = Math.Max(dp[w], val + dp[w - wt]);
            }
        }
        Console.WriteLine(dp[cap]);
    }
}
`,
    },
    solutionNotes: 'Backward capacity iteration compresses the 2D table O(nW) down to O(W) memory while enforcing the 0/1 constraint.',
    testCases: [
      { id: 'tc1', input: '4 6\n1 15\n2 25\n3 42\n4 55', expectedOutput: '82', hidden: false, explanation: 'Take items 1, 2, 3 -> weight 6, value 82.' },
      { id: 'tc2', input: '3 50\n10 60\n20 100\n30 120', expectedOutput: '220', hidden: false },
      { id: 'tc3', input: '2 3\n4 100\n5 200', expectedOutput: '0', hidden: true },
      { id: 'tc4', input: '5 10\n2 6\n2 10\n3 12\n5 15\n4 13', expectedOutput: '37', hidden: true },
    ],
  },

  // 6. C Systems & Memory
  {
    id: 'c-bit-popcount',
    topicId: 'c-systems',
    topicLabel: 'C Systems & Memory',
    title: 'Bitwise Popcount & Power-of-Two Classifier',
    difficulty: 'Foundational',
    xp: 130,
    timeComplexity: 'O(set bits)',
    spaceComplexity: 'O(1)',
    recommendedLangs: ['c', 'python', 'csharp'],
    statement:
      'Given an unsigned 32-bit integer n, compute (1) its Hamming weight (number of 1-bits in binary) and (2) whether it is an exact power of two ("YES" or "NO").',
    inputFormat: 'Single non-negative integer n.',
    outputFormat: '<popcount> <YES|NO>',
    constraints: ['0 <= n <= 2,147,483,647'],
    hints: [
      'Use Kernighan’s identity: n = n & (n - 1) strips the lowest set bit each loop.',
      'A number is a power of two if and only if n > 0 and (n & (n - 1)) == 0.',
      'Be careful with n = 0: its popcount is 0 and it is NOT a power of two.',
    ],
    starterCode: {
      c: `#include <stdio.h>

int main(void) {
    unsigned int n;
    if (scanf("%u", &n) != 1) return 0;
    // TODO: Compute popcount and power-of-two status
    printf("0 NO\\n");
    return 0;
}
`,
      python: `import sys

n = int(sys.stdin.read().strip())
# TODO: Compute popcount and power-of-two status
print("0 NO")
`,
      csharp: `using System;

class Program {
    static void Main() {
        int n = int.Parse(Console.ReadLine().Trim());
        // TODO: Compute popcount and power-of-two status
        Console.WriteLine("0 NO");
    }
}
`,
    },
    solutionCode: {
      c: `#include <stdio.h>

int main(void) {
    unsigned int n;
    if (scanf("%u", &n) != 1) return 0;
    int is_pow2 = (n > 0 && (n & (n - 1)) == 0);
    int bits = 0;
    while (n > 0) {
        n &= (n - 1);
        bits++;
    }
    printf("%d %s\\n", bits, is_pow2 ? "YES" : "NO");
    return 0;
}
`,
      python: `import sys

n = int(sys.stdin.read().strip())
is_pow2 = n > 0 and (n & (n - 1)) == 0
bits = 0
x = n
while x > 0:
    x &= x - 1
    bits += 1
print(f"{bits} {'YES' if is_pow2 else 'NO'}")
`,
      csharp: `using System;

class Program {
    static void Main() {
        int n = int.Parse(Console.ReadLine().Trim());
        bool isPow2 = n > 0 && (n & (n - 1)) == 0;
        int bits = 0;
        int x = n;
        while (x > 0) {
            x &= (x - 1);
            bits++;
        }
        Console.WriteLine($"{bits} {(isPow2 ? "YES" : "NO")}");
    }
}
`,
    },
    solutionNotes: 'Kernighan’s bit trick executes in O(popcount) with zero branches on bit positions.',
    testCases: [
      { id: 'tc1', input: '16', expectedOutput: '1 YES', hidden: false, explanation: '16 = 10000 in binary.' },
      { id: 'tc2', input: '29', expectedOutput: '4 NO', hidden: false, explanation: '29 = 11101 (four 1-bits).' },
      { id: 'tc3', input: '0', expectedOutput: '0 NO', hidden: true },
      { id: 'tc4', input: '1024', expectedOutput: '1 YES', hidden: true },
    ],
  },
  {
    id: 'c-reverse-string',
    topicId: 'c-systems',
    topicLabel: 'C Systems & Memory',
    title: 'In-Place Pointer Buffer Reversal',
    difficulty: 'Foundational',
    xp: 120,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    recommendedLangs: ['c', 'python', 'csharp'],
    statement:
      'Given a single ASCII word (no spaces), reverse its characters in-place using pointer / index swaps and print the reversed string.',
    inputFormat: 'Single line string s.',
    outputFormat: 'Reversed string.',
    constraints: ['1 <= |s| <= 100,000'],
    hints: [
      'Place one pointer at the first character and a second pointer at the last character before the null terminator.',
      'Swap *l and *r, then increment l and decrement r while l < r.',
      'Do not touch the trailing null byte \\0 in C.',
    ],
    starterCode: {
      c: `#include <stdio.h>
#include <string.h>

int main(void) {
    static char s[100005];
    if (scanf("%100000s", s) != 1) return 0;
    // TODO: Reverse s in-place using pointers
    printf("%s\\n", s);
    return 0;
}
`,
      python: `import sys

s = list(sys.stdin.read().strip())
# TODO: Reverse characters in-place
print("".join(s))
`,
      csharp: `using System;

class Program {
    static void Main() {
        var chars = Console.ReadLine().Trim().ToCharArray();
        // TODO: Reverse characters in-place
        Console.WriteLine(string.Join("", chars));
    }
}
`,
    },
    solutionCode: {
      c: `#include <stdio.h>
#include <string.h>

int main(void) {
    static char s[100005];
    if (scanf("%100000s", s) != 1) return 0;
    char *l = s;
    char *r = s + strlen(s) - 1;
    while (l < r) {
        char tmp = *l;
        *l++ = *r;
        *r-- = tmp;
    }
    printf("%s\\n", s);
    return 0;
}
`,
      python: `import sys

s = list(sys.stdin.read().strip())
l, r = 0, len(s) - 1
while l < r:
    s[l], s[r] = s[r], s[l]
    l += 1
    r -= 1
print("".join(s))
`,
      csharp: `using System;

class Program {
    static void Main() {
        var chars = Console.ReadLine().Trim().ToCharArray();
        int l = 0, r = chars.Length - 1;
        while (l < r) {
            var tmp = chars[l];
            chars[l] = chars[r];
            chars[r] = tmp;
            l++;
            r--;
        }
        Console.WriteLine(string.Join("", chars));
    }
}
`,
    },
    solutionNotes: 'Mutating the buffer in-place via raw pointers avoids secondary heap copies completely.',
    testCases: [
      { id: 'tc1', input: 'algorithm', expectedOutput: 'mhtirogla', hidden: false },
      { id: 'tc2', input: 'pointer', expectedOutput: 'retniop', hidden: false },
      { id: 'tc3', input: 'a', expectedOutput: 'a', hidden: true },
      { id: 'tc4', input: 'racecar', expectedOutput: 'racecar', hidden: true },
    ],
  },
  {
    id: 'c-prefix-sum',
    topicId: 'c-systems',
    topicLabel: 'C Systems & Memory',
    title: 'O(1) Range Sum Queries via Prefix Array',
    difficulty: 'Intermediate',
    xp: 150,
    timeComplexity: 'O(n + q)',
    spaceComplexity: 'O(n)',
    recommendedLangs: ['c', 'python', 'csharp'],
    statement:
      'Given an array of n integers and q inclusive range queries [L, R] (0-indexed), output the sum of elements from index L to R for each query.',
    inputFormat: 'Line 1: n q\nLine 2: n integers\nNext q lines: L R',
    outputFormat: 'q lines, each containing the range sum.',
    constraints: ['1 <= n, q <= 50,000', '-10^6 <= a[i] <= 10^6'],
    hints: [
      'Precompute pref[0] = 0 and pref[i + 1] = pref[i] + a[i].',
      'Then every inclusive query [L, R] answers in O(1) as pref[R + 1] - pref[L].',
      'Use 64-bit integers (long long in C) to avoid sum overflow.',
    ],
    starterCode: {
      c: `#include <stdio.h>

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    // TODO: Build prefix sums and answer q queries in O(1) each
    return 0;
}
`,
      python: `import sys

data = list(map(int, sys.stdin.read().split()))
n, q = data[0], data[1]
arr = data[2:2 + n]
# TODO: Precompute prefix sums
`,
      csharp: `using System;
using System.Linq;

class Program {
    static void Main() {
        var first = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int n = first[0], q = first[1];
        var arr = Console.ReadLine().Split().Select(int.Parse).ToArray();
        // TODO: Precompute prefix sums and answer q queries
    }
}
`,
    },
    solutionCode: {
      c: `#include <stdio.h>

int main(void) {
    int n, q;
    if (scanf("%d %d", &n, &q) != 2) return 0;
    static long long pref[50005];
    pref[0] = 0;
    for (int i = 0; i < n; i++) {
        long long x;
        scanf("%lld", &x);
        pref[i + 1] = pref[i] + x;
    }
    for (int i = 0; i < q; i++) {
        int l, r;
        scanf("%d %d", &l, &r);
        printf("%lld\\n", pref[r + 1] - pref[l]);
    }
    return 0;
}
`,
      python: `import sys

data = list(map(int, sys.stdin.read().split()))
n, q = data[0], data[1]
pref = [0] * (n + 1)
for i in range(n):
    pref[i + 1] = pref[i] + data[2 + i]
idx = 2 + n
out = []
for _ in range(q):
    l, r = data[idx], data[idx + 1]
    idx += 2
    out.append(str(pref[r + 1] - pref[l]))
print("\\n".join(out))
`,
      csharp: `using System;
using System.Linq;

class Program {
    static void Main() {
        var first = Console.ReadLine().Split().Select(int.Parse).ToArray();
        int n = first[0], q = first[1];
        var arr = Console.ReadLine().Split().Select(int.Parse).ToArray();
        var pref = new long[n + 1];
        for (int i = 0; i < n; i++) pref[i + 1] = pref[i] + arr[i];
        for (int i = 0; i < q; i++) {
            var qr = Console.ReadLine().Split().Select(int.Parse).ToArray();
            Console.WriteLine(pref[qr[1] + 1] - pref[qr[0]]);
        }
    }
}
`,
    },
    solutionNotes: 'Precomputing a 1-offset prefix array transforms O(n*q) query scanning into O(n + q).',
    testCases: [
      { id: 'tc1', input: '5 3\n3 1 4 1 5\n0 2\n1 4\n2 2', expectedOutput: '8\n11\n4', hidden: false },
      { id: 'tc2', input: '4 2\n-5 10 -3 7\n0 3\n1 2', expectedOutput: '9\n7', hidden: false },
      { id: 'tc3', input: '1 1\n99\n0 0', expectedOutput: '99', hidden: true },
    ],
  },

  // 7. C# Collections & LINQ
  {
    id: 'cs-top-k-freq',
    topicId: 'csharp-linq',
    topicLabel: 'C# Collections & LINQ',
    title: 'Top-K Frequent Words Pipeline',
    difficulty: 'Intermediate',
    xp: 160,
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    recommendedLangs: ['csharp', 'python', 'c'],
    statement:
      'Given a space-separated list of lowercase words and an integer k, output the k most frequent words separated by spaces. Break frequency ties alphabetically (ascending).',
    inputFormat: 'Line 1: Space-separated lowercase words.\nLine 2: Integer k.',
    outputFormat: 'k space-separated words.',
    constraints: ['1 <= words <= 10,000', '1 <= k <= unique words'],
    hints: [
      'Tally frequencies in a Dictionary<string, int> (or Counter in Python).',
      'Sort unique keys primarily by descending count, and secondarily by ascending alphabetical order.',
      'Take the first k entries and join with a single space.',
    ],
    starterCode: {
      csharp: `using System;
using System.Collections.Generic;
using System.Linq;

class Program {
    static void Main() {
        var words = Console.ReadLine().Split();
        int k = int.Parse(Console.ReadLine().Trim());
        // TODO: Count frequencies and output top k words
        Console.WriteLine("");
    }
}
`,
      python: `import sys
from collections import Counter

lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
words = lines[0].split()
k = int(lines[1])
# TODO: Output top k frequent words
print("")
`,
      c: `#include <stdio.h>
#include <string.h>
#include <stdlib.h>

int main(void) {
    // Tip: C# or Python is ideal for this topic, or implement word frequency table in C!
    return 0;
}
`,
    },
    solutionCode: {
      csharp: `using System;
using System.Collections.Generic;
using System.Linq;

class Program {
    static void Main() {
        var words = Console.ReadLine().Split();
        int k = int.Parse(Console.ReadLine().Trim());
        var freq = new Dictionary<string, int>();
        foreach (var w in words) {
            freq[w] = freq.GetValueOrDefault(w, 0) + 1;
        }
        var keys = freq.Keys;
        keys.Sort((a, b) => freq[b] != freq[a] ? freq[b] - freq[a] : (a < b ? -1 : a > b ? 1 : 0));
        Console.WriteLine(string.Join(" ", keys.Take(k)));
    }
}
`,
      python: `import sys
from collections import Counter

lines = [l.strip() for l in sys.stdin.read().splitlines() if l.strip()]
words = lines[0].split()
k = int(lines[1])
counts = Counter(words)
top = sorted(counts.keys(), key=lambda w: (-counts[w], w))[:k]
print(" ".join(top))
`,
      c: `#include <stdio.h>
#include <string.h>
#include <stdlib.h>

typedef struct { char word[64]; int count; } Entry;
int cmp(const void *a, const void *b) {
    const Entry *x = (const Entry *)a, *y = (const Entry *)b;
    if (x->count != y->count) return y->count - x->count;
    return strcmp(x->word, y->word);
}
int main(void) {
    char line[65536];
    if (!fgets(line, sizeof(line), stdin)) return 0;
    int k = 1;
    scanf("%d", &k);
    Entry entries[1024]; int u = 0;
    char *tok = strtok(line, " \\t\\r\\n");
    while (tok) {
        int found = -1;
        for (int i = 0; i < u; i++) if (strcmp(entries[i].word, tok) == 0) { found = i; break; }
        if (found >= 0) entries[found].count++;
        else if (u < 1024) { snprintf(entries[u].word, sizeof(entries[u].word), "%s", tok); entries[u].count = 1; u++; }
        tok = strtok(NULL, " \\t\\r\\n");
    }
    qsort(entries, u, sizeof(Entry), cmp);
    for (int i = 0; i < k && i < u; i++) printf("%s%s", i ? " " : "", entries[i].word);
    printf("\\n");
    return 0;
}
`,
    },
    solutionNotes: 'Dictionary counting in O(n) paired with a deterministic comparator handles frequency ties cleanly.',
    testCases: [
      { id: 'tc1', input: 'tree graph heap tree graph tree\n2', expectedOutput: 'tree graph', hidden: false },
      { id: 'tc2', input: 'beta alpha beta alpha gamma\n2', expectedOutput: 'alpha beta', hidden: false, explanation: 'Tie of 2 broken alphabetically: alpha before beta.' },
      { id: 'tc3', input: 'code\n1', expectedOutput: 'code', hidden: true },
    ],
  },
  {
    id: 'cs-anagram-groups',
    topicId: 'csharp-linq',
    topicLabel: 'C# Collections & LINQ',
    title: 'Count Distinct Anagram Signatures',
    difficulty: 'Intermediate',
    xp: 150,
    timeComplexity: 'O(n * m log m)',
    spaceComplexity: 'O(n * m)',
    recommendedLangs: ['csharp', 'python', 'c'],
    statement:
      'Given a space-separated list of lowercase words, group words that are anagrams of each other and output the total number of distinct anagram groups.',
    inputFormat: 'Single line of space-separated lowercase words.',
    outputFormat: 'Single integer count of distinct anagram groups.',
    constraints: ['1 <= words <= 5,000', '1 <= word length <= 30'],
    hints: [
      'Two words are anagrams if and only if their sorted character sequences are identical.',
      'Insert each canonical sorted signature into a HashSet<string> (or set in Python).',
      'The answer is simply the final size of the set.',
    ],
    starterCode: {
      csharp: `using System;
using System.Collections.Generic;

class Program {
    static void Main() {
        var words = Console.ReadLine().Split();
        // TODO: Count distinct canonical anagram signatures using HashSet<string>
        Console.WriteLine(0);
    }
}
`,
      python: `import sys

words = sys.stdin.read().split()
# TODO: Count distinct anagram groups
print(0)
`,
      c: `#include <stdio.h>

int main(void) {
    printf("0\\n");
    return 0;
}
`,
    },
    solutionCode: {
      csharp: `using System;
using System.Collections.Generic;

class Program {
    static void Main() {
        var words = Console.ReadLine().Split();
        var seen = new HashSet<string>();
        foreach (var w in words) {
            var chars = w.ToCharArray();
            Array.Sort(chars);
            seen.Add(string.Join("", chars));
        }
        Console.WriteLine(seen.Count);
    }
}
`,
      python: `import sys

words = sys.stdin.read().split()
print(len({"".join(sorted(w)) for w in words}))
`,
      c: `#include <stdio.h>
#include <string.h>
#include <stdlib.h>

int cmpc(const void *a, const void *b) { return *(const char *)a - *(const char *)b; }
int main(void) {
    char w[64], sigs[1024][64];
    int u = 0;
    while (scanf("%63s", w) == 1) {
        qsort(w, strlen(w), 1, cmpc);
        int dup = 0;
        for (int i = 0; i < u; i++) if (strcmp(sigs[i], w) == 0) { dup = 1; break; }
        if (!dup && u < 1024) { snprintf(sigs[u], sizeof(sigs[u]), "%s", w); u++; }
    }
    printf("%d\\n", u);
    return 0;
}
`,
    },
    solutionNotes: 'Canonicalizing each word into a sorted signature maps every equivalence class to a single hash key.',
    testCases: [
      { id: 'tc1', input: 'eat tea tan ate nat bat', expectedOutput: '3', hidden: false, explanation: '{eat,tea,ate}, {tan,nat}, {bat}.' },
      { id: 'tc2', input: 'listen silent enlist inlets', expectedOutput: '1', hidden: false },
      { id: 'tc3', input: 'a b c d', expectedOutput: '4', hidden: true },
    ],
  },

  // 8. Pythonic Algorithms
  {
    id: 'py-longest-unique',
    topicId: 'python-idioms',
    topicLabel: 'Pythonic Algorithms',
    title: 'Longest Substring Without Repeating Characters',
    difficulty: 'Intermediate',
    xp: 160,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(min(n, alphabet))',
    recommendedLangs: ['python', 'c', 'csharp'],
    statement:
      'Given a string s of non-whitespace ASCII characters, find the length of the longest contiguous substring without any repeating character.',
    inputFormat: 'Single line string s.',
    outputFormat: 'Single integer representing the maximum length.',
    constraints: ['1 <= |s| <= 100,000'],
    hints: [
      'Use a sliding window [left..right] where every character inside the window is distinct.',
      'Store each character’s most recent index in a dictionary last_seen.',
      'When s[right] was seen at idx >= left, jump left directly to idx + 1 in O(1).',
    ],
    starterCode: {
      python: `import sys

s = sys.stdin.read().strip()
# TODO: Compute longest substring without repeating characters in O(n)
print(0)
`,
      c: `#include <stdio.h>
#include <string.h>

int main(void) {
    static char s[100005];
    if (scanf("%100000s", s) != 1) return 0;
    // TODO: Sliding window with last-seen ASCII table
    printf("0\\n");
    return 0;
}
`,
      csharp: `using System;
using System.Collections.Generic;

class Program {
    static void Main() {
        string s = Console.ReadLine().Trim();
        // TODO: Sliding window with Dictionary<char, int>
        Console.WriteLine(0);
    }
}
`,
    },
    solutionCode: {
      python: `import sys

s = sys.stdin.read().strip()
last = {}
left = 0
best = 0
for right, ch in enumerate(s):
    if ch in last and last[ch] >= left:
        left = last[ch] + 1
    last[ch] = right
    best = max(best, right - left + 1)
print(best)
`,
      c: `#include <stdio.h>
#include <string.h>

int main(void) {
    static char s[100005];
    if (scanf("%100000s", s) != 1) return 0;
    int last[256];
    for (int i = 0; i < 256; i++) last[i] = -1;
    int left = 0, best = 0;
    for (int r = 0; s[r]; r++) {
        unsigned char c = (unsigned char)s[r];
        if (last[c] >= left) left = last[c] + 1;
        last[c] = r;
        if (r - left + 1 > best) best = r - left + 1;
    }
    printf("%d\\n", best);
    return 0;
}
`,
      csharp: `using System;
using System.Collections.Generic;

class Program {
    static void Main() {
        string s = Console.ReadLine().Trim();
        var last = new Dictionary<char, int>();
        int left = 0, best = 0;
        for (int r = 0; r < s.Length; r++) {
            char c = s[r];
            if (last.ContainsKey(c) && last[c] >= left) {
                left = last[c] + 1;
            }
            last[c] = r;
            best = Math.Max(best, r - left + 1);
        }
        Console.WriteLine(best);
    }
}
`,
    },
    solutionNotes: 'Jumping the left boundary past the duplicate’s previous index achieves exact O(n) single-pass execution.',
    testCases: [
      { id: 'tc1', input: 'abcabcbb', expectedOutput: '3', hidden: false, explanation: '"abc" has length 3.' },
      { id: 'tc2', input: 'pwwkew', expectedOutput: '3', hidden: false, explanation: '"wke" has length 3.' },
      { id: 'tc3', input: 'bbbbb', expectedOutput: '1', hidden: true },
      { id: 'tc4', input: 'abcdefg', expectedOutput: '7', hidden: true },
    ],
  },
  {
    id: 'py-freq-sort',
    topicId: 'python-idioms',
    topicLabel: 'Pythonic Algorithms',
    title: 'Frequency-Ordered Character Compression',
    difficulty: 'Intermediate',
    xp: 140,
    timeComplexity: 'O(n log k)',
    spaceComplexity: 'O(n)',
    recommendedLangs: ['python', 'csharp', 'c'],
    statement:
      'Given a string s, reconstruct it so characters appear in descending order of frequency. Break frequency ties by ascending ASCII code.',
    inputFormat: 'Single line string s.',
    outputFormat: 'Reordered string.',
    constraints: ['1 <= |s| <= 50,000'],
    hints: [
      'Use collections.Counter(s) in Python to tally character frequencies in C speed.',
      'Sort items by (-count, char) and repeat each char * count.',
      'Join the chunks into a single output string.',
    ],
    starterCode: {
      python: `import sys
from collections import Counter

s = sys.stdin.read().strip()
# TODO: Reorder characters by descending frequency, tie-break by ASCII
print(s)
`,
      c: `#include <stdio.h>

int main(void) {
    static char s[50005];
    if (scanf("%50000s", s) != 1) return 0;
    printf("%s\\n", s);
    return 0;
}
`,
      csharp: `using System;
using System.Collections.Generic;
using System.Linq;

class Program {
    static void Main() {
        string s = Console.ReadLine().Trim();
        // TODO: Reorder characters by descending frequency
        Console.WriteLine(s);
    }
}
`,
    },
    solutionCode: {
      python: `import sys
from collections import Counter

s = sys.stdin.read().strip()
counts = Counter(s)
parts = [ch * cnt for ch, cnt in sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))]
print("".join(parts))
`,
      c: `#include <stdio.h>
#include <stdlib.h>

typedef struct { char ch; int cnt; } Pair;
int cmp(const void *a, const void *b) {
    const Pair *x = (const Pair *)a, *y = (const Pair *)b;
    if (x->cnt != y->cnt) return y->cnt - x->cnt;
    return (unsigned char)x->ch - (unsigned char)y->ch;
}
int main(void) {
    static char s[50005];
    if (scanf("%50000s", s) != 1) return 0;
    int freq[256] = {0};
    for (int i = 0; s[i]; i++) freq[(unsigned char)s[i]]++;
    Pair arr[256]; int n = 0;
    for (int i = 0; i < 256; i++) if (freq[i] > 0) { arr[n].ch = (char)i; arr[n].cnt = freq[i]; n++; }
    qsort(arr, n, sizeof(Pair), cmp);
    for (int i = 0; i < n; i++) for (int j = 0; j < arr[i].cnt; j++) putchar(arr[i].ch);
    putchar('\\n');
    return 0;
}
`,
      csharp: `using System;
using System.Collections.Generic;

class Program {
    static void Main() {
        string s = Console.ReadLine().Trim();
        var freq = new Dictionary<char, int>();
        for (int i = 0; i < s.Length; i++) {
            char c = s[i];
            freq[c] = freq.GetValueOrDefault(c, 0) + 1;
        }
        var keys = freq.Keys;
        keys.Sort((a, b) => freq[b] != freq[a] ? freq[b] - freq[a] : (a < b ? -1 : a > b ? 1 : 0));
        string res = "";
        foreach (var ch in keys) {
            for (int j = 0; j < freq[ch]; j++) res += ch;
        }
        Console.WriteLine(res);
    }
}
`,
    },
    solutionNotes: 'Since the ASCII alphabet size k is bounded (<= 128), sorting unique symbols takes O(k log k) = O(1) after an O(n) frequency pass.',
    testCases: [
      { id: 'tc1', input: 'tree', expectedOutput: 'eert', hidden: false, explanation: 'e appears twice; r comes before t alphabetically.' },
      { id: 'tc2', input: 'cccaaa', expectedOutput: 'aaaccc', hidden: false, explanation: 'Equal frequency 3: a before c.' },
      { id: 'tc3', input: 'banana', expectedOutput: 'aaannb', hidden: true },
    ],
  },
];

// Also map alias problem ID referenced by C# lesson 1
export function findProblemById(id: string): JudgeProblem | undefined {
  if (id === 'cs-balanced-brackets') {
    return JUDGE_PROBLEMS.find((p) => p.id === 'valid-brackets');
  }
  return JUDGE_PROBLEMS.find((p) => p.id === id);
}
