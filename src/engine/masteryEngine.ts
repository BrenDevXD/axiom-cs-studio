import type { BadgeDefinition, DailyActivityRecord, FsrsRating, ReviewSchedule, TrackId, UserProgress } from '../types.ts';

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  {
    id: 'first-lesson',
    title: 'First Principle',
    description: 'Complete your very first interactive lesson.',
    category: 'curriculum',
    criteriaLabel: 'Complete 1 lesson',
    rarity: 'common',
  },
  {
    id: 'streak-3',
    title: '3-Day Momentum',
    description: 'Practice algorithms or languages for 3 consecutive days.',
    category: 'streak',
    criteriaLabel: 'Reach a 3-day streak',
    rarity: 'common',
  },
  {
    id: 'streak-7',
    title: '7-Day Discipline',
    description: 'Sustain a full week of uninterrupted daily coding mastery.',
    category: 'streak',
    criteriaLabel: 'Reach a 7-day streak',
    rarity: 'rare',
  },
  {
    id: 'first-accepted',
    title: 'Green Verdict',
    description: 'Earn your first Accepted verdict on the Online Judge.',
    category: 'judge',
    criteriaLabel: 'Solve 1 OJ problem',
    rarity: 'common',
  },
  {
    id: 'visualizer-explorer',
    title: 'Visual Thinker',
    description: 'Explore at least 3 distinct algorithm visualizers.',
    category: 'visualizer',
    criteriaLabel: 'Inspect 3 visualizers',
    rarity: 'common',
  },
  {
    id: 'dsa-specialist',
    title: 'Algorithm Tactician',
    description: 'Complete 4 lessons in the Algorithms & Data Structures track.',
    category: 'curriculum',
    criteriaLabel: '4 DSA lessons completed',
    rarity: 'rare',
  },
  {
    id: 'c-whisperer',
    title: 'Pointer Whisperer',
    description: 'Complete 3 lessons in the C Systems Mastery track.',
    category: 'curriculum',
    criteriaLabel: '3 C lessons completed',
    rarity: 'rare',
  },
  {
    id: 'csharp-artisan',
    title: 'LINQ & CLR Artisan',
    description: 'Complete 3 lessons in the C# & .NET Engineering track.',
    category: 'curriculum',
    criteriaLabel: '3 C# lessons completed',
    rarity: 'rare',
  },
  {
    id: 'python-ace',
    title: 'Pythonic Ace',
    description: 'Complete 3 lessons in the Python Mastery track.',
    category: 'curriculum',
    criteriaLabel: '3 Python lessons completed',
    rarity: 'rare',
  },
  {
    id: 'polyglot-solver',
    title: 'Tri-Language Polyglot',
    description: 'Earn Accepted verdicts using Python, C, and C#.',
    category: 'judge',
    criteriaLabel: 'Solve in Python, C & C#',
    rarity: 'epic',
  },
  {
    id: 'judge-veteran',
    title: 'Judge Veteran',
    description: 'Solve 6 distinct Online Judge problems across topics.',
    category: 'judge',
    criteriaLabel: 'Solve 6 OJ problems',
    rarity: 'epic',
  },
  {
    id: 'grandmaster',
    title: 'Axiom Master',
    description: 'Earn 1,500+ mastery XP across lessons, visualizers, and judge problems.',
    category: 'curriculum',
    criteriaLabel: 'Reach 1,500 XP',
    rarity: 'legendary',
  },
];

export function pluralize(count: number, singular: string, plural = `${singular}s`): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function getTodayIsoDate(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function diffCalendarDays(fromIso: string, toIso: string): number {
  const [fy, fm, fd] = fromIso.split('-').map(Number);
  const [ty, tm, td] = toIso.split('-').map(Number);
  const fromUtc = Date.UTC(fy, fm - 1, fd);
  const toUtc = Date.UTC(ty, tm - 1, td);
  return Math.round((toUtc - fromUtc) / 86_400_000);
}

export function addCalendarDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const nextDate = new Date(Date.UTC(y, m - 1, d + days));
  return `${nextDate.getUTCFullYear()}-${String(nextDate.getUTCMonth() + 1).padStart(2, '0')}-${String(
    nextDate.getUTCDate()
  ).padStart(2, '0')}`;
}

export function recordDailyActivity(
  existing: Record<string, DailyActivityRecord> | undefined,
  todayIso: string,
  delta: Partial<DailyActivityRecord>
): Record<string, DailyActivityRecord> {
  const current = existing?.[todayIso] ?? { xp: 0, lessons: 0, problems: 0, reviews: 0 };
  return {
    ...(existing ?? {}),
    [todayIso]: {
      xp: current.xp + (delta.xp ?? 0),
      lessons: current.lessons + (delta.lessons ?? 0),
      problems: current.problems + (delta.problems ?? 0),
      reviews: current.reviews + (delta.reviews ?? 0),
    },
  };
}

export function updateStreakForActivity(
  progress: Pick<UserProgress, 'currentStreak' | 'longestStreak' | 'lastActiveDate' | 'activeDates'> & {
    streakFreezes?: number;
    frozenDates?: string[];
  },
  todayIso: string
): Pick<UserProgress, 'currentStreak' | 'longestStreak' | 'lastActiveDate' | 'activeDates' | 'streakFreezes' | 'frozenDates'> {
  const activeSet = new Set(progress.activeDates);
  const wasNewActiveDay = !activeSet.has(todayIso);
  activeSet.add(todayIso);
  const sortedDates = Array.from(activeSet).sort().slice(-90);
  let streakFreezes = progress.streakFreezes ?? 1;
  const frozenDates = [...(progress.frozenDates ?? [])];

  // Earn 1 ethical streak freeze every 7 total active days (capped at 2)
  if (wasNewActiveDay && sortedDates.length > 0 && sortedDates.length % 7 === 0 && streakFreezes < 2) {
    streakFreezes += 1;
  }

  if (!progress.lastActiveDate) {
    return {
      currentStreak: 1,
      longestStreak: Math.max(progress.longestStreak, 1),
      lastActiveDate: todayIso,
      activeDates: sortedDates,
      streakFreezes,
      frozenDates,
    };
  }

  const gap = diffCalendarDays(progress.lastActiveDate, todayIso);
  if (gap <= 0) {
    const nextCurrent = Math.max(progress.currentStreak, 1);
    return {
      currentStreak: nextCurrent,
      longestStreak: Math.max(progress.longestStreak, nextCurrent),
      lastActiveDate: progress.lastActiveDate,
      activeDates: sortedDates,
      streakFreezes,
      frozenDates,
    };
  }

  if (gap === 1) {
    const nextCurrent = progress.currentStreak + 1;
    return {
      currentStreak: nextCurrent,
      longestStreak: Math.max(progress.longestStreak, nextCurrent),
      lastActiveDate: todayIso,
      activeDates: sortedDates,
      streakFreezes,
      frozenDates,
    };
  }

  // Ethical Streak Freeze: automatically protects a 1-day miss (gap === 2) if user holds a freeze
  if (gap === 2 && (progress.streakFreezes ?? 0) > 0) {
    const missedDay = addCalendarDays(progress.lastActiveDate, 1);
    const nextCurrent = progress.currentStreak + 1;
    if (!frozenDates.includes(missedDay)) {
      frozenDates.push(missedDay);
    }
    return {
      currentStreak: nextCurrent,
      longestStreak: Math.max(progress.longestStreak, nextCurrent),
      lastActiveDate: todayIso,
      activeDates: sortedDates,
      streakFreezes: Math.max(0, streakFreezes - 1),
      frozenDates: frozenDates.slice(-30),
    };
  }

  return {
    currentStreak: 1,
    longestStreak: Math.max(progress.longestStreak, 1),
    lastActiveDate: todayIso,
    activeDates: sortedDates,
    streakFreezes,
    frozenDates,
  };
}

export function getBadgeProgress(
  badgeId: string,
  progress: UserProgress,
  lessonTrackMap: Record<string, TrackId>
): { current: number; target: number; label: string } {
  const countTrack = (trackId: TrackId) =>
    progress.completedLessonIds.filter((id) => lessonTrackMap[id] === trackId).length;
  const allLangs = new Set(Object.values(progress.solvedLanguagesByProblem).flat());

  switch (badgeId) {
    case 'first-lesson':
      return { current: Math.min(1, progress.completedLessonIds.length), target: 1, label: `${Math.min(1, progress.completedLessonIds.length)} / 1 lesson` };
    case 'streak-3':
      return { current: Math.min(3, Math.max(progress.currentStreak, progress.longestStreak)), target: 3, label: `${Math.min(3, Math.max(progress.currentStreak, progress.longestStreak))} / 3 days` };
    case 'streak-7':
      return { current: Math.min(7, Math.max(progress.currentStreak, progress.longestStreak)), target: 7, label: `${Math.min(7, Math.max(progress.currentStreak, progress.longestStreak))} / 7 days` };
    case 'first-accepted':
      return { current: Math.min(1, progress.solvedProblemIds.length), target: 1, label: `${Math.min(1, progress.solvedProblemIds.length)} / 1 problem` };
    case 'visualizer-explorer':
      return { current: Math.min(3, progress.exploredVisualizers.length), target: 3, label: `${Math.min(3, progress.exploredVisualizers.length)} / 3 visualizers` };
    case 'dsa-specialist': {
      const c = Math.min(4, countTrack('dsa'));
      return { current: c, target: 4, label: `${c} / 4 DSA lessons` };
    }
    case 'c-whisperer': {
      const c = Math.min(3, countTrack('c'));
      return { current: c, target: 3, label: `${c} / 3 C lessons` };
    }
    case 'csharp-artisan': {
      const c = Math.min(3, countTrack('csharp'));
      return { current: c, target: 3, label: `${c} / 3 C# lessons` };
    }
    case 'python-ace': {
      const c = Math.min(3, countTrack('python'));
      return { current: c, target: 3, label: `${c} / 3 Python lessons` };
    }
    case 'polyglot-solver': {
      const c = Math.min(3, allLangs.size);
      return { current: c, target: 3, label: `${c} / 3 languages` };
    }
    case 'judge-veteran': {
      const c = Math.min(6, progress.solvedProblemIds.length);
      return { current: c, target: 6, label: `${c} / 6 problems` };
    }
    case 'grandmaster': {
      const c = Math.min(1500, progress.xp);
      return { current: c, target: 1500, label: `${c} / 1,500 XP` };
    }
    default:
      return { current: 0, target: 1, label: '0 / 1' };
  }
}

export function evaluateEarnedBadges(
  progress: UserProgress,
  lessonTrackMap: Record<string, TrackId>
): string[] {
  const earned = new Set<string>(progress.earnedBadgeIds);

  const countLessonsInTrack = (trackId: TrackId) =>
    progress.completedLessonIds.filter((id) => lessonTrackMap[id] === trackId).length;

  const allSolvedLanguages = new Set(
    Object.values(progress.solvedLanguagesByProblem).flat()
  );

  if (progress.completedLessonIds.length >= 1) earned.add('first-lesson');
  if (progress.longestStreak >= 3 || progress.currentStreak >= 3) earned.add('streak-3');
  if (progress.longestStreak >= 7 || progress.currentStreak >= 7) earned.add('streak-7');
  if (progress.solvedProblemIds.length >= 1) earned.add('first-accepted');
  if (progress.exploredVisualizers.length >= 3) earned.add('visualizer-explorer');
  if (countLessonsInTrack('dsa') >= 4) earned.add('dsa-specialist');
  if (countLessonsInTrack('c') >= 3) earned.add('c-whisperer');
  if (countLessonsInTrack('csharp') >= 3) earned.add('csharp-artisan');
  if (countLessonsInTrack('python') >= 3) earned.add('python-ace');
  if (
    allSolvedLanguages.has('python') &&
    allSolvedLanguages.has('c') &&
    allSolvedLanguages.has('csharp')
  ) {
    earned.add('polyglot-solver');
  }
  if (progress.solvedProblemIds.length >= 6) earned.add('judge-veteran');
  if (progress.xp >= 1500) earned.add('grandmaster');

  return Array.from(earned);
}

/* ==========================================================================
   FSRS-6 SPACED REPETITION ENGINE
   Three-Component Memory Model: Difficulty (D), Stability (S), Retrievability (R)
   Default FSRS-6 parameters with trainable decay w20 = 0.1542 & target R = 0.90
   ========================================================================== */
const FSRS6_W = [
  0.212, 1.2931, 2.3065, 8.2956,
  6.4133, 0.8334, 3.0194, 0.001,
  1.8722, 0.1666, 0.796,
  1.4835, 0.0614, 0.2629, 1.6483,
  0.6014, 1.8729,
  0.5425, 0.0912, 0.0658,
  0.1542,
] as const;

export const FSRS6_DEFAULT_RETENTION = 0.9;

function clampDifficulty(d: number): number {
  return Math.max(1, Math.min(10, Number(d.toFixed(3))));
}

export function computeFsrs6Retrievability(elapsedDays: number, stability: number): number {
  if (stability <= 0) return 0;
  if (elapsedDays <= 0) return 1;
  const w20 = FSRS6_W[20];
  const factor = Math.pow(0.9, -1 / w20) - 1;
  return Math.pow(1 + (factor * elapsedDays) / stability, -w20);
}

export function computeFsrs6Interval(stability: number, targetRetention = FSRS6_DEFAULT_RETENTION): number {
  const w20 = FSRS6_W[20];
  const factor = Math.pow(0.9, -1 / w20) - 1;
  const raw = (stability / factor) * (Math.pow(targetRetention, -1 / w20) - 1);
  return Math.max(1, Math.min(365, Math.round(raw)));
}

export function scheduleFsrs6Review(
  existing: ReviewSchedule | undefined,
  cardId: string,
  rating: FsrsRating,
  todayIso: string,
  targetRetention = FSRS6_DEFAULT_RETENTION
): ReviewSchedule {
  const prevReps = existing?.repetitions ?? 0;
  const prevLapses = existing?.lapses ?? 0;
  let stability: number;
  let difficulty: number;
  let repetitions = prevReps;
  let lapses = prevLapses;

  const d0Good = clampDifficulty(FSRS6_W[4] - Math.exp(FSRS6_W[5] * (3 - 1)) + 1);

  if (!existing || existing.stability === undefined || prevReps === 0) {
    stability = FSRS6_W[rating - 1];
    difficulty = clampDifficulty(FSRS6_W[4] - Math.exp(FSRS6_W[5] * (rating - 1)) + 1);
    if (rating === 1) {
      repetitions = 0;
      lapses += 1;
    } else {
      repetitions = 1;
    }
  } else {
    const prevS = Math.max(0.1, existing.stability);
    const prevD = existing.difficulty ?? d0Good;
    const elapsed = existing.lastReviewDate
      ? Math.max(0, diffCalendarDays(existing.lastReviewDate, todayIso))
      : existing.intervalDays;
    const retrievability = computeFsrs6Retrievability(elapsed, prevS);

    const deltaD = -FSRS6_W[6] * (rating - 3);
    const nextDLinear = prevD + (deltaD * (10 - prevD)) / 9;
    difficulty = clampDifficulty(FSRS6_W[7] * d0Good + (1 - FSRS6_W[7]) * nextDLinear);

    if (rating === 1) {
      stability = Math.max(
        0.2,
        FSRS6_W[11] *
          Math.pow(difficulty, -FSRS6_W[12]) *
          (Math.pow(prevS + 1, FSRS6_W[13]) - 1) *
          Math.exp(FSRS6_W[14] * (1 - retrievability))
      );
      repetitions = 0;
      lapses += 1;
    } else {
      const hardPenalty = rating === 2 ? FSRS6_W[15] : 1;
      const easyBonus = rating === 4 ? FSRS6_W[16] : 1;
      const sInc =
        Math.exp(FSRS6_W[8]) *
        (11 - difficulty) *
        Math.pow(prevS, -FSRS6_W[9]) *
        (Math.exp(FSRS6_W[10] * (1 - retrievability)) - 1) *
        hardPenalty *
        easyBonus;
      stability = Math.max(prevS + 0.1, prevS * (1 + sInc));
      repetitions += 1;
    }
  }

  const intervalDays = rating === 1 ? 1 : computeFsrs6Interval(stability, targetRetention);
  const nextReviewDate = addCalendarDays(todayIso, intervalDays);

  return {
    cardId,
    intervalDays,
    easeFactor: Number((2.5 - (difficulty - 5) * 0.15).toFixed(2)),
    repetitions,
    nextReviewDate,
    stability: Number(stability.toFixed(3)),
    difficulty,
    lapses,
    lastReviewDate: todayIso,
  };
}

export function previewFsrs6Intervals(
  existing: ReviewSchedule | undefined,
  cardId: string,
  todayIso: string
): Record<FsrsRating, number> {
  return {
    1: scheduleFsrs6Review(existing, cardId, 1, todayIso).intervalDays,
    2: scheduleFsrs6Review(existing, cardId, 2, todayIso).intervalDays,
    3: scheduleFsrs6Review(existing, cardId, 3, todayIso).intervalDays,
    4: scheduleFsrs6Review(existing, cardId, 4, todayIso).intervalDays,
  };
}

export function calculateNextReview(
  existing: ReviewSchedule | undefined,
  cardId: string,
  qualityOrRating: number,
  todayIso: string
): ReviewSchedule {
  let rating: FsrsRating;
  if (qualityOrRating <= 1) rating = 1;
  else if (qualityOrRating === 2 || qualityOrRating === 3) rating = qualityOrRating === 2 ? 2 : 3;
  else if (qualityOrRating === 4) rating = 3;
  else rating = 4;
  return scheduleFsrs6Review(existing, cardId, rating, todayIso);
}

export function computeIdempotentReviewXp(
  existing: ReviewSchedule | undefined,
  rating: FsrsRating,
  todayIso: string
): number {
  if (existing?.lastReviewDate === todayIso) {
    return 0;
  }
  return rating >= 3 ? 15 : 5;
}

export function getMasteryRank(xp: number): {
  title: string;
  nextTitle: string;
  nextThreshold: number;
  progressPct: number;
} {
  const tiers = [
    { title: 'Apprentice', nextTitle: 'Practitioner', min: 0, max: 300 },
    { title: 'Practitioner', nextTitle: 'Algorithmist', min: 300, max: 750 },
    { title: 'Algorithmist', nextTitle: 'Systems Architect', min: 750, max: 1500 },
    { title: 'Systems Architect', nextTitle: 'Master', min: 1500, max: 2800 },
    { title: 'Master', nextTitle: 'Master', min: 2800, max: 5000 },
  ];

  const tier = tiers.find((t) => xp < t.max) ?? tiers[tiers.length - 1];
  const progressPct = Math.min(
    100,
    Math.round(((xp - tier.min) / Math.max(1, tier.max - tier.min)) * 100)
  );
  return {
    title: tier.title,
    nextTitle: tier.nextTitle,
    nextThreshold: tier.max,
    progressPct,
  };
}

export function createInitialProgress(): UserProgress {
  return {
    xp: 0,
    currentStreak: 0,
    longestStreak: 0,
    lastActiveDate: null,
    activeDates: [],
    streakFreezes: 1,
    frozenDates: [],
    activityByDate: {},
    completedFocusSessions: 0,
    lastVisitedLessonId: null,
    lastVisitedTrackId: 'dsa',
    completedLessonIds: [],
    solvedProblemIds: [],
    solvedLanguagesByProblem: {},
    exploredVisualizers: [],
    earnedBadgeIds: [],
    submissions: [],
    reviewSchedules: {},
  };
}
