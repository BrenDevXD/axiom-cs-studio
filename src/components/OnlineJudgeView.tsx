import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  GripVertical,
  Lightbulb,
  ListFilter,
  Loader2,
  Lock,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Terminal,
  X,
  XCircle,
} from 'lucide-react';
import { JUDGE_PROBLEMS, JUDGE_TOPICS } from '../data/judgeProblems';
import type {
  JudgeProblem,
  JudgeRunResponse,
  JudgeTopicId,
  LanguageId,
  StudioPreferences,
  UserProgress,
  VisualizerId,
} from '../types';
import { triggerHaptic } from '../utils/preferences';
import { soundEngine } from '../utils/soundEngine';
import { trackEvent } from '../utils/telemetry';
import { CodeEditor } from './ui/CodeEditor';
import { ExecutionStatusBanner } from './ui/ExecutionStatusBanner';
import { AutoSyntaxText } from './ui/SyntaxText';

interface OnlineJudgeViewProps {
  initialProblemId: string | null;
  progress: UserProgress;
  preferences: StudioPreferences;
  onSubmissionComplete: (
    problem: JudgeProblem,
    language: LanguageId,
    response: JudgeRunResponse,
    bonusXp: number
  ) => void;
  onOpenVisualizer: (id: VisualizerId) => void;
  onSelectProblemSlug?: (problemId: string) => void;
}

type WorkbenchTab = 'testcases' | 'diff' | 'telemetry';

const LANGUAGES: Array<{ id: LanguageId; label: string; runtime: string }> = [
  { id: 'python', label: 'Python 3', runtime: 'CPython isolated' },
  { id: 'c', label: 'ISO C17', runtime: 'GCC -O2 -std=c17' },
  { id: 'csharp', label: 'C# (.NET)', runtime: 'Isolated runner' },
];

const HINT_TIERS = [
  { tier: 1, title: 'Intuition & Edge Case', costLabel: 'Free (0 XP cost)', bonusDelta: 0 },
  { tier: 2, title: 'Data Structure & Invariant', costLabel: '-5 XP no-hint bonus', bonusDelta: 5 },
  { tier: 3, title: 'Step-by-Step Pseudocode', costLabel: '-10 XP no-hint bonus', bonusDelta: 10 },
] as const;

const NO_HINT_BONUS_MAX = 15;

function parseErrorLineNumber(errorText: string | undefined): number | null {
  if (!errorText) return null;
  const pyMatch = errorText.match(/line\s+(\d+)/i);
  if (pyMatch) return Number(pyMatch[1]);
  const gccMatch = errorText.match(/:(\d+):\d+:/);
  if (gccMatch) return Number(gccMatch[1]);
  return null;
}

export const OnlineJudgeView: React.FC<OnlineJudgeViewProps> = ({
  initialProblemId,
  progress,
  preferences,
  onSubmissionComplete,
  onOpenVisualizer,
  onSelectProblemSlug,
}) => {
  const [selectedTopic, setSelectedTopic] = useState<JudgeTopicId | 'all'>('all');
  const [problemId, setProblemId] = useState<string>(
    () => initialProblemId ?? JUDGE_PROBLEMS[0].id
  );
  const [language, setLanguage] = useState<LanguageId>('python');
  const [codeByKey, setCodeByKey] = useState<Record<string, string>>(() => {
    try {
      const raw = window.localStorage.getItem('axiom.code.judge.v1');
      if (raw) return JSON.parse(raw) as Record<string, string>;
    } catch {
      // ignore
    }
    return {};
  });
  const [drawerQuery, setDrawerQuery] = useState('');
  const [problemPaneTab, setProblemPaneTab] = useState<'description' | 'hints'>('description');
  const [running, setRunning] = useState(false);
  const [lastResult, setLastResult] = useState<JudgeRunResponse | null>(null);
  const [revealedHints, setRevealedHints] = useState(0);
  const [serviceUnavailable, setServiceUnavailable] = useState<{
    details: string;
    sampleOnly: boolean;
  } | null>(null);
  const [acceptedFlash, setAcceptedFlash] = useState(false);

  const [drawerOpen, setDrawerOpen] = useState(true);
  const [problemDrawerOpen, setProblemDrawerOpen] = useState(false);
  const [workbenchTab, setWorkbenchTab] = useState<WorkbenchTab>('testcases');
  const [leftSplitPct, setLeftSplitPct] = useState(42);
  const splitContainerRef = useRef<HTMLDivElement | null>(null);
  const draggingSplitRef = useRef(false);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!draggingSplitRef.current || !splitContainerRef.current) return;
      const rect = splitContainerRef.current.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100;
      setLeftSplitPct(Math.max(30, Math.min(56, Math.round(pct))));
    };
    const onUp = () => {
      draggingSplitRef.current = false;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  useEffect(() => {
    if (initialProblemId && JUDGE_PROBLEMS.some((p) => p.id === initialProblemId)) {
      setProblemId(initialProblemId);
    }
  }, [initialProblemId]);

  useEffect(() => {
    try {
      window.localStorage.setItem('axiom.code.judge.v1', JSON.stringify(codeByKey));
    } catch {
      // ignore
    }
  }, [codeByKey]);

  useEffect(() => {
    if (!problemDrawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setProblemDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [problemDrawerOpen]);

  useEffect(() => {
    setProblemPaneTab('description');
  }, [problemId]);

  const handleLangKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % LANGUAGES.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + LANGUAGES.length) % LANGUAGES.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = LANGUAGES.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      const nextLang = LANGUAGES[nextIdx].id;
      setLanguage(nextLang);
      document.getElementById(`judge-lang-tab-${nextLang}`)?.focus();
    }
  };

  const WORKBENCH_TABS: ReadonlyArray<{ id: WorkbenchTab; label: string }> = [
    { id: 'testcases', label: 'Testcases' },
    { id: 'diff', label: 'Expected vs Actual Diff' },
    { id: 'telemetry', label: 'Complexity & Notes' },
  ];

  const handleWorkbenchKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % WORKBENCH_TABS.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + WORKBENCH_TABS.length) % WORKBENCH_TABS.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = WORKBENCH_TABS.length - 1;
    if (nextIdx !== null) {
      e.preventDefault();
      const nextTab = WORKBENCH_TABS[nextIdx].id;
      setWorkbenchTab(nextTab);
      document.getElementById(`wb-tab-${nextTab}`)?.focus();
    }
  };

  const filteredProblems = useMemo(() => {
    const q = drawerQuery.trim().toLowerCase();
    return JUDGE_PROBLEMS.filter((p) => {
      if (selectedTopic !== 'all' && p.topicId !== selectedTopic) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.topicLabel.toLowerCase().includes(q) ||
        p.difficulty.toLowerCase().includes(q)
      );
    });
  }, [selectedTopic, drawerQuery]);

  const problem = useMemo(
    () => JUDGE_PROBLEMS.find((p) => p.id === problemId) ?? JUDGE_PROBLEMS[0],
    [problemId]
  );

  const nextRecommendedProblem = useMemo(() => {
    const unsolved = JUDGE_PROBLEMS.find(
      (p) => p.id !== problem.id && !progress.solvedProblemIds.includes(p.id)
    );
    return unsolved ?? JUDGE_PROBLEMS[(JUDGE_PROBLEMS.findIndex((p) => p.id === problem.id) + 1) % JUDGE_PROBLEMS.length];
  }, [problem.id, progress.solvedProblemIds]);

  useEffect(() => {
    if (!filteredProblems.some((p) => p.id === problemId) && filteredProblems[0]) {
      setProblemId(filteredProblems[0].id);
    }
  }, [filteredProblems, problemId]);

  useEffect(() => {
    setLastResult(null);
    setRevealedHints(0);
    setServiceUnavailable(null);
    setAcceptedFlash(false);
    onSelectProblemSlug?.(problem.id);
  }, [problem.id, onSelectProblemSlug]);

  // Global Cmd+J / Ctrl+J toggles Workbench Drawer
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j') {
        e.preventDefault();
        setDrawerOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const bufferKey = `${problem.id}:${language}`;
  const currentCode = codeByKey[bufferKey] ?? problem.starterCode[language];

  const updateCode = (next: string) => {
    setCodeByKey((prev) => ({ ...prev, [bufferKey]: next }));
  };

  const remainingNoHintBonus = useMemo(() => {
    let deducted = 0;
    for (let i = 0; i < revealedHints; i++) {
      deducted += HINT_TIERS[i]?.bonusDelta ?? 0;
    }
    return Math.max(0, NO_HINT_BONUS_MAX - deducted);
  }, [revealedHints]);

  const errorLine = useMemo(() => {
    if (!lastResult) return null;
    if (lastResult.compileError) return parseErrorLineNumber(lastResult.compileError);
    const failedWithErr = lastResult.results.find((r) => r.error);
    return parseErrorLineNumber(failedWithErr?.error);
  }, [lastResult]);

  const runJudge = async (sampleOnly: boolean) => {
    setRunning(true);
    setServiceUnavailable(null);
    setDrawerOpen(true);
    try {
      const res = await fetch('/api/judge/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problemId: problem.id,
          language,
          source: currentCode,
          sampleOnly,
        }),
      });
      if (!res.ok) {
        trackEvent('execution_error_shown', { status_code: res.status, fallback_used: false });
        setServiceUnavailable({
          details: `HTTP ${res.status} from /api/judge/run`,
          sampleOnly,
        });
        return;
      }
      const data = (await res.json()) as JudgeRunResponse;
      setLastResult(data);

      if (data.verdict === 'Accepted') {
        setWorkbenchTab('telemetry');
        setAcceptedFlash(true);
        window.setTimeout(() => setAcceptedFlash(false), 950);
        soundEngine.play(sampleOnly ? 'correct' : 'fanfare');
        triggerHaptic([14, 30, 14], preferences.haptics === 'on');
      } else {
        setWorkbenchTab('diff');
        soundEngine.play('wrong');
        triggerHaptic([18, 40, 18], preferences.haptics === 'on');
      }

      if (!sampleOnly) {
        onSubmissionComplete(problem, language, data, remainingNoHintBonus);
      }
    } catch (err) {
      trackEvent('execution_error_shown', { status_code: 0, fallback_used: false });
      setServiceUnavailable({
        details: err instanceof Error ? err.message : 'Network connection failed',
        sampleOnly,
      });
    } finally {
      setRunning(false);
    }
  };

  const isSolved = progress.solvedProblemIds.includes(problem.id);
  const solvedLangs = progress.solvedLanguagesByProblem[problem.id] ?? [];
  const visibleSamples = problem.testCases.filter((tc) => !tc.hidden);

  return (
    <main id="main-content" className="max-w-6xl mx-auto w-full px-4 sm:px-8 py-6 sm:py-8 space-y-6">
      {/* Clean Single-Row Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
        <h1 className="type-h1">
          <span className="syn-kw">practice</span>
          <span className="syn-op">.</span>
          <span className="syn-fn">solve</span>
          <span className="syn-op">()</span>
        </h1>

        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setProblemDrawerOpen(true)}
            className="min-h-[40px] px-3.5 rounded-[var(--radius-control)] border border-[var(--border-subtle)] bg-[var(--surface-card)] hover:bg-[var(--surface-s3)] text-[length:var(--text-xs)] font-semibold text-[var(--ink-primary)] inline-flex items-center gap-2 transition-colors"
          >
            <ListFilter className="w-3.5 h-3.5 text-[var(--accent-text)]" aria-hidden="true" />
            <span>All Problems ({progress.solvedProblemIds.length}/{JUDGE_PROBLEMS.length})</span>
          </button>

          <label className="sr-only" htmlFor="judge-problem-select">
            Select problem
          </label>
          <select
            id="judge-problem-select"
            value={problem.id}
            onChange={(e) => setProblemId(e.target.value)}
            className="min-h-[40px] sm:min-w-[260px] px-3 rounded-[var(--radius-control)] bg-[var(--surface-card)] border border-[var(--border-interactive)] text-[length:var(--text-xs)] font-semibold text-[var(--ink-primary)]"
          >
            {JUDGE_TOPICS.map((topic) => {
              const items = JUDGE_PROBLEMS.filter((p) => p.topicId === topic.id);
              if (items.length === 0) return null;
              return (
                <optgroup key={topic.id} label={topic.label}>
                  {items.map((p) => (
                    <option key={p.id} value={p.id}>
                      {progress.solvedProblemIds.includes(p.id) ? '✓ ' : ''}
                      {p.title} ({p.difficulty})
                    </option>
                  ))}
                </optgroup>
              );
            })}
          </select>
        </div>
      </div>

      {/* 1-Click Slide-Out Problem Drawer */}
      {problemDrawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Browse all practice problems"
          className="fixed inset-0 z-50 flex justify-start"
          style={{ backgroundColor: 'var(--backdrop-scrim)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setProblemDrawerOpen(false);
          }}
        >
          <div className="w-full max-w-md h-full bg-[var(--surface-card)] border-r border-[var(--border-subtle)] shadow-[var(--shadow-popover)] flex flex-col">
            <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-2">
              <div>
                <h2 className="type-h3 text-[var(--ink-primary)]">Core Drills ({JUDGE_PROBLEMS.length})</h2>
                <p className="text-[11px] text-[var(--ink-secondary)]">
                  {progress.solvedProblemIds.length} solved across Python, C, and C#
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProblemDrawerOpen(false)}
                aria-label="Close problem list"
                className="w-9 h-9 rounded-[var(--radius-control)] flex items-center justify-center text-[var(--ink-secondary)] hover:bg-[var(--surface-s3)]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="px-4 py-3 border-b border-[var(--border-subtle)] space-y-2.5 bg-[var(--surface-well)]">
              <input
                type="search"
                autoFocus
                value={drawerQuery}
                onChange={(e) => setDrawerQuery(e.target.value)}
                placeholder="Search problems or topics..."
                aria-label="Search practice problems"
                className="w-full min-h-[36px] px-3 rounded-[var(--radius-control)] bg-[var(--surface-card)] border border-[var(--border-interactive)] text-[length:var(--text-xs)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)]"
              />
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by topic">
                <button
                  type="button"
                  onClick={() => setSelectedTopic('all')}
                  aria-pressed={selectedTopic === 'all'}
                  className={`min-h-[28px] px-2.5 rounded-[var(--radius-chip)] border text-[11px] font-semibold transition-colors ${
                    selectedTopic === 'all'
                      ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] border-[var(--accent-solid)]'
                      : 'bg-[var(--surface-card)] text-[var(--ink-secondary)] border-[var(--border-subtle)] hover:text-[var(--ink-primary)]'
                  }`}
                >
                  All ({JUDGE_PROBLEMS.length})
                </button>
                {JUDGE_TOPICS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTopic(t.id)}
                    aria-pressed={selectedTopic === t.id}
                    className={`min-h-[28px] px-2.5 rounded-[var(--radius-chip)] border text-[11px] font-semibold transition-colors ${
                      selectedTopic === t.id
                        ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] border-[var(--accent-solid)]'
                        : 'bg-[var(--surface-card)] text-[var(--ink-secondary)] border-[var(--border-subtle)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
              {filteredProblems.length === 0 ? (
                <div className="p-6 text-center text-[length:var(--text-xs)] text-[var(--ink-muted)] space-y-2">
                  <p>No matching problems found.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTopic('all');
                      setDrawerQuery('');
                    }}
                    className="btn-ghost !text-[length:var(--text-xs)] text-[var(--accent-text)] font-semibold"
                  >
                    Clear filters
                  </button>
                </div>
              ) : filteredProblems.map((p) => {
                const solved = progress.solvedProblemIds.includes(p.id);
                const active = p.id === problem.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setProblemId(p.id);
                      setProblemDrawerOpen(false);
                    }}
                    className={`w-full text-left p-3 rounded-[var(--radius-inner)] border transition-colors flex items-center justify-between gap-3 ${
                      active
                        ? 'bg-[var(--accent-tint)] border-[var(--accent-border)]'
                        : 'bg-[var(--surface-well)] border-[var(--border-subtle)] hover:border-[var(--border-interactive)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-[length:var(--text-sm)] font-semibold text-[var(--ink-primary)] truncate">
                        {p.title}
                      </div>
                      <div className="text-[11px] text-[var(--ink-secondary)]">
                        {p.topicLabel} · {p.difficulty} · +{p.xp} XP
                      </div>
                    </div>
                    {solved ? (
                      <CheckCircle2 className="w-4 h-4 text-[var(--accent-text)] shrink-0" aria-label="Solved" />
                    ) : (
                      <span className="w-4 h-4 rounded-full border border-[var(--border-interactive)] shrink-0" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Main Resizable Split Flat IDE Workspace (Default 42% Problem / 58% Editor) */}
      <div
        ref={splitContainerRef}
        className="flex flex-col xl:flex-row gap-4 xl:gap-0 items-start"
      >
        {/* Left Problem Specification (Material 1 Flat) */}
        <section
          className="w-full xl:shrink-0 space-y-4"
          style={{ flexBasis: `${leftSplitPct}%` }}
        >
          <article className="surface-flat rounded-[var(--radius-card)] p-5 space-y-4">
            <header className="space-y-2 border-b border-[var(--border-subtle)] pb-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[length:var(--text-xs)]">
                <span className="font-semibold text-[var(--accent-text)]">
                  {problem.topicLabel} · {problem.difficulty} · +{problem.xp} XP
                </span>
                {isSolved && (
                  <span className="inline-flex items-center gap-1 text-[var(--status-success-text)] font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Accepted {solvedLangs.length ? `(${solvedLangs.join(', ')})` : ''}
                  </span>
                )}
              </div>
              <h2 className="type-h2 text-[var(--ink-primary)]">
                <AutoSyntaxText text={problem.title} />
              </h2>
              <div className="flex flex-wrap items-center gap-3 text-[length:var(--text-xs)] font-mono">
                <span>
                  <span className="syn-kw">time</span> <span className="syn-type">{problem.timeComplexity}</span>
                </span>
                <span className="syn-op">·</span>
                <span>
                  <span className="syn-kw">space</span> <span className="syn-num">{problem.spaceComplexity}</span>
                </span>
              </div>
            </header>

            {/* Clean Description / Hints Switcher (Prevents Long Narrow Scroll Clutter) */}
            <div className="flex items-center gap-1 p-1 rounded-[var(--radius-control)] bg-[var(--surface-well)] border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setProblemPaneTab('description')}
                aria-pressed={problemPaneTab === 'description'}
                className={`flex-1 min-h-[34px] px-3 rounded-[var(--radius-chip)] text-[length:var(--text-xs)] font-semibold transition-colors ${
                  problemPaneTab === 'description'
                    ? 'bg-[var(--surface-card)] text-[var(--ink-primary)] shadow-xs'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                Description
              </button>
              <button
                type="button"
                onClick={() => setProblemPaneTab('hints')}
                aria-pressed={problemPaneTab === 'hints'}
                className={`flex-1 min-h-[34px] px-3 rounded-[var(--radius-chip)] text-[length:var(--text-xs)] font-semibold transition-colors ${
                  problemPaneTab === 'hints'
                    ? 'bg-[var(--surface-card)] text-[var(--ink-primary)] shadow-xs'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]'
                }`}
              >
                Hints ({revealedHints}/3)
              </button>
            </div>

            {problemPaneTab === 'description' ? (
              <>
                <p className="text-[length:var(--text-xs)] sm:text-[length:var(--text-sm)] text-[var(--ink-secondary)] prose-measure">
                  <AutoSyntaxText text={problem.statement} />
                </p>

                {/* Flat Hairline Input/Output & Examples */}
                <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
                  <div className="py-3.5 space-y-1">
                    <h3 className="text-[length:var(--text-xs)] font-semibold text-[var(--ink-muted)]">
                      Input / Output Format
                    </h3>
                    <p className="text-[length:var(--text-xs)] text-[var(--ink-secondary)] whitespace-pre-line">
                      {problem.inputFormat}
                    </p>
                    <p className="text-[length:var(--text-xs)] text-[var(--ink-primary)] font-medium pt-1">
                      Output: {problem.outputFormat}
                    </p>
                  </div>

                  <div className="py-3.5 space-y-3">
                    <h3 className="text-[length:var(--text-xs)] font-semibold text-[var(--ink-muted)]">
                      Sample Examples
                    </h3>
                    {visibleSamples.map((tc, idx) => (
                      <div key={tc.id} className="space-y-1.5 text-[length:var(--text-xs)]">
                        <div className="font-mono font-semibold text-[var(--ink-primary)]">Example {idx + 1}</div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono">
                          <pre className="p-2.5 rounded-[var(--radius-control)] bg-[var(--surface-well)] text-[var(--ink-secondary)] overflow-x-auto m-0">
                            <span className="text-[var(--ink-muted)] block text-[10px] mb-1">stdin</span>
                            {tc.input}
                          </pre>
                          <pre className="p-2.5 rounded-[var(--radius-control)] bg-[var(--surface-well)] text-[var(--status-success-text)] overflow-x-auto m-0">
                            <span className="text-[var(--ink-muted)] block text-[10px] mb-1">expected stdout</span>
                            {tc.expectedOutput}
                          </pre>
                        </div>
                        {tc.explanation && (
                          <p className="text-[var(--ink-muted)]">{tc.explanation}</p>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="py-3.5 space-y-1.5">
                    <h3 className="text-[length:var(--text-xs)] font-semibold text-[var(--ink-muted)]">
                      Constraints
                    </h3>
                    <ul className="list-disc pl-5 space-y-0.5 text-[length:var(--text-xs)] font-mono text-[var(--ink-secondary)]">
                      {problem.constraints.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </>
            ) : (
              /* Strategic 3-Tier Hint Ladder */
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[length:var(--text-xs)] font-semibold text-[var(--ink-primary)]">
                    <Lightbulb className="w-4 h-4 text-[var(--color-xp)]" aria-hidden="true" />
                    Strategic Hint Ladder
                  </span>
                  <span className="text-[11px] font-mono text-[var(--status-warning-text)] font-semibold">
                    No-hint bonus: +{remainingNoHintBonus} XP
                  </span>
                </div>

                <div className="space-y-2">
                  {HINT_TIERS.map((tier, idx) => {
                    const unlocked = idx < revealedHints;
                    const canUnlock = idx === revealedHints;
                    return (
                      <div
                        key={tier.tier}
                        className={`rounded-[var(--radius-inner)] border p-3 transition-colors ${
                          unlocked
                            ? 'bg-[var(--status-warning-tint)] border-[var(--color-xp)]'
                            : 'bg-[var(--surface-well)] border-[var(--border-subtle)]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[length:var(--text-xs)] font-semibold text-[var(--ink-primary)]">
                            Hint {tier.tier}: {tier.title}
                          </span>
                          {!unlocked && (
                            <button
                              type="button"
                              disabled={!canUnlock}
                              onClick={() => setRevealedHints(idx + 1)}
                              className="min-h-[28px] px-2.5 rounded-[var(--radius-chip)] border border-[var(--border-interactive)] bg-[var(--surface-card)] text-[11px] font-semibold text-[var(--ink-primary)] hover:bg-[var(--surface-s3)] inline-flex items-center gap-1"
                            >
                              <Lock className="w-3 h-3" aria-hidden="true" />
                              <span>Unlock ({tier.costLabel})</span>
                            </button>
                          )}
                        </div>
                        {unlocked && (
                          <p className="mt-2 text-[length:var(--text-xs)] text-[var(--ink-secondary)] leading-relaxed">
                            {problem.hints[idx]}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                {problem.linkedVisualizerId && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenVisualizer(problem.linkedVisualizerId!)}
                      className="btn-ghost !text-[length:var(--text-xs)] text-[var(--accent-text)] font-semibold"
                    >
                      <Activity className="w-3.5 h-3.5" aria-hidden="true" />
                      Open Visualizer
                    </button>
                  </div>
                )}
              </div>
            )}
          </article>
        </section>

        {/* Draggable Split-Pane Divider (Desktop xl+) */}
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize problem and code editor panes"
          title="Drag to resize panes"
          onPointerDown={() => {
            draggingSplitRef.current = true;
          }}
          className="hidden xl:flex w-4 self-stretch items-center justify-center cursor-col-resize group select-none shrink-0"
        >
          <div className="w-1 h-16 rounded-full bg-[var(--border-subtle)] group-hover:bg-[var(--accent-solid)] transition-colors flex items-center justify-center">
            <GripVertical className="w-3.5 h-3.5 text-[var(--ink-muted)] group-hover:text-[var(--accent-text)]" aria-hidden="true" />
          </div>
        </div>

        {/* Right Flat CodeMirror 6 Editor + Verdict Workbench */}
        <section className="w-full xl:flex-1 min-w-0 flex flex-col gap-4">
          <div className="surface-flat rounded-[var(--radius-card)] p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="tablist"
                aria-label="Submission language"
                className="flex flex-wrap gap-1 p-1 rounded-[var(--radius-control)] bg-[var(--surface-well)] border border-[var(--border-subtle)]"
              >
                {LANGUAGES.map((lang, idx) => {
                  const active = language === lang.id;
                  return (
                    <button
                      key={lang.id}
                      type="button"
                      role="tab"
                      id={`judge-lang-tab-${lang.id}`}
                      aria-selected={active}
                      aria-controls="judge-editor-panel"
                      tabIndex={active ? 0 : -1}
                      onClick={() => setLanguage(lang.id)}
                      onKeyDown={(e) => handleLangKeyDown(e, idx)}
                      className={`min-h-[36px] px-3 rounded-[var(--radius-chip)] text-[length:var(--text-xs)] font-semibold transition-colors ${
                        active
                          ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                          : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-s3)]'
                      }`}
                    >
                      {lang.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateCode(problem.starterCode[language])}
                  className="btn-ghost !text-[length:var(--text-xs)]"
                  title="Reset editor to starter template"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={() => updateCode(problem.solutionCode[language])}
                  className="btn-ghost !text-[length:var(--text-xs)]"
                  title="Load verified reference solution"
                >
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  Reference
                </button>
              </div>
            </div>

            <div id="judge-editor-panel" role="tabpanel" aria-labelledby={`judge-lang-tab-${language}`}>
              <CodeEditor
                value={currentCode}
                onChange={updateCode}
                language={language}
                ariaLabel={`Solution code editor for ${problem.title} in ${language}`}
                minHeight="360px"
                errorLine={errorLine}
                onRunShortcut={() => void runJudge(true)}
                onSubmitShortcut={() => void runJudge(false)}
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={running}
                onClick={() => void runJudge(true)}
                className="btn-secondary"
              >
                {running ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Play className="w-4 h-4" aria-hidden="true" />
                )}
                <span>Run Sample Tests</span>
                <kbd className="hidden sm:inline-block ml-1 px-1.5 py-0.5 rounded bg-[var(--surface-well)] border border-[var(--border-interactive)] font-mono text-[10px] font-bold text-[var(--ink-primary)]">
                  ⌘↵
                </kbd>
              </button>
              <button
                type="button"
                disabled={running}
                onClick={() => void runJudge(false)}
                className="btn-primary"
              >
                {running ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Send className="w-4 h-4" aria-hidden="true" />
                )}
                <span>Grade Solution</span>
                <kbd className="kbd-on-primary hidden sm:inline-block ml-1 px-1.5 py-0.5 rounded font-mono text-[10px] font-bold">
                  ⇧⌘↵
                </kbd>
              </button>
            </div>
          </div>

          {/* Student-Friendly 503 / Offline Recovery Banner */}
          {serviceUnavailable && (
            <ExecutionStatusBanner
              status="service-unavailable"
              technicalDetails={serviceUnavailable.details}
              retrying={running}
              onRetry={() => void runJudge(serviceUnavailable.sampleOnly)}
              fallbackTitle="Sample Expected Output & Reference Notes"
              fallbackExpectedOutput={visibleSamples
                .map((tc, i) => `Example ${i + 1} expected stdout:\n${tc.expectedOutput}`)
                .join('\n\n')}
              fallbackTraceSummary={problem.solutionNotes}
            />
          )}

          {/* Accepted Solve Summary Moment */}
          {lastResult?.verdict === 'Accepted' && (
            <div
              role="status"
              aria-live="polite"
              className="surface-flat rounded-[var(--radius-card)] p-4 sm:p-5 border-2 border-[var(--accent-solid)] bg-[var(--accent-tint)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 font-display font-bold text-[length:var(--text-base)] text-[var(--ink-primary)]">
                  <Sparkles className="w-4 h-4 text-[var(--accent-text)]" aria-hidden="true" />
                  All {lastResult.totalCount} Tests Passed!
                </div>
                <p className="text-[length:var(--text-xs)] text-[var(--ink-secondary)] font-mono">
                  Runtime: {lastResult.runtimeMs}ms · Target: {problem.timeComplexity} / {problem.spaceComplexity}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProblemId(nextRecommendedProblem.id)}
                className="btn-primary !min-h-[38px] !text-[length:var(--text-xs)] shrink-0"
              >
                Next Problem
              </button>
            </div>
          )}

          {/* Collapsible Judge Workbench Drawer */}
          <div className="surface-flat rounded-[var(--radius-card)] overflow-hidden">
            <div className="relative overflow-hidden flex items-center justify-between gap-3 px-4 py-3 bg-[var(--surface-well)] border-b border-[var(--border-subtle)]">
              {/* Aqua Accent Sweep on Accepted */}
              {acceptedFlash && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: 'linear-gradient(90deg, transparent, var(--accent-solid), transparent)',
                    animation: 'axiom-verdict-sweep 850ms var(--ease-snappy) forwards',
                  }}
                />
              )}

              <div className="relative z-10 flex items-center gap-3 min-w-0">
                <span className="inline-flex items-center gap-1.5 text-[length:var(--text-xs)] font-semibold text-[var(--ink-primary)]">
                  <Terminal className="w-4 h-4 text-[var(--accent-text)]" aria-hidden="true" />
                  Judge Workbench
                </span>
                <span aria-live="polite" className="text-[length:var(--text-xs)] font-mono truncate">
                  {lastResult ? (
                    <span
                      className={
                        lastResult.verdict === 'Accepted'
                          ? 'text-[var(--status-success-text)] font-semibold'
                          : 'text-[var(--status-danger-text)] font-semibold'
                      }
                    >
                      {lastResult.verdict} ({lastResult.passedCount}/{lastResult.totalCount} · {lastResult.runtimeMs}ms)
                    </span>
                  ) : (
                    <span className="text-[var(--ink-muted)]">Ready to grade</span>
                  )}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setDrawerOpen((o) => !o)}
                aria-expanded={drawerOpen}
                aria-controls="judge-workbench-body"
                className="relative z-10 btn-ghost !min-h-[34px] !px-2.5 !text-[length:var(--text-xs)]"
              >
                {drawerOpen ? (
                  <>
                    Collapse <ChevronDown className="w-4 h-4" aria-hidden="true" />
                  </>
                ) : (
                  <>
                    Expand <ChevronUp className="w-4 h-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </div>

            {drawerOpen && (
              <div id="judge-workbench-body" className="p-4 space-y-4">
                <div
                  role="tablist"
                  aria-label="Workbench diagnostics views"
                  className="flex gap-1 border-b border-[var(--border-subtle)] pb-2"
                >
                  {WORKBENCH_TABS.map((tab, idx) => {
                    const active = workbenchTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        id={`wb-tab-${tab.id}`}
                        aria-selected={active}
                        aria-controls={`wb-panel-${tab.id}`}
                        tabIndex={active ? 0 : -1}
                        onClick={() => setWorkbenchTab(tab.id)}
                        onKeyDown={(e) => handleWorkbenchKeyDown(e, idx)}
                        className={`min-h-[34px] px-3 rounded-[var(--radius-control)] text-[length:var(--text-xs)] font-semibold transition-colors ${
                          active
                            ? 'bg-[var(--accent-tint)] text-[var(--accent-text)] border border-[var(--accent-border)]'
                            : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)] border border-transparent'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {lastResult?.compileError && (
                  <ExecutionStatusBanner
                    status="compile-error"
                    headline={
                      errorLine
                        ? `Compilation issue on line ${errorLine}`
                        : 'Compilation / Policy Diagnostic'
                    }
                    stderr={lastResult.compileError}
                  />
                )}

                {workbenchTab === 'testcases' && (
                  <div id="wb-panel-testcases" role="tabpanel" aria-labelledby="wb-tab-testcases" className="space-y-2">
                    {!lastResult ? (
                      <p className="text-[length:var(--text-xs)] text-[var(--ink-muted)]">
                        Run Sample Tests (visible cases) or Grade Solution (visible + hidden test suite) to inspect per-case verdicts.
                      </p>
                    ) : (
                      <ul className="space-y-2">
                        {lastResult.results.map((r, i) => (
                          <li
                            key={r.testCaseId}
                            className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-[var(--radius-control)] border text-[length:var(--text-xs)] font-mono ${
                              r.passed
                                ? 'bg-[var(--surface-well)] border-[var(--border-subtle)]'
                                : 'bg-[var(--status-danger-tint)] border-[var(--status-danger-text)] anim-shake'
                            }`}
                          >
                            <span className="inline-flex items-center gap-2 text-[var(--ink-primary)]">
                              {r.passed ? (
                                <CheckCircle2 className="w-4 h-4 text-[var(--status-success-text)]" aria-hidden="true" />
                              ) : (
                                <XCircle className="w-4 h-4 text-[var(--status-danger-text)]" aria-hidden="true" />
                              )}
                              Case {i + 1} {r.hidden ? '(Hidden)' : '(Sample)'}
                            </span>
                            <span className="text-[var(--ink-muted)] tabular-nums">{r.runtimeMs} ms</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                {workbenchTab === 'diff' && (
                  <div id="wb-panel-diff" role="tabpanel" aria-labelledby="wb-tab-diff" className="space-y-3">
                    {!lastResult || lastResult.results.length === 0 ? (
                      <p className="text-[length:var(--text-xs)] text-[var(--ink-muted)]">
                        Run your code to compare expected vs actual output side by side.
                      </p>
                    ) : (
                      <>
                        {lastResult.verdict !== 'Accepted' && (
                          <p className="text-[length:var(--text-xs)] font-medium text-[var(--ink-secondary)]">
                            Compare the highlighted output difference below and retry: you are close!
                          </p>
                        )}
                        {lastResult.results.map((r, i) => (
                          <div
                            key={r.testCaseId}
                            className={`rounded-[var(--radius-control)] border p-3 space-y-2 text-[length:var(--text-xs)] font-mono ${
                              r.passed
                                ? 'border-[var(--border-subtle)] bg-[var(--surface-well)]'
                                : 'border-[var(--status-danger-text)] bg-[var(--status-danger-tint)] anim-shake'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span
                                className={
                                  r.passed
                                    ? 'text-[var(--status-success-text)] font-semibold'
                                    : 'text-[var(--status-danger-text)] font-semibold'
                                }
                              >
                                Case {i + 1}: {r.passed ? 'Passed' : r.error ? 'Runtime Error' : 'Output Mismatch'}
                              </span>
                              <span className="text-[var(--ink-muted)]">{r.runtimeMs} ms</span>
                            </div>
                            {!r.hidden && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <pre className="p-2.5 rounded bg-[var(--surface-card)] border border-[var(--border-subtle)] text-[var(--status-success-text)] overflow-x-auto m-0">
                                  <span className="block text-[10px] text-[var(--ink-muted)] mb-0.5">Expected</span>
                                  {r.expectedOutput}
                                </pre>
                                <pre className="p-2.5 rounded bg-[var(--surface-card)] border border-[var(--border-subtle)] text-[var(--ink-primary)] overflow-x-auto m-0">
                                  <span className="block text-[10px] text-[var(--ink-muted)] mb-0.5">Actual</span>
                                  {r.actualOutput || r.error || '(empty)'}
                                </pre>
                              </div>
                            )}
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                )}

                {workbenchTab === 'telemetry' && (
                  <div id="wb-panel-telemetry" role="tabpanel" aria-labelledby="wb-tab-telemetry" className="space-y-2 text-[length:var(--text-xs)] text-[var(--ink-secondary)]">
                    <p>
                      <strong className="text-[var(--ink-primary)]">Reference Complexity:</strong> {problem.timeComplexity} time · {problem.spaceComplexity} space
                    </p>
                    <p className="leading-relaxed">{problem.solutionNotes}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
};
