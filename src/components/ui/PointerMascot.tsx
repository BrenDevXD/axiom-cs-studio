import React from 'react';

export type MascotState = 'idle' | 'look' | 'walk' | 'cheer' | 'sad' | 'sleep';
export type LookDirection = 'left' | 'right' | 'up' | 'down' | 'center';

interface PointerMascotProps {
  name: 'i' | 'j';
  state?: MascotState;
  lookDirection?: LookDirection;
  size?: number;
  className?: string;
}

/**
 * Bespoke geometric pointer mascot ("i" in Aqua, "j" in Amber).
 * Rounded technical keycap / cursor block with crisp 2px vector strokes,
 * expressive simple dot-eyes, and 6 semantic animation states.
 * Strictly aria-hidden by default as an expressive companion to real text.
 */
export const PointerMascot: React.FC<PointerMascotProps> = ({
  name,
  state = 'idle',
  lookDirection = 'center',
  size = 44,
  className = '',
}) => {
  const isI = name === 'i';
  const fillColor = isI ? 'var(--accent-solid)' : 'var(--color-xp)';
  const inkColor = isI ? 'var(--accent-on-solid)' : 'var(--ink-on-warning)';
  const lipColor = isI
    ? 'oklch(from var(--accent-solid) calc(l - 0.16) c h)'
    : 'oklch(from var(--color-xp) calc(l - 0.16) c h)';

  // Eye pupil shift for 'look' state
  let dx = 0;
  let dy = 0;
  if (state === 'look') {
    if (lookDirection === 'left') dx = -2.2;
    else if (lookDirection === 'right') dx = 2.2;
    else if (lookDirection === 'up') dy = -1.8;
    else if (lookDirection === 'down') dy = 1.8;
  }

  const animClass =
    state === 'idle'
      ? 'anim-mascot-bob'
      : state === 'walk'
        ? 'anim-mascot-hop'
        : state === 'cheer'
          ? 'anim-mascot-cheer'
          : '';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={`inline-block shrink-0 select-none overflow-visible ${animClass} ${className}`}
    >
      {/* Cheer sparkle lines */}
      {state === 'cheer' && (
        <g stroke={fillColor} strokeWidth="2.2" strokeLinecap="round">
          <line x1="8" y1="7" x2="5" y2="3" />
          <line x1="40" y1="7" x2="43" y2="3" />
          <line x1="24" y1="4" x2="24" y2="0.5" />
        </g>
      )}

      {/* Sleep floating z */}
      {state === 'sleep' && (
        <text
          x="36"
          y="10"
          fill="var(--ink-muted)"
          fontSize="10"
          fontFamily="var(--font-mono)"
          fontWeight="700"
          className="anim-zzz"
        >
          z
        </text>
      )}

      {/* Clean Precision Keycap Pointer Badge — Bold 16px Mono Letter + Minimal Expressive Accent */}
      <rect
        x="6"
        y="9"
        width="36"
        height="31"
        rx="10"
        fill={lipColor}
      />

      {/* Main keycap body */}
      <rect
        x="6"
        y={state === 'sad' ? 8 : 6}
        width="36"
        height="30"
        rx="10"
        fill={fillColor}
        stroke="var(--comic-ink)"
        strokeWidth="2.2"
      />

      {/* Pointer tip notch at bottom center */}
      <path
        d="M19.5 36 L24 42.5 L28.5 36"
        fill={fillColor}
        stroke="var(--comic-ink)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Prominent High-Contrast Variable Label ('i' or 'j') — >= 12px rendered at all viewports */}
      <text
        x="24"
        y={state === 'sad' ? 27.5 : 25.5}
        textAnchor="middle"
        fill={inkColor}
        fontSize="17"
        fontFamily="var(--font-mono)"
        fontWeight="900"
      >
        {name}
      </text>

      {/* Subtle top status indicator dot/arc (replaces kiddie pixel faces while keeping lively state cues) */}
      {state === 'cheer' ? (
        <path
          d="M19 12.5 Q24 9.5 29 12.5"
          stroke={inkColor}
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          opacity="0.85"
        />
      ) : state === 'sad' ? (
        <path
          d="M19.5 14 Q24 16 28.5 14"
          stroke={inkColor}
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
          opacity="0.8"
        />
      ) : state === 'sleep' ? (
        <line
          x1="19"
          y1="12.5"
          x2="29"
          y2="12.5"
          stroke={inkColor}
          strokeWidth="1.8"
          strokeLinecap="round"
          opacity="0.7"
        />
      ) : (
        <circle
          cx={24 + dx}
          cy={12 + dy * 0.5}
          r="2"
          fill={inkColor}
          opacity="0.8"
        />
      )}
    </svg>
  );
};

interface PointerPairProps {
  state?: MascotState;
  size?: number;
  className?: string;
}

export const PointerPair: React.FC<PointerPairProps> = ({
  state = 'idle',
  size = 44,
  className = '',
}) => (
  <span className={`inline-flex items-end gap-1.5 ${className}`} aria-hidden="true">
    <PointerMascot name="i" state={state} lookDirection="right" size={size} />
    <PointerMascot name="j" state={state} lookDirection="left" size={size} />
  </span>
);
