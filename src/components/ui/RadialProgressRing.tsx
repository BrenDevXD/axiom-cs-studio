import React from 'react';

interface RadialProgressRingProps {
  /** Percentage from 0 to 100 */
  value: number;
  size?: number;
  strokeWidth?: number;
  /** CSS color or custom property (defaults to var(--accent-solid)) */
  color?: string;
  label?: string;
  sublabel?: string;
  ariaLabel?: string;
}

export const RadialProgressRing: React.FC<RadialProgressRingProps> = ({
  value,
  size = 56,
  strokeWidth = 4.5,
  color = 'var(--accent-solid)',
  label,
  sublabel,
  ariaLabel,
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuetext={`${clamped}% complete`}
      aria-label={ariaLabel ?? (label ? `${label}: ${clamped}%` : `${clamped}% mastery`)}
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
        focusable="false"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{
            transition: 'stroke-dashoffset 500ms var(--ease-panel)',
          }}
        />
      </svg>
      {(label || sublabel) && (
        <div
          aria-hidden="true"
          className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none"
        >
          {label && (
            <span className="text-[length:var(--text-xs)] font-semibold font-mono tabular-nums text-[var(--ink-primary)] leading-none">
              {label}
            </span>
          )}
          {sublabel && (
            <span className="text-[10px] text-[var(--ink-muted)] mt-0.5 leading-none">
              {sublabel}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
