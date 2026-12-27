import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Play,
  RotateCcw,
  Search,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import type { StudioPreferences, VisualizerId } from '../../types';
import { triggerHaptic } from '../../utils/preferences';
import { soundEngine } from '../../utils/soundEngine';
import { trackEvent } from '../../utils/telemetry';
import { PointerMascot } from './PointerMascot';
import { TactileOption } from './TactilePrimitives';

interface HeroLabBenchProps {
  preferences: StudioPreferences;
  onOpenVisualizer: (id: VisualizerId) => void;
  onAwardXp: (amount: number, fromX: number, fromY: number) => void;
  benchRef?: React.RefObject<HTMLDivElement | null>;
  firstChoiceRef?: React.RefObject<HTMLDivElement | null>;
}

const SORTED_DECKS = [
  { arr: [8, 17, 24, 31, 45, 58, 72], target: 45 },
  { arr: [6, 14, 21, 35, 48, 63, 81], target: 14 },
  { arr: [11, 19, 28, 42, 55, 67, 90], target: 67 },
  { arr: [5, 13, 27, 38, 44, 59, 76], target: 27 },
];

function makeScrambledBars(): Array<{ id: string; val: number }> {
  const pool = [24, 42, 68, 86, 54];
  // Fisher-Yates shuffle ensuring not already sorted
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  if (pool.every((v, i) => i === 0 || pool[i - 1] <= v)) {
    [pool[0], pool[pool.length - 1]] = [pool[pool.length - 1], pool[0]];
  }
  return pool.map((val, idx) => ({ id: `bar-${val}-${idx}`, val }));
}

function countInversions(items: Array<{ val: number }>): number {
  let inv = 0;
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      if (items[i].val > items[j].val) inv++;
    }
  }
  return inv;
}

/**
 * Interactive Hero Lab Bench — Two immediately playable CS toys right in the hero:
 * 1. Multi-step Binary Search Slicer (hunt the target down to 1 tile, scramble new rounds!)
 * 2. Live 5-Bar Tactile Sort Toy (click to swap bars, count inversions, or watch Auto-Sort!)
 */
export const HeroLabBench: React.FC<HeroLabBenchProps> = ({
  preferences,
  onOpenVisualizer,
  onAwardXp,
  benchRef,
  firstChoiceRef,
}) => {
  const mountTimeRef = useRef(Date.now());
  const [toyMode, setToyMode] = useState<'binary' | 'sort'>('binary');

  // --- TOY 1: FULL MULTI-STEP BINARY SEARCH SLICER ---
  const [deckIdx, setDeckIdx] = useState(0);
  const deck = SORTED_DECKS[deckIdx];
  const [left, setLeft] = useState(0);
  const [right, setRight] = useState(deck.arr.length - 1);
  const [stepsTaken, setStepsTaken] = useState(0);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [lastWrongDir, setLastWrongDir] = useState<'left' | 'right' | null>(null);
  const [searchRewarded, setSearchRewarded] = useState(false);

  const mid = Math.floor((left + right) / 2);
  const midVal = deck.arr[mid];
  const found = midVal === deck.target;
  const correctAction: 'discard-left' | 'discard-right' | 'found' =
    midVal === deck.target
      ? 'found'
      : midVal < deck.target
        ? 'discard-left'
        : 'discard-right';

  const resetBinary = (nextDeckIdx = deckIdx) => {
    const next = SORTED_DECKS[nextDeckIdx];
    setDeckIdx(nextDeckIdx);
    setLeft(0);
    setRight(next.arr.length - 1);
    setStepsTaken(0);
    setWrongAttempts(0);
    setLastWrongDir(null);
  };

  const handleBinaryMove = (
    choice: 'discard-left' | 'discard-right',
    coords?: { x: number; y: number }
  ) => {
    if (found) return;
    trackEvent('warmup_started');

    if (choice === correctAction) {
      const nextLeft = choice === 'discard-left' ? mid + 1 : left;
      const nextRight = choice === 'discard-right' ? mid - 1 : right;
      const nextMid = Math.floor((nextLeft + nextRight) / 2);
      const nowFound = deck.arr[nextMid] === deck.target;

      setLeft(nextLeft);
      setRight(nextRight);
      setStepsTaken((s) => s + 1);
      setWrongAttempts(0);
      setLastWrongDir(null);

      soundEngine.play(nowFound ? 'fanfare' : 'correct');
      triggerHaptic(nowFound ? [14, 30, 14] : [12], preferences.haptics === 'on');

      if (nowFound) {
        trackEvent('warmup_completed', {
          correct: true,
          time_to_first_click_ms: Date.now() - mountTimeRef.current,
        });
        if (!searchRewarded) {
          setSearchRewarded(true);
          const rect = benchRef?.current?.getBoundingClientRect();
          const fx = coords?.x ?? (rect ? rect.left + rect.width / 2 : window.innerWidth / 2);
          const fy = coords?.y ?? (rect ? rect.top + rect.height / 2 : 280);
          onAwardXp(15, fx, fy);
        }
      }
    } else {
      const nextWrong = wrongAttempts + 1;
      setWrongAttempts(nextWrong);
      setLastWrongDir(choice === 'discard-left' ? 'left' : 'right');
      soundEngine.play('wrong');
      triggerHaptic([18, 40, 18], preferences.haptics === 'on');
      if (nextWrong === 2) {
        trackEvent('contextual_hint_shown', { context: 'home_warmup' });
      }
    }
  };

  // Keyboard ← / → support when Binary Search toy is active and focus is inside or on body
  useEffect(() => {
    if (toyMode !== 'binary' || found) return;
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
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleBinaryMove('discard-left');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleBinaryMove('discard-right');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toyMode, found, left, right, mid, midVal, deckIdx]);

  // --- TOY 2: LIVE 5-BAR TACTILE SORT SANDBOX ---
  const [sortBars, setSortBars] = useState<Array<{ id: string; val: number }>>(() => [
    { id: 'b-68', val: 68 },
    { id: 'b-24', val: 24 },
    { id: 'b-86', val: 86 },
    { id: 'b-42', val: 42 },
    { id: 'b-54', val: 54 },
  ]);
  const [pickedBarIdx, setPickedBarIdx] = useState<number | null>(null);
  const [sortSwaps, setSortSwaps] = useState(0);
  const [autoSorting, setAutoSorting] = useState(false);
  const [sortRewarded, setSortRewarded] = useState(false);

  const inversions = countInversions(sortBars);
  const sortDone = inversions === 0;

  const handleSortBarClick = (idx: number, e: React.MouseEvent<HTMLButtonElement>) => {
    if (autoSorting) return;
    if (pickedBarIdx === null) {
      setPickedBarIdx(idx);
      soundEngine.play('click');
      return;
    }
    if (pickedBarIdx === idx) {
      setPickedBarIdx(null);
      return;
    }
    const next = [...sortBars];
    [next[pickedBarIdx], next[idx]] = [next[idx], next[pickedBarIdx]];
    setSortBars(next);
    setPickedBarIdx(null);
    setSortSwaps((s) => s + 1);

    const nowSorted = countInversions(next) === 0;
    soundEngine.play(nowSorted ? 'fanfare' : 'click');
    triggerHaptic(nowSorted ? [14, 30, 14] : [10], preferences.haptics === 'on');

    if (nowSorted && !sortRewarded) {
      setSortRewarded(true);
      onAwardXp(10, e.clientX, e.clientY);
    }
  };

  // Auto-sort step animation for Toy 2
  useEffect(() => {
    if (!autoSorting) return;
    const t = window.setTimeout(() => {
      const next = [...sortBars];
      let swapped = false;
      for (let i = 0; i < next.length - 1; i++) {
        if (next[i].val > next[i + 1].val) {
          [next[i], next[i + 1]] = [next[i + 1], next[i]];
          swapped = true;
          break;
        }
      }
      if (swapped) {
        setSortBars(next);
        setSortSwaps((s) => s + 1);
        soundEngine.playSortNote(next[0].val, 20, 90, preferences.soundEffects === 'on');
      } else {
        setAutoSorting(false);
        soundEngine.play('correct');
      }
    }, 260);
    return () => window.clearTimeout(t);
  }, [autoSorting, sortBars, preferences.soundEffects]);

  const mascotIState = found ? 'cheer' : wrongAttempts > 0 ? 'sad' : 'look';
  const mascotJState = found ? 'cheer' : 'idle';
  const remainingCount = right - left + 1;

  return (
    <div
      ref={benchRef}
      className="surface-elevated rounded-[var(--radius-outer)] p-3.5 sm:p-5 lg:p-6 space-y-3 sm:space-y-4"
    >
      {/* Instrument Mode Switcher (Compact Single-Row — Never Overflows 390px or Wraps Desktop) */}
      <div className="flex items-center justify-between gap-2 min-w-0">
        <div
          role="tablist"
          aria-label="Interactive hero lab toys"
          className="inline-flex gap-0.5 sm:gap-1 p-1 rounded-[var(--radius-inner)] bg-[var(--surface-well)] border-[1.5px] border-[var(--comic-ink)] min-w-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={toyMode === 'binary'}
            onClick={() => setToyMode('binary')}
            className={`min-h-[34px] px-2 sm:px-3 rounded-[var(--radius-control)] text-[11px] sm:text-[length:var(--text-xs)] font-bold whitespace-nowrap inline-flex items-center gap-1 sm:gap-1.5 transition-[background-color,color] duration-150 ${
              toyMode === 'binary'
                ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] border border-[var(--comic-ink)] shadow-[0_2px_0_0_var(--comic-ink)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] border border-transparent'
            }`}
          >
            <Search className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            Binary Search
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={toyMode === 'sort'}
            onClick={() => setToyMode('sort')}
            className={`min-h-[34px] px-2 sm:px-3 rounded-[var(--radius-control)] text-[11px] sm:text-[length:var(--text-xs)] font-bold whitespace-nowrap inline-flex items-center gap-1 sm:gap-1.5 transition-[background-color,color] duration-150 ${
              toyMode === 'sort'
                ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] border border-[var(--comic-ink)] shadow-[0_2px_0_0_var(--comic-ink)]'
                : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] border border-transparent'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            Swap Sort
          </button>
        </div>

        {toyMode === 'binary' ? (
          <button
            type="button"
            onClick={() => resetBinary((deckIdx + 1) % SORTED_DECKS.length)}
            aria-label="New binary search target"
            title="New target"
            className="shrink-0 whitespace-nowrap min-h-[34px] px-2.5 rounded-[var(--radius-control)] border-[1.5px] border-[var(--comic-ink)] bg-[var(--surface-well)] shadow-[0_2px_0_0_var(--comic-ink)] hover:bg-[var(--surface-s3)] text-[var(--ink-primary)] text-[length:var(--text-xs)] font-bold inline-flex items-center gap-1.5 transition-colors"
          >
            <Shuffle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Shuffle</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setAutoSorting(false);
              setSortBars(makeScrambledBars());
              setPickedBarIdx(null);
              setSortSwaps(0);
            }}
            aria-label="Scramble bars"
            title="Scramble bars"
            className="shrink-0 whitespace-nowrap min-h-[34px] px-2.5 rounded-[var(--radius-control)] border-[1.5px] border-[var(--comic-ink)] bg-[var(--surface-well)] shadow-[0_2px_0_0_var(--comic-ink)] hover:bg-[var(--surface-s3)] text-[var(--ink-primary)] text-[length:var(--text-xs)] font-bold inline-flex items-center gap-1.5 transition-colors"
          >
            <Shuffle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Scramble</span>
          </button>
        )}
      </div>

      {/* TOY 1: MULTI-STEP BINARY SEARCH SLICER */}
      {toyMode === 'binary' && (
        <div className="space-y-3 sm:space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[length:var(--text-xs)] sm:text-[length:var(--text-sm)]">
            <span className="text-[var(--ink-secondary)]">
              Find{' '}
              <strong
                translate="no"
                className="font-mono text-[var(--ink-primary)] bg-[var(--surface-well)] border border-[var(--border-subtle)] px-1.5 py-0.5 rounded-[var(--radius-chip)]"
              >
                {deck.target}
              </strong>{' '}
              from{' '}
              <code
                translate="no"
                className="px-1.5 py-0.5 rounded-[var(--radius-chip)] bg-[var(--status-warning-tint)] text-[var(--status-warning-text)] font-semibold"
              >
                arr[{mid}] = {midVal}
              </code>
            </span>
            <span className="text-[11px] font-mono tabular-nums px-2 py-0.5 rounded-full bg-[var(--surface-well)] text-[var(--ink-secondary)]">
              {remainingCount} left · {stepsTaken} {stepsTaken === 1 ? 'cut' : 'cuts'}
            </span>
          </div>

          {/* Physical Lab Stage with Walking i / j Pointer Badges */}
          <div className="lab-stage-grid rounded-[var(--radius-mid)] border-[1.5px] border-[var(--comic-ink)] p-2.5 sm:p-4 space-y-1.5 sm:space-y-2">
            <div className="grid grid-cols-7 gap-1 sm:gap-1.5 items-end min-h-[34px]" aria-hidden="true">
              {deck.arr.map((_, idx) => (
                <div key={idx} className="flex justify-center">
                  {idx === left && (
                    <PointerMascot
                      name="i"
                      state={mascotIState}
                      lookDirection="right"
                      size={32}
                    />
                  )}
                  {idx === right && left !== right && (
                    <PointerMascot
                      name="j"
                      state={mascotJState}
                      lookDirection="left"
                      size={32}
                    />
                  )}
                </div>
              ))}
            </div>

            <div
              className="grid grid-cols-7 gap-1 sm:gap-1.5"
              role="list"
              aria-label="Sorted array for interactive binary search"
            >
              {deck.arr.map((val, idx) => {
                const eliminated = idx < left || idx > right;
                const isMid = idx === mid && !eliminated;
                const isFoundTile = found && idx === mid;
                const hintBracket = wrongAttempts >= 2 && (idx === mid || val === deck.target);

                let cellClass =
                  'bg-[var(--surface-card)] border-[var(--comic-ink)] text-[var(--ink-primary)] shadow-[0_2px_0_0_var(--comic-ink)]';
                if (isFoundTile) {
                  cellClass =
                    'bg-[var(--accent-solid)] border-[var(--comic-ink)] text-[var(--accent-on-solid)] font-bold shadow-[0_2px_0_0_var(--comic-ink)] anim-pop';
                } else if (isMid) {
                  cellClass =
                    'bg-[var(--color-xp)] border-[var(--comic-ink)] text-[var(--ink-on-warning)] font-bold shadow-[0_2px_0_0_var(--comic-ink)]';
                } else if (eliminated) {
                  cellClass =
                    'bg-[var(--surface-canvas)] border-[var(--border-subtle)] text-[var(--ink-disabled)]';
                }

                return (
                  <div
                    key={`${deckIdx}-${idx}`}
                    role="listitem"
                    style={{
                      transform: eliminated
                        ? 'translateY(12px) scale(0.92)'
                        : isMid
                          ? 'translateY(-3px)'
                          : 'translateY(0)',
                      opacity: eliminated ? 0.24 : 1,
                      transition: 'transform 300ms var(--ease-spring), opacity 240ms ease',
                    }}
                    className={`rounded-[var(--radius-control)] border-[1.5px] py-1.5 sm:py-2 px-0.5 sm:px-1 text-center ${cellClass} ${
                      hintBracket ? 'ring-2 ring-dashed ring-[var(--color-xp)] ring-offset-1' : ''
                    }`}
                  >
                    <div className="text-[13px] sm:text-[length:var(--text-sm)] font-mono tabular-nums leading-tight font-semibold">
                      {val}
                    </div>
                    <div className="text-[10px] font-mono opacity-85 mt-0.5">
                      {isFoundTile ? 'hit!' : isMid ? 'mid' : `[${idx}]`}
                    </div>
                  </div>
                );
              })}
            </div>

            {wrongAttempts >= 2 && !found && (
              <div
                role="note"
                className="mt-2 p-3 rounded-[var(--radius-control)] bg-[var(--status-warning-tint)] border border-[var(--color-xp)] flex items-start gap-2.5"
              >
                <PointerMascot name="i" state="look" lookDirection="up" size={30} />
                <p className="text-[length:var(--text-xs)] text-[var(--ink-primary)] leading-relaxed">
                  <strong>Hint:</strong> Since the array is sorted and{' '}
                  <code className="font-mono">
                    {midVal} {midVal < deck.target ? '<' : '>'} {deck.target}
                  </code>
                  , every element on the {midVal < deck.target ? 'left' : 'right'} of index {mid} can be eliminated at once.
                </p>
              </div>
            )}
          </div>

          {!found ? (
            <div ref={firstChoiceRef} className="space-y-1.5 sm:space-y-2">
              <div className="grid grid-cols-1 gap-1.5 sm:gap-2">
                <TactileOption
                  label={`Drop left (${deck.arr[left]}..${deck.arr[mid]})`}
                  trailingBadge={`i → ${mid + 1}`}
                  shortcut="←"
                  state={lastWrongDir === 'left' ? 'wrong' : 'idle'}
                  onClick={(e) => handleBinaryMove('discard-left', { x: e.clientX, y: e.clientY })}
                />
                <TactileOption
                  label={`Drop right (${deck.arr[mid]}..${deck.arr[right]})`}
                  trailingBadge={`j → ${mid - 1}`}
                  shortcut="→"
                  state={lastWrongDir === 'right' ? 'wrong' : 'idle'}
                  onClick={(e) => handleBinaryMove('discard-right', { x: e.clientX, y: e.clientY })}
                />
              </div>
              {wrongAttempts === 1 && (
                <p role="status" className="text-[length:var(--text-xs)] text-[var(--status-danger-text)] font-medium">
                  Not quite: compare arr[{mid}] = {midVal} against target {deck.target}.
                </p>
              )}
              <p className="hidden sm:block text-[11px] text-[var(--ink-secondary)] text-center">
                Click a half or press <kbd className="font-mono">←</kbd> / <kbd className="font-mono">→</kbd>
              </p>
              <p className="sm:hidden text-[11px] text-[var(--ink-secondary)] text-center">
                Tap a half to cut the search space
              </p>
            </div>
          ) : (
            <div
              role="status"
              aria-live="polite"
              className="rounded-[var(--radius-inner)] p-4 border border-[var(--accent-border)] bg-[var(--accent-tint)] space-y-3"
            >
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-[var(--accent-text)] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="text-[length:var(--text-sm)] text-[var(--ink-primary)] space-y-1">
                  <p className="font-semibold">
                    Found {deck.target} at index {mid} in {stepsTaken} {stepsTaken === 1 ? 'cut' : 'cuts'} (O(log n)).
                  </p>
                  <p className="text-[length:var(--text-xs)] text-[var(--ink-secondary)]">
                    Every single step halved the active window instead of scanning linearly.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onOpenVisualizer('binarysearch')}
                  className="btn-primary flex-1 !min-h-[40px] !text-[length:var(--text-xs)]"
                >
                  <Activity className="w-4 h-4" aria-hidden="true" />
                  Open Visualizer
                </button>
                <button
                  type="button"
                  onClick={() => resetBinary((deckIdx + 1) % SORTED_DECKS.length)}
                  className="btn-secondary !min-h-[40px] !text-[length:var(--text-xs)]"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Play Again
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TOY 2: LIVE 5-BAR TACTILE SWAP SANDBOX */}
      {toyMode === 'sort' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[length:var(--text-sm)]">
            <span className="text-[var(--ink-secondary)]">
              Click any two bars to swap into ascending order
            </span>
            <span className="text-[11px] font-mono tabular-nums px-2 py-0.5 rounded-full bg-[var(--surface-well)] text-[var(--ink-muted)]">
              {inversions} {inversions === 1 ? 'inversion' : 'inversions'} · {sortSwaps}{' '}
              {sortSwaps === 1 ? 'swap' : 'swaps'}
            </span>
          </div>

          <div className="lab-stage-grid rounded-[var(--radius-mid)] border border-[var(--border-subtle)] p-4">
            <div className="grid grid-cols-5 gap-2.5 items-end h-[180px] pt-2">
              {sortBars.map((bar, idx) => {
                const picked = pickedBarIdx === idx;
                const sortedValues = [...sortBars].map((b) => b.val).sort((a, b) => a - b);
                const settled = sortDone || bar.val === sortedValues[idx];

                return (
                  <div key={bar.id} className="flex flex-col items-center justify-end h-full">
                    <span
                      aria-hidden="true"
                      className={`h-4 mb-1 text-[11px] font-bold leading-none ${
                        picked
                          ? 'text-[var(--status-warning-text)]'
                          : settled
                            ? 'text-[var(--accent-text)]'
                            : 'text-transparent'
                      }`}
                    >
                      {picked ? '▲' : settled ? '✓' : '·'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => handleSortBarClick(idx, e)}
                      aria-label={`Bar ${idx}, value ${bar.val}${picked ? ', selected' : ''}${settled ? ', in sorted spot' : ''}`}
                      style={{
                        height: `${Math.max(28, bar.val)}%`,
                        transform: picked ? 'translateY(-8px) scale(1.04)' : 'translateY(0)',
                        transition:
                          'height 220ms var(--ease-spring), transform 180ms var(--ease-spring), background-color 150ms ease',
                      }}
                      className={`surface-tactile w-full rounded-t-[var(--radius-control)] rounded-b-[4px] flex items-end justify-center pb-2 ${
                        picked
                          ? 'bg-[var(--color-xp)] border-[oklch(from_var(--color-xp)_calc(l_-_0.17)_c_h)] text-[var(--ink-on-warning)]'
                          : settled
                            ? 'bg-[var(--accent-solid)] border-[var(--accent-lip)] text-[var(--accent-on-solid)]'
                            : 'bg-[var(--surface-card)] border-[var(--border-interactive)] text-[var(--ink-primary)]'
                      }`}
                    >
                      <span className="font-mono text-[length:var(--text-xs)] font-bold tabular-nums leading-none">
                        {bar.val}
                      </span>
                    </button>
                    <span className="mt-1.5 text-[10px] font-mono text-[var(--ink-muted)]">[{idx}]</span>
                  </div>
                );
              })}
            </div>
          </div>

          {sortDone ? (
            <div
              role="status"
              className="rounded-[var(--radius-inner)] p-3.5 bg-[var(--accent-tint)] border border-[var(--accent-border)] flex flex-wrap items-center justify-between gap-2"
            >
              <span className="inline-flex items-center gap-2 text-[length:var(--text-xs)] font-semibold text-[var(--ink-primary)]">
                <Sparkles className="w-4 h-4 text-[var(--accent-text)]" aria-hidden="true" />
                Zero inversions! Sorted in {sortSwaps} {sortSwaps === 1 ? 'swap' : 'swaps'}.
              </span>
              <button
                type="button"
                onClick={() => onOpenVisualizer('quicksort')}
                className="btn-primary !min-h-[36px] !text-[length:var(--text-xs)]"
              >
                Open Arcade
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                disabled={autoSorting}
                onClick={() => setAutoSorting(true)}
                className="btn-secondary !min-h-[38px] !text-[length:var(--text-xs)]"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                {autoSorting ? 'Sorting…' : 'Auto-Sort'}
              </button>
              <button
                type="button"
                onClick={() => onOpenVisualizer('quicksort')}
                className="btn-ghost !min-h-[38px] !text-[length:var(--text-xs)] font-semibold text-[var(--accent-text)] inline-flex items-center gap-1"
              >
                <span>Open Visualizer</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
