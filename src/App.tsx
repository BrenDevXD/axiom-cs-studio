import React, { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { AppShell } from './components/AppShell';
import { CommandPalette } from './components/CommandPalette';
import { CurriculumView } from './components/CurriculumView';
import { DashboardView } from './components/DashboardView';
import { HomeView } from './components/HomeView';
import { OnlineJudgeView } from './components/OnlineJudgeView';
import { VisualizerView } from './components/VisualizerView';
import { RpgCompanion } from './components/ui/RpgCompanion';
import { GoalOnboardingModal } from './components/ui/TactilePrimitives';
import {
  CelebrationModal,
  ToastViewport,
  XpFlyoutLayer,
} from './components/ui/ToastAndCelebration';
import { LESSON_TRACK_MAP } from './data/curriculum';
import {
  BADGE_DEFINITIONS,
  computeIdempotentReviewXp,
  createInitialProgress,
  evaluateEarnedBadges,
  getTodayIsoDate,
  recordDailyActivity,
  scheduleFsrs6Review,
  updateStreakForActivity,
} from './engine/masteryEngine';
import {
  auth,
  deleteUserCloudAccount,
  loadCloudProgress,
  recordCloudSubmission,
  saveCloudProgress,
  signInWithGoogle,
  signOutAccount,
} from './lib/firebase';
import type {
  AppTab,
  CelebrationPayload,
  DailyPace,
  FsrsRating,
  JudgeProblem,
  JudgeRunResponse,
  LanguageId,
  Lesson,
  ResolvedTheme,
  StudioPreferences,
  StudyGoal,
  SubmissionRecord,
  ThemeMode,
  ToastItem,
  TrackId,
  UserProgress,
  VisualizerId,
  XpFlyoutEvent,
} from './types';
import {
  dailyXpGoalForPace,
  loadPreferences,
  savePreferences,
} from './utils/preferences';
import { soundEngine } from './utils/soundEngine';
import { trackEvent } from './utils/telemetry';
import { navigateWithTransition } from './utils/viewTransition';

const LOCAL_STORAGE_KEY = 'axiom_progress_v1';
const THEME_STORAGE_KEY = 'axiom.theme';

const VALID_TRACKS: TrackId[] = ['dsa', 'c', 'csharp', 'python'];
const VALID_VISUALIZERS: VisualizerId[] = [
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
];

function parseRouteFromUrl(pathname: string): {
  tab: AppTab;
  trackId?: TrackId;
  lessonId?: string | null;
  visualizerId?: VisualizerId;
  problemId?: string | null;
} {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const parts = clean.split('/').filter(Boolean);

  if (parts.length === 0) return { tab: 'home' };
  if (parts[0] === 'learn') {
    const track = VALID_TRACKS.includes(parts[1] as TrackId) ? (parts[1] as TrackId) : undefined;
    const lesson = parts[2] ?? null;
    return { tab: 'curriculum', trackId: track, lessonId: lesson };
  }
  if (parts[0] === 'visualizer') {
    const viz = VALID_VISUALIZERS.includes(parts[1] as VisualizerId)
      ? (parts[1] as VisualizerId)
      : undefined;
    return { tab: 'visualizer', visualizerId: viz };
  }
  if (parts[0] === 'judge') {
    return { tab: 'judge', problemId: parts[1] ?? null };
  }
  if (parts[0] === 'dashboard') {
    return { tab: 'dashboard' };
  }
  return { tab: 'home' };
}

function buildUrlForRoute(
  tab: AppTab,
  opts?: { trackId?: TrackId; lessonId?: string | null; visualizerId?: VisualizerId; problemId?: string | null }
): string {
  if (tab === 'home') return '/';
  if (tab === 'curriculum') {
    if (opts?.trackId && opts?.lessonId) return `/learn/${opts.trackId}/${opts.lessonId}`;
    if (opts?.trackId) return `/learn/${opts.trackId}`;
    return '/learn';
  }
  if (tab === 'visualizer') {
    return opts?.visualizerId ? `/visualizer/${opts.visualizerId}` : '/visualizer';
  }
  if (tab === 'judge') {
    return opts?.problemId ? `/judge/${opts.problemId}` : '/judge';
  }
  return '/dashboard';
}

function resolveSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'light';
  const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const hc = window.matchMedia('(prefers-contrast: more)').matches;
  if (hc) return dark ? 'hc-dark' : 'hc-light';
  return dark ? 'dark' : 'light';
}

function loadInitialThemeMode(): ThemeMode {
  if (typeof window === 'undefined') return 'system';
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (
      stored === 'dark' ||
      stored === 'light' ||
      stored === 'hc-dark' ||
      stored === 'hc-light' ||
      stored === 'system'
    ) {
      return stored;
    }
  } catch {
    // ignore
  }
  return 'system';
}

function loadLocalProgress(): UserProgress {
  const base = createInitialProgress();
  if (typeof window === 'undefined') return base;
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return base;
    const p = parsed as Record<string, unknown>;
    const strArr = (val: unknown, fallback: string[]) =>
      Array.isArray(val) ? val.filter((x): x is string => typeof x === 'string') : fallback;
    const numVal = (val: unknown, fallback: number, min = 0) =>
      typeof val === 'number' && Number.isFinite(val) ? Math.max(min, val) : fallback;
    const plainObj = (val: unknown): Record<string, unknown> | null =>
      val && typeof val === 'object' && !Array.isArray(val) ? (val as Record<string, unknown>) : null;

    return {
      ...base,
      xp: numVal(p.xp, base.xp),
      currentStreak: numVal(p.currentStreak, base.currentStreak),
      longestStreak: numVal(p.longestStreak, base.longestStreak),
      lastActiveDate: typeof p.lastActiveDate === 'string' ? p.lastActiveDate : base.lastActiveDate,
      activeDates: strArr(p.activeDates, base.activeDates),
      streakFreezes: numVal(p.streakFreezes, base.streakFreezes),
      frozenDates: strArr(p.frozenDates, base.frozenDates),
      completedLessonIds: strArr(p.completedLessonIds, base.completedLessonIds),
      solvedProblemIds: strArr(p.solvedProblemIds, base.solvedProblemIds),
      exploredVisualizers: strArr(p.exploredVisualizers, base.exploredVisualizers).filter(
        (v): v is VisualizerId => VALID_VISUALIZERS.includes(v as VisualizerId)
      ),
      earnedBadgeIds: strArr(p.earnedBadgeIds, base.earnedBadgeIds),
      solvedLanguagesByProblem:
        (plainObj(p.solvedLanguagesByProblem) as UserProgress['solvedLanguagesByProblem']) ??
        base.solvedLanguagesByProblem,
      reviewSchedules:
        (plainObj(p.reviewSchedules) as UserProgress['reviewSchedules']) ?? base.reviewSchedules,
      activityByDate:
        (plainObj(p.activityByDate) as UserProgress['activityByDate']) ?? base.activityByDate,
      submissions: Array.isArray(p.submissions)
        ? (p.submissions as UserProgress['submissions'])
        : base.submissions,
      completedFocusSessions: numVal(p.completedFocusSessions, base.completedFocusSessions),
      lastVisitedTrackId:
        typeof p.lastVisitedTrackId === 'string' && VALID_TRACKS.includes(p.lastVisitedTrackId as TrackId)
          ? (p.lastVisitedTrackId as TrackId)
          : base.lastVisitedTrackId,
      lastVisitedLessonId:
        typeof p.lastVisitedLessonId === 'string' ? p.lastVisitedLessonId : base.lastVisitedLessonId,
    };
  } catch {
    return base;
  }
}

function mergeProgress(local: UserProgress, cloud: Partial<UserProgress>): UserProgress {
  const completedLessonIds = Array.from(
    new Set([...(cloud.completedLessonIds ?? []), ...local.completedLessonIds])
  );
  const solvedProblemIds = Array.from(
    new Set([...(cloud.solvedProblemIds ?? []), ...local.solvedProblemIds])
  );
  const exploredVisualizers = Array.from(
    new Set([...(cloud.exploredVisualizers ?? []), ...local.exploredVisualizers])
  );
  const activeDates = Array.from(
    new Set([...(cloud.activeDates ?? []), ...local.activeDates])
  )
    .sort()
    .slice(-90);
  const frozenDates = Array.from(
    new Set([...(cloud.frozenDates ?? []), ...local.frozenDates])
  )
    .sort()
    .slice(-30);

  const solvedLanguagesByProblem: Record<string, LanguageId[]> = {
    ...(cloud.solvedLanguagesByProblem ?? {}),
  };
  for (const [pid, langs] of Object.entries(local.solvedLanguagesByProblem)) {
    solvedLanguagesByProblem[pid] = Array.from(
      new Set([...(solvedLanguagesByProblem[pid] ?? []), ...langs])
    );
  }

  const reviewSchedules = {
    ...(cloud.reviewSchedules ?? {}),
    ...local.reviewSchedules,
  };

  const subById = new Map<string, SubmissionRecord>();
  for (const s of [...(cloud.submissions ?? []), ...local.submissions]) {
    subById.set(s.id, s);
  }
  const submissions = Array.from(subById.values())
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 30);

  const merged: UserProgress = {
    ...createInitialProgress(),
    xp: Math.max(cloud.xp ?? 0, local.xp),
    currentStreak: Math.max(cloud.currentStreak ?? 0, local.currentStreak),
    longestStreak: Math.max(cloud.longestStreak ?? 0, local.longestStreak),
    lastActiveDate:
      (cloud.lastActiveDate ?? '') > (local.lastActiveDate ?? '')
        ? (cloud.lastActiveDate ?? null)
        : (local.lastActiveDate ?? null),
    activeDates,
    streakFreezes: Math.max(cloud.streakFreezes ?? 1, local.streakFreezes),
    frozenDates,
    activityByDate: {
      ...(cloud.activityByDate ?? {}),
      ...(local.activityByDate ?? {}),
    },
    completedFocusSessions: Math.max(
      cloud.completedFocusSessions ?? 0,
      local.completedFocusSessions ?? 0
    ),
    lastVisitedLessonId: local.lastVisitedLessonId ?? cloud.lastVisitedLessonId ?? null,
    lastVisitedTrackId: local.lastVisitedTrackId ?? cloud.lastVisitedTrackId ?? 'dsa',
    completedLessonIds,
    solvedProblemIds,
    solvedLanguagesByProblem,
    exploredVisualizers,
    earnedBadgeIds: Array.from(
      new Set([...(cloud.earnedBadgeIds ?? []), ...local.earnedBadgeIds])
    ),
    submissions,
    reviewSchedules,
  };

  merged.earnedBadgeIds = evaluateEarnedBadges(merged, LESSON_TRACK_MAP);
  return merged;
}

export default function App() {
  const initialRoute = parseRouteFromUrl(
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  const [activeTab, setActiveTab] = useState<AppTab>(initialRoute.tab);
  const [selectedTrack, setSelectedTrack] = useState<TrackId>(initialRoute.trackId ?? 'dsa');
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(
    initialRoute.lessonId ?? null
  );
  const [activeVisualizer, setActiveVisualizer] = useState<VisualizerId>(
    initialRoute.visualizerId ?? 'quicksort'
  );
  const [judgeProblemId, setJudgeProblemId] = useState<string | null>(
    initialRoute.problemId ?? null
  );
  const [cmdKOpen, setCmdKOpen] = useState(false);
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  const [themeMode, setThemeMode] = useState<ThemeMode>(() => loadInitialThemeMode());
  const [resolvedThemeState, setResolvedThemeState] = useState<ResolvedTheme>(() => {
    const initial = loadInitialThemeMode();
    return initial === 'system' ? resolveSystemTheme() : initial;
  });
  const rpgScrollTimerRef = useRef<number | null>(null);
  const [preferences, setPreferences] = useState<StudioPreferences>(() => loadPreferences());
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  // Separate notification systems: non-obscuring System Toasts + dedicated Celebration Portal + XP Flyouts
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [celebration, setCelebration] = useState<CelebrationPayload | null>(null);
  const [xpFlyouts, setXpFlyouts] = useState<XpFlyoutEvent[]>([]);

  const [progress, setProgress] = useState<UserProgress>(() => loadLocalProgress());
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const prefsRef = useRef(preferences);
  prefsRef.current = preferences;

  const pushToast = useCallback(
    (message: string, tone: ToastItem['tone'] = 'info') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const spawnXpFlyout = useCallback((amount: number, fromX: number, fromY: number) => {
    if (amount <= 0) return;
    const id = `xp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setXpFlyouts((prev) => [...prev, { id, amount, fromX, fromY }]);
    soundEngine.play('xpTick');
  }, []);

  const updatePreferences = useCallback((patch: Partial<StudioPreferences>) => {
    setPreferences((prev) => {
      const next = { ...prev, ...patch };
      savePreferences(next);
      return next;
    });
  }, []);

  // Keep soundEngine synchronized with preferences & clean up scroll timer on unmount
  useEffect(() => {
    soundEngine.setEnabled(preferences.soundEffects === 'on');
  }, [preferences.soundEffects]);

  useEffect(() => {
    return () => {
      if (rpgScrollTimerRef.current) window.clearTimeout(rpgScrollTimerRef.current);
    };
  }, []);

  // Apply 5-mode theme cleanly and listen for OS preference changes when mode === 'system'
  useEffect(() => {
    const applyTheme = () => {
      const resolved: ResolvedTheme =
        themeMode === 'system' ? resolveSystemTheme() : themeMode;
      setResolvedThemeState(resolved);
      document.documentElement.dataset.theme = resolved;
      document.documentElement.style.colorScheme = resolved.includes('light') ? 'light' : 'dark';
    };

    applyTheme();
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, themeMode);
    } catch {
      // ignore
    }

    if (themeMode !== 'system') return;
    const mqDark = window.matchMedia('(prefers-color-scheme: dark)');
    const mqHc = window.matchMedia('(prefers-contrast: more)');
    mqDark.addEventListener('change', applyTheme);
    mqHc.addEventListener('change', applyTheme);
    return () => {
      mqDark.removeEventListener('change', applyTheme);
      mqHc.removeEventListener('change', applyTheme);
    };
  }, [themeMode]);

  // Browser Back/Forward synchronization
  useEffect(() => {
    const onPopState = () => {
      const parsed = parseRouteFromUrl(window.location.pathname);
      setActiveTab(parsed.tab);
      if (parsed.trackId) setSelectedTrack(parsed.trackId);
      if (parsed.lessonId !== undefined) setSelectedLessonId(parsed.lessonId);
      if (parsed.visualizerId) setActiveVisualizer(parsed.visualizerId);
      if (parsed.problemId !== undefined) setJudgeProblemId(parsed.problemId);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdKOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, []);

  // Persist local cache whenever progress updates
  useEffect(() => {
    try {
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore
    }
  }, [progress]);

  // Firebase Auth listener + initial cloud sync
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthLoading(false);

      if (nextUser) {
        setSyncing(true);
        try {
          const cloud = await loadCloudProgress(nextUser);
          if (cloud) {
            const merged = mergeProgress(progressRef.current, cloud);
            setProgress(merged);
            await saveCloudProgress(nextUser, merged);
          } else {
            await saveCloudProgress(nextUser, progressRef.current);
          }
        } catch (err) {
          console.error('Cloud sync failed:', err instanceof Error ? err.message : 'Unknown error');
        } finally {
          setSyncing(false);
        }
      }
    });
    return unsubscribe;
  }, []);

  const shouldShowPeakSignIn = useCallback(
    (nextProgress: UserProgress): boolean => {
      if (user) return false;
      const dismissedAt = prefsRef.current.signInPromptDismissedAtLessons;
      if (dismissedAt !== null && nextProgress.completedLessonIds.length < dismissedAt + 3) {
        return false;
      }
      return true;
    },
    [user]
  );

  const commitProgressUpdate = useCallback(
    (
      computeNext: (prev: UserProgress) => {
        next: UserProgress;
        toast?: string;
        toastTone?: ToastItem['tone'];
        lessonCelebration?: Omit<CelebrationPayload, 'badgeIds' | 'showSignInPrompt'>;
      },
      submissionToLog?: SubmissionRecord
    ) => {
      const prev = progressRef.current;
      const { next: draft, toast, toastTone, lessonCelebration } = computeNext(prev);
      const evaluatedBadges = evaluateEarnedBadges(draft, LESSON_TRACK_MAP);
      const newlyEarned = evaluatedBadges.filter((id) => !prev.earnedBadgeIds.includes(id));

      const finalProgress: UserProgress = {
        ...draft,
        earnedBadgeIds: evaluatedBadges,
      };

      setProgress(finalProgress);

      const showSignIn =
        (Boolean(lessonCelebration) || newlyEarned.length > 0) &&
        shouldShowPeakSignIn(finalProgress);

      if (showSignIn) {
        trackEvent('signin_prompt_shown', { source: 'first_badge' });
      }

      // Unified Peak-End Celebration Modal (combines lesson + badge cleanly, zero competing popups)
      if (lessonCelebration) {
        soundEngine.play('fanfare');
        setCelebration({
          ...lessonCelebration,
          kind: newlyEarned.length > 0 ? 'combined' : 'lesson',
          badgeIds: newlyEarned,
          streakDays: finalProgress.currentStreak,
          showSignInPrompt: showSignIn,
        });
      } else if (newlyEarned.length > 0) {
        const firstBadge = BADGE_DEFINITIONS.find((b) => b.id === newlyEarned[0]);
        if (firstBadge) {
          soundEngine.play('fanfare');
          setCelebration({
            kind: 'badge',
            title: `Badge Unlocked: ${firstBadge.title}`,
            subtitle: firstBadge.description,
            badgeIds: newlyEarned,
            streakDays: finalProgress.currentStreak,
            primaryActionLabel: 'Awesome',
            showSignInPrompt: showSignIn,
          });
        }
      } else if (toast) {
        pushToast(toast, toastTone ?? 'info');
      }

      if (user) {
        setSyncing(true);
        void saveCloudProgress(user, finalProgress)
          .then(() => (submissionToLog ? recordCloudSubmission(user, submissionToLog) : undefined))
          .catch((err) =>
            console.error('Cloud sync error:', err instanceof Error ? err.message : 'Unknown error')
          )
          .finally(() => setSyncing(false));
      }
    },
    [pushToast, shouldShowPeakSignIn, user]
  );

  const pushRoute = useCallback(
    (
      tab: AppTab,
      opts?: { trackId?: TrackId; lessonId?: string | null; visualizerId?: VisualizerId; problemId?: string | null }
    ) => {
      const nextUrl = buildUrlForRoute(tab, opts);
      if (window.location.pathname !== nextUrl) {
        window.history.pushState(null, '', nextUrl);
      }
    },
    []
  );

  const handleSignIn = async () => {
    setAuthLoading(true);
    try {
      await signInWithGoogle();
      trackEvent('signin_converted', { source: 'sidebar' });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in could not be completed.';
      if (!msg.includes('popup-closed-by-user')) {
        pushToast('Sign-in was cancelled. Your local progress is safe and uninterrupted.', 'warning');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOutAccount();
    pushToast('Signed out. Local progress remains available in this browser.', 'info');
  };

  const handleDeleteAccountData = async () => {
    if (user) {
      await deleteUserCloudAccount(user);
    }
    const fresh = createInitialProgress();
    setProgress(fresh);
    try {
      window.localStorage.removeItem(LOCAL_STORAGE_KEY);
    } catch {
      // ignore
    }
    pushToast('All learner data and submission history have been permanently erased.', 'info');
  };

  const handleNavigate = useCallback(
    (tab: AppTab, opts?: { trackId?: TrackId; lessonId?: string }) => {
      const nextTrack = opts?.trackId ?? selectedTrack;
      const nextLesson = opts?.lessonId ?? (opts?.trackId ? null : selectedLessonId);

      navigateWithTransition(() => {
        if (opts?.trackId) setSelectedTrack(opts.trackId);
        if (opts?.lessonId) setSelectedLessonId(opts.lessonId);
        else if (opts?.trackId) setSelectedLessonId(null);
        setActiveTab(tab);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      });

      pushRoute(tab, {
        trackId: tab === 'curriculum' ? nextTrack : undefined,
        lessonId: tab === 'curriculum' ? nextLesson : undefined,
        visualizerId: tab === 'visualizer' ? activeVisualizer : undefined,
        problemId: tab === 'judge' ? judgeProblemId : undefined,
      });
    },
    [activeVisualizer, judgeProblemId, pushRoute, selectedLessonId, selectedTrack]
  );

  const handleOpenVisualizer = useCallback(
    (id: VisualizerId) => {
      navigateWithTransition(() => {
        setActiveVisualizer(id);
        setActiveTab('visualizer');
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      });
      pushRoute('visualizer', { visualizerId: id });
    },
    [pushRoute]
  );

  const handleOpenProblem = useCallback(
    (problemId: string) => {
      navigateWithTransition(() => {
        setJudgeProblemId(problemId);
        setActiveTab('judge');
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      });
      pushRoute('judge', { problemId });
    },
    [pushRoute]
  );

  const handleSelectProblemSlug = useCallback(
    (pid: string) => {
      setJudgeProblemId(pid);
      if (activeTab === 'judge') {
        pushRoute('judge', { problemId: pid });
      }
    },
    [activeTab, pushRoute]
  );

  const handleAwardBonusXp = useCallback(
    (amount: number, fromX: number, fromY: number) => {
      if (amount <= 0) return;
      spawnXpFlyout(amount, fromX, fromY);
      const today = getTodayIsoDate();
      commitProgressUpdate((prev) => {
        const streak = updateStreakForActivity(prev, today);
        return {
          next: {
            ...prev,
            ...streak,
            xp: prev.xp + amount,
            activityByDate: recordDailyActivity(prev.activityByDate, today, { xp: amount }),
          },
        };
      });
    },
    [commitProgressUpdate, spawnXpFlyout]
  );

  const handleLessonVisited = useCallback((trackId: TrackId, lessonId: string) => {
    setProgress((prev) => {
      if (prev.lastVisitedLessonId === lessonId && prev.lastVisitedTrackId === trackId) {
        return prev;
      }
      return {
        ...prev,
        lastVisitedTrackId: trackId,
        lastVisitedLessonId: lessonId,
      };
    });
  }, []);

  const handleCompleteLesson = (
    lesson: Lesson,
    meta: { predictionAccuracyPct: number; nextLesson?: Lesson }
  ) => {
    const today = getTodayIsoDate();
    commitProgressUpdate((prev) => {
      const alreadyDone = prev.completedLessonIds.includes(lesson.id);
      const streak = updateStreakForActivity(prev, today);
      const xpGain = alreadyDone ? 0 : lesson.xp;

      return {
        next: {
          ...prev,
          ...streak,
          xp: prev.xp + xpGain,
          activityByDate: recordDailyActivity(prev.activityByDate, today, {
            xp: xpGain,
            lessons: alreadyDone ? 0 : 1,
          }),
          completedLessonIds: alreadyDone
            ? prev.completedLessonIds
            : [...prev.completedLessonIds, lesson.id],
        },
        lessonCelebration: {
          kind: 'lesson',
          title: 'Lesson Mastered!',
          subtitle: lesson.title,
          xpEarned: xpGain || lesson.xp,
          predictionAccuracyPct: meta.predictionAccuracyPct,
          primaryActionLabel: meta.nextLesson
            ? `Continue to ${meta.nextLesson.title}`
            : lesson.linkedProblemId
              ? 'Try Linked Judge Problem'
              : 'Back to Dashboard',
          onPrimaryAction: () => {
            if (meta.nextLesson) {
              handleNavigate('curriculum', {
                trackId: meta.nextLesson.trackId,
                lessonId: meta.nextLesson.id,
              });
            } else if (lesson.linkedProblemId) {
              handleOpenProblem(lesson.linkedProblemId);
            } else {
              handleNavigate('dashboard');
            }
          },
          secondaryActionLabel: 'Back to Skill Map',
          onSecondaryAction: () => handleNavigate('home'),
        },
      };
    });
  };

  const handleExploredVisualizer = useCallback(
    (id: VisualizerId) => {
      if (progressRef.current.exploredVisualizers.includes(id)) return;
      commitProgressUpdate((prev) => ({
        next: {
          ...prev,
          exploredVisualizers: prev.exploredVisualizers.includes(id)
            ? prev.exploredVisualizers
            : [...prev.exploredVisualizers, id],
        },
      }));
    },
    [commitProgressUpdate]
  );

  const handleSubmissionComplete = (
    problem: JudgeProblem,
    language: LanguageId,
    response: JudgeRunResponse,
    bonusXp: number
  ) => {
    const today = getTodayIsoDate();
    const record: SubmissionRecord = {
      id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      problemId: problem.id,
      problemTitle: problem.title,
      topicId: problem.topicId,
      language,
      verdict: response.verdict,
      passedCount: response.passedCount,
      totalCount: response.totalCount,
      runtimeMs: response.runtimeMs,
      createdAt: new Date().toISOString(),
    };

    const accepted = response.verdict === 'Accepted';
    const alreadySolved = progressRef.current.solvedProblemIds.includes(problem.id);
    const totalXpGain = accepted && !alreadySolved ? problem.xp + bonusXp : 0;

    if (totalXpGain > 0) {
      spawnXpFlyout(totalXpGain, window.innerWidth * 0.65, 320);
    }

    commitProgressUpdate((prev) => {
      const streak = accepted ? updateStreakForActivity(prev, today) : prev;
      const existingLangs = prev.solvedLanguagesByProblem[problem.id] ?? [];
      const nextLangs =
        accepted && !existingLangs.includes(language)
          ? [...existingLangs, language]
          : existingLangs;

      return {
        next: {
          ...prev,
          currentStreak: streak.currentStreak,
          longestStreak: streak.longestStreak,
          lastActiveDate: streak.lastActiveDate,
          activeDates: streak.activeDates,
          streakFreezes: streak.streakFreezes,
          frozenDates: streak.frozenDates,
          xp: prev.xp + totalXpGain,
          activityByDate: recordDailyActivity(prev.activityByDate, today, {
            xp: totalXpGain,
            problems: accepted && !alreadySolved ? 1 : 0,
          }),
          solvedProblemIds:
            accepted && !alreadySolved
              ? [...prev.solvedProblemIds, problem.id]
              : prev.solvedProblemIds,
          solvedLanguagesByProblem: {
            ...prev.solvedLanguagesByProblem,
            [problem.id]: nextLangs,
          },
          submissions: [record, ...prev.submissions].slice(0, 30),
        },
        toast:
          totalXpGain > 0
            ? `Accepted on "${problem.title}" (+${totalXpGain} XP)`
            : undefined,
        toastTone: 'success',
      };
    }, record);
  };

  const handleReviewAnswer = (
    cardId: string,
    rating: FsrsRating,
    coords?: { x: number; y: number }
  ) => {
    const today = getTodayIsoDate();
    const existing = progressRef.current.reviewSchedules[cardId];
    const bonusXp = computeIdempotentReviewXp(existing, rating, today);

    if (bonusXp > 0) {
      spawnXpFlyout(
        bonusXp,
        coords?.x ?? window.innerWidth / 2,
        coords?.y ?? 360
      );
    }

    commitProgressUpdate((prev) => {
      const prevSched = prev.reviewSchedules[cardId];
      const nextSched = scheduleFsrs6Review(prevSched, cardId, rating, today);
      const streak = updateStreakForActivity(prev, today);
      const xpGain = computeIdempotentReviewXp(prevSched, rating, today);
      return {
        next: {
          ...prev,
          ...streak,
          xp: prev.xp + xpGain,
          activityByDate: recordDailyActivity(prev.activityByDate, today, {
            xp: xpGain,
            reviews: 1,
          }),
          reviewSchedules: {
            ...prev.reviewSchedules,
            [cardId]: nextSched,
          },
        },
        toast:
          xpGain > 0
            ? `Next memory review in ${nextSched.intervalDays}d (+${xpGain} XP)`
            : `Updated memory interval: next review in ${nextSched.intervalDays}d`,
        toastTone: 'success',
      };
    });
  };

  const handleCompleteFocusSession = useCallback(
    (minutes: number) => {
      const today = getTodayIsoDate();
      spawnXpFlyout(25, window.innerWidth - 160, 64);
      soundEngine.play('fanfare');
      commitProgressUpdate((prev) => {
        const streak = updateStreakForActivity(prev, today);
        return {
          next: {
            ...prev,
            ...streak,
            xp: prev.xp + 25,
            completedFocusSessions: (prev.completedFocusSessions ?? 0) + 1,
            activityByDate: recordDailyActivity(prev.activityByDate, today, { xp: 25 }),
          },
          toast: `${minutes}-minute focus circuit complete! (+25 Focus XP)`,
          toastTone: 'success',
        };
      });
    },
    [commitProgressUpdate, spawnXpFlyout]
  );

  const handleSaveOnboarding = (goal: StudyGoal, pace: DailyPace) => {
    updatePreferences({
      onboardingCompleted: true,
      studyGoal: goal,
      dailyPace: pace,
      dailyXpGoal: dailyXpGoalForPace(pace),
    });
    pushToast('Study plan updated to match your goal.', 'success');
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <AppShell
        activeTab={activeTab}
        selectedTrack={selectedTrack}
        activeVisualizer={activeVisualizer}
        activeProblemId={judgeProblemId}
        onSelectTab={(tab) => handleNavigate(tab)}
        onNavigate={handleNavigate}
        onOpenVisualizer={handleOpenVisualizer}
        onOpenProblem={handleOpenProblem}
        user={user}
        authLoading={authLoading}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onOpenCommandPalette={() => setCmdKOpen(true)}
        themeMode={themeMode}
        onChangeTheme={setThemeMode}
        progress={progress}
        preferences={preferences}
        onUpdatePreferences={updatePreferences}
        onOpenOnboarding={() => setOnboardingOpen(true)}
        onCompleteFocusSession={handleCompleteFocusSession}
      >
        {activeTab === 'home' && (
          <HomeView
            progress={progress}
            preferences={preferences}
            onNavigate={handleNavigate}
            onOpenVisualizer={handleOpenVisualizer}
            onOpenProblem={handleOpenProblem}
            onAwardWarmupXp={handleAwardBonusXp}
            onOpenOnboarding={() => setOnboardingOpen(true)}
          />
        )}

        {activeTab === 'curriculum' && (
          <CurriculumView
            selectedTrack={selectedTrack}
            initialLessonId={selectedLessonId}
            onSelectTrack={(trackId) => {
              navigateWithTransition(() => {
                setSelectedTrack(trackId);
                setSelectedLessonId(null);
              });
              pushRoute('curriculum', { trackId });
            }}
            progress={progress}
            preferences={preferences}
            onCompleteLesson={handleCompleteLesson}
            onAwardStageXp={handleAwardBonusXp}
            onLessonVisited={handleLessonVisited}
            onOpenVisualizer={handleOpenVisualizer}
            onOpenProblem={handleOpenProblem}
          />
        )}

        {activeTab === 'visualizer' && (
          <VisualizerView
            activeVisualizer={activeVisualizer}
            preferences={preferences}
            onSelectVisualizer={(id) => {
              navigateWithTransition(() => setActiveVisualizer(id));
              pushRoute('visualizer', { visualizerId: id });
            }}
            onExploredVisualizer={handleExploredVisualizer}
            onAwardXp={handleAwardBonusXp}
          />
        )}

        {activeTab === 'judge' && (
          <OnlineJudgeView
            initialProblemId={judgeProblemId}
            progress={progress}
            preferences={preferences}
            onSubmissionComplete={handleSubmissionComplete}
            onOpenVisualizer={handleOpenVisualizer}
            onSelectProblemSlug={handleSelectProblemSlug}
          />
        )}

        {activeTab === 'dashboard' && (
          <DashboardView
            user={user}
            progress={progress}
            preferences={preferences}
            syncing={syncing}
            onSignIn={handleSignIn}
            onReviewAnswer={handleReviewAnswer}
            onNavigate={handleNavigate}
            onOpenProblem={handleOpenProblem}
            onOpenOnboarding={() => setOnboardingOpen(true)}
            onDeleteAccountData={handleDeleteAccountData}
          />
        )}
      </AppShell>

      {/* Non-Obscuring Bottom-Center Toast Viewport (WCAG 2.2 SC 2.4.11) */}
      <ToastViewport toasts={toasts} onDismiss={dismissToast} />

      {/* Flying XP Pills Layer */}
      <XpFlyoutLayer
        events={xpFlyouts}
        onDone={(id) => setXpFlyouts((prev) => prev.filter((e) => e.id !== id))}
      />

      {/* Dedicated Peak-End Celebration Portal */}
      <CelebrationModal
        payload={celebration}
        level={preferences.celebrations}
        onClose={() => setCelebration(null)}
        onSignIn={handleSignIn}
        onDismissSignInPrompt={() =>
          updatePreferences({
            signInPromptDismissedAtLessons: progress.completedLessonIds.length,
          })
        }
      />

      {/* Optional 30-Second Goal Onboarding Modal */}
      <GoalOnboardingModal
        open={onboardingOpen}
        initialGoal={preferences.studyGoal}
        initialPace={preferences.dailyPace}
        onComplete={handleSaveOnboarding}
        onClose={() => setOnboardingOpen(false)}
      />

      <CommandPalette
        open={cmdKOpen}
        activeTab={activeTab}
        onClose={() => setCmdKOpen(false)}
        onNavigateTab={handleNavigate}
        onOpenVisualizer={handleOpenVisualizer}
        onOpenProblem={handleOpenProblem}
      />

      {/* Interactive Global RPG Companion ("Byte" — Auto-Docks on Coding Tabs to Prevent Occlusion) */}
      <RpgCompanion
        activeTab={activeTab}
        progress={progress}
        preferences={preferences}
        resolvedTheme={resolvedThemeState}
        onToggleThemeSpell={() => {
          if (resolvedThemeState === 'hc-dark') setThemeMode('hc-light');
          else if (resolvedThemeState === 'hc-light') setThemeMode('hc-dark');
          else if (resolvedThemeState === 'dark') setThemeMode('light');
          else setThemeMode('dark');
        }}
        onEnterRpgWorld={() => {
          const scrollBehavior: ScrollBehavior =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
              ? 'auto'
              : 'smooth';
          if (rpgScrollTimerRef.current) window.clearTimeout(rpgScrollTimerRef.current);
          if (activeTab !== 'home') {
            handleNavigate('home');
            rpgScrollTimerRef.current = window.setTimeout(() => {
              document.getElementById('axiom-rpg-world')?.scrollIntoView({ behavior: scrollBehavior, block: 'center' });
            }, 220);
          } else {
            document.getElementById('axiom-rpg-world')?.scrollIntoView({ behavior: scrollBehavior, block: 'center' });
          }
        }}
        onOpenPractice={() => handleNavigate('judge')}
      />
    </>
  );
}
