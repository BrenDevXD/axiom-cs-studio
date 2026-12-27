import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Clock,
  Info,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import type { DailyPace, StudyGoal } from '../../types';
import { trackEvent } from '../../utils/telemetry';

/* ==========================================================================
   1. TACTILE OPTION CARD (Material 2 — Answer Choices with Keycap & Feedback)
   ========================================================================== */

interface TactileOptionProps {
  label: string;
  trailingBadge?: string;
  shortcut?: string;
  state: 'idle' | 'selected' | 'correct' | 'wrong';
  disabled?: boolean;
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
}

export const TactileOption: React.FC<TactileOptionProps> = ({
  label,
  trailingBadge,
  shortcut,
  state,
  disabled = false,
  onClick,
}) => {
  let stateClass =
    'bg-[var(--surface-card)] text-[var(--ink-primary)] hover:bg-[var(--surface-well)]';

  if (state === 'correct') {
    stateClass = 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-semibold anim-pop';
  } else if (state === 'wrong') {
    stateClass = 'bg-[var(--status-danger-tint)] !border-[var(--color-danger)] text-[var(--ink-primary)] anim-shake';
  } else if (state === 'selected') {
    stateClass = 'bg-[var(--track-tint,var(--accent-tint))] !border-[var(--track-accent,var(--accent-solid))] text-[var(--ink-primary)] font-medium';
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`surface-tactile w-full min-h-[44px] text-left px-3 py-2 rounded-[var(--radius-inner)] text-[12px] sm:text-[length:var(--text-sm)] flex items-center justify-between gap-2 disabled:opacity-95 ${stateClass}`}
    >
      <span className="flex items-center gap-2.5 min-w-0">
        {shortcut && (
          <kbd
            className={`w-6 h-6 rounded-[var(--radius-chip)] font-mono text-[11px] font-bold flex items-center justify-center shrink-0 border ${
              state === 'correct'
                ? 'bg-[var(--accent-on-solid)]/15 border-[var(--accent-on-solid)]/30 text-[var(--accent-on-solid)]'
                : 'bg-[var(--surface-well)] border-[var(--border-interactive)] text-[var(--ink-secondary)]'
            }`}
          >
            {shortcut}
          </kbd>
        )}
        <span className="leading-snug font-medium">{label}</span>
      </span>

      {trailingBadge && state !== 'correct' && (
        <span className="shrink-0 font-mono text-[11px] font-semibold px-2 py-0.5 rounded-[var(--radius-chip)] bg-[var(--surface-well)] border border-[var(--border-subtle)] text-[var(--ink-secondary)]">
          {trailingBadge}
        </span>
      )}

      {state === 'correct' && (
        <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M5 13l4 4L19 7"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="anim-check-draw"
          />
        </svg>
      )}
    </button>
  );
};

/* ==========================================================================
   2. ACCESSIBLE INFO CHIP (Plain-Language UI with Science in Tooltips)
   ========================================================================== */

interface InfoChipProps {
  label: string;
  explanation: string;
}

export const InfoChip: React.FC<InfoChipProps> = ({ label, explanation }) => {
  const [open, setOpen] = useState(false);

  return (
    <span
      className="relative inline-flex items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        aria-label={`${label}: ${explanation}`}
        aria-expanded={open}
        className="inline-flex items-center gap-1 min-h-[26px] px-2 rounded-full bg-[var(--surface-well)] border border-[var(--border-subtle)] text-[11px] font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:border-[var(--border-interactive)]"
      >
        <Info className="w-3 h-3 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </button>

      {open && (
        <span
          role="tooltip"
          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-60 p-2.5 rounded-[var(--radius-control)] bg-[var(--surface-card)] border border-[var(--border-interactive)] shadow-[var(--shadow-popover)] text-[length:var(--text-xs)] text-[var(--ink-secondary)] leading-relaxed z-50 pointer-events-none"
        >
          {explanation}
        </span>
      )}
    </span>
  );
};

/* ==========================================================================
   3. 30-SECOND OPTIONAL ONBOARDING MODAL (Never Blocks Browsing)
   ========================================================================== */

interface GoalOnboardingModalProps {
  open: boolean;
  initialGoal: StudyGoal;
  initialPace: DailyPace;
  onComplete: (goal: StudyGoal, pace: DailyPace) => void;
  onClose: () => void;
}

const GOAL_CHOICES: Array<{ id: StudyGoal; title: string; subtitle: string }> = [
  { id: 'interviews', title: 'Technical Interviews', subtitle: 'Master patterns, invariants, and Big-O proofs.' },
  { id: 'exams', title: 'University CS Exams', subtitle: 'Trace sorting, trees, graphs, and DP step by step.' },
  { id: 'systems', title: 'Systems & Languages', subtitle: 'Dive into ISO C17 memory, C#/.NET CLR, and Python internals.' },
  { id: 'exploring', title: 'Just Exploring', subtitle: 'Play with interactive toys and learn at your own rhythm.' },
];

const PACE_CHOICES: Array<{ id: DailyPace; title: string; subtitle: string; recommended?: boolean }> = [
  { id: 'casual', title: 'Casual · 5 min/day', subtitle: '50 XP/day · Quick review + 1 mini exercise' },
  { id: 'steady', title: 'Steady · 15 min/day', subtitle: '100 XP/day · 1 lesson + memory review', recommended: true },
  { id: 'intense', title: 'Intense · 30 min/day', subtitle: '200 XP/day · Lesson + judge problem + review' },
];

export const GoalOnboardingModal: React.FC<GoalOnboardingModalProps> = ({
  open,
  initialGoal,
  initialPace,
  onComplete,
  onClose,
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [goal, setGoal] = useState<StudyGoal>(initialGoal);
  const [pace, setPace] = useState<DailyPace>(initialPace);

  useEffect(() => {
    if (open) {
      setStep(1);
      setGoal(initialGoal);
      setPace(initialPace);
    }
  }, [open, initialGoal, initialPace]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        trackEvent('onboarding_skipped', { step });
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, step, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-title"
      className="fixed inset-0 z-[65] flex items-center justify-center p-4"
      style={{ backgroundColor: 'var(--backdrop-scrim)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          trackEvent('onboarding_skipped', { step });
          onClose();
        }
      }}
    >
      <div className="w-full max-w-[480px] surface-glass rounded-[var(--radius-outer)] p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1.5">
            <h2 id="onboarding-title" className="type-h2 text-[var(--ink-primary)]">
              {step === 1 ? 'What are you studying for?' : 'Pick your daily study pace'}
            </h2>
            <div className="flex items-center gap-2 text-[length:var(--text-xs)] text-[var(--ink-muted)]">
              <span className="inline-flex gap-1" aria-hidden="true">
                <span className={`w-5 h-1.5 rounded-full ${step >= 1 ? 'bg-[var(--accent-solid)]' : 'bg-[var(--border-subtle)]'}`} />
                <span className={`w-5 h-1.5 rounded-full ${step >= 2 ? 'bg-[var(--accent-solid)]' : 'bg-[var(--border-subtle)]'}`} />
              </span>
              <span>Step {step} of 2</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              trackEvent('onboarding_skipped', { step });
              onClose();
            }}
            aria-label="Close personalization"
            className="min-w-[34px] min-h-[34px] rounded-[var(--radius-control)] flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-s3)]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {step === 1 ? (
          <div className="space-y-2.5">
            {GOAL_CHOICES.map((opt) => {
              const active = goal === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setGoal(opt.id);
                    setStep(2);
                  }}
                  style={{
                    borderBottomColor: active ? 'var(--accent-lip)' : 'var(--border-interactive)',
                  }}
                  className={`surface-tactile w-full text-left p-3.5 rounded-[var(--radius-inner)] flex items-center justify-between gap-3 ${
                    active
                      ? 'bg-[var(--accent-tint)] border-[var(--accent-solid)]'
                      : 'bg-[var(--surface-card)] border-[var(--border-interactive)] hover:bg-[var(--surface-well)]'
                  }`}
                >
                  <div>
                    <div className="text-[length:var(--text-sm)] font-semibold text-[var(--ink-primary)]">
                      {opt.title}
                    </div>
                    <div className="text-[length:var(--text-xs)] text-[var(--ink-muted)]">
                      {opt.subtitle}
                    </div>
                  </div>
                  {active && <Check className="w-4 h-4 text-[var(--accent-text)] shrink-0" />}
                </button>
              );
            })}
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => {
                  trackEvent('onboarding_skipped', { step: 1 });
                  onClose();
                }}
                className="btn-ghost !text-[length:var(--text-xs)]"
              >
                Skip for now
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="space-y-2.5">
              {PACE_CHOICES.map((opt) => {
                const active = pace === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setPace(opt.id)}
                    style={{
                      borderBottomColor: active ? 'var(--accent-lip)' : 'var(--border-interactive)',
                    }}
                    className={`surface-tactile w-full text-left p-3.5 rounded-[var(--radius-inner)] flex items-center justify-between gap-3 ${
                      active
                        ? 'bg-[var(--accent-tint)] border-[var(--accent-solid)]'
                        : 'bg-[var(--surface-card)] border-[var(--border-interactive)] hover:bg-[var(--surface-well)]'
                    }`}
                  >
                    <div>
                      <div className="text-[length:var(--text-sm)] font-semibold text-[var(--ink-primary)] flex items-center gap-2">
                        <span>{opt.title}</span>
                        {opt.recommended && (
                          <span className="px-2 py-0.5 rounded-full bg-[var(--accent-solid)] text-[var(--accent-on-solid)] text-[10px] font-bold">
                            Recommended
                          </span>
                        )}
                      </div>
                      <div className="text-[length:var(--text-xs)] text-[var(--ink-muted)]">
                        {opt.subtitle}
                      </div>
                    </div>
                    {active && <Check className="w-4 h-4 text-[var(--accent-text)] shrink-0" />}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <button type="button" onClick={() => setStep(1)} className="btn-ghost">
                Back
              </button>
              <button
                type="button"
                onClick={() => {
                  trackEvent('onboarding_completed', { goal, daily_pace: pace });
                  onComplete(goal, pace);
                  onClose();
                }}
                className="btn-primary"
              >
                Save Plan
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* ==========================================================================
   4. FOREST-STYLE FOCUS CIRCUIT WIDGET (Non-Punitive Tab-Leave Pause)
   ========================================================================== */

interface FocusTimerWidgetProps {
  onCompleteSession: (minutes: number) => void;
}

export const FocusTimerWidget: React.FC<FocusTimerWidgetProps> = ({ onCompleteSession }) => {
  const [open, setOpen] = useState(false);
  const [durationMin, setDurationMin] = useState<15 | 25 | 45>(25);
  const [remainingSec, setRemainingSec] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [pausedAway, setPausedAway] = useState(false);
  const hiddenSinceRef = useRef<number | null>(null);

  const totalSec = durationMin * 60;
  const elapsedPct = Math.max(0, Math.min(1, 1 - remainingSec / Math.max(1, totalSec)));

  // Tick timer
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          setRunning(false);
          trackEvent('focus_session_completed', { duration_min: durationMin });
          onCompleteSession(durationMin);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, durationMin, onCompleteSession]);

  // Non-punitive visibility check: pause gently if tab hidden > 15s
  useEffect(() => {
    if (!running) return;
    const onVis = () => {
      if (document.visibilityState === 'hidden') {
        hiddenSinceRef.current = Date.now();
      } else if (hiddenSinceRef.current) {
        const awayMs = Date.now() - hiddenSinceRef.current;
        hiddenSinceRef.current = null;
        if (awayMs > 15_000) {
          setRunning(false);
          setPausedAway(true);
        }
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [running]);

  const mins = String(Math.floor(remainingSec / 60)).padStart(2, '0');
  const secs = String(remainingSec % 60).padStart(2, '0');

  const selectDuration = (m: 15 | 25 | 45) => {
    setDurationMin(m);
    setRemainingSec(m * 60);
    setRunning(false);
    setPausedAway(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={running ? `Focus timer running: ${mins}:${secs}` : 'Open focus session timer'}
        className={`h-7 px-2 rounded-[4px] border text-[11px] font-semibold inline-flex items-center gap-1.5 transition-colors ${
          running
            ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-text)]'
            : pausedAway
              ? 'bg-[var(--status-warning-tint)] border-[var(--color-xp)] text-[var(--status-warning-text)]'
              : 'bg-[var(--surface-card)] border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-s3)]'
        }`}
      >
        <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span className="font-mono tabular-nums">
          {running || remainingSec < totalSec ? `${mins}:${secs}` : 'Focus'}
        </span>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-72 surface-glass rounded-[var(--radius-card)] p-4 z-50 space-y-3.5">
          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-[length:var(--text-sm)] text-[var(--ink-primary)]">
              Focus Circuit
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close focus panel"
              className="min-w-[28px] min-h-[28px] rounded-[var(--radius-chip)] flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Minimalist SVG Logic Circuit that lights up progressively */}
          <div className="rounded-[var(--radius-inner)] bg-[var(--surface-well)] border border-[var(--border-subtle)] p-3 flex flex-col items-center gap-2">
            <svg viewBox="0 0 220 72" className="w-full h-[64px]" aria-hidden="true">
              {/* Base circuit traces */}
              <path
                d="M20 36 H70 L95 18 H145 L170 36 H200 M70 36 L95 54 H145 L170 36"
                fill="none"
                stroke="var(--border-subtle)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Illuminated progress trace */}
              <path
                d="M20 36 H70 L95 18 H145 L170 36 H200"
                fill="none"
                stroke="var(--accent-solid)"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={100}
                strokeDasharray="100"
                strokeDashoffset={100 - Math.round(elapsedPct * 100)}
                style={{ transition: 'stroke-dashoffset 400ms linear' }}
              />
              <path
                d="M70 36 L95 54 H145 L170 36"
                fill="none"
                stroke="var(--accent-solid)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={100}
                strokeDasharray="100"
                strokeDashoffset={100 - Math.round(elapsedPct * 100)}
                style={{ transition: 'stroke-dashoffset 400ms linear' }}
              />
              {[
                { cx: 20, cy: 36, at: 0.01 },
                { cx: 70, cy: 36, at: 0.25 },
                { cx: 120, cy: 18, at: 0.5 },
                { cx: 120, cy: 54, at: 0.55 },
                { cx: 170, cy: 36, at: 0.8 },
                { cx: 200, cy: 36, at: 0.99 },
              ].map((node, i) => {
                const lit = elapsedPct >= node.at;
                return (
                  <circle
                    key={i}
                    cx={node.cx}
                    cy={node.cy}
                    r={lit ? 5.5 : 4}
                    fill={lit ? 'var(--accent-solid)' : 'var(--surface-card)'}
                    stroke={lit ? 'var(--accent-on-solid)' : 'var(--border-interactive)'}
                    strokeWidth="2"
                  />
                );
              })}
            </svg>
            <div className="kpi-number text-2xl text-[var(--ink-primary)]">
              {mins}:{secs}
            </div>
            <div className="text-[11px] text-[var(--ink-muted)]">
              Completing earns +25 Focus XP
            </div>
          </div>

          {pausedAway && (
            <p className="text-[11px] px-2.5 py-2 rounded-[var(--radius-chip)] bg-[var(--status-warning-tint)] border border-[var(--color-xp)] text-[var(--status-warning-text)]">
              Paused while away. Click Resume to keep growing your circuit.
            </p>
          )}

          {/* Duration choices */}
          <div className="grid grid-cols-3 gap-1.5">
            {([15, 25, 45] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => selectDuration(m)}
                className={`min-h-[32px] rounded-[var(--radius-chip)] text-[length:var(--text-xs)] font-semibold border transition-colors ${
                  durationMin === m
                    ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-text)]'
                    : 'bg-[var(--surface-card)] border-[var(--border-subtle)] text-[var(--ink-secondary)]'
                }`}
              >
                {m}m
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setPausedAway(false);
                if (remainingSec === 0) setRemainingSec(durationMin * 60);
                setRunning((r) => !r);
              }}
              className="btn-primary flex-1 !min-h-[38px] !text-[length:var(--text-xs)]"
            >
              {running ? (
                <>
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  {remainingSec < totalSec && remainingSec > 0 ? 'Resume' : 'Start Focus'}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => selectDuration(durationMin)}
              aria-label="Reset focus timer"
              className="btn-secondary !min-h-[38px] !px-2.5"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
