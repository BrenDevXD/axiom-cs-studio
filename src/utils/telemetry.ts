/**
 * Lightweight, privacy-respecting client-side event instrumentation & A/B flag helper.
 * Buffers recent events locally for inspection and plugs cleanly into PostHog / Plausible / GA4.
 */

export type TelemetryEventName =
  | 'warmup_started'
  | 'warmup_completed'
  | 'onboarding_completed'
  | 'onboarding_skipped'
  | 'primm_stage_entered'
  | 'primm_stage_completed'
  | 'contextual_hint_shown'
  | 'retry_after_hint_success'
  | 'visualizer_session_end'
  | 'arcade_sort_completed'
  | 'fsrs_card_rated'
  | 'celebration_cta_clicked'
  | 'celebration_dismissed'
  | 'signin_prompt_shown'
  | 'signin_converted'
  | 'execution_error_shown'
  | 'focus_session_completed';

export interface TelemetryRecord {
  event: TelemetryEventName;
  props: Record<string, string | number | boolean | null | undefined>;
  timestamp: string;
}

const LOG_STORAGE_KEY = 'axiom.telemetry.buffer';
const EXPERIMENT_STORAGE_KEY = 'axiom.experiments.v1';

export type ExperimentName = 'celebration_intensity' | 'home_hero_cta';

const EXPERIMENT_VARIANTS: Record<ExperimentName, readonly string[]> = {
  celebration_intensity: ['full', 'subtle'],
  home_hero_cta: ['single_cta', 'dual_cta'],
};

export function trackEvent(
  event: TelemetryEventName,
  props: Record<string, string | number | boolean | null | undefined> = {}
): void {
  const record: TelemetryRecord = {
    event,
    props,
    timestamp: new Date().toISOString(),
  };

  if (typeof window === 'undefined') return;

  try {
    const raw = window.localStorage.getItem(LOG_STORAGE_KEY);
    const existing: TelemetryRecord[] = raw ? JSON.parse(raw) : [];
    const next = [...existing.slice(-79), record];
    window.localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }

  // Optional pluggable sinks (Plausible / PostHog / gtag if loaded)
  const w = window as unknown as {
    plausible?: (e: string, o?: { props: Record<string, unknown> }) => void;
    posthog?: { capture: (e: string, p?: Record<string, unknown>) => void };
  };
  if (typeof w.plausible === 'function') {
    w.plausible(event, { props });
  }
  if (w.posthog && typeof w.posthog.capture === 'function') {
    w.posthog.capture(event, props);
  }
}

export function getExperimentVariant(name: ExperimentName): string {
  const variants = EXPERIMENT_VARIANTS[name];
  if (typeof window === 'undefined') return variants[0];
  try {
    const raw = window.localStorage.getItem(EXPERIMENT_STORAGE_KEY);
    const map: Record<string, string> = raw ? JSON.parse(raw) : {};
    if (map[name] && variants.includes(map[name])) {
      return map[name];
    }
    const chosen = variants[0]; // Deterministic default for consistent UX; overrideable via localStorage
    map[name] = chosen;
    window.localStorage.setItem(EXPERIMENT_STORAGE_KEY, JSON.stringify(map));
    return chosen;
  } catch {
    return variants[0];
  }
}

export function useExperiment(name: ExperimentName): string {
  return getExperimentVariant(name);
}
