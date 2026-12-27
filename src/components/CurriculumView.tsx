import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Check,
  CheckCircle2,
  ChevronRight,
  Code2,
  Eye,
  EyeOff,
  Loader2,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  Wrench,
} from 'lucide-react';
import { LESSONS, TRACKS, TRACK_MODULES } from '../data/curriculum';
import type { Lesson, StudioPreferences, TrackId, UserProgress, VisualizerId } from '../types';
import { triggerHaptic } from '../utils/preferences';
import { soundEngine } from '../utils/soundEngine';
import { trackEvent } from '../utils/telemetry';
import { CodeEditor } from './ui/CodeEditor';
import { ExecutionStatusBanner, type ExecutionStatusKind } from './ui/ExecutionStatusBanner';
import { PointerMascot } from './ui/PointerMascot';
import { ScrollableCodeFrame } from './ui/ScrollableCodeFrame';
import { CurriculumSkillSpine } from './ui/SkillMap';
import { AutoSyntaxText } from './ui/SyntaxText';
import { InfoChip, TactileOption } from './ui/TactilePrimitives';

interface CurriculumViewProps {
  selectedTrack: TrackId;
  initialLessonId: string | null;
  onSelectTrack: (trackId: TrackId) => void;
  progress: UserProgress;
  preferences: StudioPreferences;
  onCompleteLesson: (
    lesson: Lesson,
    meta: { predictionAccuracyPct: number; nextLesson?: Lesson }
  ) => void;
  onAwardStageXp: (amount: number, fromX: number, fromY: number) => void;
  onLessonVisited?: (trackId: TrackId, lessonId: string) => void;
  onOpenVisualizer: (id: VisualizerId) => void;
  onOpenProblem: (problemId: string) => void;
}

type PrimmStage = 'predict' | 'run' | 'investigate' | 'modify' | 'make';

interface ExecState {
  status: ExecutionStatusKind;
  stdout: string;
  stderr: string;
  technicalDetails?: string;
  runtimeMs: number;
}

const PRIMM_STAGES: Array<{
  id: PrimmStage;
  label: string;
  tooltip: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'predict', label: 'Predict', tooltip: 'Guess the output before running the code', icon: Sparkles },
  { id: 'run', label: 'Run', tooltip: 'Execute live and compare actual output', icon: Play },
  { id: 'investigate', label: 'Investigate', tooltip: 'Explore scaling curves and step traces', icon: SlidersHorizontal },
  { id: 'modify', label: 'Modify', tooltip: 'Edit the code and test your variation', icon: Wrench },
  { id: 'make', label: 'Make', tooltip: 'Apply the concept in a visualizer or problem', icon: Trophy },
];

function detectHighlightCurve(spec: string): 'o1' | 'ologn' | 'on' | 'onlogn' | 'on2' {
  const s = spec.toLowerCase();
  if (s.includes('n²') || s.includes('n^2')) return 'on2';
  if (s.includes('n log n')) return 'onlogn';
  if (s.includes('log n')) return 'ologn';
  if (s.includes('o(1)')) return 'o1';
  return 'on';
}

function findHintLineIndex(code: string): number {
  const lines = code.split('\n');
  const idx = lines.findIndex((l) =>
    /\b(while|for|if|return|mid|pivot|yield|span|malloc)\b/i.test(l)
  );
  return idx >= 0 ? idx : Math.min(2, Math.max(0, lines.length - 1));
}

/* ==========================================================================
   LIVE RESPONSIVE SVG COMPLEXITY RACE CHART (Investigate Stage)
   ========================================================================== */

const ComplexityRaceChart: React.FC<{
  n: number;
  highlight: 'o1' | 'ologn' | 'on' | 'onlogn' | 'on2';
  onSetN: (nextN: number) => void;
}> = ({ n, highlight, onSetN }) => {
  const [racing, setRacing] = useState(false);

  useEffect(() => {
    if (!racing) return;
    const id = window.setInterval(() => {
      onSetN(Math.min(1024, n + 32));
    }, 60);
    if (n >= 1024) {
      setRacing(false);
    }
    return () => window.clearInterval(id);
  }, [racing, n, onSetN]);

  const w = 520;
  const h = 170;
  const padL = 36;
  const padR = 16;
  const padT = 14;
  const padB = 26;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const logMax = Math.log10(Math.max(100, n * n + 10));

  const mapX = (xVal: number) => padL + ((xVal - 4) / Math.max(1, n - 4)) * plotW;
  const mapY = (ops: number) => {
    const ratio = Math.log10(Math.max(1, ops)) / Math.max(1, logMax);
    return padT + plotH - Math.min(1, ratio) * plotH;
  };

  const samples = 24;
  const xs = Array.from({ length: samples }, (_, i) => 4 + ((n - 4) * i) / (samples - 1));

  const curves: Array<{
    id: 'o1' | 'ologn' | 'on' | 'onlogn' | 'on2';
    label: string;
    opsAtN: number;
    fn: (x: number) => number;
    color: string;
  }> = [
    { id: 'o1', label: 'O(1)', opsAtN: 1, fn: () => 1, color: 'var(--accent-solid)' },
    { id: 'ologn', label: 'O(log n)', opsAtN: Math.ceil(Math.log2(n)), fn: (x) => Math.log2(x), color: 'var(--color-sky)' },
    { id: 'on', label: 'O(n)', opsAtN: n, fn: (x) => x, color: 'var(--color-xp)' },
    { id: 'onlogn', label: 'O(n log n)', opsAtN: Math.round(n * Math.log2(n)), fn: (x) => x * Math.log2(x), color: 'var(--color-pivot)' },
    { id: 'on2', label: 'O(n²)', opsAtN: n * n, fn: (x) => x * x, color: 'var(--color-danger)' },
  ];

  const maxLogOps = Math.log10(Math.max(10, 1024 * 1024));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            if (racing) {
              setRacing(false);
            } else {
              onSetN(8);
              setRacing(true);
            }
          }}
          className="btn-primary !min-h-[36px] !text-[length:var(--text-xs)]"
        >
          <Play className="w-3.5 h-3.5" aria-hidden="true" />
          {racing ? 'Pause Race' : 'Race Growth'}
        </button>
        <span className="text-[11px] font-mono tabular-nums text-[var(--ink-muted)]">
          Highlighted curve: {curves.find((c) => c.id === highlight)?.label}
        </span>
      </div>

      {/* Animated Live Race Lanes */}
      <div className="space-y-1.5 rounded-[var(--radius-control)] bg-[var(--surface-card)] border border-[var(--border-subtle)] p-3">
        {curves.map((c) => {
          const isFocus = c.id === highlight;
          const pct = Math.max(4, Math.min(100, (Math.log10(Math.max(1, c.opsAtN)) / maxLogOps) * 100));
          return (
            <div key={c.id} className="grid grid-cols-12 items-center gap-2 text-[11px] font-mono">
              <span className={`col-span-3 sm:col-span-2 truncate ${isFocus ? 'font-bold text-[var(--track-text)]' : 'text-[var(--ink-muted)]'}`}>
                {c.label}
              </span>
              <div className="col-span-6 sm:col-span-7 h-3 rounded-full bg-[var(--surface-well)] overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: isFocus ? 'var(--track-accent)' : c.color,
                    transition: 'width 100ms linear',
                  }}
                />
              </div>
              <span className={`col-span-3 text-right tabular-nums ${isFocus ? 'font-bold text-[var(--ink-primary)]' : 'text-[var(--ink-secondary)]'}`}>
                {c.opsAtN.toLocaleString()} ops
              </span>
            </div>
          );
        })}
      </div>

      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full h-[155px] rounded-[var(--radius-control)] bg-[var(--surface-card)] border border-[var(--border-subtle)]"
        role="img"
        aria-label={`Complexity growth chart for n = ${n}`}
      >
        {[0.25, 0.5, 0.75, 1].map((g) => {
          const y = padT + plotH * (1 - g);
          return (
            <line
              key={g}
              x1={padL}
              y1={y}
              x2={w - padR}
              y2={y}
              stroke="var(--border-subtle)"
              strokeDasharray="3 4"
            />
          );
        })}
        <line x1={padL} y1={padT + plotH} x2={w - padR} y2={padT + plotH} stroke="var(--border-interactive)" />
        <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="var(--border-interactive)" />
        {curves.map((c) => {
          const isFocus = c.id === highlight;
          const d = xs
            .map((x, idx) => `${idx === 0 ? 'M' : 'L'} ${mapX(x).toFixed(1)} ${mapY(c.fn(x)).toFixed(1)}`)
            .join(' ');
          return (
            <g key={c.id}>
              <path
                d={d}
                fill="none"
                stroke={isFocus ? 'var(--track-accent)' : c.color}
                strokeWidth={isFocus ? 3.5 : 1.75}
                strokeOpacity={isFocus ? 1 : 0.5}
              />
              <circle
                cx={mapX(n)}
                cy={mapY(c.fn(n))}
                r={isFocus ? 5 : 3}
                fill={isFocus ? 'var(--track-accent)' : c.color}
              />
            </g>
          );
        })}
        <text x={padL} y={h - 7} fontSize="10" fill="var(--ink-muted)" fontFamily="var(--font-mono)">
          n=4
        </text>
        <text x={w - padR} y={h - 7} textAnchor="end" fontSize="10" fill="var(--ink-muted)" fontFamily="var(--font-mono)">
          n={n} (log scale ops)
        </text>
      </svg>
    </div>
  );
};

export const CurriculumView: React.FC<CurriculumViewProps> = ({
  selectedTrack,
  initialLessonId,
  onSelectTrack,
  progress,
  preferences,
  onCompleteLesson,
  onAwardStageXp,
  onLessonVisited,
  onOpenVisualizer,
  onOpenProblem,
}) => {
  const trackMeta = useMemo(
    () => TRACKS.find((t) => t.id === selectedTrack) ?? TRACKS[0],
    [selectedTrack]
  );
  const trackLessons = useMemo(
    () => LESSONS.filter((l) => l.trackId === selectedTrack).sort((a, b) => a.order - b.order),
    [selectedTrack]
  );
  const trackModules = useMemo(
    () => TRACK_MODULES.filter((m) => m.trackId === selectedTrack).sort((a, b) => a.index - b.index),
    [selectedTrack]
  );

  const [activeLessonId, setActiveLessonId] = useState<string>(
    () => initialLessonId ?? trackLessons[0]?.id ?? LESSONS[0].id
  );
  const [stage, setStage] = useState<PrimmStage>('predict');
  const [completedStages, setCompletedStages] = useState<Set<PrimmStage>>(new Set());

  // Predict stage state
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [predictionSolved, setPredictionSolved] = useState(false);
  const [predictWrongCount, setPredictWrongCount] = useState(0);
  const [predictBonusAwarded, setPredictBonusAwarded] = useState(false);

  // Run stage state
  const [runLoading, setRunLoading] = useState(false);
  const [runExec, setRunExec] = useState<ExecState | null>(null);

  // Investigate stage state
  const [investigateN, setInvestigateN] = useState(64);

  // Modify stage state
  const [modifyCode, setModifyCode] = useState('');
  const [modifyRunning, setModifyRunning] = useState(false);
  const [modifyExec, setModifyExec] = useState<ExecState | null>(null);
  const [showSolution, setShowSolution] = useState(false);

  // Syllabus drawer toggle for full-width code focus
  const [syllabusOpen, setSyllabusOpen] = useState(true);
  // Article ref
  const articleRef = useRef<HTMLElement | null>(null);

  const activeLesson = useMemo(
    () => trackLessons.find((l) => l.id === activeLessonId) ?? trackLessons[0],
    [activeLessonId, trackLessons]
  );

  const activeLessonIdx = trackLessons.findIndex((l) => l.id === activeLesson?.id);
  const nextLesson = activeLessonIdx >= 0 ? trackLessons[activeLessonIdx + 1] : undefined;

  useEffect(() => {
    if (initialLessonId && trackLessons.some((l) => l.id === initialLessonId)) {
      setActiveLessonId(initialLessonId);
    } else if (!trackLessons.some((l) => l.id === activeLessonId) && trackLessons[0]) {
      setActiveLessonId(trackLessons[0].id);
    }
  }, [initialLessonId, selectedTrack, trackLessons, activeLessonId]);

  useEffect(() => {
    if (!activeLesson) return;
    setStage('predict');
    setCompletedStages(new Set());
    setSelectedOption(null);
    setPredictionSolved(false);
    setPredictWrongCount(0);
    setPredictBonusAwarded(false);
    setRunExec(null);
    let savedModify = activeLesson.modify.starterSnippet;
    try {
      const stored = window.localStorage.getItem(`axiom.code.modify.${activeLesson.id}`);
      if (stored && stored.trim().length > 0) savedModify = stored;
    } catch {
      // ignore
    }
    setModifyCode(savedModify);
    setModifyExec(null);
    setShowSolution(false);
    setInvestigateN(64);
    onLessonVisited?.(selectedTrack, activeLesson.id);
    trackEvent('primm_stage_entered', {
      track: selectedTrack,
      lesson_id: activeLesson.id,
      stage: 'predict',
    });
  }, [activeLesson?.id, selectedTrack, onLessonVisited]);

  // Persist Modify stage code locally so offline recovery banner is 100% accurate
  useEffect(() => {
    if (!activeLesson || !modifyCode) return;
    try {
      window.localStorage.setItem(`axiom.code.modify.${activeLesson.id}`, modifyCode);
    } catch {
      // ignore
    }
  }, [activeLesson?.id, modifyCode]);

  const handleTrackTabKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const count = TRACKS.length;
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % count;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + count) % count;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = count - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      const nextTrack = TRACKS[nextIdx].id;
      onSelectTrack(nextTrack);
      document.getElementById(`track-tab-${nextTrack}`)?.focus();
    }
  };

  // Keyboard shortcuts 1-4 for Predict stage choices
  useEffect(() => {
    if (stage !== 'predict' || !activeLesson || predictionSolved) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable ||
          target.closest('.cm-editor'))
      ) {
        return;
      }
      const num = Number(e.key);
      if (num >= 1 && num <= activeLesson.predict.options.length) {
        handlePredictPick(num - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!activeLesson) return null;

  const isCompleted = progress.completedLessonIds.includes(activeLesson.id);
  const currentStageIndex = PRIMM_STAGES.findIndex((s) => s.id === stage);
  const stepperPct = isCompleted
    ? 100
    : Math.round(((currentStageIndex + 1) / PRIMM_STAGES.length) * 100);

  const markStageDone = (s: PrimmStage) => {
    setCompletedStages((prev) => {
      if (prev.has(s)) return prev;
      const next = new Set(prev);
      next.add(s);
      return next;
    });
    trackEvent('primm_stage_completed', {
      track: selectedTrack,
      lesson_id: activeLesson.id,
      stage: s,
    });
  };

  const switchStage = (nextStage: PrimmStage) => {
    setStage(nextStage);
    trackEvent('primm_stage_entered', {
      track: selectedTrack,
      lesson_id: activeLesson.id,
      stage: nextStage,
    });
  };

  const handlePredictPick = (idx: number, coords?: { x: number; y: number }) => {
    if (predictionSolved) return;
    setSelectedOption(idx);
    const correct = idx === activeLesson.predict.correctIndex;

    if (correct) {
      setPredictionSolved(true);
      markStageDone('predict');
      soundEngine.play('correct');
      triggerHaptic([12], preferences.haptics === 'on');
      if (predictWrongCount >= 2) {
        trackEvent('retry_after_hint_success', { context: 'primm_predict', lesson_id: activeLesson.id });
      }
      if (!predictBonusAwarded) {
        setPredictBonusAwarded(true);
        const fx = coords?.x ?? window.innerWidth / 2;
        const fy = coords?.y ?? 340;
        onAwardStageXp(15, fx, fy);
      }
    } else {
      const nextWrong = predictWrongCount + 1;
      setPredictWrongCount(nextWrong);
      soundEngine.play('wrong');
      triggerHaptic([18, 40, 18], preferences.haptics === 'on');
      if (nextWrong === 2) {
        trackEvent('contextual_hint_shown', { context: 'primm_predict', lesson_id: activeLesson.id });
      }
    }
  };

  const executePlayground = async (
    code: string,
    language: Lesson['predict']['language'],
    target: 'run' | 'modify'
  ) => {
    if (target === 'run') setRunLoading(true);
    else setModifyRunning(true);

    try {
      const res = await fetch('/api/judge/playground', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language, source: code, stdin: '' }),
      });

      if (!res.ok) {
        trackEvent('execution_error_shown', { status_code: res.status, fallback_used: false });
        const unavailable: ExecState = {
          status: 'service-unavailable',
          stdout: '',
          stderr: '',
          technicalDetails: `HTTP ${res.status} from /api/judge/playground`,
          runtimeMs: 0,
        };
        if (target === 'run') setRunExec(unavailable);
        else setModifyExec(unavailable);
        return;
      }

      const data = await res.json();
      const compileError = data.compileError ? String(data.compileError) : '';
      const stderr = String(data.stderr ?? data.error ?? '');
      const stdout = String(data.stdout ?? '');
      const runtimeMs = Number(data.runtimeMs ?? 0);

      let status: ExecutionStatusKind = 'success';
      if (compileError) status = 'compile-error';
      else if (stderr.trim()) status = 'runtime-error';

      const payload: ExecState = {
        status,
        stdout,
        stderr: compileError || stderr,
        runtimeMs,
      };

      if (target === 'run') {
        setRunExec(payload);
        if (status === 'success') markStageDone('run');
      } else {
        setModifyExec(payload);
        if (status === 'success') markStageDone('modify');
      }
    } catch (err) {
      trackEvent('execution_error_shown', { status_code: 0, fallback_used: false });
      const unavailable: ExecState = {
        status: 'service-unavailable',
        stdout: '',
        stderr: '',
        technicalDetails: err instanceof Error ? err.message : 'Network connection failed',
        runtimeMs: 0,
      };
      if (target === 'run') setRunExec(unavailable);
      else setModifyExec(unavailable);
    } finally {
      if (target === 'run') setRunLoading(false);
      else setModifyRunning(false);
    }
  };

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      switchStage(PRIMM_STAGES[(idx + 1) % PRIMM_STAGES.length].id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      switchStage(PRIMM_STAGES[(idx - 1 + PRIMM_STAGES.length) % PRIMM_STAGES.length].id);
    }
  };

  const staticFallbackTrace = activeLesson.traceTable
    .map((r) => `${r.step}: ${r.state} (${r.note})`)
    .join('\n');

  const predictHintAnchor =
    predictWrongCount >= 2 && !predictionSolved
      ? {
          lineIndex: findHintLineIndex(activeLesson.predict.code),
          question: `Focus on this step: ${activeLesson.keyTakeaway} Trace what happens to the values right here.`,
        }
      : null;

  return (
    <main
      id="main-content"
      data-track={selectedTrack}
      className="max-w-6xl mx-auto w-full px-4 sm:px-8 py-6 sm:py-8 space-y-7"
    >
      {/* Clean Header + Track Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
        <h1 className="type-h1">
          <span className="syn-kw">track</span>
          <span className="syn-op">::</span>
          <span className="syn-fn">{trackMeta.title}</span>
        </h1>

        <div
          role="tablist"
          aria-label="Curriculum tracks"
          className="grid grid-cols-2 sm:inline-flex sm:flex-nowrap shrink-0 gap-1 p-1 rounded-[var(--radius-inner)] bg-[var(--surface-well)] border border-[var(--border-subtle)]"
        >
          {TRACKS.map((track, idx) => {
            const active = track.id === selectedTrack;
            return (
              <button
                key={track.id}
                type="button"
                role="tab"
                data-track={track.id}
                id={`track-tab-${track.id}`}
                aria-selected={active}
                aria-controls="curriculum-track-panel"
                tabIndex={active ? 0 : -1}
                onClick={() => onSelectTrack(track.id)}
                onKeyDown={(e) => handleTrackTabKeyDown(e, idx)}
                className={`min-h-[38px] px-3 rounded-[var(--radius-control)] text-[length:var(--text-xs)] font-semibold whitespace-nowrap transition-colors text-center ${
                  active
                    ? 'bg-[var(--track-accent)] text-[var(--track-ink)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-s3)]'
                }`}
              >
                {track.shortTitle}
              </button>
            );
          })}
        </div>
      </div>

      {/* Two-Column Curriculum Studio (Collapsible Syllabus for Full-Width Reading) */}
      <div
        id="curriculum-track-panel"
        role="tabpanel"
        aria-labelledby={`track-tab-${selectedTrack}`}
        className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
      >
        {/* Left Vertical Skill-Tree Syllabus Spine */}
        {syllabusOpen && (
          <aside className="lg:col-span-4 axiom-surface-recessed rounded-[var(--radius-card)] p-4">
            <CurriculumSkillSpine
              modules={trackModules}
              lessons={trackLessons}
              activeLessonId={activeLesson.id}
              completedLessonIds={progress.completedLessonIds}
              onSelectLesson={(id) => setActiveLessonId(id)}
            />
          </aside>
        )}

        {/* Right PRIMM Interactive Workbench (Flat Reading Surface) */}
        <article
          ref={articleRef}
          className={`${syllabusOpen ? 'lg:col-span-8' : 'lg:col-span-12'} surface-flat rounded-[var(--radius-card)] p-6 sm:p-8 space-y-6`}
        >
          {/* Clean, Airy Lesson Header */}
          <header className="space-y-3 border-b border-[var(--border-subtle)] pb-5">
            <div className="flex items-center justify-between gap-3 text-[length:var(--text-xs)] text-[var(--ink-secondary)]">
              <span className="font-mono truncate">
                <span className="syn-cmt">// </span>
                <span>{activeLesson.complexityOrSpec}</span>
                {isCompleted && (
                  <span className="ml-2 font-semibold text-[var(--accent-text)]">· Completed</span>
                )}
              </span>
              <button
                type="button"
                onClick={() => setSyllabusOpen((o) => !o)}
                className="hidden lg:inline-flex items-center text-[11px] font-semibold text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors shrink-0"
              >
                {syllabusOpen ? 'Hide list' : 'Show list'}
              </button>
            </div>
            <h2 className="type-h2 text-[var(--ink-primary)]">
              <AutoSyntaxText text={activeLesson.title} />
            </h2>

            {/* Core Mental Model Callout */}
            <blockquote
              className="rounded-[var(--radius-inner)] px-4 py-3 border text-[length:var(--text-sm)] text-[var(--ink-primary)] prose-measure"
              style={{
                backgroundColor: 'var(--track-tint)',
                borderColor: 'var(--track-border)',
              }}
            >
              <span className="syn-cmt font-semibold mr-1.5">// key_idea:</span>
              <AutoSyntaxText text={activeLesson.keyTakeaway} />
            </blockquote>
          </header>

          {/* 5-Node Connected Journey Stepper */}
          <div className="space-y-2.5">
            <div className="h-1.5 w-full rounded-full bg-[var(--surface-well)] overflow-hidden">
              <div
                className="h-full rounded-full transition-[width] duration-300"
                style={{
                  width: `${stepperPct}%`,
                  backgroundColor: 'var(--track-accent)',
                }}
              />
            </div>

            <div
              role="tablist"
              aria-label="Lesson learning stages"
              className="grid grid-cols-5 gap-1.5"
            >
              {PRIMM_STAGES.map((s, idx) => {
                const active = stage === s.id;
                const done = completedStages.has(s.id);
                const Icon = s.icon;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    id={`primm-tab-${s.id}`}
                    aria-selected={active}
                    aria-controls={`primm-panel-${s.id}`}
                    tabIndex={active ? 0 : -1}
                    title={s.tooltip}
                    onClick={() => switchStage(s.id)}
                    onKeyDown={(e) => handleStageKeyDown(e, idx)}
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--track-accent)',
                            color: 'var(--track-ink)',
                            borderColor: 'var(--track-lip)',
                          }
                        : undefined
                    }
                    className={`min-h-[48px] sm:min-h-[44px] px-1 sm:px-2.5 py-1.5 rounded-[var(--radius-control)] text-[10px] sm:text-[length:var(--text-xs)] font-semibold transition-[background-color,color,transform,border-color] duration-150 flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 ${
                      active
                        ? 'surface-tactile'
                        : done
                          ? 'bg-[var(--track-tint)] border border-[var(--track-border)] text-[var(--track-text)] hover:brightness-95'
                          : 'bg-[var(--surface-well)] border border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-s3)]'
                    }`}
                  >
                    {done && !active ? (
                      <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span className="truncate max-w-full leading-none">{s.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* STAGE 1: PREDICT */}
          {stage === 'predict' && (
            <div
              id="primm-panel-predict"
              role="tabpanel"
              aria-labelledby="primm-tab-predict"
              className="space-y-4"
            >
              <div className="flex items-center justify-between gap-4">
                <p className="text-[length:var(--text-sm)] sm:text-[length:var(--text-base)] font-medium text-[var(--ink-primary)] prose-measure flex-1">
                  <AutoSyntaxText text={activeLesson.predict.prompt} />
                </p>
                <PointerMascot
                  name="i"
                  state={predictionSolved ? 'cheer' : predictWrongCount > 0 ? 'sad' : 'idle'}
                  size={38}
                />
              </div>

              <ScrollableCodeFrame
                lines={activeLesson.predict.code.split('\n')}
                label={`${activeLesson.predict.language.toUpperCase()} · Predict snippet`}
                hintAnchor={predictHintAnchor}
              />

              <fieldset className="space-y-2.5">
                <legend className="text-[length:var(--text-xs)] font-semibold text-[var(--ink-muted)] mb-2">
                  Pick the output (keys 1 to {activeLesson.predict.options.length})
                </legend>
                {activeLesson.predict.options.map((opt, idx) => {
                  const isCorrectOpt = idx === activeLesson.predict.correctIndex;
                  const isChosen = selectedOption === idx;
                  const optState = predictionSolved
                    ? isCorrectOpt
                      ? 'correct'
                      : 'idle'
                    : isChosen && !isCorrectOpt
                      ? 'wrong'
                      : 'idle';

                  return (
                    <TactileOption
                      key={opt}
                      label={opt}
                      shortcut={String(idx + 1)}
                      state={optState}
                      disabled={predictionSolved}
                      onClick={(e) => handlePredictPick(idx, { x: e.clientX, y: e.clientY })}
                    />
                  );
                })}
              </fieldset>

              {predictWrongCount === 1 && !predictionSolved && (
                <p role="status" className="text-[length:var(--text-xs)] text-[var(--status-danger-text)] font-medium">
                  Not quite: check the highlighted boundary or loop condition and try another choice.
                </p>
              )}

              {predictionSolved && (
                <div
                  role="status"
                  aria-live="polite"
                  className="rounded-[var(--radius-inner)] p-4 bg-[var(--accent-tint)] border border-[var(--accent-border)] space-y-3"
                >
                  <p className="text-[length:var(--text-sm)] font-semibold text-[var(--ink-primary)]">
                    Prediction verified!
                  </p>
                  <p className="text-[length:var(--text-sm)] text-[var(--ink-secondary)] prose-measure">
                    {activeLesson.predict.explanation}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      switchStage('run');
                      void executePlayground(
                        activeLesson.predict.code,
                        activeLesson.predict.language,
                        'run'
                      );
                    }}
                    className="btn-primary !min-h-[40px]"
                  >
                    <Play className="w-4 h-4" aria-hidden="true" />
                    Run Code Live
                  </button>
                </div>
              )}
            </div>
          )}

          {/* STAGE 2: RUN (Authentic Execution + Graceful 503/Offline Fallback) */}
          {stage === 'run' && (
            <div
              id="primm-panel-run"
              role="tabpanel"
              aria-labelledby="primm-tab-run"
              className="space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-[length:var(--text-sm)] text-[var(--ink-secondary)] max-w-[60ch]">
                  Run this {activeLesson.predict.language.toUpperCase()} snippet live and verify the actual output against your prediction.
                </p>
                <button
                  type="button"
                  disabled={runLoading}
                  onClick={() =>
                    void executePlayground(
                      activeLesson.predict.code,
                      activeLesson.predict.language,
                      'run'
                    )
                  }
                  className="btn-primary"
                >
                  {runLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Play className="w-4 h-4" aria-hidden="true" />
                  )}
                  Run Code Live
                </button>
              </div>

              <ScrollableCodeFrame
                lines={activeLesson.predict.code.split('\n')}
                label={`${activeLesson.predict.language.toUpperCase()} · Live snippet`}
              />

              {!runExec ? (
                <div className="rounded-[var(--radius-inner)] bg-[var(--surface-well)] border border-[var(--border-subtle)] p-4 text-[length:var(--text-sm)] text-[var(--ink-muted)]">
                  Click <strong>Run Code Live</strong> to execute this snippet and inspect console output.
                </div>
              ) : (
                <ExecutionStatusBanner
                  status={runExec.status}
                  stdout={runExec.stdout}
                  stderr={runExec.stderr}
                  technicalDetails={runExec.technicalDetails}
                  runtimeMs={runExec.runtimeMs}
                  retrying={runLoading}
                  onRetry={() =>
                    void executePlayground(
                      activeLesson.predict.code,
                      activeLesson.predict.language,
                      'run'
                    )
                  }
                  fallbackExpectedOutput={activeLesson.predict.options[activeLesson.predict.correctIndex]}
                  fallbackTraceSummary={`${activeLesson.predict.explanation}\n\nDry-run trace:\n${staticFallbackTrace}`}
                  onFallbackViewed={() => {
                    markStageDone('run');
                    trackEvent('execution_error_shown', { status_code: 503, fallback_used: true });
                  }}
                />
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    markStageDone('run');
                    switchStage('investigate');
                  }}
                  className="btn-secondary"
                >
                  Continue to Investigate
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {/* STAGE 3: INVESTIGATE (Scrollable Code + Live SVG Complexity Race + Trace Table) */}
          {stage === 'investigate' && (
            <div
              id="primm-panel-investigate"
              role="tabpanel"
              aria-labelledby="primm-tab-investigate"
              className="space-y-5"
            >
              <ScrollableCodeFrame
                lines={activeLesson.investigateCode.split('\n')}
                label={`${activeLesson.investigateLanguage.toUpperCase()} · Annotated implementation`}
              />

              {/* Live Complexity Race Chart */}
              <div className="rounded-[var(--radius-inner)] bg-[var(--surface-well)] border border-[var(--border-subtle)] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor="investigate-n-slider"
                    className="text-[length:var(--text-xs)] font-semibold text-[var(--ink-primary)]"
                  >
                    Input Scale Probe: <code className="font-mono text-[var(--track-text)]">n = {investigateN}</code>
                  </label>
                  <span className="text-[length:var(--text-xs)] text-[var(--ink-muted)]">
                    Drag to race Big-O growth curves
                  </span>
                </div>
                <input
                  id="investigate-n-slider"
                  type="range"
                  min={8}
                  max={1024}
                  step={8}
                  value={investigateN}
                  onChange={(e) => setInvestigateN(Number(e.target.value))}
                  className="axiom-range"
                />
                <ComplexityRaceChart
                  n={investigateN}
                  highlight={detectHighlightCurve(activeLesson.complexityOrSpec)}
                  onSetN={setInvestigateN}
                />
              </div>

              {/* Execution Trace Table */}
              <div className="overflow-x-auto rounded-[var(--radius-inner)] border border-[var(--border-subtle)]">
                <table className="w-full text-left border-collapse text-[length:var(--text-sm)]">
                  <thead>
                    <tr className="bg-[var(--surface-well)] border-b border-[var(--border-subtle)] text-[length:var(--text-xs)] font-semibold text-[var(--ink-muted)]">
                      <th scope="col" className="px-4 py-2.5">Step</th>
                      <th scope="col" className="px-4 py-2.5">State</th>
                      <th scope="col" className="px-4 py-2.5">Invariant Note</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {activeLesson.traceTable.map((row, idx) => (
                      <tr key={idx} className="bg-[var(--surface-card)]">
                        <td className="px-4 py-2.5 font-mono text-[length:var(--text-xs)] text-[var(--track-text)] whitespace-nowrap font-semibold">
                          {row.step}
                        </td>
                        <td className="px-4 py-2.5 font-mono text-[length:var(--text-xs)] text-[var(--ink-primary)]">
                          {row.state}
                        </td>
                        <td className="px-4 py-2.5 text-[length:var(--text-sm)] text-[var(--ink-secondary)]">
                          {row.note}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    markStageDone('investigate');
                    switchStage('modify');
                  }}
                  className="btn-secondary"
                >
                  Continue to Modify
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {/* STAGE 4: MODIFY (Editable CodeMirror 6 Sandbox + 503 Recovery) */}
          {stage === 'modify' && (
            <div
              id="primm-panel-modify"
              role="tabpanel"
              aria-labelledby="primm-tab-modify"
              className="space-y-4"
            >
              <p className="text-[length:var(--text-sm)] text-[var(--ink-primary)] prose-measure">
                {activeLesson.modify.prompt}
              </p>

              <CodeEditor
                value={modifyCode}
                onChange={setModifyCode}
                language={activeLesson.investigateLanguage}
                ariaLabel={`Modify stage code editor for ${activeLesson.title}`}
                minHeight="220px"
                onRunShortcut={() =>
                  void executePlayground(modifyCode, activeLesson.investigateLanguage, 'modify')
                }
              />

              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={modifyRunning}
                    onClick={() =>
                      void executePlayground(modifyCode, activeLesson.investigateLanguage, 'modify')
                    }
                    className="btn-primary"
                  >
                    {modifyRunning ? (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Play className="w-4 h-4" aria-hidden="true" />
                    )}
                    Run Modified Code
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setModifyCode(activeLesson.modify.starterSnippet);
                      setModifyExec(null);
                    }}
                    className="btn-ghost"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    Reset
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowSolution((s) => !s)}
                  className="btn-secondary !text-[length:var(--text-xs)]"
                >
                  {showSolution ? (
                    <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  {showSolution ? 'Hide Reference' : 'Reveal Reference'}
                </button>
              </div>

              {modifyExec && (
                <ExecutionStatusBanner
                  status={modifyExec.status}
                  stdout={modifyExec.stdout}
                  stderr={modifyExec.stderr}
                  technicalDetails={modifyExec.technicalDetails}
                  runtimeMs={modifyExec.runtimeMs}
                  retrying={modifyRunning}
                  onRetry={() =>
                    void executePlayground(modifyCode, activeLesson.investigateLanguage, 'modify')
                  }
                  fallbackTitle="Expected Insight & Reference Solution"
                  fallbackExpectedOutput={activeLesson.modify.solutionSnippet}
                  fallbackTraceSummary={activeLesson.modify.expectedInsight}
                  onFallbackViewed={() => markStageDone('modify')}
                />
              )}

              {showSolution && (
                <div className="space-y-2.5">
                  <p className="text-[length:var(--text-xs)] font-semibold text-[var(--track-text)]">
                    Expected Insight: {activeLesson.modify.expectedInsight}
                  </p>
                  <ScrollableCodeFrame
                    lines={activeLesson.modify.solutionSnippet.split('\n')}
                    label="Reference solution"
                  />
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    markStageDone('modify');
                    switchStage('make');
                  }}
                  className="btn-secondary"
                >
                  Continue to Make
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}

          {/* STAGE 5: MAKE (Transfer + Unified Lesson Celebration Trigger) */}
          {stage === 'make' && (
            <div
              id="primm-panel-make"
              role="tabpanel"
              aria-labelledby="primm-tab-make"
              className="space-y-5"
            >
              <p className="text-[length:var(--text-sm)] text-[var(--ink-secondary)] prose-measure">
                Put this mental model to work: step through the live algorithm visualizer or prove your mastery against hidden test cases in the Online Judge.
              </p>

              <div className="flex flex-wrap gap-3">
                {activeLesson.linkedVisualizerId && (
                  <button
                    type="button"
                    onClick={() => onOpenVisualizer(activeLesson.linkedVisualizerId!)}
                    className="btn-secondary"
                  >
                    <Activity className="w-4 h-4" aria-hidden="true" />
                    Open Visualizer
                  </button>
                )}
                {activeLesson.linkedProblemId && (
                  <button
                    type="button"
                    onClick={() => onOpenProblem(activeLesson.linkedProblemId!)}
                    className="btn-secondary"
                  >
                    <Code2 className="w-4 h-4" aria-hidden="true" />
                    Open Practice
                  </button>
                )}
              </div>

              <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-[length:var(--text-sm)] font-semibold text-[var(--ink-primary)]">
                    {isCompleted ? 'Lesson mastery recorded' : `Finish "${activeLesson.title}"`}
                  </div>
                  <div className="text-[length:var(--text-xs)] text-[var(--ink-muted)]">
                    {isCompleted
                      ? 'Already counted toward your XP and track mastery.'
                      : `Earns +${activeLesson.xp} XP and advances your daily streak.`}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    markStageDone('make');
                    const accuracy =
                      predictWrongCount === 0
                        ? 100
                        : Math.max(25, Math.round((1 / (1 + predictWrongCount)) * 100));
                    onCompleteLesson(activeLesson, {
                      predictionAccuracyPct: accuracy,
                      nextLesson,
                    });
                  }}
                  className="btn-primary"
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  {isCompleted ? 'Completed' : 'Finish Lesson'}
                </button>
              </div>
            </div>
          )}
        </article>
      </div>
    </main>
  );
};
