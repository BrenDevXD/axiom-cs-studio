import React, { useEffect, useRef, useState } from 'react';
import { Award, Flame, LogIn, Sparkles, X, Zap } from 'lucide-react';
import { BADGE_DEFINITIONS, pluralize } from '../../engine/masteryEngine';
import type { CelebrationLevel, CelebrationPayload, ToastItem, XpFlyoutEvent } from '../../types';
import { prefersReducedMotion } from '../../utils/preferences';
import { trackEvent } from '../../utils/telemetry';
import { PointerPair } from './PointerMascot';

/* ==========================================================================
   1. NON-OBSCURING SYSTEM TOAST VIEWPORT (WCAG 2.2 SC 2.4.11 Compliant)
   - Desktop: bottom-center (bottom-6 left-1/2 -translate-x-1/2), max-w-[420px]
   - Mobile: cleanly above mobile bottom tab bar with safe-area-inset-bottom
   - Max 2 visible toasts, pause-on-hover/focus, Esc to dismiss
   ========================================================================== */

interface ToastViewportProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export const ToastViewport: React.FC<ToastViewportProps> = ({ toasts, onDismiss }) => {
  const [paused, setPaused] = useState(false);

  // Esc dismisses newest toast
  useEffect(() => {
    if (toasts.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onDismiss(toasts[toasts.length - 1].id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toasts, onDismiss]);

  // Auto-dismiss timers paused on hover or focus
  useEffect(() => {
    if (paused || toasts.length === 0) return;
    const oldest = toasts[0];
    const timer = window.setTimeout(() => onDismiss(oldest.id), 4400);
    return () => window.clearTimeout(timer);
  }, [toasts, paused, onDismiss]);

  const visible = toasts.slice(-2);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="false"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      className="fixed inset-x-4 lg:inset-x-auto lg:left-1/2 lg:-translate-x-1/2 lg:w-full lg:max-w-[420px] z-50 pointer-events-none flex flex-col gap-2"
      style={{
        bottom: 'calc(var(--mobile-nav-height) + env(safe-area-inset-bottom) + 12px)',
      }}
    >
      <style>{`
        @media (min-width: 1024px) {
          .axiom-toast-lane { bottom: 24px !important; }
        }
      `}</style>
      <div className="axiom-toast-lane flex flex-col gap-2">
        {visible.map((toast) => {
          const borderTone =
            toast.tone === 'warning'
              ? 'border-[var(--color-xp)]'
              : toast.tone === 'danger'
                ? 'border-[var(--status-danger-text)]'
                : toast.tone === 'success'
                  ? 'border-[var(--accent-border)]'
                  : 'border-[var(--border-interactive)]';

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto surface-glass rounded-[var(--radius-inner)] px-3.5 py-2.5 flex items-center justify-between gap-3 border ${borderTone}`}
            >
              <span className="text-[length:var(--text-xs)] sm:text-[length:var(--text-sm)] font-medium text-[var(--ink-primary)] leading-snug">
                {toast.message}
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                {toast.actionLabel && toast.onAction && (
                  <button
                    type="button"
                    onClick={() => {
                      toast.onAction?.();
                      onDismiss(toast.id);
                    }}
                    className="min-h-[28px] px-2 rounded-[var(--radius-chip)] bg-[var(--accent-tint)] text-[var(--accent-text)] text-[11px] font-semibold hover:brightness-95"
                  >
                    {toast.actionLabel}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onDismiss(toast.id)}
                  aria-label="Dismiss notification"
                  className="min-w-[30px] min-h-[30px] rounded-[var(--radius-chip)] flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-s3)]"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ==========================================================================
   2. FLYING XP PILL LAYER (Arcs from clicked card to #axiom-hud-xp)
   ========================================================================== */

interface XpFlyoutLayerProps {
  events: XpFlyoutEvent[];
  onDone: (id: string) => void;
}

const SingleXpFlyout: React.FC<{ ev: XpFlyoutEvent; onDone: (id: string) => void }> = ({
  ev,
  onDone,
}) => {
  const [launched, setLaunched] = useState(false);
  const reduced = prefersReducedMotion();

  const targetRect =
    typeof document !== 'undefined'
      ? document.getElementById('axiom-hud-xp')?.getBoundingClientRect()
      : undefined;

  const endX = targetRect ? targetRect.left + targetRect.width / 2 : ev.fromX;
  const endY = targetRect ? targetRect.top + targetRect.height / 2 : Math.max(24, ev.fromY - 60);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setLaunched(true));
    const timer = window.setTimeout(() => onDone(ev.id), reduced ? 650 : 780);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [ev.id, onDone, reduced]);

  const tx = launched ? (reduced ? 0 : endX - ev.fromX) : 0;
  const ty = launched ? (reduced ? -24 : endY - ev.fromY) : 0;

  return (
    <div
      aria-hidden="true"
      className="fixed z-[70] pointer-events-none select-none"
      style={{
        left: `${ev.fromX}px`,
        top: `${ev.fromY}px`,
        transform: `translate(-50%, -50%) translate(${tx}px, ${ty}px) scale(${launched ? 0.86 : 1.08})`,
        opacity: launched ? 0 : 1,
        transition: reduced
          ? 'opacity 600ms ease-out, transform 600ms ease-out'
          : 'transform 720ms cubic-bezier(0.22, 1, 0.36, 1), opacity 720ms ease-in',
      }}
    >
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--color-xp)] text-[var(--ink-on-warning)] font-display font-bold text-[length:var(--text-xs)] shadow-md">
        <Zap className="w-3 h-3" />+{ev.amount} XP
      </span>
    </div>
  );
};

export const XpFlyoutLayer: React.FC<XpFlyoutLayerProps> = ({ events, onDone }) => {
  if (events.length === 0) return null;
  return (
    <>
      {events.map((ev) => (
        <SingleXpFlyout key={ev.id} ev={ev} onDone={onDone} />
      ))}
    </>
  );
};

/* ==========================================================================
   3. DEDICATED CELEBRATION PORTAL (Lesson Complete + 3D Badge + Peak Sign-In)
   ========================================================================== */

interface CelebrationModalProps {
  payload: CelebrationPayload | null;
  level: CelebrationLevel;
  onClose: () => void;
  onSignIn?: () => void;
  onDismissSignInPrompt?: () => void;
}

export const CelebrationModal: React.FC<CelebrationModalProps> = ({
  payload,
  level,
  onClose,
  onSignIn,
  onDismissSignInPrompt,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const primaryBtnRef = useRef<HTMLButtonElement | null>(null);
  const [displayXp, setDisplayXp] = useState(0);

  const reduced = prefersReducedMotion();
  const effectiveLevel: CelebrationLevel =
    reduced && level === 'full' ? 'subtle' : level;

  // Count-up animation for XP
  useEffect(() => {
    if (!payload?.xpEarned) {
      setDisplayXp(0);
      return;
    }
    if (reduced) {
      setDisplayXp(payload.xpEarned);
      return;
    }
    let frame = 0;
    const totalFrames = 22;
    const target = payload.xpEarned;
    const step = () => {
      frame += 1;
      const ratio = 1 - Math.pow(1 - frame / totalFrames, 3);
      setDisplayXp(Math.round(target * ratio));
      if (frame < totalFrames) {
        requestAnimationFrame(step);
      }
    };
    const id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [payload, reduced]);

  // Focus primary CTA and support Esc
  useEffect(() => {
    if (!payload || effectiveLevel === 'off') return;
    requestAnimationFrame(() => primaryBtnRef.current?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        trackEvent('celebration_dismissed', { celebration_mode: effectiveLevel });
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [payload, effectiveLevel, onClose]);

  // Lightweight canvas confetti burst (max 42 particles, strictly full mode & no reduced-motion)
  useEffect(() => {
    if (!payload || effectiveLevel !== 'full' || reduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = (canvas.width = 480);
    const h = (canvas.height = 360);
    const colors = ['#60A5FA', '#34D399', '#FBBF24', '#A78BFA', '#FB7185'];

    const particles = Array.from({ length: 42 }, (_, i) => {
      const angle = (Math.PI * 2 * i) / 42 + (Math.random() - 0.5) * 0.35;
      const speed = 2.6 + Math.random() * 4.4;
      return {
        x: w / 2,
        y: h / 2 - 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.4,
        size: 4 + Math.random() * 4,
        color: colors[i % colors.length],
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.2,
        life: 1,
      };
    });

    let rafId = 0;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      let alive = false;
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14;
        p.rot += p.vrot;
        p.life -= 0.018;
        if (p.life > 0) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
          ctx.restore();
        }
      }
      if (alive) rafId = requestAnimationFrame(draw);
    };
    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [payload, effectiveLevel, reduced]);

  if (!payload || effectiveLevel === 'off') return null;

  const unlockedBadges = (payload.badgeIds ?? [])
    .map((id) => BADGE_DEFINITIONS.find((b) => b.id === id))
    .filter((b): b is NonNullable<typeof b> => Boolean(b));

  // Subtle non-blocking bottom-center celebration card
  if (effectiveLevel === 'subtle') {
    return (
      <div
        role="dialog"
        aria-label={payload.title}
        className="fixed inset-x-4 lg:inset-x-auto lg:left-1/2 lg:-translate-x-1/2 lg:w-full lg:max-w-[460px] bottom-[84px] lg:bottom-8 z-[60]"
      >
        <div className="surface-glass rounded-[var(--radius-card)] p-4 border border-[var(--accent-border)] space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-[var(--accent-text)] shrink-0" aria-hidden="true" />
              <div>
                <div className="font-display font-bold text-[length:var(--text-base)] text-[var(--ink-primary)]">
                  {payload.title}
                </div>
                {payload.subtitle && (
                  <p className="text-[length:var(--text-xs)] text-[var(--ink-secondary)]">
                    {payload.subtitle}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                trackEvent('celebration_dismissed', { celebration_mode: 'subtle' });
                onClose();
              }}
              aria-label="Close celebration"
              className="min-w-[30px] min-h-[30px] rounded-[var(--radius-chip)] flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {payload.primaryActionLabel && payload.onPrimaryAction && (
              <button
                ref={primaryBtnRef}
                type="button"
                onClick={() => {
                  trackEvent('celebration_cta_clicked', { celebration_mode: 'subtle' });
                  payload.onPrimaryAction?.();
                  onClose();
                }}
                className="btn-primary !min-h-[36px] !text-[length:var(--text-xs)]"
              >
                {payload.primaryActionLabel}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="btn-ghost !min-h-[36px] !text-[length:var(--text-xs)]"
            >
              Dismiss
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="celebration-title"
      className="fixed inset-0 z-[65] flex items-center justify-center p-4"
      style={{ backgroundColor: 'var(--backdrop-scrim)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          trackEvent('celebration_dismissed', { celebration_mode: 'full' });
          onClose();
        }
      }}
    >
      <div className="relative w-full max-w-[480px] surface-glass rounded-[var(--radius-outer)] p-6 sm:p-7 space-y-5 overflow-hidden">
        {/* Confetti canvas strictly inside modal */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full"
        />

        <button
          type="button"
          onClick={() => {
            trackEvent('celebration_dismissed', { celebration_mode: 'full' });
            onClose();
          }}
          aria-label="Close celebration"
          className="absolute top-4 right-4 z-20 min-w-[36px] min-h-[36px] rounded-[var(--radius-control)] flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-s3)]"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Header with Cheering Pointer Mascots */}
        <div className="relative z-10 text-center space-y-2 pt-1">
          <div className="flex justify-center">
            <PointerPair state="cheer" size={50} />
          </div>
          <h2 id="celebration-title" className="type-h2 text-[var(--ink-primary)]">
            {payload.title}
          </h2>
          {payload.subtitle && (
            <p className="text-[length:var(--text-sm)] text-[var(--ink-secondary)]">
              {payload.subtitle}
            </p>
          )}
        </div>

        {/* Animated Count-up Stats Row (for lessons) */}
        {(payload.xpEarned !== undefined || payload.streakDays !== undefined) && (
          <div className="relative z-10 grid grid-cols-3 gap-2.5">
            {payload.xpEarned !== undefined && (
              <div className="rounded-[var(--radius-inner)] bg-[var(--surface-card)] border border-[var(--border-subtle)] p-3 text-center">
                <div className="text-[11px] font-medium text-[var(--ink-muted)]">XP Earned</div>
                <div className="kpi-number text-xl text-[var(--status-warning-text)] mt-0.5 inline-flex items-center justify-center gap-1">
                  <Zap className="w-4 h-4" aria-hidden="true" />+{displayXp}
                </div>
              </div>
            )}
            <div className="rounded-[var(--radius-inner)] bg-[var(--surface-card)] border border-[var(--border-subtle)] p-3 text-center">
              <div className="text-[11px] font-medium text-[var(--ink-muted)]">Prediction</div>
              <div className="kpi-number text-xl text-[var(--accent-text)] mt-0.5">
                {payload.predictionAccuracyPct !== undefined
                  ? `${payload.predictionAccuracyPct}%`
                  : '100%'}
              </div>
            </div>
            <div className="rounded-[var(--radius-inner)] bg-[var(--surface-card)] border border-[var(--border-subtle)] p-3 text-center">
              <div className="text-[11px] font-medium text-[var(--ink-muted)]">Daily Streak</div>
              <div className="kpi-number text-xl text-[var(--ink-primary)] mt-0.5 inline-flex items-center justify-center gap-1">
                <Flame className="w-4 h-4 text-[var(--color-xp)]" aria-hidden="true" />
                {payload.streakDays ?? 1}d
              </div>
            </div>
          </div>
        )}

        {/* 3D Flip-In Unlocked Badge Card (Combined or Standalone) */}
        {unlockedBadges.length > 0 && (
          <div className="relative z-10 space-y-2">
            {unlockedBadges.map((badge) => (
              <div
                key={badge.id}
                className="anim-badge-flip relative overflow-hidden rounded-[var(--radius-inner)] bg-[var(--surface-card)] border-2 border-[var(--accent-solid)] p-4 flex items-center gap-3.5"
              >
                <div className="w-11 h-11 rounded-[var(--radius-control)] bg-[var(--accent-tint)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
                  <Award className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-semibold text-[var(--accent-text)]">
                    Badge unlocked · {badge.rarity}
                  </div>
                  <div className="font-display font-bold text-[length:var(--text-base)] text-[var(--ink-primary)]">
                    {badge.title}
                  </div>
                  <p className="text-[length:var(--text-xs)] text-[var(--ink-secondary)]">
                    {badge.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Peak-Moment Sign-In Card (only for unauthenticated users after first lesson/badge) */}
        {payload.showSignInPrompt && onSignIn && (
          <div className="relative z-10 rounded-[var(--radius-inner)] bg-[var(--surface-well)] border border-[var(--border-subtle)] p-4 space-y-2.5">
            <div className="text-[length:var(--text-sm)] font-semibold text-[var(--ink-primary)]">
              Save your {unlockedBadges[0]?.title || 'progress'} & {pluralize(payload.streakDays ?? 1, 'day')} streak
            </div>
            <p className="text-[length:var(--text-xs)] text-[var(--ink-secondary)] leading-relaxed">
              You are studying locally right now. Sign in with Google (opens a popup) to sync XP, spaced-repetition intervals, and streaks across devices.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  trackEvent('signin_converted', { source: 'first_badge' });
                  onSignIn();
                  onClose();
                }}
                className="btn-secondary !min-h-[36px] !text-[length:var(--text-xs)]"
              >
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                Sign in with Google
              </button>
              <button
                type="button"
                onClick={() => {
                  onDismissSignInPrompt?.();
                  onClose();
                }}
                className="btn-ghost !min-h-[36px] !text-[length:var(--text-xs)]"
              >
                Keep studying locally
              </button>
            </div>
          </div>
        )}

        {/* Primary & Secondary CTAs */}
        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-center gap-2.5 pt-1">
          <button
            ref={primaryBtnRef}
            type="button"
            onClick={() => {
              trackEvent('celebration_cta_clicked', { celebration_mode: 'full' });
              if (payload.onPrimaryAction) payload.onPrimaryAction();
              onClose();
            }}
            className="btn-primary w-full sm:w-auto"
          >
            {payload.primaryActionLabel || 'Awesome'}
          </button>
          {payload.secondaryActionLabel && (
            <button
              type="button"
              onClick={() => {
                payload.onSecondaryAction?.();
                onClose();
              }}
              className="btn-ghost w-full sm:w-auto"
            >
              {payload.secondaryActionLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
