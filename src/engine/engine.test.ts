import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateVisualizerSteps,
  generateQuickSortSteps,
  generateMergeSortSteps,
  generateInsertionSortSteps,
  generateBinarySearchSteps,
  generateDijkstraSteps,
  generateKnapsackSteps,
  resolveCodeLine,
  buildPredictionCheckpoint,
  ADVERSARIAL_PRESETS,
} from './visualizerEngine.ts';
import {
  updateStreakForActivity,
  evaluateEarnedBadges,
  getBadgeProgress,
  BADGE_DEFINITIONS,
  scheduleFsrs6Review,
  previewFsrs6Intervals,
  computeFsrs6Retrievability,
  computeIdempotentReviewXp,
  createInitialProgress,
  getMasteryRank,
  pluralize,
} from './masteryEngine.ts';
import { runCSharpCode, normalizeOutput } from './csharpRunner.ts';
import { JUDGE_PROBLEMS, JUDGE_TOPICS } from '../data/judgeProblems.ts';

test('Quick Sort, Merge Sort, and Insertion Sort all end in sorted ascending order', () => {
  const unsorted = ADVERSARIAL_PRESETS.random.values;
  const expected = [...unsorted].sort((a, b) => a - b);

  for (const gen of [generateQuickSortSteps, generateMergeSortSteps, generateInsertionSortSteps]) {
    const steps = gen(unsorted);
    assert.ok(steps.length > 5, 'Should generate multiple animation steps');
    const last = steps[steps.length - 1];
    assert.deepEqual(last.array, expected);
  }
});

test('Binary Search finds existing target and handles missing target', () => {
  const arr = [4, 12, 19, 25, 31, 44, 58];
  const hitSteps = generateBinarySearchSteps(arr, 31);
  assert.equal(hitSteps[hitSteps.length - 1].foundIndex, 4);

  const missSteps = generateBinarySearchSteps(arr, 99);
  assert.equal(missSteps[missSteps.length - 1].foundIndex, undefined);
});

test('Two Pointers honors custom array input and target', () => {
  const steps = generateVisualizerSteps('twopointers', { array: [1, 5, 8, 12, 20], target: 17 });
  const last = steps[steps.length - 1];
  assert.equal(last.kind, 'search');
  if (last.kind === 'search') {
    assert.deepEqual(last.array, [1, 5, 8, 12, 20]);
    assert.deepEqual(last.foundPair, [1, 3]);
  }
});

test('Cross-language line resolver and Naps Level 3 prediction checkpoints work cleanly', () => {
  assert.equal(resolveCodeLine('quicksort', 'c', 7), 9);
  assert.equal(resolveCodeLine('binarysearch', 'csharp', 8), 5);

  const steps = generateQuickSortSteps([38, 17, 64, 23]);
  const cmpIdx = steps.findIndex((s) => s.comparing.length === 2);
  assert.ok(cmpIdx >= 0);
  const cp = buildPredictionCheckpoint(steps[cmpIdx], steps[cmpIdx + 1]);
  assert.ok(cp !== null);
  assert.equal(cp.options.length, 2);
});

test('Dijkstra computes optimal shortest path from A to F', () => {
  const steps = generateDijkstraSteps('A', 'F');
  const last = steps[steps.length - 1];
  assert.equal(last.distances['F'], 13);
  assert.deepEqual(last.shortestPath, ['A', 'C', 'B', 'D', 'E', 'F']);
});

test('0/1 Knapsack DP computes optimal value and chosen items', () => {
  const steps = generateKnapsackSteps();
  const last = steps[steps.length - 1];
  assert.equal(last.table[4][6], 82);
  assert.deepEqual(last.chosenItems, [0, 1, 2]);
});

test('All visualizer catalog entries generate non-empty steps', () => {
  const ids = [
    'quicksort',
    'mergesort',
    'insertionsort',
    'binarysearch',
    'twopointers',
    'linkedlist',
    'bst',
    'dijkstra',
    'bfs',
    'knapsack',
  ] as const;
  for (const id of ids) {
    const steps = generateVisualizerSteps(id);
    assert.ok(steps.length >= 3, `Visualizer ${id} should produce >= 3 steps`);
  }
});

test('Daily streak updates accurately across consecutive, same-day, and broken days', () => {
  let state = { currentStreak: 0, longestStreak: 0, lastActiveDate: null as string | null, activeDates: [] as string[] };

  state = updateStreakForActivity(state, '2026-12-20');
  assert.equal(state.currentStreak, 1);
  assert.equal(state.longestStreak, 1);

  state = updateStreakForActivity(state, '2026-12-20');
  assert.equal(state.currentStreak, 1);

  state = updateStreakForActivity(state, '2026-12-21');
  assert.equal(state.currentStreak, 2);
  state = updateStreakForActivity(state, '2026-12-22');
  assert.equal(state.currentStreak, 3);
  assert.equal(state.longestStreak, 3);

  state = updateStreakForActivity(state, '2026-12-25');
  assert.equal(state.currentStreak, 1);
  assert.equal(state.longestStreak, 3);
});

test('Ethical streak freeze protects a single missed day and badge progress covers all 12 badges', () => {
  let frozenState = updateStreakForActivity(
    { currentStreak: 2, longestStreak: 2, lastActiveDate: '2026-12-20', activeDates: ['2026-12-19', '2026-12-20'], streakFreezes: 1, frozenDates: [] },
    '2026-12-22'
  );
  assert.equal(frozenState.currentStreak, 3, 'Gap of 2 days with 1 freeze preserves streak');
  assert.equal(frozenState.streakFreezes, 0, 'Freeze is consumed');
  assert.ok(frozenState.frozenDates.includes('2026-12-21'), 'Missed day is marked frozen');

  const p = createInitialProgress();
  p.exploredVisualizers = ['quicksort', 'dijkstra'];
  for (const b of BADGE_DEFINITIONS) {
    const bp = getBadgeProgress(b.id, p, {});
    assert.ok(bp.target > 0, `Badge ${b.id} has valid target`);
  }
  assert.equal(getBadgeProgress('visualizer-explorer', p, {}).label, '2 / 3 visualizers');
  assert.equal(pluralize(1, 'day'), '1 day');
  assert.equal(pluralize(2, 'day'), '2 days');
});

test('Badge evaluator unlocks polyglot, streak, and track badges accurately', () => {
  const progress = createInitialProgress();
  progress.currentStreak = 3;
  progress.longestStreak = 3;
  progress.completedLessonIds = ['dsa-1', 'dsa-2', 'dsa-3', 'dsa-4'];
  progress.solvedProblemIds = ['p1', 'p2', 'p3'];
  progress.solvedLanguagesByProblem = {
    p1: ['python'],
    p2: ['c'],
    p3: ['csharp'],
  };
  progress.exploredVisualizers = ['quicksort', 'dijkstra', 'knapsack'];

  const badges = evaluateEarnedBadges(progress, {
    'dsa-1': 'dsa',
    'dsa-2': 'dsa',
    'dsa-3': 'dsa',
    'dsa-4': 'dsa',
  });

  assert.ok(badges.includes('first-lesson'));
  assert.ok(badges.includes('streak-3'));
  assert.ok(badges.includes('dsa-specialist'));
  assert.ok(badges.includes('polyglot-solver'));
  assert.ok(badges.includes('visualizer-explorer'));
  assert.ok(!badges.includes('streak-7'));
});

test('FSRS-6 schedules monotonic intervals, tracks retrievability, and enforces idempotent XP', () => {
  const preview = previewFsrs6Intervals(undefined, 'card-1', '2026-12-24');
  assert.ok(preview[1] <= preview[2]);
  assert.ok(preview[2] <= preview[3]);
  assert.ok(preview[3] < preview[4]);

  const first = scheduleFsrs6Review(undefined, 'card-1', 3, '2026-12-24');
  assert.ok((first.stability ?? 0) > 0);
  assert.equal(first.repetitions, 1);
  assert.equal(computeIdempotentReviewXp(undefined, 3, '2026-12-24'), 15);
  assert.equal(computeIdempotentReviewXp(first, 3, '2026-12-24'), 0, 'Same-day re-review must not farm XP');

  const second = scheduleFsrs6Review(first, 'card-1', 3, first.nextReviewDate);
  assert.ok(second.intervalDays > first.intervalDays, 'Subsequent Good recall expands FSRS-6 stability');
  assert.ok(computeFsrs6Retrievability(0, second.stability!) === 1);
  assert.ok(computeFsrs6Retrievability(second.intervalDays, second.stability!) < 0.95);

  const lapsed = scheduleFsrs6Review(second, 'card-1', 1, second.nextReviewDate);
  assert.equal(lapsed.intervalDays, 1);
  assert.equal(lapsed.repetitions, 0);
  assert.equal(lapsed.lapses, 1);
});

test('Mastery rank advances cleanly with XP', () => {
  assert.equal(getMasteryRank(0).title, 'Apprentice');
  assert.equal(getMasteryRank(500).title, 'Practitioner');
  assert.equal(getMasteryRank(1600).title, 'Systems Architect');
  assert.equal(getMasteryRank(3000).title, 'Master');
});

test('Online Judge topics include populated trees-heaps problems', () => {
  assert.ok(JUDGE_TOPICS.some((t) => t.id === 'trees-heaps'));
  const thProblems = JUDGE_PROBLEMS.filter((p) => p.topicId === 'trees-heaps');
  assert.ok(thProblems.length >= 2, 'trees-heaps topic should have >= 2 problems');
});

test('Isolated C# runner handles OrderBy+ThenBy, TryGetValue, integer division, and blocks host escape', () => {
  const escapeAttempt = runCSharpCode(
    `class Program { static void Main() { Console.WriteLine(this.constructor.constructor("return process")()); } }`,
    ''
  );
  assert.ok(escapeAttempt.compileError, 'Prototype escape attempt must be blocked');

  const semanticTest = runCSharpCode(
    `
using System;
using System.Collections.Generic;
using System.Linq;

class Program {
    static void Main() {
        int a = 7;
        int b = 2;
        int div = a / b;
        var dict = new Dictionary<string, int>();
        dict["x"] = 42;
        int found = 0;
        if (dict.TryGetValue("x", out var val)) {
            found = val;
        }
        var words = new string[] { "bb", "a", "cc", "b" };
        var sorted = words.OrderBy(w => w.Length).ThenBy(w => w).ToArray();
        Console.WriteLine($"{div} {found} {string.Join(",", sorted)}");
    }
}
`,
    ''
  );
  assert.equal(semanticTest.compileError, undefined);
  assert.equal(semanticTest.stderr, '');
  assert.equal(normalizeOutput(semanticTest.stdout), '3 42 a,b,bb,cc');
});

test('All Online Judge C# reference solutions pass all test cases', () => {
  for (const problem of JUDGE_PROBLEMS) {
    for (const tc of problem.testCases) {
      const res = runCSharpCode(problem.solutionCode.csharp, tc.input);
      assert.equal(res.compileError, undefined, `Compile error on ${problem.id}: ${res.compileError}`);
      assert.equal(res.stderr, '', `Runtime error on ${problem.id}/${tc.id}: ${res.stderr}`);
      assert.equal(
        normalizeOutput(res.stdout),
        normalizeOutput(tc.expectedOutput),
        `Wrong output on ${problem.id}/${tc.id}`
      );
    }
  }
});
