import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Loader2,
  RefreshCw,
  XCircle,
} from 'lucide-react';

export type ExecutionStatusKind =
  | 'success'
  | 'compile-error'
  | 'runtime-error'
  | 'service-unavailable';

interface ExecutionStatusBannerProps {
  status: ExecutionStatusKind;
  headline?: string;
  body?: string;
  stdout?: string;
  stderr?: string;
  technicalDetails?: string;
  runtimeMs?: number;
  retrying?: boolean;
  onRetry?: () => void;
  fallbackTitle?: string;
  fallbackExpectedOutput?: string;
  fallbackTraceSummary?: string;
  onFallbackViewed?: () => void;
}

export const ExecutionStatusBanner: React.FC<ExecutionStatusBannerProps> = ({
  status,
  headline,
  body,
  stdout,
  stderr,
  technicalDetails,
  runtimeMs,
  retrying = false,
  onRetry,
  fallbackTitle = 'Expected Output & Walkthrough',
  fallbackExpectedOutput,
  fallbackTraceSummary,
  onFallbackViewed,
}) => {
  const [showFallback, setShowFallback] = useState(false);
  const [showTechDetails, setShowTechDetails] = useState(false);
  const [cooldownSec, setCooldownSec] = useState(0);

  useEffect(() => {
    if (cooldownSec <= 0) return;
    const t = window.setTimeout(() => setCooldownSec((c) => Math.max(0, c - 1)), 1000);
    return () => window.clearTimeout(t);
  }, [cooldownSec]);

  const handleRetryClick = () => {
    if (!onRetry || retrying || cooldownSec > 0) return;
    setCooldownSec(3);
    onRetry();
  };

  const handleToggleFallback = () => {
    setShowFallback((prev) => {
      if (!prev) onFallbackViewed?.();
      return !prev;
    });
  };

  const isError = status !== 'success';
  const role = isError ? 'alert' : 'status';

  const toneStyles: Record<
    ExecutionStatusKind,
    { wrap: string; iconColor: string; label: string; Icon: React.ComponentType<{ className?: string }> }
  > = {
    success: {
      wrap: 'bg-[var(--status-success-tint)] border-[var(--status-success-text)]',
      iconColor: 'text-[var(--status-success-text)]',
      label: headline || 'Execution completed cleanly',
      Icon: CheckCircle2,
    },
    'compile-error': {
      wrap: 'bg-[var(--status-danger-tint)] border-[var(--status-danger-text)]',
      iconColor: 'text-[var(--status-danger-text)]',
      label: headline || 'Compilation error',
      Icon: XCircle,
    },
    'runtime-error': {
      wrap: 'bg-[var(--status-danger-tint)] border-[var(--status-danger-text)]',
      iconColor: 'text-[var(--status-danger-text)]',
      label: headline || 'Runtime error',
      Icon: XCircle,
    },
    'service-unavailable': {
      wrap: 'bg-[var(--status-warning-tint)] border-[var(--color-xp)]',
      iconColor: 'text-[var(--status-warning-text)]',
      label: headline || 'Code runner is taking a short break',
      Icon: AlertTriangle,
    },
  };

  const cfg = toneStyles[status];
  const Icon = cfg.Icon;

  return (
    <div
      role={role}
      aria-live={isError ? 'assertive' : 'polite'}
      className={`rounded-[var(--radius-inner)] border p-4 space-y-3 ${cfg.wrap}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${cfg.iconColor}`} aria-hidden="true" />
          <div className="space-y-1 min-w-0">
            <div className="text-[length:var(--text-sm)] font-semibold text-[var(--ink-primary)]">
              {cfg.label}
            </div>
            {status === 'service-unavailable' && (
              <p className="text-[length:var(--text-xs)] text-[var(--ink-secondary)] leading-relaxed">
                {body ||
                  'Your code is saved locally. Retry in a moment, or check the expected walkthrough below while we reconnect.'}
              </p>
            )}
            {status !== 'service-unavailable' && body && (
              <p className="text-[length:var(--text-xs)] text-[var(--ink-secondary)] leading-relaxed">
                {body}
              </p>
            )}
          </div>
        </div>

        {typeof runtimeMs === 'number' && status !== 'service-unavailable' && (
          <span className="text-[length:var(--text-xs)] font-mono tabular-nums text-[var(--ink-muted)] shrink-0">
            {runtimeMs} ms
          </span>
        )}
      </div>

      {/* Output area for success / compile / runtime */}
      {status === 'success' && (
        <pre className="p-3 rounded-[var(--radius-control)] bg-[var(--surface-card)] border border-[var(--border-subtle)] text-[length:var(--text-code)] font-mono text-[var(--ink-primary)] overflow-x-auto whitespace-pre-wrap m-0">
          {stdout?.trim() ? stdout : '(Ran cleanly with no console output)'}
        </pre>
      )}

      {(status === 'compile-error' || status === 'runtime-error') && (stderr || stdout) && (
        <pre className="p-3 rounded-[var(--radius-control)] bg-[var(--surface-card)] border border-[var(--border-subtle)] text-[length:var(--text-xs)] font-mono text-[var(--status-danger-text)] overflow-x-auto whitespace-pre-wrap m-0">
          {stderr || stdout}
        </pre>
      )}

      {/* Inline recovery actions for 503 / offline */}
      {status === 'service-unavailable' && (
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          {onRetry && (
            <button
              type="button"
              onClick={handleRetryClick}
              disabled={retrying || cooldownSec > 0}
              className="btn-primary !min-h-[38px] !text-[length:var(--text-xs)]"
            >
              {retrying ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {retrying
                ? 'Retrying…'
                : cooldownSec > 0
                  ? `Retry Run (${cooldownSec}s)`
                  : 'Retry Run'}
            </button>
          )}

          {(fallbackExpectedOutput || fallbackTraceSummary) && (
            <button
              type="button"
              onClick={handleToggleFallback}
              aria-expanded={showFallback}
              className="btn-secondary !min-h-[38px] !text-[length:var(--text-xs)]"
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              {showFallback ? 'Hide Expected Output & Trace' : 'Show Expected Output & Trace'}
            </button>
          )}
        </div>
      )}

      {/* Static offline walkthrough fallback so learners are never blocked */}
      {showFallback && (fallbackExpectedOutput || fallbackTraceSummary) && (
        <div className="rounded-[var(--radius-control)] bg-[var(--surface-card)] border border-[var(--border-subtle)] p-3.5 space-y-2">
          <div className="text-[length:var(--text-xs)] font-semibold text-[var(--ink-primary)]">
            {fallbackTitle}
          </div>
          {fallbackExpectedOutput && (
            <pre className="p-2.5 rounded-[var(--radius-chip)] bg-[var(--syn-bg)] border border-[var(--border-subtle)] text-[length:var(--text-xs)] font-mono text-[var(--ink-primary)] overflow-x-auto m-0">
              {fallbackExpectedOutput}
            </pre>
          )}
          {fallbackTraceSummary && (
            <p className="text-[length:var(--text-xs)] text-[var(--ink-secondary)] leading-relaxed">
              {fallbackTraceSummary}
            </p>
          )}
        </div>
      )}

      {/* Optional collapsed technical details disclosure (never shown upfront) */}
      {technicalDetails && (
        <div className="pt-1">
          <button
            type="button"
            onClick={() => setShowTechDetails((v) => !v)}
            aria-expanded={showTechDetails}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] min-h-[28px]"
          >
            {showTechDetails ? (
              <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            Technical details
          </button>
          {showTechDetails && (
            <pre className="mt-1.5 p-2.5 rounded-[var(--radius-chip)] bg-[var(--surface-card)] border border-[var(--border-subtle)] text-[11px] font-mono text-[var(--ink-muted)] overflow-x-auto whitespace-pre-wrap m-0">
              {technicalDetails}
            </pre>
          )}
        </div>
      )}
    </div>
  );
};
