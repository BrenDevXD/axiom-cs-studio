import type { DailyPace, StudioPreferences, StudyGoal, TrackId } from '../types';

const PREFS_STORAGE_KEY = 'axiom.preferences.v1';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function dailyXpGoalForPace(pace: DailyPace): number {
  if (pace === 'casual') return 50;
  if (pace === 'intense') return 200;
  return 100;
}

export function recommendedTrackForGoal(goal: StudyGoal): TrackId {
  switch (goal) {
    case 'systems':
      return 'c';
    case 'exploring':
      return 'python';
    case 'exams':
    case 'interviews':
    default:
      return 'dsa';
  }
}

export function createDefaultPreferences(): StudioPreferences {
  return {
    soundEffects: 'off', // Never startle someone in a quiet room
    haptics: 'on',
    celebrations: prefersReducedMotion() ? 'subtle' : 'full',
    onboardingCompleted: false,
    studyGoal: 'interviews',
    dailyPace: 'steady',
    dailyXpGoal: 100,
    signInPromptDismissedAtLessons: null,
  };
}

export function loadPreferences(): StudioPreferences {
  const defaults = createDefaultPreferences();
  if (typeof window === 'undefined') return defaults;
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<StudioPreferences>;
    return {
      ...defaults,
      ...parsed,
      celebrations:
        prefersReducedMotion() && parsed.celebrations === 'full'
          ? 'subtle'
          : parsed.celebrations ?? defaults.celebrations,
    };
  } catch {
    return defaults;
  }
}

export function savePreferences(prefs: StudioPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage quota errors
  }
}

export function triggerHaptic(pattern: number | number[], enabled: boolean): void {
  if (!enabled || typeof navigator === 'undefined') return;
  if (typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // ignore unsupported browsers
    }
  }
}
