import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  SkipBack,
  SkipForward,
  Sparkles,
  Star,
  Trophy,
  Undo2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ADVERSARIAL_PRESETS,
  type DatasetPresetId,
  type DpStep,
  type GraphStep,
  type LinkedListStep,
  type SearchStep,
  type SortingStep,
  type TreeStep,
  VISUALIZER_CATALOG,
  buildPredictionCheckpoint,
  generateVisualizerSteps,
  resolveCodeLine,
} from '../engine/visualizerEngine';
import type { LanguageId, StudioPreferences, VisualizerId } from '../types';
import { prefersReducedMotion, triggerHaptic } from '../utils/preferences';
import { soundEngine } from '../utils/soundEngine';
import { trackEvent } from '../utils/telemetry';
import { PointerMascot } from './ui/PointerMascot';
import { RadialProgressRing } from './ui/RadialProgressRing';
import { ScrollableCodeFrame } from './ui/ScrollableCodeFrame';
import { AutoSyntaxText } from './ui/SyntaxText';
import { InfoChip, TactileOption } from './ui/TactilePrimitives';

interface VisualizerViewProps {
  activeVisualizer: VisualizerId;
  preferences: StudioPreferences;
  onSelectVisualizer: (id: VisualizerId) => void;
  onExploredVisualizer: (id: VisualizerId) => void;
  onAwardXp: (amount: number, fromX: number, fromY: number) => void;
}

type EngagementMode = 'predict' | 'sandbox' | 'builder';

const LANG_TABS: Array<{ id: LanguageId; label: string }> = [
  { id: 'python', label: 'Python' },
  { id: 'c', label: 'C' },
  { id: 'csharp', label: 'C#' },
];

const MODE_TABS: Array<{ id: EngagementMode; label: string; levelTip: string; levelTag: string }> = [
  {
    id: 'predict',
    label: 'Guided Predict',
    levelTag: 'Level 3',
    levelTip: 'Naps Level 3: Pause at key decision points and predict the next branch.',
  },
  {
    id: 'sandbox',
    label: 'Try Custom Inputs',
    levelTag: 'Level 4',
    levelTip: 'Naps Level 4: Test edge cases, nearly-sorted arrays, and custom inputs.',
  },
  {
    id: 'builder',
    label: 'Arcade Sort',
    levelTag: 'Level 5',
    levelTip: 'Naps Level 5 (Arcade: Sort It Yourself): Construct the sorted order manually under par swaps.',
  },
];

/**
 * Computes minimum swap count (par) to sort an array via permutation cycles.
 */
function computeParSwaps(arr: number[]): number {
  const indexed = arr.map((v, i) => ({ v, i })).sort((a, b) => a.v - b.v || a.i - b.i);
  const visited = new Array(arr.length).fill(false);
  let swaps = 0;
  for (let i = 0; i < arr.length; i++) {
    if (visited[i] || indexed[i].i === i) continue;
    let cycleLen = 0;
    let j = i;
    while (!visited[j]) {
      visited[j] = true;
      j = indexed[j].i;
      cycleLen += 1;
    }
    if (cycleLen > 1) swaps += cycleLen - 1;
  }
  return Math.max(1, swaps);
}

const PENTATONIC_NAMES = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5', 'C6'] as const;

function noteNameForValue(val: number, minVal: number, maxVal: number): string {
  const span = Math.max(1, maxVal - minVal);
  const ratio = Math.max(0, Math.min(1, (val - minVal) / span));
  const idx = Math.min(PENTATONIC_NAMES.length - 1, Math.round(ratio * (PENTATONIC_NAMES.length - 1)));
  return PENTATONIC_NAMES[idx];
}

/**
 * Tiny visual bar sparkline preview rendered directly on each preset button
 * (Taste Skill: preview the actual visual difference on each labeled button).
 */
const PresetMiniBars: React.FC<{ values: number[] }> = ({ values }) => {
  const max = Math.max(...values, 1);
  return (
    <span className="inline-flex items-end gap-[2px] h-3.5 w-7 shrink-0" aria-hidden="true">
      {values.slice(0, 6).map((v, i) => (
        <span
          key={i}
          className="flex-1 rounded-t-[1px] bg-current opacity-75"
          style={{ height: `${Math.max(20, Math.round((v / max) * 100))}%` }}
        />
      ))}
    </span>
  );
};

/* ==========================================================================
   SORTING STAGE WITH PHYSICAL MICRO-MOTION, WALKING i/j MASCOTS & KEYBOARD ARCADE
   ========================================================================== */

const SortingStage: React.FC<{
  step: SortingStep;
  builderMode: boolean;
  builderArray: number[];
  sortedTarget: number[];
  selectedBar: number | null;
  cursorIdx: number;
  speedMs: number;
  mascotCheer: boolean;
  onBuilderBarClick: (idx: number) => void;
}> = ({
  step,
  builderMode,
  builderArray,
  sortedTarget,
  selectedBar,
  cursorIdx,
  speedMs,
  mascotCheer,
  onBuilderBarClick,
}) => {
  const displayArr = builderMode ? builderArray : step.array;
  const maxVal = Math.max(...displayArr, 1);
  const animMs = prefersReducedMotion() ? 1 : Math.min(280, Math.max(110, Math.round(speedMs * 0.45)));

  // Extract pointer indices for walking i and j mascots
  const iIdx = !builderMode ? (step.pointers['i'] ?? step.pointers['lo']) : undefined;
  const jIdx = !builderMode ? (step.pointers['j'] ?? step.pointers['hi']) : undefined;

  return (
    <div className="space-y-3">
      <div className="lab-stage-grid rounded-[var(--radius-mid)] border border-[var(--border-subtle)] p-3 sm:p-4">
        {/* CVD SVG Texture Patterns */}
        <svg className="w-0 h-0 absolute" aria-hidden="true" focusable="false">
          <defs>
            <pattern id="pat-comparing" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="8" height="8" fill="var(--viz-comparing)" />
              <line x1="0" y1="0" x2="0" y2="8" stroke="var(--viz-comparing-ink)" strokeOpacity="0.24" strokeWidth="2.5" />
            </pattern>
            <pattern id="pat-swapping" width="8" height="8" patternUnits="userSpaceOnUse">
              <rect width="8" height="8" fill="var(--viz-swapping)" />
              <path d="M0 0L8 8M8 0L0 8" stroke="var(--viz-swapping-ink)" strokeOpacity="0.28" strokeWidth="1.5" />
            </pattern>
            <pattern id="pat-pivot" width="8" height="8" patternUnits="userSpaceOnUse">
              <rect width="8" height="8" fill="var(--viz-pivot)" />
              <circle cx="4" cy="4" r="1.5" fill="var(--viz-pivot-ink)" fillOpacity="0.35" />
            </pattern>
          </defs>
        </svg>

        <div
          className="grid gap-2 items-end h-[152px] pt-3"
          style={{ gridTemplateColumns: `repeat(${displayArr.length}, minmax(0, 1fr))` }}
          role="group"
          aria-label="Sorting bars visualization"
        >
          {displayArr.map((val, idx) => {
            const heightPct = Math.max(18, Math.round((val / maxVal) * 100));
            const isComparing = !builderMode && step.comparing.includes(idx);
            const isSwapping = !builderMode && step.swapping.includes(idx);
            const isPivot = !builderMode && step.pivotIndex === idx;
            const isSorted = !builderMode && step.sorted.includes(idx);
            const isBuilderPick = builderMode && selectedBar === idx;
            const isBuilderInPlace = builderMode && val === sortedTarget[idx];
            const isBuilderCursor = builderMode && cursorIdx === idx;

            let bgVar = 'var(--viz-default)';
            let inkVar = 'var(--viz-default-ink)';
            let symbol = '';
            let stateText = 'unsorted';
            let patternOverlay: string | null = null;
            let liftPx = 0;

            if (isBuilderPick) {
              bgVar = 'var(--color-xp)';
              inkVar = 'var(--ink-on-warning)';
              symbol = '▲';
              stateText = 'selected to swap';
              liftPx = -10;
            } else if (isBuilderInPlace) {
              bgVar = 'var(--viz-sorted)';
              inkVar = 'var(--viz-sorted-ink)';
              symbol = '✓';
              stateText = 'in final sorted position';
            } else if (isSwapping) {
              bgVar = 'var(--viz-swapping)';
              inkVar = 'var(--viz-swapping-ink)';
              symbol = '⇄';
              stateText = 'swapping';
              patternOverlay = 'url(#pat-swapping)';
              liftPx = -9;
            } else if (isComparing) {
              bgVar = 'var(--viz-comparing)';
              inkVar = 'var(--viz-comparing-ink)';
              symbol = '?';
              stateText = 'comparing';
              patternOverlay = 'url(#pat-comparing)';
              liftPx = -4;
            } else if (isPivot) {
              bgVar = 'var(--viz-pivot)';
              inkVar = 'var(--viz-pivot-ink)';
              symbol = '◆';
              stateText = 'pivot';
              patternOverlay = 'url(#pat-pivot)';
              liftPx = -3;
            } else if (isSorted) {
              bgVar = 'var(--viz-sorted)';
              inkVar = 'var(--viz-sorted-ink)';
              symbol = '✓';
              stateText = 'sorted';
            }

            // Keep i/j strictly in the dedicated pointer lane below bars so bar [0] never duplicates i,j
            const pointerLabels = builderMode
              ? []
              : Object.entries(step.pointers)
                  .filter(([k, pIdx]) => pIdx === idx && k !== 'i' && k !== 'j')
                  .map(([k]) => k);

            return (
              <div key={idx} className="flex flex-col items-center justify-end h-full min-w-0">
                <div className="h-5 text-[10px] font-mono font-semibold text-[var(--accent-text)] truncate mb-1">
                  {pointerLabels.join(',')}
                </div>
                <button
                  type="button"
                  disabled={!builderMode}
                  onClick={() => builderMode && onBuilderBarClick(idx)}
                  aria-label={`Index ${idx}, value ${val}, ${stateText}`}
                  className={`relative w-full rounded-t-[var(--radius-control)] border border-b-[3px] border-[var(--border-subtle)] overflow-hidden flex flex-col items-center justify-between py-1.5 disabled:opacity-100 disabled:cursor-default ${
                    isPivot ? 'ring-2 ring-[var(--color-pivot)] ring-offset-1' : ''
                  } ${
                    isBuilderCursor ? 'ring-2 ring-[var(--focus-ring)] ring-offset-2' : ''
                  }`}
                  style={{
                    height: `${heightPct}%`,
                    backgroundColor: bgVar,
                    color: inkVar,
                    transform: `translateY(${liftPx}px)`,
                    transition: `height ${animMs}ms var(--ease-spring), transform ${animMs}ms var(--ease-spring), background-color 140ms ease`,
                  }}
                >
                  {patternOverlay && (
                    <svg className="absolute inset-0 w-full h-full pointer-events-none" aria-hidden="true">
                      <rect width="100%" height="100%" fill={patternOverlay} />
                    </svg>
                  )}
                  <span className="relative z-10 text-[11px] font-bold leading-none" aria-hidden="true">
                    {symbol}
                  </span>
                  <span className="relative z-10 text-[length:var(--text-xs)] font-mono font-bold tabular-nums leading-none">
                    {val}
                  </span>
                </button>
                <span className="mt-1.5 text-[11px] font-mono text-[var(--ink-muted)] tabular-nums">
                  [{idx}]
                </span>
              </div>
            );
          })}
        </div>

        {/* Walking i and j Pointer Lane Below Array (Centered Strictly Under Exact Index — Zero Spill!) */}
        {!builderMode && (iIdx !== undefined || jIdx !== undefined) && (
          <div
            className="grid gap-2 mt-2 min-h-[36px] items-center"
            style={{ gridTemplateColumns: `repeat(${displayArr.length}, minmax(0, 1fr))` }}
            aria-hidden="true"
          >
            {displayArr.map((_, idx) => {
              const hasI = iIdx === idx;
              const hasJ = jIdx === idx;
              return (
                <div key={idx} className="flex items-center justify-center min-w-0">
                  {hasI && hasJ ? (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-[var(--radius-chip)] border border-[var(--accent-lip)] bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-mono text-[11px] font-extrabold leading-none shadow-xs">
                      i·j
                    </span>
                  ) : hasI ? (
                    <PointerMascot
                      name="i"
                      state={mascotCheer ? 'cheer' : step.comparing.length > 0 ? 'look' : 'walk'}
                      lookDirection="up"
                      size={28}
                    />
                  ) : hasJ ? (
                    <PointerMascot
                      name="j"
                      state={mascotCheer ? 'cheer' : step.comparing.length > 0 ? 'look' : 'walk'}
                      lookDirection="up"
                      size={28}
                    />
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Dual-Encoded Legend */}
      <div className="flex flex-wrap items-center gap-4 text-[length:var(--text-xs)] text-[var(--ink-secondary)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-4 rounded-[4px] inline-flex items-center justify-center text-[10px] font-bold bg-[var(--viz-comparing)] text-[var(--viz-comparing-ink)]">
            ?
          </span>
          Comparing
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-4 rounded-[4px] inline-flex items-center justify-center text-[10px] font-bold bg-[var(--viz-swapping)] text-[var(--viz-swapping-ink)]">
            ⇄
          </span>
          Swapping
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-4 rounded-[4px] inline-flex items-center justify-center text-[10px] font-bold bg-[var(--viz-pivot)] text-[var(--viz-pivot-ink)]">
            ◆
          </span>
          Pivot / Key
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-4 h-4 rounded-[4px] inline-flex items-center justify-center text-[10px] font-bold bg-[var(--viz-sorted)] text-[var(--viz-sorted-ink)]">
            ✓
          </span>
          Settled
        </span>
      </div>
    </div>
  );
};

const SearchStage: React.FC<{ step: SearchStep; mascotCheer: boolean }> = ({ step, mascotCheer }) => (
  <div className="rounded-[var(--radius-mid)] bg-[var(--surface-well)] border border-[var(--border-subtle)] p-5 space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-2 text-[length:var(--text-xs)] font-mono text-[var(--ink-secondary)]">
      <span>Target: <strong className="text-[var(--ink-primary)]">{step.target}</strong></span>
      <span>Window: [{step.left}..{step.right}] · Comparisons: {step.comparisons}</span>
    </div>

    {/* Walking L / R pointer mascots */}
    <div
      className="grid gap-2 items-end min-h-[34px]"
      style={{ gridTemplateColumns: `repeat(${step.array.length}, minmax(0, 1fr))` }}
      aria-hidden="true"
    >
      {step.array.map((_, idx) => (
        <div key={idx} className="flex justify-center gap-0.5">
          {step.left === idx && (
            <PointerMascot name="i" state={mascotCheer ? 'cheer' : 'look'} lookDirection="right" size={28} />
          )}
          {step.right === idx && (
            <PointerMascot name="j" state={mascotCheer ? 'cheer' : 'look'} lookDirection="left" size={28} />
          )}
        </div>
      ))}
    </div>

    <div
      className="grid gap-2"
      style={{ gridTemplateColumns: `repeat(${step.array.length}, minmax(0, 1fr))` }}
      role="list"
      aria-label="Search array cells"
    >
      {step.array.map((val, idx) => {
        const isElim = step.eliminated.includes(idx);
        const isMid = step.mid === idx;
        const isFound = step.foundIndex === idx || step.foundPair?.includes(idx);
        const isLeft = step.left === idx;
        const isRight = step.right === idx;

        let bg = 'var(--surface-card)';
        let fg = 'var(--ink-primary)';
        let badge = '';
        if (isFound) {
          bg = 'var(--viz-sorted)';
          fg = 'var(--viz-sorted-ink)';
          badge = '✓';
        } else if (isMid) {
          bg = 'var(--viz-comparing)';
          fg = 'var(--viz-comparing-ink)';
          badge = 'mid';
        } else if (isLeft || isRight) {
          bg = 'var(--viz-active)';
          fg = 'var(--viz-active-ink)';
          badge = isLeft && isRight ? 'L/R' : isLeft ? 'L' : 'R';
        }

        return (
          <div
            key={idx}
            role="listitem"
            className={`rounded-[var(--radius-control)] border border-b-[3px] border-[var(--border-subtle)] p-2.5 text-center transition-[opacity,transform] duration-200 ${
              isElim && !isFound ? 'opacity-30 translate-y-2' : ''
            }`}
            style={{ backgroundColor: bg, color: fg }}
          >
            <div className="text-[10px] font-mono font-semibold h-4">{badge}</div>
            <div className="text-[length:var(--text-sm)] font-mono font-bold tabular-nums">{val}</div>
            <div className="text-[10px] font-mono opacity-80 mt-0.5">[{idx}]</div>
          </div>
        );
      })}
    </div>
  </div>
);

const LinkedListStage: React.FC<{ step: LinkedListStep }> = ({ step }) => {
  const nodeSpacing = 128;
  const viewWidth = Math.max(540, step.nodes.length * nodeSpacing + 48);

  return (
    <div className="rounded-[var(--radius-mid)] bg-[var(--surface-well)] border border-[var(--border-subtle)] p-4 overflow-x-auto">
      <svg
        viewBox={`0 0 ${viewWidth} 165`}
        className="w-full min-w-[440px] h-[165px]"
        role="img"
        aria-labelledby="ll-svg-title ll-svg-desc"
      >
        <title id="ll-svg-title">In-place linked list pointer reversal diagram</title>
        <desc id="ll-svg-desc">{step.explanation}</desc>
        <defs>
          <marker id="arrow-fwd" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0,1 L9,5 L0,9 z" fill="var(--ink-muted)" />
          </marker>
          <marker id="arrow-rev" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0,1 L9,5 L0,9 z" fill="var(--viz-sorted)" />
          </marker>
        </defs>

        {step.nodes.map((node, idx) => {
          const x = 36 + idx * nodeSpacing;
          const y = 78;
          const isCurr = step.currId === node.id;
          const isPrev = step.prevId === node.id;
          const isNext = step.nextId === node.id;
          const isReversed = step.reversedIds.includes(node.id);
          const nextNodeIdx = node.nextId ? step.nodes.findIndex((n) => n.id === node.nextId) : -1;

          let fill = 'var(--surface-card)';
          let stroke = 'var(--border-interactive)';
          let ink = 'var(--ink-primary)';
          if (isCurr) {
            fill = 'var(--viz-comparing)';
            stroke = 'var(--viz-comparing)';
            ink = 'var(--viz-comparing-ink)';
          } else if (isReversed) {
            fill = 'var(--viz-sorted)';
            stroke = 'var(--viz-sorted)';
            ink = 'var(--viz-sorted-ink)';
          }

          return (
            <g key={node.id}>
              {nextNodeIdx >= 0 && (
                <line
                  x1={nextNodeIdx > idx ? x + 68 : x}
                  y1={nextNodeIdx > idx ? y + 20 : y + 32}
                  x2={nextNodeIdx > idx ? 36 + nextNodeIdx * nodeSpacing - 4 : 36 + nextNodeIdx * nodeSpacing + 72}
                  y2={nextNodeIdx > idx ? y + 20 : y + 32}
                  stroke={nextNodeIdx < idx ? 'var(--viz-sorted)' : 'var(--ink-muted)'}
                  strokeWidth="2"
                  markerEnd={nextNodeIdx < idx ? 'url(#arrow-rev)' : 'url(#arrow-fwd)'}
                />
              )}

              <rect x={x} y={y} width="68" height="44" rx="10" fill={fill} stroke={stroke} strokeWidth="2" />
              <text x={x + 34} y={y + 27} textAnchor="middle" fill={ink} fontSize="14" fontFamily="var(--font-mono)" fontWeight="700">
                {node.value}
              </text>

              {isPrev && (
                <text x={x + 34} y={y - 12} textAnchor="middle" fill="var(--accent-text)" fontSize="11" fontFamily="var(--font-mono)" fontWeight="700">
                  prev
                </text>
              )}
              {isCurr && (
                <text x={x + 34} y={y - 26} textAnchor="middle" fill="var(--status-warning-text)" fontSize="11" fontFamily="var(--font-mono)" fontWeight="700">
                  curr
                </text>
              )}
              {isNext && (
                <text x={x + 34} y={y + 62} textAnchor="middle" fill="var(--status-info-text)" fontSize="11" fontFamily="var(--font-mono)" fontWeight="700">
                  nxt
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

const TreeStage: React.FC<{ step: TreeStep }> = ({ step }) => {
  const map = new Map(step.nodes.map((n) => [n.id, n]));
  return (
    <div className="rounded-[var(--radius-mid)] bg-[var(--surface-well)] border border-[var(--border-subtle)] p-4 space-y-3">
      <svg viewBox="0 0 600 280" className="w-full h-[250px]" role="img" aria-labelledby="bst-title bst-desc">
        <title id="bst-title">Binary Search Tree In-Order Traversal</title>
        <desc id="bst-desc">{step.explanation}</desc>
        {step.nodes.map((n) => (
          <g key={`edges-${n.id}`}>
            {n.leftId && map.get(n.leftId) && (
              <line x1={n.x} y1={n.y} x2={map.get(n.leftId)!.x} y2={map.get(n.leftId)!.y} stroke="var(--border-interactive)" strokeWidth="2" />
            )}
            {n.rightId && map.get(n.rightId) && (
              <line x1={n.x} y1={n.y} x2={map.get(n.rightId)!.x} y2={map.get(n.rightId)!.y} stroke="var(--border-interactive)" strokeWidth="2" />
            )}
          </g>
        ))}

        {step.nodes.map((n) => {
          const isActive = step.activeId === n.id;
          const isVisited = step.visitedIds.includes(n.id);
          let fill = 'var(--surface-card)';
          let ink = 'var(--ink-primary)';
          if (isActive) {
            fill = 'var(--viz-comparing)';
            ink = 'var(--viz-comparing-ink)';
          } else if (isVisited) {
            fill = 'var(--viz-sorted)';
            ink = 'var(--viz-sorted-ink)';
          }
          return (
            <g key={n.id}>
              <circle cx={n.x} cy={n.y} r="22" fill={fill} stroke="var(--border-interactive)" strokeWidth="2" />
              <text x={n.x} y={n.y + 5} textAnchor="middle" fill={ink} fontSize="13" fontFamily="var(--font-mono)" fontWeight="700">
                {n.value}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="text-[length:var(--text-xs)] font-mono text-[var(--ink-secondary)]">
        In-Order Output: [{step.outputOrder.join(', ')}]
      </div>
    </div>
  );
};

/* Dijkstra / BFS Graph Stage with High-Contrast Pill Distance Badges (P0-4) */
const GraphStage: React.FC<{ step: GraphStep }> = ({ step }) => {
  const nodeMap = new Map(step.nodes.map((n) => [n.id, n]));
  const isPathEdge = (a: string, b: string) => {
    for (let i = 0; i < step.shortestPath.length - 1; i++) {
      const u = step.shortestPath[i];
      const v = step.shortestPath[i + 1];
      if ((u === a && v === b) || (u === b && v === a)) return true;
    }
    return false;
  };

  return (
    <div className="rounded-[var(--radius-mid)] bg-[var(--surface-well)] border border-[var(--border-subtle)] p-4 space-y-3">
      <svg viewBox="0 0 600 315" className="w-full h-[275px]" role="img" aria-labelledby="graph-title graph-desc">
        <title id="graph-title">Weighted graph traversal visualization</title>
        <desc id="graph-desc">{step.explanation}</desc>
        {step.edges.map((e, i) => {
          const a = nodeMap.get(e.from)!;
          const b = nodeMap.get(e.to)!;
          const isActive =
            step.activeEdge &&
            ((step.activeEdge[0] === e.from && step.activeEdge[1] === e.to) ||
              (step.activeEdge[1] === e.from && step.activeEdge[0] === e.to));
          const onShortest = isPathEdge(e.from, e.to);
          return (
            <g key={i}>
              <line
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={
                  onShortest
                    ? 'var(--viz-sorted)'
                    : isActive
                      ? 'var(--viz-comparing)'
                      : 'var(--border-interactive)'
                }
                strokeWidth={onShortest || isActive ? '3.5' : '1.75'}
              />
              <rect
                x={(a.x + b.x) / 2 - 13}
                y={(a.y + b.y) / 2 - 11}
                width="26"
                height="22"
                rx="6"
                fill="var(--surface-card)"
                stroke="var(--border-interactive)"
              />
              <text
                x={(a.x + b.x) / 2}
                y={(a.y + b.y) / 2 + 4}
                textAnchor="middle"
                fill="var(--ink-primary)"
                fontSize="12"
                fontFamily="var(--font-mono)"
                fontWeight="700"
              >
                {e.weight}
              </text>
            </g>
          );
        })}

        {step.nodes.map((n) => {
          const isCurr = step.currentId === n.id;
          const isVisited = step.visitedIds.includes(n.id);
          const onPath = step.shortestPath.includes(n.id);
          let fill = 'var(--surface-card)';
          let ink = 'var(--ink-primary)';
          if (onPath) {
            fill = 'var(--viz-sorted)';
            ink = 'var(--viz-sorted-ink)';
          } else if (isCurr) {
            fill = 'var(--viz-comparing)';
            ink = 'var(--viz-comparing-ink)';
          } else if (isVisited) {
            fill = 'var(--viz-active)';
            ink = 'var(--viz-active-ink)';
          }

          const distLabel = `d=${step.distances[n.id] ?? '∞'}`;

          return (
            <g key={n.id}>
              <circle cx={n.x} cy={n.y} r="22" fill={fill} stroke="var(--border-interactive)" strokeWidth="2" />
              <text x={n.x} y={n.y + 5} textAnchor="middle" fill={ink} fontSize="13.5" fontFamily="var(--font-mono)" fontWeight="700">
                {n.label}
              </text>
              {/* High-contrast distance pill badge (min 12px font) */}
              <rect
                x={n.x - 24}
                y={n.y + 27}
                width="48"
                height="20"
                rx="10"
                fill="var(--surface-card)"
                stroke="var(--border-interactive)"
                strokeWidth="1.2"
              />
              <text
                x={n.x}
                y={n.y + 41}
                textAnchor="middle"
                fill="var(--ink-primary)"
                fontSize="12"
                fontFamily="var(--font-mono)"
                fontWeight="700"
              >
                {distLabel}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

const DpStage: React.FC<{ step: DpStep }> = ({ step }) => (
  <div className="rounded-[var(--radius-mid)] bg-[var(--surface-well)] border border-[var(--border-subtle)] p-4 space-y-3 overflow-x-auto">
    <div className="text-[length:var(--text-xs)] font-mono text-[var(--accent-text)] font-semibold">
      Recurrence: {step.formulaText}
    </div>
    <table className="w-full text-center border-collapse font-mono text-[length:var(--text-xs)] tabular-nums">
      <thead>
        <tr>
          <th className="p-2 text-left text-[var(--ink-muted)] border-b border-[var(--border-subtle)]">Item \ Cap</th>
          {Array.from({ length: step.capacity + 1 }, (_, w) => (
            <th key={w} className="p-2 text-[var(--ink-muted)] border-b border-[var(--border-subtle)]">
              w={w}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {step.table.map((row, i) => (
          <tr key={i} className="border-b border-[var(--border-subtle)] last:border-b-0">
            <th scope="row" className="p-2 text-left text-[var(--ink-secondary)] whitespace-nowrap">
              {i === 0 ? '0 items' : `${step.items[i - 1].name} (${step.items[i - 1].weight}w, ${step.items[i - 1].value}v)`}
            </th>
            {row.map((val, w) => {
              const isActive = step.activeCell?.[0] === i && step.activeCell?.[1] === w;
              const isDep = step.dependencyCells.some(([di, dw]) => di === i && dw === w);
              return (
                <td
                  key={w}
                  className={`p-2 rounded-[4px] ${
                    isActive
                      ? 'bg-[var(--viz-comparing)] text-[var(--viz-comparing-ink)] font-bold'
                      : isDep
                        ? 'bg-[var(--viz-active)] text-[var(--viz-active-ink)] font-semibold'
                        : 'text-[var(--ink-primary)]'
                  }`}
                >
                  {val === null ? '·' : val}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/* ==========================================================================
   LIVE VARIABLE WATCH STRIP (450ms Amber Flash on Changed Values)
   ========================================================================== */

const VariableWatchStrip: React.FC<{ vars: Record<string, string | number> }> = ({ vars }) => {
  const prevRef = useRef<Record<string, string | number>>({});
  const [changedKeys, setChangedKeys] = useState<string[]>([]);

  useEffect(() => {
    const changed = Object.keys(vars).filter((k) => prevRef.current[k] !== vars[k]);
    prevRef.current = { ...vars };
    if (changed.length > 0) {
      setChangedKeys(changed);
      const t = window.setTimeout(() => setChangedKeys([]), 450);
      return () => window.clearTimeout(t);
    }
  }, [vars]);

  const entries = Object.entries(vars).slice(0, 5);
  if (entries.length === 0) return null;

  return (
    <div className="flex flex-nowrap items-center gap-x-3 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-[var(--radius-control)] bg-[var(--surface-well)] border border-[var(--border-subtle)] px-3 py-2 font-mono text-[12px] tabular-nums">
      <span className="syn-cmt text-[11px] select-none shrink-0">// watch:</span>
      {entries.map(([k, v]) => {
        const flashed = changedKeys.includes(k);
        return (
          <span
            key={k}
            className={`px-1 rounded whitespace-nowrap shrink-0 transition-colors ${
              flashed ? 'anim-amber-flash bg-[var(--status-warning-tint)]' : ''
            }`}
          >
            <span className="syn-fn">{k}</span>
            <span className="syn-op">=</span>
            <strong className="syn-num">{v}</strong>
          </span>
        );
      })}
    </div>
  );
};

export const VisualizerView: React.FC<VisualizerViewProps> = ({
  activeVisualizer,
  preferences,
  onSelectVisualizer,
  onExploredVisualizer,
  onAwardXp,
}) => {
  const meta = useMemo(
    () => VISUALIZER_CATALOG.find((v) => v.id === activeVisualizer) ?? VISUALIZER_CATALOG[0],
    [activeVisualizer]
  );

  const [mode, setMode] = useState<EngagementMode>('predict');
  const [codeLang, setCodeLang] = useState<LanguageId>('python');
  const [preset, setPreset] = useState<DatasetPresetId>('random');
  const [customArrayText, setCustomArrayText] = useState('38, 17, 64, 23, 51, 9, 45, 29');
  const [customTarget, setCustomTarget] = useState('45');
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(650);

  // Opt-In Audible Sorting (ALWAYS off by default!) + Live Note Scope
  const [audioSortEnabled, setAudioSortEnabled] = useState(false);
  const [activeNoteLabel, setActiveNoteLabel] = useState<string | null>(null);

  // Branch Prediction Combo & Socratic Hint State
  const [predictionScore, setPredictionScore] = useState({ correct: 0, total: 0, combo: 0, maxCombo: 0 });
  const [answeredStep, setAnsweredStep] = useState<number | null>(null);
  const [pickedOption, setPickedOption] = useState<number | null>(null);
  const [stepWrongCount, setStepWrongCount] = useState(0);
  const [mascotCheer, setMascotCheer] = useState(false);

  // Arcade: Sort It Yourself State (Par Swaps, Timer, Undo, 3 Stars, Copy Card)
  const [builderArr, setBuilderArr] = useState<number[]>([38, 17, 64, 23, 51, 9, 45, 29]);
  const [builderHistory, setBuilderHistory] = useState<number[][]>([]);
  const [builderSelected, setBuilderSelected] = useState<number | null>(null);
  const [builderCursor, setBuilderCursor] = useState<number>(0);
  const [builderSwaps, setBuilderSwaps] = useState(0);
  const [arcadeStartMs, setArcadeStartMs] = useState<number | null>(null);
  const [arcadeElapsedMs, setArcadeElapsedMs] = useState(0);
  const [arcadeWon, setArcadeWon] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  useEffect(() => {
    onExploredVisualizer(activeVisualizer);
  }, [activeVisualizer, onExploredVisualizer]);

  const parsedArray = useMemo(() => {
    const nums = customArrayText
      .split(/[\s,]+/)
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n) && n >= -999 && n <= 999)
      .slice(0, 12);
    return nums.length >= 4 ? nums : ADVERSARIAL_PRESETS.random.values;
  }, [customArrayText]);

  const sortedTarget = useMemo(() => [...parsedArray].sort((a, b) => a - b), [parsedArray]);
  const parSwaps = useMemo(() => computeParSwaps(parsedArray), [parsedArray]);

  const parsedTarget = useMemo(() => {
    const n = Number(customTarget);
    return Number.isFinite(n) ? n : 45;
  }, [customTarget]);

  const steps = useMemo(
    () => generateVisualizerSteps(activeVisualizer, { array: parsedArray, target: parsedTarget }),
    [activeVisualizer, parsedArray, parsedTarget]
  );

  useEffect(() => {
    setStepIdx(0);
    setPlaying(false);
    setAnsweredStep(null);
    setPickedOption(null);
    setStepWrongCount(0);
    // Auto-reset from Arcade builder to Guided Predict when switching to non-sorting algorithms
    if (
      mode === 'builder' &&
      !['quicksort', 'mergesort', 'insertionsort'].includes(activeVisualizer)
    ) {
      setMode('predict');
    }
    setBuilderArr([...parsedArray]);
    setBuilderHistory([]);
    setBuilderSelected(null);
    setBuilderCursor(0);
    setBuilderSwaps(0);
    setArcadeStartMs(null);
    setArcadeElapsedMs(0);
    setArcadeWon(false);
    setCopiedShare(false);
  }, [activeVisualizer, parsedArray, parsedTarget]);

  const currentStep = steps[Math.min(stepIdx, steps.length - 1)];
  const nextStep = steps[stepIdx + 1];
  const checkpoint = useMemo(
    () => (mode === 'predict' ? buildPredictionCheckpoint(currentStep, nextStep) : null),
    [mode, currentStep, nextStep]
  );

  // Reset per-step wrong count when moving to a new step
  useEffect(() => {
    setStepWrongCount(0);
  }, [stepIdx]);

  // Opt-in audible sorting notes when stepping through sorting visualizers
  useEffect(() => {
    if (!audioSortEnabled || currentStep.kind !== 'sorting') {
      setActiveNoteLabel(null);
      return;
    }
    const minVal = Math.min(...currentStep.array);
    const maxVal = Math.max(...currentStep.array);
    if (stepIdx === steps.length - 1) {
      soundEngine.playSortArpeggio(currentStep.array.length, true);
      setActiveNoteLabel('C4→C6');
    } else if (currentStep.swapping.length > 0) {
      const idx = currentStep.swapping[0];
      soundEngine.playSortNote(currentStep.array[idx], minVal, maxVal, true);
      setActiveNoteLabel(noteNameForValue(currentStep.array[idx], minVal, maxVal));
    } else if (currentStep.comparing.length > 0) {
      const idx = currentStep.comparing[0];
      soundEngine.playSortNote(currentStep.array[idx], minVal, maxVal, true);
      setActiveNoteLabel(noteNameForValue(currentStep.array[idx], minVal, maxVal));
    }
  }, [audioSortEnabled, currentStep, stepIdx, steps.length]);

  // Auto-playback pauses at Guided Predict checkpoints
  useEffect(() => {
    if (!playing) return;
    if (stepIdx >= steps.length - 1) {
      setPlaying(false);
      return;
    }
    if (mode === 'predict' && checkpoint && answeredStep !== stepIdx) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepIdx((prev) => Math.min(steps.length - 1, prev + 1));
    }, speedMs);
    return () => window.clearTimeout(timer);
  }, [playing, stepIdx, steps.length, speedMs, mode, checkpoint, answeredStep]);

  // Live Arcade Timer
  useEffect(() => {
    if (!arcadeStartMs || arcadeWon || mode !== 'builder') return;
    const id = window.setInterval(() => {
      setArcadeElapsedMs(Date.now() - arcadeStartMs);
    }, 100);
    return () => window.clearInterval(id);
  }, [arcadeStartMs, arcadeWon, mode]);

  // Keyboard play for Arcade: Sort It Yourself
  useEffect(() => {
    if (mode !== 'builder' || currentStep.kind !== 'sorting' || arcadeWon) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setBuilderCursor((c) => (c + 1) % builderArr.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setBuilderCursor((c) => (c - 1 + builderArr.length) % builderArr.length);
      } else if (e.key === ' ' || e.key === 'Enter') {
        if (target?.tagName === 'BUTTON') return;
        e.preventDefault();
        handleBuilderBarClick(builderCursor);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const applyPreset = (id: DatasetPresetId) => {
    setPreset(id);
    const values = ADVERSARIAL_PRESETS[id].values;
    setCustomArrayText(values.join(', '));
    setCustomTarget(String(values[Math.floor(values.length / 2)]));
  };

  const resetArcade = (nextArr?: number[]) => {
    const arr = nextArr ?? [...parsedArray];
    if (nextArr) setCustomArrayText(nextArr.join(', '));
    setBuilderArr(arr);
    setBuilderHistory([]);
    setBuilderSelected(null);
    setBuilderCursor(0);
    setBuilderSwaps(0);
    setArcadeStartMs(null);
    setArcadeElapsedMs(0);
    setArcadeWon(false);
    setCopiedShare(false);
  };

  const handleBuilderBarClick = (idx: number) => {
    if (arcadeWon) return;
    if (!arcadeStartMs) setArcadeStartMs(Date.now());
    setBuilderCursor(idx);

    if (builderSelected === null) {
      setBuilderSelected(idx);
      soundEngine.play('click');
      return;
    }
    if (builderSelected === idx) {
      setBuilderSelected(null);
      return;
    }

    const next = [...builderArr];
    [next[builderSelected], next[idx]] = [next[idx], next[builderSelected]];
    const nextSwaps = builderSwaps + 1;

    setBuilderHistory((h) => [...h, builderArr]);
    setBuilderArr(next);
    setBuilderSwaps(nextSwaps);
    setBuilderSelected(null);
    soundEngine.play('click');
    triggerHaptic([10], preferences.haptics === 'on');

    const nowSorted = next.every((v, i) => i === 0 || next[i - 1] <= v);
    if (nowSorted) {
      const elapsed = arcadeStartMs ? Date.now() - arcadeStartMs : 1000;
      setArcadeElapsedMs(elapsed);
      setArcadeWon(true);
      soundEngine.play('fanfare');
      const stars = nextSwaps <= parSwaps ? 3 : nextSwaps <= parSwaps + 3 ? 2 : 1;
      const bonusXp = stars === 3 ? 30 : stars === 2 ? 20 : 10;
      onAwardXp(bonusXp, window.innerWidth / 2, 260);
      trackEvent('arcade_sort_completed', {
        algo: activeVisualizer,
        stars,
        swaps: nextSwaps,
        par: parSwaps,
        duration_sec: Number((elapsed / 1000).toFixed(1)),
      });
    }
  };

  const handleUndoSwap = () => {
    if (builderHistory.length === 0 || arcadeWon) return;
    const prev = builderHistory[builderHistory.length - 1];
    setBuilderHistory((h) => h.slice(0, -1));
    setBuilderArr(prev);
    setBuilderSwaps((s) => Math.max(0, s - 1));
    setBuilderSelected(null);
  };

  const arcadeStars = builderSwaps <= parSwaps ? 3 : builderSwaps <= parSwaps + 3 ? 2 : 1;
  const arcadeSecondsStr = (arcadeElapsedMs / 1000).toFixed(1);
  const formattedTimer = `${String(Math.floor(arcadeElapsedMs / 60000)).padStart(2, '0')}:${String(
    Math.floor((arcadeElapsedMs % 60000) / 1000)
  ).padStart(2, '0')}`;

  const handleCopyArcadeResult = async () => {
    const starText = '★'.repeat(arcadeStars) + '☆'.repeat(3 - arcadeStars);
    const summary = `Axiom Arcade · ${meta.title.split(' (')[0]} · ${starText} · ${builderSwaps}/${parSwaps} swaps in ${arcadeSecondsStr}s`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2400);
    } catch {
      // ignore clipboard errors
    }
  };

  const handlePredictionAnswer = (idx: number, isCorrectOpt: boolean, e: React.MouseEvent<HTMLButtonElement>) => {
    if (answeredStep === stepIdx) return;

    if (isCorrectOpt) {
      setAnsweredStep(stepIdx);
      setPickedOption(idx);
      const nextCombo = predictionScore.combo + 1;
      setPredictionScore((prev) => ({
        correct: prev.correct + 1,
        total: prev.total + 1,
        combo: nextCombo,
        maxCombo: Math.max(prev.maxCombo, nextCombo),
      }));
      setMascotCheer(true);
      window.setTimeout(() => setMascotCheer(false), 700);
      soundEngine.play('correct');
      triggerHaptic([12], preferences.haptics === 'on');
      const xpGain = nextCombo >= 3 ? 10 : 5;
      onAwardXp(xpGain, e.clientX, e.clientY);
    } else {
      const nextWrong = stepWrongCount + 1;
      setStepWrongCount(nextWrong);
      setPickedOption(idx);
      soundEngine.play('wrong');
      triggerHaptic([18, 40, 18], preferences.haptics === 'on');
      if (nextWrong >= 2) {
        setAnsweredStep(stepIdx);
        setPredictionScore((prev) => ({
          ...prev,
          total: prev.total + 1,
          combo: 0,
        }));
        trackEvent('contextual_hint_shown', { context: 'visualizer_predict', algo: activeVisualizer });
      }
    }
  };

  // Build Live Variable Watch map from current step
  const liveVariables = useMemo<Record<string, string | number>>(() => {
    if (currentStep.kind === 'sorting') {
      const vars: Record<string, string | number> = {
        ...currentStep.pointers,
        cmp: currentStep.comparisons,
        swaps: currentStep.swaps,
      };
      if (currentStep.pivotIndex !== undefined) {
        vars.pivot = currentStep.array[currentStep.pivotIndex];
      }
      if (currentStep.range) {
        vars.lo = currentStep.range[0];
        vars.hi = currentStep.range[1];
      }
      return vars;
    }
    if (currentStep.kind === 'search') {
      const vars: Record<string, string | number> = {
        target: currentStep.target,
        L: currentStep.left,
        R: currentStep.right,
        cmp: currentStep.comparisons,
      };
      if (currentStep.mid !== undefined) {
        vars.mid = currentStep.mid;
        vars['arr[mid]'] = currentStep.array[currentStep.mid];
      }
      return vars;
    }
    return {};
  }, [currentStep]);

  const highlightedLine = resolveCodeLine(activeVisualizer, codeLang, currentStep.line);
  const codeLines = meta.code[codeLang];
  const supportsArrayInput = ['quicksort', 'mergesort', 'insertionsort', 'binarysearch', 'twopointers', 'linkedlist'].includes(
    activeVisualizer
  );

  const accuracyPct =
    predictionScore.total > 0
      ? Math.round((predictionScore.correct / predictionScore.total) * 100)
      : 0;

  const shortTitle = meta.title.split(' (')[0];

  const ALGO_GROUPS: ReadonlyArray<{ label: string; ids: VisualizerId[] }> = [
    { label: 'Sorting', ids: ['quicksort', 'mergesort', 'insertionsort'] },
    { label: 'Search & Pointers', ids: ['binarysearch', 'twopointers'] },
    { label: 'Lists & Trees', ids: ['linkedlist', 'bst'] },
    { label: 'Graphs & Dynamic Programming', ids: ['dijkstra', 'bfs', 'knapsack'] },
  ];

  const handleModeKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % MODE_TABS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + MODE_TABS.length) % MODE_TABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = MODE_TABS.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      const nextMode = MODE_TABS[nextIdx].id;
      setMode(nextMode);
      setPlaying(false);
      document.getElementById(`viz-mode-tab-${nextMode}`)?.focus();
    }
  };

  const handleLangKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % LANG_TABS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + LANG_TABS.length) % LANG_TABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = LANG_TABS.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      const nextLang = LANG_TABS[nextIdx].id;
      setCodeLang(nextLang);
      document.getElementById(`viz-lang-tab-${nextLang}`)?.focus();
    }
  };

  return (
    <main id="main-content" className="max-w-6xl mx-auto w-full px-4 sm:px-8 py-6 sm:py-8 space-y-6">
      {/* Clean Single-Row Header: Big Title + Categorized Algorithm Dropdown + Mode Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
        <div className="flex flex-wrap items-center gap-3.5">
          <h1 className="type-h1">
            <span className="syn-kw">algo</span>
            <span className="syn-op">::</span>
            <span className="syn-fn">{shortTitle}</span>
          </h1>
          <label className="sr-only" htmlFor="viz-algo-select">
            Choose algorithm
          </label>
          <select
            id="viz-algo-select"
            value={activeVisualizer}
            onChange={(e) => onSelectVisualizer(e.target.value as VisualizerId)}
            className="min-h-[38px] px-3 rounded-[var(--radius-control)] bg-[var(--surface-card)] border border-[var(--border-interactive)] text-[length:var(--text-xs)] font-semibold text-[var(--ink-primary)]"
          >
            {ALGO_GROUPS.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.ids.map((id) => {
                  const item = VISUALIZER_CATALOG.find((v) => v.id === id);
                  if (!item) return null;
                  return (
                    <option key={item.id} value={item.id}>
                      {item.title.split(' (')[0]}
                    </option>
                  );
                })}
              </optgroup>
            ))}
          </select>
        </div>

        <div
          role="tablist"
          aria-label="Visualizer learning mode"
          className="inline-flex flex-wrap sm:flex-nowrap shrink-0 gap-1 p-1 rounded-[var(--radius-inner)] bg-[var(--surface-well)] border border-[var(--border-subtle)]"
        >
          {MODE_TABS.map((t, idx) => {
            const active = mode === t.id;
            return (
              <button
                key={t.id}
                id={`viz-mode-tab-${t.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                tabIndex={active ? 0 : -1}
                onClick={() => {
                  setMode(t.id);
                  setPlaying(false);
                }}
                onKeyDown={(e) => handleModeKeyDown(e, idx)}
                className={`min-h-[36px] px-3 rounded-[var(--radius-control)] text-[length:var(--text-xs)] font-semibold whitespace-nowrap inline-flex items-center gap-1.5 transition-[background-color,color] duration-150 ${
                  active
                    ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                    : t.id === 'builder'
                      ? 'text-[var(--status-warning-text)] hover:bg-[var(--status-warning-tint)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-s3)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {t.id === 'builder' && <Trophy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split Grid (7/5 Split with Spacious Padding) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 surface-flat rounded-[var(--radius-card)] p-5 sm:p-6 space-y-4">
          {/* Complexity & Rule Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)] text-[length:var(--text-xs)]">
            <span className="text-[var(--ink-secondary)]">
              <span className="syn-cmt font-semibold mr-1">// rule:</span>
              <AutoSyntaxText text={meta.invariant} />
            </span>
            <span className="font-mono font-semibold shrink-0">
              <span className="syn-kw">time</span> <span className="syn-type">{meta.timeComplexity}</span>{' '}
              <span className="syn-op">·</span>{' '}
              <span className="syn-kw">space</span> <span className="syn-num">{meta.spaceComplexity}</span>
            </span>
          </div>

          {/* Try Custom Inputs Panel */}
          {mode === 'sandbox' && supportsArrayInput && (
            <div className="rounded-[var(--radius-inner)] bg-[var(--surface-well)] border border-[var(--border-subtle)] p-4 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {(Object.keys(ADVERSARIAL_PRESETS) as DatasetPresetId[]).map((pid) => (
                  <button
                    key={pid}
                    type="button"
                    onClick={() => applyPreset(pid)}
                    className={`min-h-[36px] px-3 rounded-[var(--radius-control)] text-[length:var(--text-xs)] font-semibold border transition-colors inline-flex items-center gap-2 ${
                      preset === pid
                        ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-text)]'
                        : 'bg-[var(--surface-card)] border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    <PresetMiniBars values={ADVERSARIAL_PRESETS[pid].values} />
                    <span>{ADVERSARIAL_PRESETS[pid].label}</span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    const rand = Array.from({ length: 8 }, () => Math.floor(Math.random() * 78) + 8);
                    setCustomArrayText(rand.join(', '));
                  }}
                  className="btn-ghost !min-h-[34px] !text-[length:var(--text-xs)]"
                >
                  <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                  Randomize
                </button>
              </div>
              <p className="text-[length:var(--text-xs)] text-[var(--ink-muted)]">
                {ADVERSARIAL_PRESETS[preset].note}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="sm:col-span-2 block space-y-1">
                  <span className="text-[length:var(--text-xs)] font-semibold text-[var(--ink-secondary)]">
                    Custom Array (4 to 12 integers)
                  </span>
                  <input
                    type="text"
                    value={customArrayText}
                    onChange={(e) => setCustomArrayText(e.target.value)}
                    className="w-full min-h-[38px] px-3 rounded-[var(--radius-control)] bg-[var(--surface-card)] border border-[var(--border-interactive)] text-[length:var(--text-sm)] font-mono text-[var(--ink-primary)]"
                  />
                </label>
                {(activeVisualizer === 'binarysearch' || activeVisualizer === 'twopointers') && (
                  <label className="block space-y-1">
                    <span className="text-[length:var(--text-xs)] font-semibold text-[var(--ink-secondary)]">
                      Target Value
                    </span>
                    <input
                      type="number"
                      value={customTarget}
                      onChange={(e) => setCustomTarget(e.target.value)}
                      className="w-full min-h-[38px] px-3 rounded-[var(--radius-control)] bg-[var(--surface-card)] border border-[var(--border-interactive)] text-[length:var(--text-sm)] font-mono text-[var(--ink-primary)]"
                    />
                  </label>
                )}
              </div>
            </div>
          )}

          {/* Arcade: Sort It Yourself Game HUD Bar */}
          {mode === 'builder' && currentStep.kind === 'sorting' && (
            <div className="rounded-[var(--radius-inner)] bg-[var(--accent-tint)] border border-[var(--accent-border)] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-[var(--surface-card)] border border-[var(--border-subtle)] text-[length:var(--text-xs)] font-mono font-bold tabular-nums text-[var(--ink-primary)]">
                    Swaps: {builderSwaps} / Par {parSwaps}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-[var(--surface-card)] border border-[var(--border-subtle)] text-[length:var(--text-xs)] font-mono font-bold tabular-nums text-[var(--ink-primary)]">
                    {formattedTimer}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={builderHistory.length === 0 || arcadeWon}
                    onClick={handleUndoSwap}
                    className="btn-secondary !min-h-[34px] !px-2.5 !text-[length:var(--text-xs)]"
                  >
                    <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Undo
                  </button>
                  <button
                    type="button"
                    onClick={() => resetArcade()}
                    className="btn-secondary !min-h-[34px] !px-2.5 !text-[length:var(--text-xs)]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    Reset
                  </button>
                </div>
              </div>
              <p className="text-[length:var(--text-xs)] text-[var(--ink-secondary)]">
                Click any two bars to swap them into ascending order (or use <kbd className="font-mono">←</kbd>/<kbd className="font-mono">→</kbd> and <kbd className="font-mono">Space</kbd>). Beat <strong>{parSwaps} swaps</strong> for 3 stars!
              </p>
            </div>
          )}

          {mode === 'builder' && currentStep.kind !== 'sorting' && (
            <div className="rounded-[var(--radius-inner)] bg-[var(--surface-well)] border border-[var(--border-subtle)] p-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-[length:var(--text-sm)] text-[var(--ink-secondary)]">
                Arcade manual sorting is available for sorting algorithms (Quick Sort, Merge Sort, Insertion Sort).
              </p>
              <button
                type="button"
                onClick={() => onSelectVisualizer('quicksort')}
                className="btn-primary !min-h-[36px] !text-[length:var(--text-xs)]"
              >
                Open Quick Sort
              </button>
            </div>
          )}

          {/* Arcade 3-Star Victory & Shareable Result Card */}
          {mode === 'builder' && arcadeWon && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-[var(--radius-card)] bg-[var(--surface-card)] border-2 border-[var(--accent-solid)] p-5 space-y-4 text-center"
            >
              <div className="flex items-center justify-center gap-1.5" aria-label={`${arcadeStars} out of 3 stars`}>
                {[1, 2, 3].map((s) => (
                  <Star
                    key={s}
                    className={`w-7 h-7 ${
                      s <= arcadeStars
                        ? 'text-[var(--color-xp)] fill-[var(--color-xp)]'
                        : 'text-[var(--border-subtle)]'
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <div className="space-y-1">
                <h2 className="type-h3 text-[var(--ink-primary)]">
                  {arcadeStars === 3
                    ? 'Par Beaten! Optimal Sort!'
                    : arcadeStars === 2
                      ? 'Clean Sort!'
                      : 'Array Sorted!'}
                </h2>
                <p className="text-[length:var(--text-sm)] text-[var(--ink-secondary)] font-mono tabular-nums">
                  {builderSwaps} / {parSwaps} par swaps · {arcadeSecondsStr}s · +{arcadeStars === 3 ? 30 : arcadeStars === 2 ? 20 : 10} XP
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleCopyArcadeResult()}
                  className="btn-primary !min-h-[38px] !text-[length:var(--text-xs)]"
                >
                  {copiedShare ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedShare ? 'Copied!' : 'Copy Result'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const next = Array.from({ length: 8 }, () => Math.floor(Math.random() * 80) + 8);
                    resetArcade(next);
                  }}
                  className="btn-secondary !min-h-[38px] !text-[length:var(--text-xs)]"
                >
                  Play New Array
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const harder = Array.from({ length: 10 }, () => Math.floor(Math.random() * 90) + 5);
                    resetArcade(harder);
                  }}
                  className="btn-ghost !min-h-[38px] !text-[length:var(--text-xs)]"
                >
                  Try Harder (10 bars)
                </button>
              </div>
            </div>
          )}

          {/* Active Visual Stage */}
          {currentStep.kind === 'sorting' && (
            <SortingStage
              step={currentStep}
              builderMode={mode === 'builder'}
              builderArray={builderArr}
              sortedTarget={sortedTarget}
              selectedBar={builderSelected}
              cursorIdx={builderCursor}
              speedMs={speedMs}
              mascotCheer={mascotCheer}
              onBuilderBarClick={handleBuilderBarClick}
            />
          )}
          {currentStep.kind === 'search' && <SearchStage step={currentStep} mascotCheer={mascotCheer} />}
          {currentStep.kind === 'linkedlist' && <LinkedListStage step={currentStep} />}
          {currentStep.kind === 'tree' && <TreeStage step={currentStep} />}
          {currentStep.kind === 'graph' && <GraphStage step={currentStep} />}
          {currentStep.kind === 'dp' && <DpStage step={currentStep} />}

          {/* Guided Branch Prediction Checkpoint with SVG Accuracy Ring & Combo Streak */}
          {mode === 'predict' && checkpoint && (
            <div className="rounded-[var(--radius-inner)] bg-[var(--surface-well)] border border-[var(--accent-border)] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-[length:var(--text-xs)] font-semibold text-[var(--accent-text)]">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  Branch Prediction Checkpoint
                </span>

                <div className="flex items-center gap-2.5">
                  {predictionScore.combo >= 2 && (
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-display font-bold inline-flex items-center gap-1 ${
                        predictionScore.combo >= 3
                          ? 'bg-[var(--color-xp)] text-[var(--ink-on-warning)]'
                          : 'bg-[var(--accent-tint)] text-[var(--accent-text)]'
                      }`}
                    >
                      <Flame className="w-3 h-3" aria-hidden="true" />
                      {predictionScore.combo}× Streak
                    </span>
                  )}
                  <RadialProgressRing
                    value={accuracyPct}
                    size={38}
                    strokeWidth={3.5}
                    label={`${accuracyPct}%`}
                    ariaLabel={`Prediction accuracy: ${predictionScore.correct} of ${predictionScore.total}`}
                  />
                </div>
              </div>

              <p className="text-[length:var(--text-sm)] font-medium text-[var(--ink-primary)]">
                {checkpoint.question}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {checkpoint.options.map((opt, idx) => {
                  const answered = answeredStep === stepIdx;
                  const isCorrectOpt = idx === checkpoint.correctIndex;
                  const isPicked = pickedOption === idx;
                  const state = answered
                    ? isCorrectOpt
                      ? 'correct'
                      : isPicked
                        ? 'wrong'
                        : 'idle'
                    : isPicked && !isCorrectOpt
                      ? 'wrong'
                      : 'idle';

                  return (
                    <TactileOption
                      key={opt}
                      label={opt}
                      state={state}
                      disabled={answered}
                      onClick={(e) => handlePredictionAnswer(idx, isCorrectOpt, e)}
                    />
                  );
                })}
              </div>

              {/* 1st Wrong Nudge */}
              {stepWrongCount === 1 && answeredStep !== stepIdx && (
                <div className="rounded-[var(--radius-control)] bg-[var(--status-warning-tint)] border border-[var(--color-xp)] p-3 flex items-start gap-2.5">
                  <PointerMascot name="i" state="look" lookDirection="up" size={28} />
                  <p className="text-[length:var(--text-xs)] text-[var(--ink-primary)]">
                    Not quite: look closely at the highlighted elements and the invariant above, then try again!
                  </p>
                </div>
              )}

              {answeredStep === stepIdx && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[length:var(--text-xs)] text-[var(--ink-secondary)]">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[var(--accent-text)] shrink-0" aria-hidden="true" />
                    {checkpoint.rationale}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setStepIdx((s) => Math.min(steps.length - 1, s + 1));
                      setAnsweredStep(null);
                      setPickedOption(null);
                    }}
                    className="btn-primary !min-h-[36px] !text-[length:var(--text-xs)]"
                  >
                    Advance Step
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Live Narration & Single-Row Playback Controls (including Opt-In Audible Sorting) */}
          {mode !== 'builder' && (
            <div className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)]">
              <div
                role="status"
                aria-live="polite"
                aria-atomic="true"
                className="rounded-[var(--radius-control)] bg-[var(--surface-well)] border border-[var(--border-subtle)] px-3.5 py-2 text-[length:var(--text-xs)] sm:text-[length:var(--text-sm)] text-[var(--ink-primary)] leading-snug"
              >
                <span className="font-mono text-[length:var(--text-xs)] font-semibold syn-num mr-1.5">
                  step[{stepIdx + 1}/{steps.length}]:
                </span>
                <AutoSyntaxText text={currentStep.explanation} />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setStepIdx(0);
                    }}
                    aria-label="Reset to first step"
                    className="btn-secondary !px-2 !min-w-[38px] !min-h-[38px]"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={stepIdx === 0}
                    onClick={() => {
                      setPlaying(false);
                      setStepIdx((s) => Math.max(0, s - 1));
                    }}
                    aria-label="Previous step"
                    className="btn-secondary !px-2 !min-w-[38px] !min-h-[38px]"
                  >
                    <SkipBack className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (stepIdx >= steps.length - 1) setStepIdx(0);
                      setPlaying((p) => !p);
                    }}
                    aria-label={playing ? 'Pause animation' : 'Play animation'}
                    className="btn-primary !px-3.5 !min-w-[88px] !min-h-[38px]"
                  >
                    {playing ? (
                      <>
                        <Pause className="w-4 h-4" aria-hidden="true" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4" aria-hidden="true" />
                        Play
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={stepIdx >= steps.length - 1}
                    onClick={() => {
                      setPlaying(false);
                      setStepIdx((s) => Math.min(steps.length - 1, s + 1));
                    }}
                    aria-label="Next step"
                    className="btn-secondary !px-2 !min-w-[38px] !min-h-[38px]"
                  >
                    <SkipForward className="w-4 h-4" aria-hidden="true" />
                  </button>

                  {/* Opt-In Audible Sorting Toggle */}
                  {currentStep.kind === 'sorting' && (
                    <button
                      type="button"
                      onClick={() => setAudioSortEnabled((a) => !a)}
                      aria-pressed={audioSortEnabled}
                      className={`min-h-[38px] px-2.5 rounded-[var(--radius-control)] border text-[length:var(--text-xs)] font-semibold whitespace-nowrap inline-flex items-center gap-1.5 transition-colors ${
                        audioSortEnabled
                          ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-text)]'
                          : 'bg-[var(--surface-card)] border-[var(--border-interactive)] text-[var(--ink-secondary)] hover:bg-[var(--surface-s3)]'
                      }`}
                    >
                      {audioSortEnabled ? (
                        <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>{audioSortEnabled ? 'Audio On' : 'Audio'}</span>
                      {audioSortEnabled && activeNoteLabel && (
                        <span
                          key={`${stepIdx}-${activeNoteLabel}`}
                          className="anim-note-ping px-1.5 py-0.5 rounded bg-[var(--accent-solid)] text-[var(--accent-on-solid)] font-mono text-[10px] font-bold"
                        >
                          ♪ {activeNoteLabel}
                        </span>
                      )}
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2 min-w-[136px]">
                  <label htmlFor="viz-speed-slider" className="text-[11px] font-semibold text-[var(--ink-secondary)] shrink-0">
                    Speed
                  </label>
                  <input
                    id="viz-speed-slider"
                    type="range"
                    min={180}
                    max={1400}
                    step={60}
                    value={1580 - speedMs}
                    onChange={(e) => setSpeedMs(1580 - Number(e.target.value))}
                    aria-label="Playback speed"
                    className="axiom-range w-24"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="viz-step-scrubber" className="sr-only">
                  Scrub execution timeline step
                </label>
                <input
                  id="viz-step-scrubber"
                  type="range"
                  min={0}
                  max={Math.max(0, steps.length - 1)}
                  value={stepIdx}
                  onChange={(e) => {
                    setPlaying(false);
                    setStepIdx(Number(e.target.value));
                  }}
                  className="axiom-range"
                />
              </div>
            </div>
          )}
        </div>

        {/* Right Synced Code Trace + Live Variable Watch */}
        <aside className="xl:col-span-5 surface-flat rounded-[var(--radius-card)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="type-h4 whitespace-nowrap shrink-0">
              <span className="syn-type">trace</span>
              <span className="syn-op">.</span>
              <span className="syn-fn">live</span>
              <span className="syn-op">()</span>
            </h2>
            <div
              role="tablist"
              aria-label="Trace programming language"
              className="flex gap-1 p-1 rounded-[var(--radius-control)] bg-[var(--surface-well)] border border-[var(--border-subtle)] shrink-0"
            >
              {LANG_TABS.map((lt, idx) => {
                const active = codeLang === lt.id;
                return (
                  <button
                    key={lt.id}
                    type="button"
                    role="tab"
                    id={`viz-lang-tab-${lt.id}`}
                    aria-selected={active}
                    aria-controls="viz-code-panel"
                    tabIndex={active ? 0 : -1}
                    onClick={() => setCodeLang(lt.id)}
                    onKeyDown={(e) => handleLangKeyDown(e, idx)}
                    className={`min-h-[30px] px-2.5 rounded-[var(--radius-chip)] text-[length:var(--text-xs)] font-semibold whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                        : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {lt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <VariableWatchStrip vars={liveVariables} />

          <div id="viz-code-panel" role="tabpanel" aria-labelledby={`viz-lang-tab-${codeLang}`}>
            <ScrollableCodeFrame
              lines={codeLines}
              label={`${codeLang.toUpperCase()} · Live trace`}
              highlightedLine={highlightedLine}
              defaultWrapped={true}
            />
          </div>
        </aside>
      </div>
    </main>
  );
};
