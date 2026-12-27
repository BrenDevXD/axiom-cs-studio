import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Award,
  BookOpen,
  Brain,
  CalendarCheck,
  Check,
  CheckCircle2,
  ChevronRight,
  Code2,
  Cpu,
  Crown,
  Eye,
  Flame,
  Gauge,
  GitBranch,
  Globe,
  Layers,
  Play,
  ShieldAlert,
  Snowflake,
  Sparkles,
  Trash2,
  Trophy,
} from 'lucide-react';
import { LESSONS, LESSON_TRACK_MAP, TRACKS } from '../data/curriculum';
import { JUDGE_PROBLEMS } from '../data/judgeProblems';
import { REVIEW_CARDS } from '../data/reviewQuestions';
import {
  BADGE_DEFINITIONS,
  getBadgeProgress,
  getMasteryRank,
  getTodayIsoDate,
  pluralize,
  previewFsrs6Intervals,
} from '../engine/masteryEngine';
import type { AppTab, FsrsRating, StudioPreferences, TrackId, UserProgress } from '../types';
import { prefersReducedMotion, recommendedTrackForGoal, triggerHaptic } from '../utils/preferences';
import { soundEngine } from '../utils/soundEngine';
import { trackEvent } from '../utils/telemetry';
import { PointerMascot } from './ui/PointerMascot';
import { RadialProgressRing } from './ui/RadialProgressRing';
import { ScrollableCodeFrame } from './ui/ScrollableCodeFrame';
import { AutoSyntaxText } from './ui/SyntaxText';
import { InfoChip, TactileOption } from './ui/TactilePrimitives';

interface DashboardViewProps {
  user: User | null;
  progress: UserProgress;
  preferences: StudioPreferences;
  syncing: boolean;
  onSignIn: () => void;
  onReviewAnswer: (cardId: string, rating: FsrsRating, coords?: { x: number; y: number }) => void;
  onNavigate: (tab: AppTab, opts?: { trackId?: TrackId; lessonId?: string }) => void;
  onOpenProblem: (problemId: string) => void;
  onOpenOnboarding: () => void;
  onDeleteAccountData: () => Promise<void>;
}

const FSRS_BUTTONS: Array<{
  rating: FsrsRating;
  keyCap: string;
  label: string;
  toneClass: string;
}> = [
  {
    rating: 1,
    keyCap: '1',
    label: 'Again',
    toneClass:
      'border-[var(--status-danger-text)] text-[var(--status-danger-text)] hover:bg-[var(--status-danger-tint)]',
  },
  {
    rating: 2,
    keyCap: '2',
    label: 'Hard',
    toneClass:
      'border-[var(--color-xp)] text-[var(--status-warning-text)] hover:bg-[var(--status-warning-tint)]',
  },
  {
    rating: 3,
    keyCap: '3',
    label: 'Good',
    toneClass:
      'border-[var(--accent-border)] text-[var(--accent-text)] hover:bg-[var(--accent-tint)]',
  },
  {
    rating: 4,
    keyCap: '4',
    label: 'Easy',
    toneClass:
      'border-[var(--color-sky)] text-[var(--status-info-text)] hover:bg-[var(--status-info-tint)]',
  },
];

const RARITY_BORDER: Record<string, string> = {
  common: 'border-[var(--accent-solid)]',
  rare: 'border-[var(--color-sky)]',
  epic: 'border-[var(--color-pivot)]',
  legendary: 'border-[var(--color-xp)]',
};

const RARITY_BADGE_PILL: Record<string, string> = {
  common: 'bg-[var(--accent-tint)] text-[var(--accent-text)] border-[var(--accent-border)]',
  rare: 'bg-[var(--status-info-tint)] text-[var(--status-info-text)] border-[var(--color-sky)]/45',
  epic: 'bg-[oklch(from_var(--color-pivot)_l_c_h_/_0.14)] text-[var(--color-pivot)] border-[var(--color-pivot)]/45',
  legendary: 'bg-[var(--status-warning-tint)] text-[var(--status-warning-text)] border-[var(--color-xp)]/55',
};

const BADGE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'first-lesson': BookOpen,
  'streak-3': Flame,
  'streak-7': CalendarCheck,
  'first-accepted': CheckCircle2,
  'visualizer-explorer': Eye,
  'dsa-specialist': GitBranch,
  'c-whisperer': Cpu,
  'csharp-artisan': Layers,
  'python-ace': Sparkles,
  'polyglot-solver': Globe,
  'judge-veteran': Trophy,
  grandmaster: Crown,
};

const TiltBadgeCard: React.FC<{
  badge: (typeof BADGE_DEFINITIONS)[number];
  earned: boolean;
  progressLabel: string;
  progressPct: number;
  reducedMotion: boolean;
}> = ({ badge, earned, progressLabel, progressPct, reducedMotion }) => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const Icon = BADGE_ICONS[badge.id] ?? Award;

  return (
    <li
      onMouseMove={(e) => {
        if (!earned || reducedMotion) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        setTilt({ rx: -y * 10, ry: x * 12 });
      }}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      style={
        earned && !reducedMotion
          ? {
              transform: `perspective(600px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              transition: tilt.rx === 0 && tilt.ry === 0 ? 'transform 220ms var(--ease-snappy)' : 'transform 60ms linear',
            }
          : undefined
      }
      className={`group relative overflow-hidden rounded-[var(--radius-inner)] p-3.5 flex flex-col justify-between gap-2.5 ${
        earned
          ? `bg-[var(--surface-card)] border-2 ${RARITY_BORDER[badge.rarity]} shadow-[var(--shadow-card)]`
          : 'bg-[var(--surface-well)] border border-dashed border-[var(--border-interactive)]/70'
      }`}
    >
      {earned && !reducedMotion && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-10 bg-white/25 opacity-0 group-hover:opacity-100"
          style={{ animation: 'axiom-sheen 900ms ease-out' }}
        />
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-1.5">
          <span
            className={`w-8 h-8 rounded-[var(--radius-control)] flex items-center justify-center shrink-0 ${
              earned
                ? 'bg-[var(--accent-tint)] text-[var(--accent-text)]'
                : 'bg-[var(--surface-card)] text-[var(--ink-muted)] border border-[var(--border-subtle)]'
            }`}
          >
            <Icon className="w-4 h-4" aria-hidden="true" />
          </span>
          <span
            className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-wide ${
              RARITY_BADGE_PILL[badge.rarity] ?? RARITY_BADGE_PILL.common
            }`}
          >
            {badge.rarity}
          </span>
        </div>

        <div className="space-y-0.5">
          <div className="font-display font-bold text-[length:var(--text-sm)] text-[var(--ink-primary)] leading-tight">
            {badge.title}
          </div>
          <p className="text-[11px] text-[var(--ink-muted)] leading-snug">
            {badge.criteriaLabel}
          </p>
        </div>
      </div>

      {!earned ? (
        <div className="space-y-1">
          <div className="h-1.5 rounded-full bg-[var(--surface-s3)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--accent-solid)]"
              style={{ width: `${Math.max(progressPct > 0 ? 10 : 0, progressPct)}%` }}
            />
          </div>
          <div className="text-[11px] font-mono font-semibold text-[var(--ink-secondary)] tabular-nums">
            {progressLabel}
          </div>
        </div>
      ) : (
        <div className="inline-flex items-center gap-1 text-[10px] font-bold text-[var(--accent-text)]">
          <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
          Unlocked
        </div>
      )}
    </li>
  );
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  progress,
  preferences,
  syncing,
  onSignIn,
  onReviewAnswer,
  onNavigate,
  onOpenProblem,
  onOpenOnboarding,
  onDeleteAccountData,
}) => {
  const todayIso = getTodayIsoDate();
  const rank = getMasteryRank(progress.xp);
  const reviewDeckRef = useRef<HTMLElement | null>(null);

  const [cardCursor, setCardCursor] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [practiceExtraMode, setPracticeExtraMode] = useState(false);
  const [sessionReviewedCount, setSessionReviewedCount] = useState(0);
  const [sessionReviewXp, setSessionReviewXp] = useState(0);

  // Mobile swipe gesture state on revealed card
  const [swipeDx, setSwipeDx] = useState(0);
  const touchStartXRef = useRef<number | null>(null);

  // Heatmap hovered day tooltip
  const [hoveredDayIso, setHoveredDayIso] = useState<string | null>(null);

  // Privacy delete confirm
  const [confirmDeleteStep, setConfirmDeleteStep] = useState(false);
  const [showAllBadges, setShowAllBadges] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Due cards vs all cards
  const strictlyDueCards = useMemo(
    () =>
      REVIEW_CARDS.filter((card) => {
        const sched = progress.reviewSchedules[card.id];
        return !sched || sched.nextReviewDate <= todayIso;
      }),
    [progress.reviewSchedules, todayIso]
  );

  const activeDeck = practiceExtraMode ? REVIEW_CARDS : strictlyDueCards;
  const deckComplete = !practiceExtraMode && strictlyDueCards.length === 0;
  const activeCard = activeDeck.length > 0 ? activeDeck[cardCursor % activeDeck.length] : null;
  const activeSchedule = activeCard ? progress.reviewSchedules[activeCard.id] : undefined;

  const projectedIntervals = useMemo(
    () =>
      activeCard
        ? previewFsrs6Intervals(activeSchedule, activeCard.id, todayIso)
        : ({ 1: 1, 2: 1, 3: 2, 4: 8 } as Record<FsrsRating, number>),
    [activeSchedule, activeCard, todayIso]
  );

  // Today's dynamic plan items
  const recommendedTrack = recommendedTrackForGoal(preferences.studyGoal);
  const nextLesson = useMemo(() => {
    const inRecTrack = LESSONS.find(
      (l) => l.trackId === recommendedTrack && !progress.completedLessonIds.includes(l.id)
    );
    return (
      inRecTrack ??
      LESSONS.find((l) => !progress.completedLessonIds.includes(l.id)) ??
      LESSONS[0]
    );
  }, [recommendedTrack, progress.completedLessonIds]);

  const nextProblem = useMemo(
    () =>
      JUDGE_PROBLEMS.find((p) => !progress.solvedProblemIds.includes(p.id)) ?? JUDGE_PROBLEMS[0],
    [progress.solvedProblemIds]
  );

  const todayActivity = progress.activityByDate?.[todayIso] ?? {
    xp: 0,
    lessons: 0,
    problems: 0,
    reviews: 0,
  };

  const planItems = [
    {
      id: 'review',
      done: todayActivity.reviews >= 1 || strictlyDueCards.length === 0,
      label:
        todayActivity.reviews >= 1
          ? `Reviewed ${pluralize(todayActivity.reviews, 'memory card')} today`
          : strictlyDueCards.length > 0
            ? `Review ${pluralize(strictlyDueCards.length, 'due memory card')} (~3 min)`
            : 'Memory review caught up for today',
      action: () => reviewDeckRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }),
    },
    {
      id: 'lesson',
      done: todayActivity.lessons >= 1,
      label:
        todayActivity.lessons >= 1
          ? `Completed ${pluralize(todayActivity.lessons, 'lesson')} today`
          : `Continue lesson: ${nextLesson.title} (~${nextLesson.durationMin} min)`,
      action: () =>
        onNavigate('curriculum', { trackId: nextLesson.trackId, lessonId: nextLesson.id }),
    },
    {
      id: 'problem',
      done: todayActivity.problems >= 1,
      label:
        todayActivity.problems >= 1
          ? `Solved ${pluralize(todayActivity.problems, 'judge problem')} today`
          : `Solve 1 problem: ${nextProblem.title} (~5 min)`,
      action: () => onOpenProblem(nextProblem.id),
    },
  ];
  const planDoneCount = planItems.filter((i) => i.done).length;
  const firstUnfinishedPlan = planItems.find((i) => !i.done) ?? planItems[0];

  const paceMinutes =
    preferences.dailyPace === 'casual' ? 5 : preferences.dailyPace === 'intense' ? 30 : 15;

  // Build 12-week (84-day) study cadence heatmap ending today
  const heatmapDays = useMemo(() => {
    const days: Array<{
      iso: string;
      label: string;
      level: 0 | 1 | 2 | 3 | 4;
      frozen: boolean;
      xp: number;
      lessons: number;
    }> = [];
    const now = new Date();
    for (let offset = 83; offset >= 0; offset--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset);
      const iso = getTodayIsoDate(d);
      const rec = progress.activityByDate?.[iso];
      const active = progress.activeDates.includes(iso);
      const frozen = (progress.frozenDates ?? []).includes(iso);
      const xp = rec?.xp ?? (active ? 30 : 0);
      let level: 0 | 1 | 2 | 3 | 4 = 0;
      if (xp >= 150) level = 4;
      else if (xp >= 80) level = 3;
      else if (xp >= 30) level = 2;
      else if (xp > 0 || active) level = 1;

      days.push({
        iso,
        label: d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        level,
        frozen,
        xp,
        lessons: rec?.lessons ?? 0,
      });
    }
    return days;
  }, [progress.activeDates, progress.activityByDate, progress.frozenDates]);

  const activeDayCount84 = heatmapDays.filter((d) => d.level > 0).length;
  const hoveredDay = heatmapDays.find((d) => d.iso === hoveredDayIso) ?? null;

  const handleSelectOption = (idx: number) => {
    if (!activeCard || selectedChoice !== null) return;
    setSelectedChoice(idx);
    const correct = idx === activeCard.correctIndex;
    soundEngine.play(correct ? 'correct' : 'wrong');
    triggerHaptic(correct ? [12] : [18, 40, 18], preferences.haptics === 'on');
  };

  const handleRateCard = (rating: FsrsRating, coords?: { x: number; y: number }) => {
    if (!activeCard) return;
    const bonus = activeSchedule?.lastReviewDate === todayIso ? 0 : rating >= 3 ? 15 : 5;
    onReviewAnswer(activeCard.id, rating, coords);
    setSessionReviewedCount((c) => c + 1);
    setSessionReviewXp((x) => x + bonus);
    trackEvent('fsrs_card_rated', {
      rating,
      cards_completed_today: todayActivity.reviews + 1,
    });
    setSelectedChoice(null);
    setSwipeDx(0);
    setCardCursor((c) => c + 1);
  };

  // Keyboard shortcuts 1–4 for both front choices and revealed FSRS ratings
  useEffect(() => {
    if (!activeCard || deckComplete) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      const num = Number(e.key);
      if (num < 1 || num > 4) return;
      if (selectedChoice === null) {
        if (num <= activeCard.options.length) {
          handleSelectOption(num - 1);
        }
      } else {
        handleRateCard(num as FsrsRating);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      await onDeleteAccountData();
      setConfirmDeleteStep(false);
    } finally {
      setDeleting(false);
    }
  };

  const heatCellStyle = (level: 0 | 1 | 2 | 3 | 4, frozen: boolean): React.CSSProperties => {
    if (frozen) {
      return { backgroundColor: 'var(--color-sky)' };
    }
    switch (level) {
      case 1:
        return { backgroundColor: 'oklch(from var(--accent-solid) l c h / 0.28)' };
      case 2:
        return { backgroundColor: 'oklch(from var(--accent-solid) l c h / 0.52)' };
      case 3:
        return { backgroundColor: 'oklch(from var(--accent-solid) l c h / 0.78)' };
      case 4:
        return { backgroundColor: 'var(--accent-solid)' };
      default:
        return { backgroundColor: 'var(--surface-well)' };
    }
  };

  const isRevealed = selectedChoice !== null;
  const reducedMotion = prefersReducedMotion();

  return (
    <main id="main-content" className="max-w-6xl mx-auto w-full px-4 sm:px-8 py-6 sm:py-8 space-y-8">
      {/* Clean Spacious Header */}
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 border-b border-[var(--border-subtle)] pb-5">
        <h1 className="type-h1">
          <span className="syn-kw">{user ? (user.displayName?.split(' ')[0] || 'learner').toLowerCase() : 'mastery'}</span>
          <span className="syn-op">.</span>
          <span className="syn-fn">dashboard</span>
          <span className="syn-op">()</span>
        </h1>

        {user && (
          <span className="text-[length:var(--text-xs)] font-semibold text-[var(--status-success-text)]">
            {syncing ? 'Syncing cloud profile…' : 'Cloud sync up to date'}
          </span>
        )}
      </header>

      {/* ROW 1: Today's Plan + Unified Streak & Rank Card */}
      <section aria-label="Today's plan and mastery summary" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Hero Tile: Today's Plan (Cols 1-7) */}
        <div className="lg:col-span-7 surface-elevated rounded-[var(--radius-card)] p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="type-h2">
                <span className="syn-type">today</span>
                <span className="syn-op">.</span>
                <span className="syn-fn">plan</span>
                <span className="syn-op">(</span>
                <span className="syn-num">{paceMinutes}m</span>
                <span className="syn-op">)</span>
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent-tint)] text-[var(--accent-text)] font-mono text-[length:var(--text-xs)] font-bold tabular-nums">
                {planDoneCount} / 3 done
              </span>
            </div>

            <ul className="space-y-2">
              {planItems.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={item.action}
                    className={`w-full text-left px-3.5 py-2.5 rounded-[var(--radius-inner)] border transition-colors flex items-center gap-3 ${
                      item.done
                        ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--ink-secondary)]'
                        : 'bg-[var(--surface-well)] border-[var(--border-subtle)] hover:border-[var(--border-interactive)] text-[var(--ink-primary)]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                        item.done
                          ? 'bg-[var(--accent-solid)] border-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                          : 'bg-[var(--surface-card)] border-[var(--border-interactive)]'
                      }`}
                    >
                      {item.done && <Check className="w-3 h-3" />}
                    </span>
                    <span className="text-[length:var(--text-sm)] font-medium leading-snug">
                      {item.label}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={firstUnfinishedPlan.action}
              className="btn-primary !min-h-[42px]"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              {planDoneCount === 3 ? 'Keep Practicing' : 'Start Session'}
            </button>

            <button
              type="button"
              onClick={onOpenOnboarding}
              className="btn-ghost !text-[length:var(--text-xs)] text-[var(--ink-secondary)]"
            >
              <Gauge className="w-3.5 h-3.5 text-[var(--accent-text)]" aria-hidden="true" />
              Edit plan
            </button>
          </div>
        </div>

        {/* Unified Calm Streak & Rank Card (Cols 8-12) */}
        <div className="lg:col-span-5 surface-flat rounded-[var(--radius-card)] p-6 flex flex-col justify-between gap-6">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[length:var(--text-xs)] font-semibold text-[var(--ink-muted)]">
                Daily Streak
              </div>
              <div className="kpi-number text-4xl sm:text-5xl text-[var(--ink-primary)] inline-flex items-center gap-2">
                <Flame className="w-7 h-7 text-[var(--color-xp)] shrink-0" aria-hidden="true" />
                <span>{progress.currentStreak}d</span>
              </div>
              <div className="text-[length:var(--text-xs)] text-[var(--ink-secondary)]">
                Best: {pluralize(progress.longestStreak, 'day')} · {pluralize(progress.streakFreezes, 'freeze')}
              </div>
            </div>

            <RadialProgressRing
              value={rank.progressPct}
              size={84}
              strokeWidth={6}
              label={`${rank.progressPct}%`}
              ariaLabel={`Rank progress: ${rank.progressPct}% toward ${rank.nextTitle}`}
            />
          </div>

          <div className="pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
            <div>
              <div className="font-display font-bold text-[length:var(--text-h4)] text-[var(--ink-primary)]">
                {rank.title}
              </div>
              <div className="text-[length:var(--text-xs)] text-[var(--ink-muted)]">
                {Math.max(0, rank.nextThreshold - progress.xp)} XP to {rank.nextTitle}
              </div>
            </div>
            <div className="text-right font-mono tabular-nums text-[length:var(--text-sm)] font-bold text-[var(--accent-text)]">
              {progress.xp} / {rank.nextThreshold} XP
            </div>
          </div>
        </div>
      </section>

      {/* ROW 2: Tactile 3D-Flip Memory Review Deck (Cols 1-7) + 12-Week Study Heatmap (Cols 8-12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Tactile 3D-Flip Memory Review Deck */}
        <section
          ref={reviewDeckRef}
          aria-labelledby="memory-review-heading"
          className="lg:col-span-7 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="memory-review-heading" className="type-h2 inline-flex items-center gap-2">
              <Brain className="w-5 h-5 text-[var(--accent-text)]" aria-hidden="true" />
              <span>
                <span className="syn-kw">memory</span>
                <span className="syn-op">.</span>
                <span className="syn-fn">review</span>
                <span className="syn-op">()</span>
              </span>
            </h2>

            {!deckComplete && activeDeck.length > 0 && (
              <span className="text-[length:var(--text-xs)] font-mono font-semibold text-[var(--ink-secondary)] tabular-nums">
                Card {(cardCursor % activeDeck.length) + 1} / {activeDeck.length}
              </span>
            )}
          </div>

          {/* Stacked Deck Metaphor */}
          {deckComplete ? (
            <div className="surface-flat rounded-[var(--radius-card)] p-7 text-center space-y-4 border-2 border-[var(--accent-border)]">
              <div className="flex justify-center">
                <PointerMascot name="i" state="cheer" size={54} />
              </div>
              <div className="space-y-1">
                <h3 className="type-h2 text-[var(--ink-primary)]">All caught up for today!</h3>
                <p className="text-[length:var(--text-sm)] text-[var(--ink-secondary)]">
                  {sessionReviewedCount > 0
                    ? `You reviewed ${pluralize(sessionReviewedCount, 'card')} (+${sessionReviewXp} XP). Next review due tomorrow.`
                    : 'Every scheduled concept is fresh in memory. Next review due tomorrow.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPracticeExtraMode(true)}
                className="btn-secondary !min-h-[38px] !text-[length:var(--text-xs)]"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                Practice extra cards
              </button>
            </div>
          ) : activeCard ? (
            <div className="relative pb-3">
              {/* Peeking stacked card shadows beneath */}
              {activeDeck.length > 2 && (
                <div
                  aria-hidden="true"
                  className="absolute inset-x-6 bottom-0 h-5 rounded-b-[var(--radius-card)] bg-[var(--surface-s3)] border border-[var(--border-subtle)]"
                />
              )}
              {activeDeck.length > 1 && (
                <div
                  aria-hidden="true"
                  className="absolute inset-x-3 bottom-1.5 h-5 rounded-b-[var(--radius-card)] bg-[var(--surface-well)] border border-[var(--border-subtle)]"
                />
              )}

              {/* Active Card — True 3D Flip Flashcard Deck (Front -> rotateY(180deg) Back) */}
              <div
                key={`${activeCard.id}-${cardCursor}`}
                data-track={activeCard.trackId}
                onTouchStart={(e) => {
                  if (!isRevealed) return;
                  touchStartXRef.current = e.touches[0]?.clientX ?? null;
                }}
                onTouchMove={(e) => {
                  if (!isRevealed || touchStartXRef.current === null) return;
                  const dx = (e.touches[0]?.clientX ?? 0) - touchStartXRef.current;
                  setSwipeDx(Math.max(-96, Math.min(96, dx)));
                }}
                onTouchEnd={() => {
                  if (!isRevealed) return;
                  if (swipeDx < -64) handleRateCard(1);
                  else if (swipeDx > 64) handleRateCard(3);
                  else setSwipeDx(0);
                  touchStartXRef.current = null;
                }}
                style={{
                  transform: !reducedMotion && swipeDx !== 0 ? `translateX(${swipeDx}px) rotate(${swipeDx * 0.04}deg)` : undefined,
                  transition: swipeDx === 0 ? 'transform 200ms var(--ease-snappy)' : 'none',
                }}
                className="relative z-10 flip-stage anim-card-deal"
              >
                <div className={`flip-card ${isRevealed && !reducedMotion ? 'is-flipped' : ''}`}>
                  {/* FRONT FACE (Question + Tactile Answer Choices) */}
                  <div
                    aria-hidden={isRevealed && !reducedMotion ? true : undefined}
                    className={`flip-face surface-elevated rounded-[var(--radius-card)] p-5 sm:p-6 space-y-5 ${
                      isRevealed && reducedMotion ? 'hidden' : ''
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border"
                        style={{
                          backgroundColor: 'var(--track-tint)',
                          borderColor: 'var(--track-border)',
                          color: 'var(--track-text)',
                        }}
                      >
                        {activeCard.topic}
                      </span>
                      <span className="text-[11px] font-mono text-[var(--ink-muted)]">
                        {activeSchedule?.stability
                          ? `Review every ${Math.max(1, Math.round(activeSchedule.stability))}d`
                          : 'New concept'}
                      </span>
                    </div>

                    <p className="text-[length:var(--text-sm)] sm:text-[length:var(--text-base)] font-medium text-[var(--ink-primary)] prose-measure">
                      <AutoSyntaxText text={activeCard.question} />
                    </p>

                    {activeCard.codeSnippet && (
                      <ScrollableCodeFrame
                        lines={activeCard.codeSnippet.split('\n')}
                        label="Snippet"
                      />
                    )}

                    <div className="space-y-2.5">
                      {activeCard.options.map((opt, idx) => (
                        <TactileOption
                          key={opt}
                          label={opt}
                          shortcut={String(idx + 1)}
                          state="idle"
                          disabled={isRevealed}
                          onClick={() => handleSelectOption(idx)}
                        />
                      ))}
                    </div>
                  </div>

                  {/* BACK FACE (Verified Answer + Explanation + FSRS-6 Confidence Rating) */}
                  <div
                    role="status"
                    aria-live="polite"
                    aria-hidden={!isRevealed ? true : undefined}
                    className={`flip-face ${reducedMotion ? '' : 'flip-face-back'} surface-elevated rounded-[var(--radius-card)] p-5 sm:p-6 flex flex-col justify-center gap-5 ${
                      !isRevealed && reducedMotion ? 'hidden' : ''
                    }`}
                  >
                    {/* Swipe directional preview hint on touch */}
                    {swipeDx < -24 && (
                      <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[var(--status-danger-tint)] border border-[var(--status-danger-text)] text-[11px] font-bold text-[var(--status-danger-text)]">
                        Again
                      </div>
                    )}
                    {swipeDx > 24 && (
                      <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[var(--accent-tint)] border border-[var(--accent-border)] text-[11px] font-bold text-[var(--accent-text)]">
                        Good
                      </div>
                    )}

                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold border"
                          style={{
                            backgroundColor: 'var(--track-tint)',
                            borderColor: 'var(--track-border)',
                            color: 'var(--track-text)',
                          }}
                        >
                          {activeCard.topic} · Answer
                        </span>
                        <PointerMascot
                          name="i"
                          state={selectedChoice === activeCard.correctIndex ? 'cheer' : 'sad'}
                          size={34}
                        />
                      </div>

                      <div className="rounded-[var(--radius-inner)] bg-[var(--surface-well)] border border-[var(--border-subtle)] p-4 space-y-2">
                        <div className="flex items-start gap-2.5">
                          <CheckCircle2
                            className={`w-5 h-5 shrink-0 mt-0.5 ${
                              selectedChoice === activeCard.correctIndex
                                ? 'text-[var(--accent-text)]'
                                : 'text-[var(--status-warning-text)]'
                            }`}
                            aria-hidden="true"
                          />
                          <div className="space-y-1 text-[length:var(--text-sm)]">
                            <div className="font-bold text-[var(--ink-primary)]">
                              {selectedChoice === activeCard.correctIndex
                                ? 'Spot on!'
                                : `Correct answer: ${activeCard.options[activeCard.correctIndex]}`}
                            </div>
                            <p className="text-[var(--ink-secondary)] leading-relaxed">
                              {activeCard.explanation}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 pt-3 border-t border-[var(--border-subtle)]">
                      <div className="text-[length:var(--text-xs)] text-[var(--ink-muted)]">
                        How easily did you recall this? (Press <kbd className="font-mono">1</kbd> to <kbd className="font-mono">4</kbd> or swipe)
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {FSRS_BUTTONS.map((btn) => (
                          <button
                            key={btn.rating}
                            type="button"
                            disabled={!isRevealed}
                            onClick={(e) =>
                              handleRateCard(btn.rating, { x: e.clientX, y: e.clientY })
                            }
                            className={`surface-tactile min-h-[48px] px-2.5 py-2 rounded-[var(--radius-control)] bg-[var(--surface-card)] text-[length:var(--text-xs)] font-semibold flex flex-col items-center justify-center ${btn.toneClass}`}
                          >
                            <span>
                              [{btn.keyCap}] {btn.label}
                            </span>
                            <span className="font-mono text-[11px] opacity-85 tabular-nums">
                              {btn.rating === 1 ? '< 10m' : `${projectedIntervals[btn.rating]}d`}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </section>

        {/* 12-Week Study Cadence Heatmap (Cols 8-12 — Legend in Header + All 7 Rows Visible Above Fold!) */}
        <section
          aria-labelledby="heatmap-heading"
          className="lg:col-span-5 surface-flat rounded-[var(--radius-card)] p-4 space-y-2.5"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 id="heatmap-heading" className="type-h4 leading-tight">
                <span className="syn-type">heatmap</span>
                <span className="syn-op">[</span>
                <span className="syn-num">12w</span>
                <span className="syn-op">]</span>
              </h2>
              <p className="text-[11px] text-[var(--ink-secondary)] mt-0.5">
                {pluralize(activeDayCount84, 'active day')} in the last 12 weeks
              </p>
            </div>
            <div className="inline-flex items-center gap-1 text-[10px] font-medium text-[var(--ink-secondary)] shrink-0 pt-0.5" aria-hidden="true">
              <span>Less</span>
              {([0, 1, 2, 3, 4] as const).map((lvl) => (
                <span
                  key={lvl}
                  style={heatCellStyle(lvl, false)}
                  className="w-2.5 h-2.5 rounded-[2px] border border-[var(--border-subtle)]"
                />
              ))}
              <span>More</span>
            </div>
          </div>

          {/* GitHub-Style Month & Weekday Headers + Compact 12x7 Grid */}
          <div className="space-y-1">
            <div className="grid grid-cols-12 pl-5 text-[10px] font-mono font-semibold text-[var(--ink-secondary)]">
              {Array.from({ length: 12 }, (_, w) => {
                const day = heatmapDays[w * 7];
                const prevDay = w > 0 ? heatmapDays[(w - 1) * 7] : null;
                const month = day?.label.split(', ')[1]?.split(' ')[0] ?? '';
                const prevMonth = prevDay?.label.split(', ')[1]?.split(' ')[0] ?? '';
                return (
                  <span key={w} className="truncate">
                    {w === 0 || month !== prevMonth ? month : ''}
                  </span>
                );
              })}
            </div>

            <div className="flex gap-1 items-stretch">
              <div
                aria-hidden="true"
                className="grid grid-rows-7 gap-[3px] w-4 shrink-0 text-[9px] font-mono font-semibold text-[var(--ink-secondary)] items-center text-right pr-0.5"
              >
                <span />
                <span>M</span>
                <span />
                <span>W</span>
                <span />
                <span>F</span>
                <span />
              </div>

              <div
                role="grid"
                aria-label="84-day study activity heatmap"
                className="flex-1 grid grid-flow-col grid-rows-7 gap-[3px]"
              >
                {heatmapDays.map((day) => (
                  <button
                    key={day.iso}
                    type="button"
                    onMouseEnter={() => setHoveredDayIso(day.iso)}
                    onMouseLeave={() => setHoveredDayIso(null)}
                    onFocus={() => setHoveredDayIso(day.iso)}
                    onBlur={() => setHoveredDayIso(null)}
                    aria-label={
                      day.frozen
                        ? `${day.label}: Protected by Streak Freeze`
                        : `${day.label}: ${day.xp} XP, ${pluralize(day.lessons, 'lesson')}`
                    }
                    style={heatCellStyle(day.level, day.frozen)}
                    className={`h-[14px] w-full rounded-[3px] border border-[var(--border-subtle)]/80 transition-transform hover:scale-110 focus-visible:scale-110 ${
                      day.iso === todayIso ? 'ring-2 ring-[var(--accent-solid)] ring-offset-1 ring-offset-[var(--surface-card)]' : ''
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Live Accessible Detail Bar */}
          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-[var(--border-subtle)] text-[11px] text-[var(--ink-secondary)]">
            <span className="font-mono truncate min-h-[16px]">
              {hoveredDay
                ? hoveredDay.frozen
                  ? `${hoveredDay.label} · Protected by Freeze`
                  : `${hoveredDay.label} · ${hoveredDay.xp} XP · ${pluralize(hoveredDay.lessons, 'lesson')}`
                : `Today: ${todayActivity.xp} XP · ${pluralize(todayActivity.lessons, 'lesson')}`}
            </span>
            {progress.completedFocusSessions > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-[var(--accent-tint)] text-[var(--accent-text)] text-[10px] font-semibold shrink-0">
                {pluralize(progress.completedFocusSessions, 'focus circuit')}
              </span>
            )}
          </div>
        </section>
      </div>

      {/* ROW 3: Full-Width Balanced 4-Column Track Mastery Band (Zero Lopsided Void!) */}
      <section
        aria-labelledby="matrix-heading"
        className="surface-flat rounded-[var(--radius-card)] p-5 space-y-4"
      >
        <h2 id="matrix-heading" className="type-h3">
          <span className="syn-kw">tracks</span>
          <span className="syn-op">.</span>
          <span className="syn-fn">mastery</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {TRACKS.map((track) => {
            const trackLessons = LESSONS.filter((l) => l.trackId === track.id);
            const done = trackLessons.filter((l) => progress.completedLessonIds.includes(l.id)).length;
            const pct = trackLessons.length ? Math.round((done / trackLessons.length) * 100) : 0;
            return (
              <button
                key={track.id}
                type="button"
                data-track={track.id}
                onClick={() => onNavigate('curriculum', { trackId: track.id })}
                className="group rounded-[var(--radius-inner)] bg-[var(--surface-well)] border border-[var(--border-subtle)] hover:border-[var(--track-accent)] p-3.5 flex items-center gap-3 text-left transition-colors"
              >
                <RadialProgressRing
                  value={pct}
                  size={46}
                  strokeWidth={4.5}
                  color="var(--track-accent)"
                  label={`${pct}%`}
                  ariaLabel={`${track.title}: ${pct}% complete`}
                />
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-semibold text-[var(--ink-primary)] leading-tight">
                    {track.title}
                  </div>
                  <div className="text-[length:var(--text-xs)] font-mono text-[var(--track-text)] mt-0.5">
                    {done} / {trackLessons.length} lessons
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--ink-muted)] group-hover:text-[var(--track-text)] shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      </section>

      {/* ROW 4: Collectible Badges Shelf (Clean 4-Up Default + Show All 12 Toggle) */}
      <section
        aria-labelledby="badges-heading"
        className="surface-flat rounded-[var(--radius-card)] p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="badges-heading" className="type-h2 inline-flex items-center gap-2">
            <Award className="w-5 h-5 text-[var(--accent-text)]" aria-hidden="true" />
            <span>
              <span className="syn-kw">badges</span>
              <span className="syn-op">.</span>
              <span className="syn-str">unlocked</span>
            </span>
          </h2>
          <div className="flex items-center gap-3">
            <span className="text-[length:var(--text-xs)] font-mono font-semibold text-[var(--ink-secondary)] tabular-nums">
              {progress.earnedBadgeIds.length} / {BADGE_DEFINITIONS.length}
            </span>
            <button
              type="button"
              onClick={() => setShowAllBadges((v) => !v)}
              className="btn-ghost !min-h-[34px] !text-[length:var(--text-xs)] text-[var(--accent-text)] font-semibold"
            >
              {showAllBadges ? 'Show fewer' : `Show all ${BADGE_DEFINITIONS.length}`}
            </button>
          </div>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(showAllBadges ? BADGE_DEFINITIONS : BADGE_DEFINITIONS.slice(0, 4)).map((badge) => {
            const earned = progress.earnedBadgeIds.includes(badge.id);
            const bp = getBadgeProgress(badge.id, progress, LESSON_TRACK_MAP);
            const pct = Math.min(100, Math.round((bp.current / Math.max(1, bp.target)) * 100));

            return (
              <TiltBadgeCard
                key={badge.id}
                badge={badge}
                earned={earned}
                progressLabel={bp.label}
                progressPct={pct}
                reducedMotion={reducedMotion}
              />
            );
          })}
        </ul>
      </section>

      {/* ROW 4: Recent Judge Submissions + Sleeping Mascot Empty State */}
      <section
        aria-labelledby="submissions-heading"
        className="surface-flat rounded-[var(--radius-card)] p-6 space-y-4"
      >
        <h2 id="submissions-heading" className="type-h2">
          <span className="syn-type">submissions</span>
          <span className="syn-op">.</span>
          <span className="syn-fn">recent</span>
          <span className="syn-op">()</span>
        </h2>

        {progress.submissions.length === 0 ? (
          <div className="rounded-[var(--radius-inner)] bg-[var(--surface-well)] border border-[var(--border-subtle)] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <PointerMascot name="j" state="sleep" size={48} />
              <p className="text-[length:var(--text-sm)] font-medium text-[var(--ink-secondary)]">
                Pointer <code className="font-mono font-bold text-[var(--ink-primary)]">j</code> is napping. Pass your first problem to wake it up!
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('judge')}
              className="btn-primary !min-h-[40px] !text-[length:var(--text-xs)] shrink-0"
            >
              <Code2 className="w-4 h-4" aria-hidden="true" />
              Open Practice
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[length:var(--text-xs)] font-mono">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[var(--ink-muted)]">
                  <th scope="col" className="py-2 pr-3">Problem</th>
                  <th scope="col" className="py-2 pr-3">Lang</th>
                  <th scope="col" className="py-2 pr-3">Verdict</th>
                  <th scope="col" className="py-2 text-right">Runtime</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {progress.submissions.slice(0, 8).map((sub) => (
                  <tr key={sub.id}>
                    <td className="py-2.5 pr-3 font-sans font-medium text-[var(--ink-primary)]">
                      {sub.problemTitle}
                    </td>
                    <td className="py-2.5 pr-3 uppercase text-[var(--ink-muted)]">{sub.language}</td>
                    <td
                      className={`py-2.5 pr-3 font-semibold ${
                        sub.verdict === 'Accepted'
                          ? 'text-[var(--status-success-text)]'
                          : 'text-[var(--status-danger-text)]'
                      }`}
                    >
                      {sub.verdict} ({sub.passedCount}/{sub.totalCount})
                    </td>
                    <td className="py-2.5 text-right tabular-nums text-[var(--ink-muted)]">
                      {sub.runtimeMs} ms
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Collapsible Data Privacy & Account Erasure Disclosure */}
      <details className="axiom-surface-recessed rounded-[var(--radius-card)] p-5">
        <summary className="cursor-pointer select-none flex items-center justify-between gap-3 text-[length:var(--text-sm)] font-semibold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]">
          <span className="inline-flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[var(--ink-muted)]" aria-hidden="true" />
            <span>
              <span className="syn-kw">account</span>
              <span className="syn-op">.</span>
              <span className="syn-fn">privacy</span>
              <span className="syn-op">()</span>
            </span>
          </span>
          <span className="text-[length:var(--text-xs)] font-mono text-[var(--ink-muted)]">
            {user ? 'Cloud & local data' : 'Local browser data'}
          </span>
        </summary>

        <div className="mt-4 pt-4 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <p className="text-[length:var(--text-xs)] text-[var(--ink-muted)] max-w-[65ch]">
            {user
              ? 'Permanently delete your cloud progress, memory review schedules, submission history, and local cache.'
              : 'Reset your local browser progress, streaks, and memory review schedules.'}
          </p>

          {!confirmDeleteStep ? (
            <button
              type="button"
              onClick={() => setConfirmDeleteStep(true)}
              className="btn-secondary !text-[var(--status-danger-text)] !border-[var(--status-danger-text)] shrink-0"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              {user ? 'Delete Account Data' : 'Reset Local Data'}
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="min-h-[40px] px-4 rounded-[var(--radius-control)] bg-[var(--status-danger-fill)] text-[var(--ink-on-danger)] text-[length:var(--text-xs)] font-semibold"
              >
                {deleting ? 'Erasing...' : 'Confirm Erase'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteStep(false)}
                className="btn-ghost !text-[length:var(--text-xs)]"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </details>
    </main>
  );
};
