import React, { useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import type { TrackId } from '../../types';
import { soundEngine } from '../../utils/soundEngine';

interface TrackCardArtworkProps {
  trackId: TrackId;
  imageUrl?: string;
}

/* ==========================================================================
   1. ALGORITHMS & DSA — INTERACTIVE CLICKABLE DIJKSTRA SHORTEST-PATH GRAPH
   ========================================================================== */
const GRAPH_NODES = [
  { id: 'A', x: 76, y: 120 },
  { id: 'B', x: 186, y: 58 },
  { id: 'C', x: 204, y: 176 },
  { id: 'D', x: 344, y: 66 },
  { id: 'E', x: 356, y: 176 },
  { id: 'F', x: 472, y: 118 },
] as const;

const GRAPH_EDGES: Array<{ from: string; to: string; w: number }> = [
  { from: 'A', to: 'B', w: 2 },
  { from: 'A', to: 'C', w: 5 },
  { from: 'B', to: 'C', w: 2 },
  { from: 'B', to: 'D', w: 3 },
  { from: 'C', to: 'E', w: 3 },
  { from: 'D', to: 'E', w: 2 },
  { from: 'D', to: 'F', w: 4 },
  { from: 'E', to: 'F', w: 1 },
];

const SHORTEST_PATHS: Record<string, { path: string[]; cost: number }> = {
  A: { path: ['A'], cost: 0 },
  B: { path: ['A', 'B'], cost: 2 },
  C: { path: ['A', 'B', 'C'], cost: 4 },
  D: { path: ['A', 'B', 'D'], cost: 5 },
  E: { path: ['A', 'B', 'D', 'E'], cost: 7 },
  F: { path: ['A', 'B', 'D', 'E', 'F'], cost: 8 },
};

const InteractiveDsaGraph: React.FC = () => {
  const [target, setTarget] = useState<string>('F');
  const active = SHORTEST_PATHS[target] ?? SHORTEST_PATHS.F;

  const isEdgeOnPath = (u: string, v: string) => {
    for (let i = 0; i < active.path.length - 1; i++) {
      const a = active.path[i];
      const b = active.path[i + 1];
      if ((a === u && b === v) || (a === v && b === u)) return true;
    }
    return false;
  };

  return (
    <div className="w-full h-full flex flex-col bg-[var(--syn-bg)] select-none">
      {/* Mini VS Code Preview Header */}
      <div className="h-7 px-3 flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--vscode-tabbar)] text-[11px] font-mono">
        <span className="inline-flex items-center gap-1.5 text-[var(--ink-secondary)]">
          <span className="w-2 h-2 rounded-full bg-[var(--color-success)]" aria-hidden="true" />
          <span>dijkstra.viz</span>
        </span>
        <span className="text-[var(--status-success-text)] font-semibold tabular-nums">
          {active.path.join('→')} · cost {active.cost}
        </span>
      </div>

      {/* Live Clickable SVG Shortest-Path Canvas */}
      <div className="relative flex-1 min-h-0 px-2 py-1">
        <svg viewBox="0 0 548 220" className="w-full h-full" role="group" aria-label="Interactive shortest path graph: click any node A through F">
          {/* Subtle IDE grid */}
          <g stroke="var(--border-subtle)" strokeOpacity="0.55" strokeWidth="1">
            {[44, 110, 176].map((y) => (
              <line key={y} x1="0" y1={y} x2="548" y2={y} strokeDasharray="3 5" />
            ))}
          </g>

          {/* Weighted Edges */}
          {GRAPH_EDGES.map((e) => {
            const n1 = GRAPH_NODES.find((n) => n.id === e.from)!;
            const n2 = GRAPH_NODES.find((n) => n.id === e.to)!;
            const onPath = isEdgeOnPath(e.from, e.to);
            const mx = (n1.x + n2.x) / 2;
            const my = (n1.y + n2.y) / 2;
            return (
              <g key={`${e.from}-${e.to}`}>
                <line
                  x1={n1.x}
                  y1={n1.y}
                  x2={n2.x}
                  y2={n2.y}
                  stroke={onPath ? 'var(--color-success)' : 'var(--border-interactive)'}
                  strokeWidth={onPath ? 4 : 2}
                  strokeOpacity={onPath ? 1 : 0.45}
                  strokeLinecap="round"
                />
                <rect
                  x={mx - 10}
                  y={my - 9}
                  width="20"
                  height="18"
                  rx="4"
                  fill="var(--surface-card)"
                  stroke={onPath ? 'var(--color-success)' : 'var(--border-subtle)'}
                  strokeWidth="1.2"
                />
                <text
                  x={mx}
                  y={my + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fontFamily="var(--font-mono)"
                  fontWeight="700"
                  fill={onPath ? 'var(--status-success-text)' : 'var(--ink-muted)'}
                >
                  {e.w}
                </text>
              </g>
            );
          })}

          {/* Clickable Interactive Nodes */}
          {GRAPH_NODES.map((node) => {
            const isTarget = node.id === target;
            const isOnPath = active.path.includes(node.id);
            return (
              <g
                key={node.id}
                role="button"
                tabIndex={0}
                aria-label={`Compute shortest path from A to ${node.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setTarget(node.id);
                  soundEngine.play('click');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setTarget(node.id);
                    soundEngine.play('click');
                  }
                }}
                className="cursor-pointer"
              >
                {isTarget && (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r="27"
                    fill="var(--color-success)"
                    fillOpacity="0.18"
                  />
                )}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="20"
                  fill={
                    isTarget
                      ? 'var(--color-success)'
                      : isOnPath
                        ? 'var(--surface-card)'
                        : 'var(--surface-well)'
                  }
                  stroke={isOnPath ? 'var(--color-success)' : 'var(--border-interactive)'}
                  strokeWidth={isTarget ? 3 : 2}
                />
                <text
                  x={node.x}
                  y={node.y + 5}
                  textAnchor="middle"
                  fontSize="14"
                  fontFamily="var(--font-mono)"
                  fontWeight="800"
                  fill={isTarget ? 'var(--viz-sorted-ink)' : 'var(--ink-primary)'}
                >
                  {node.id}
                </text>
              </g>
            );
          })}
        </svg>
        <span className="pointer-events-none absolute bottom-1.5 right-2.5 text-[10px] font-mono text-[var(--ink-muted)]">
          Click any node
        </span>
      </div>
    </div>
  );
};

/* ==========================================================================
   2. C SYSTEMS — INTERACTIVE LIVE RAM & POINTER EXPLORER
   ========================================================================== */
const InteractiveCMemory: React.FC = () => {
  const [ptrIdx, setPtrIdx] = useState(1);
  const [ram, setRam] = useState([16, 42, 64, 91]);
  const addrs = ['0x7FF0', '0x7FF4', '0x7FF8', '0x7FFC'];

  const stepPtr = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPtrIdx((p) => (p + 1) % ram.length);
    soundEngine.play('click');
  };

  const incDeref = (e: React.MouseEvent) => {
    e.stopPropagation();
    setRam((prev) => prev.map((v, i) => (i === ptrIdx ? (v + 1) % 256 : v)));
    soundEngine.play('click');
  };

  return (
    <div className="w-full h-full flex flex-col bg-[var(--syn-bg)] select-none">
      <div className="h-7 px-3 flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--vscode-tabbar)] text-[11px] font-mono">
        <span className="inline-flex items-center gap-1.5 text-[var(--ink-secondary)]">
          <span className="w-2 h-2 rounded-full bg-[var(--color-sky)]" aria-hidden="true" />
          <span>memory_ptr.c</span>
        </span>
        <span className="text-[var(--status-info-text)] font-semibold tabular-nums">
          *p = {ram[ptrIdx]} (0x{ram[ptrIdx].toString(16).toUpperCase().padStart(2, '0')})
        </span>
      </div>

      <div className="flex-1 px-3.5 py-3 flex flex-col justify-between gap-2.5">
        {/* Pointer register indicator */}
        <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
          <span className="px-2 py-0.5 rounded-[var(--radius-chip)] bg-[var(--status-info-tint)] border border-[var(--color-sky)]/50 text-[var(--status-info-text)] font-bold">
            int *p = {addrs[ptrIdx]}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={stepPtr}
              className="min-h-[28px] px-2.5 py-1 rounded-[var(--radius-chip)] border-[1.5px] border-[var(--comic-ink)] shadow-[0_2px_0_0_var(--comic-ink)] bg-[var(--surface-card)] hover:bg-[var(--surface-s3)] text-[var(--ink-primary)] font-bold transition-colors"
            >
              p++
            </button>
            <button
              type="button"
              onClick={incDeref}
              className="min-h-[28px] px-2.5 py-1 rounded-[var(--radius-chip)] border-[1.5px] border-[var(--comic-ink)] shadow-[0_2px_0_0_var(--comic-ink)] bg-[var(--status-info-tint)] hover:brightness-95 text-[var(--status-info-text)] font-bold transition-colors"
            >
              (*p)++
            </button>
          </div>
        </div>

        {/* 4 Clickable Contiguous Memory Cells */}
        <div className="grid grid-cols-4 gap-2">
          {ram.map((val, idx) => {
            const active = idx === ptrIdx;
            return (
              <button
                key={addrs[idx]}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setPtrIdx(idx);
                  soundEngine.play('click');
                }}
                className={`rounded-[var(--radius-inner)] border p-2 text-center transition-[transform,border-color,background-color] duration-150 ${
                  active
                    ? 'bg-[var(--color-sky)] text-[var(--track-ink)] border-[var(--comic-ink)] -translate-y-1 shadow-[0_2px_0_0_var(--comic-ink)]'
                    : 'bg-[var(--surface-card)] text-[var(--ink-primary)] border-[var(--border-subtle)] hover:border-[var(--color-sky)]'
                }`}
              >
                <div className={`text-[10px] font-mono ${active ? 'opacity-90 font-bold' : 'text-[var(--ink-muted)]'}`}>
                  {addrs[idx]}
                </div>
                <div className="text-[15px] font-mono font-extrabold tabular-nums mt-0.5">
                  {val}
                </div>
                <div className={`text-[10px] font-mono mt-0.5 ${active ? 'opacity-95 font-bold' : 'text-[var(--ink-muted)]'}`}>
                  {active ? '▲ *p' : `arr[${idx}]`}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ==========================================================================
   3. C# & .NET — INTERACTIVE LIVE LINQ PIPELINE
   ========================================================================== */
const InteractiveCSharpLinq: React.FC = () => {
  const [filterOn, setFilterOn] = useState(true);
  const [doubleOn, setDoubleOn] = useState(true);
  const source = [2, 7, 4, 9, 6];

  const filtered = filterOn ? source.filter((x) => x > 4) : source;
  const output = doubleOn ? filtered.map((x) => x * 2) : filtered;

  return (
    <div className="w-full h-full flex flex-col bg-[var(--syn-bg)] select-none">
      <div className="h-7 px-3 flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--vscode-tabbar)] text-[11px] font-mono">
        <span className="inline-flex items-center gap-1.5 text-[var(--ink-secondary)]">
          <span className="w-2 h-2 rounded-full bg-[var(--color-pivot)]" aria-hidden="true" />
          <span>linq_pipe.cs</span>
        </span>
        <span className="text-[var(--color-pivot)] font-semibold tabular-nums">
          {output.length} items yielded
        </span>
      </div>

      <div className="flex-1 px-3.5 py-3 flex flex-col justify-between gap-2.5">
        {/* Toggleable LINQ Stages (Guaranteed >= 7:1 Contrast on Both Dark & Light) */}
        <div className="flex flex-nowrap items-center gap-1 font-mono text-[10.5px] sm:text-[11px] overflow-x-auto [scrollbar-width:none]">
          <span className="text-[var(--ink-muted)] shrink-0">src</span>
          <span className="text-[var(--ink-muted)] shrink-0">→</span>
          <button
            type="button"
            aria-pressed={filterOn}
            onClick={(e) => {
              e.stopPropagation();
              setFilterOn((v) => !v);
              soundEngine.play('click');
            }}
            className={`min-h-[28px] px-2 py-1 rounded-[var(--radius-chip)] border-[1.5px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors ${
              filterOn
                ? 'bg-[var(--color-pivot)] text-[var(--viz-pivot-ink)] border-[var(--comic-ink)] shadow-[0_2px_0_0_var(--comic-ink)]'
                : 'bg-[var(--surface-card)] text-[var(--ink-secondary)] border-dashed border-[var(--border-interactive)] hover:border-[var(--color-pivot)]'
            }`}
          >
            <span aria-hidden="true">{filterOn ? '●' : '○'}</span>
            <span>.Where(x &gt; 4)</span>
          </button>
          <span className="text-[var(--ink-muted)] shrink-0">→</span>
          <button
            type="button"
            aria-pressed={doubleOn}
            onClick={(e) => {
              e.stopPropagation();
              setDoubleOn((v) => !v);
              soundEngine.play('click');
            }}
            className={`min-h-[28px] px-2 py-1 rounded-[var(--radius-chip)] border-[1.5px] font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors ${
              doubleOn
                ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] border-[var(--comic-ink)] shadow-[0_2px_0_0_var(--comic-ink)]'
                : 'bg-[var(--surface-card)] text-[var(--ink-secondary)] border-dashed border-[var(--border-interactive)] hover:border-[var(--accent-solid)]'
            }`}
          >
            <span aria-hidden="true">{doubleOn ? '●' : '○'}</span>
            <span>.Select(x * 2)</span>
          </button>
        </div>

        {/* Live Data Packets Flow */}
        <div className="grid grid-cols-5 gap-1.5">
          {source.map((val, idx) => {
            const passed = !filterOn || val > 4;
            const outVal = doubleOn ? val * 2 : val;
            return (
              <div
                key={idx}
                className={`rounded-[var(--radius-chip)] border px-1 py-1.5 text-center font-mono transition-[opacity,transform,background-color] duration-200 ${
                  passed
                    ? 'bg-[var(--surface-card)] border-[var(--color-pivot)]/65 text-[var(--ink-primary)]'
                    : 'bg-[var(--surface-well)] border-dashed border-[var(--border-interactive)]/60 text-[var(--ink-muted)] opacity-70 scale-95'
                }`}
              >
                <div className="text-[10px] text-[var(--ink-muted)]">{val}</div>
                <div className="text-[10px] leading-none my-0.5 text-[var(--color-pivot)]">
                  {passed ? '↓' : '×'}
                </div>
                <div className="text-[12px] font-extrabold tabular-nums">
                  {passed ? outVal : '--'}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ==========================================================================
   4. PYTHON MASTERY — INTERACTIVE LIVE `yield` GENERATOR STEPPER
   ========================================================================== */
const FIB_SEQ = [1, 1, 2, 3, 5, 8, 13, 21];

const InteractivePythonGenerator: React.FC = () => {
  const [stepCount, setStepCount] = useState(4);
  const yielded = FIB_SEQ.slice(0, stepCount);

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setStepCount((c) => (c >= FIB_SEQ.length ? 1 : c + 1));
    soundEngine.play('click');
  };

  const handleReset = (e: React.MouseEvent) => {
    e.stopPropagation();
    setStepCount(1);
    soundEngine.play('click');
  };

  return (
    <div className="w-full h-full flex flex-col bg-[var(--syn-bg)] select-none">
      <div className="h-7 px-3 flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--vscode-tabbar)] text-[11px] font-mono">
        <span className="inline-flex items-center gap-1.5 text-[var(--ink-secondary)]">
          <span className="w-2 h-2 rounded-full bg-[var(--color-xp)]" aria-hidden="true" />
          <span>fib_gen.py</span>
        </span>
        <span className="text-[var(--status-warning-text)] font-semibold tabular-nums">
          1-slot RAM · step {stepCount}/{FIB_SEQ.length}
        </span>
      </div>

      <div className="flex-1 px-3.5 py-3 flex flex-col justify-between gap-2.5">
        <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
          <code className="text-[var(--ink-secondary)]">
            <span style={{ color: 'var(--syn-keyword)' }} className="font-bold">yield</span>{' '}
            <span className="font-bold text-[var(--ink-primary)]">a</span>
            <span className="text-[var(--ink-muted)]"> # lazy stream</span>
          </code>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleNext}
              className="px-2.5 py-1 rounded-[var(--radius-chip)] border-[1.5px] border-[var(--comic-ink)] shadow-[0_2px_0_0_var(--comic-ink)] bg-[var(--color-xp)] text-[var(--ink-on-warning)] font-bold inline-flex items-center gap-1 hover:brightness-95 transition-all"
            >
              <Play className="w-3 h-3" aria-hidden="true" />
              next(g)
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset generator"
              className="p-1 rounded-[var(--radius-chip)] border border-[var(--border-subtle)] bg-[var(--surface-card)] hover:bg-[var(--surface-s3)] text-[var(--ink-secondary)]"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Live Yielded Token Tape */}
        <div className="grid grid-cols-8 gap-1">
          {FIB_SEQ.map((val, idx) => {
            const emitted = idx < stepCount;
            const latest = idx === stepCount - 1;
            return (
              <div
                key={idx}
                className={`rounded-[var(--radius-chip)] border py-2 text-center font-mono text-[12px] font-extrabold tabular-nums transition-all duration-200 ${
                  latest
                    ? 'bg-[var(--color-xp)] text-[var(--ink-on-warning)] border-[var(--comic-ink)] -translate-y-1 shadow-[0_2px_0_0_var(--comic-ink)]'
                    : emitted
                      ? 'bg-[var(--surface-card)] text-[var(--ink-primary)] border-[var(--border-interactive)]'
                      : 'bg-[var(--surface-well)] text-[var(--ink-disabled)] border-dashed border-[var(--border-subtle)]'
                }`}
              >
                {emitted ? val : '·'}
              </div>
            );
          })}
        </div>

        <div className="text-[10px] font-mono text-[var(--ink-muted)] truncate">
          output: [{yielded.join(', ')}]
        </div>
      </div>
    </div>
  );
};

export const TrackCardArtwork: React.FC<TrackCardArtworkProps> = ({ trackId }) => {
  if (trackId === 'dsa') return <InteractiveDsaGraph />;
  if (trackId === 'c') return <InteractiveCMemory />;
  if (trackId === 'csharp') return <InteractiveCSharpLinq />;
  return <InteractivePythonGenerator />;
};
