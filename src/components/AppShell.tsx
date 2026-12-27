import React, { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Activity,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Code2,
  Contrast,
  Files,
  Flame,
  Folder,
  FolderOpen,
  GitBranch,
  LayoutDashboard,
  LogIn,
  LogOut,
  Monitor,
  Moon,
  PanelBottom,
  PanelLeft,
  Search,
  Settings,
  Snowflake,
  Sparkles,
  Sun,
  Terminal,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { LESSONS } from '../data/curriculum';
import { JUDGE_PROBLEMS } from '../data/judgeProblems';
import { getTodayIsoDate, pluralize } from '../engine/masteryEngine';
import type {
  AppTab,
  CelebrationLevel,
  StudioPreferences,
  ThemeMode,
  TrackId,
  UserProgress,
  VisualizerId,
} from '../types';
import { FocusTimerWidget } from './ui/TactilePrimitives';

interface AppShellProps {
  activeTab: AppTab;
  selectedTrack?: TrackId;
  activeVisualizer?: VisualizerId;
  activeProblemId?: string | null;
  onSelectTab: (tab: AppTab) => void;
  onNavigate?: (tab: AppTab, opts?: { trackId?: TrackId; lessonId?: string }) => void;
  onOpenVisualizer?: (id: VisualizerId) => void;
  onOpenProblem?: (problemId: string) => void;
  user: User | null;
  authLoading: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenCommandPalette: () => void;
  themeMode: ThemeMode;
  onChangeTheme: (mode: ThemeMode) => void;
  progress: UserProgress;
  preferences: StudioPreferences;
  onUpdatePreferences: (patch: Partial<StudioPreferences>) => void;
  onOpenOnboarding: () => void;
  onCompleteFocusSession: (minutes: number) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: Array<{
  id: AppTab;
  href: string;
  label: string;
  fileName: string;
  extTag: string;
  dotColor: string;
  breadcrumb: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'home',
    href: '/',
    label: 'Home',
    fileName: 'welcome.tsx',
    extTag: 'TSX',
    dotColor: 'var(--accent-solid)',
    breadcrumb: 'src › welcome.tsx',
    icon: Files,
  },
  {
    id: 'curriculum',
    href: '/learn',
    label: 'Learn',
    fileName: 'curriculum.py',
    extTag: 'PY',
    dotColor: 'var(--color-success)',
    breadcrumb: 'src › tracks › curriculum.py',
    icon: BookOpen,
  },
  {
    id: 'visualizer',
    href: '/visualizer',
    label: 'Visualizer',
    fileName: 'visualizer.viz',
    extTag: 'VIZ',
    dotColor: 'var(--color-pivot)',
    breadcrumb: 'src › visualizers › live.viz',
    icon: Activity,
  },
  {
    id: 'judge',
    href: '/judge',
    label: 'Practice',
    fileName: 'two_sum.py',
    extTag: 'PY',
    dotColor: 'var(--color-xp)',
    breadcrumb: 'src › practice › two_sum.py',
    icon: Code2,
  },
  {
    id: 'dashboard',
    href: '/dashboard',
    label: 'Dashboard',
    fileName: 'mastery.json',
    extTag: 'JSON',
    dotColor: 'var(--color-sky)',
    breadcrumb: 'src › mastery.json',
    icon: LayoutDashboard,
  },
];

const THEME_OPTIONS: Array<{
  mode: ThemeMode;
  label: string;
  ideName: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { mode: 'system', label: 'System', ideName: 'Code Comes to Life (Auto)', icon: Monitor },
  { mode: 'light', label: 'Light', ideName: 'Code Comes to Life (Parchment)', icon: Sun },
  { mode: 'dark', label: 'Dark', ideName: 'Code Comes to Life (Dusk)', icon: Moon },
  { mode: 'hc-light', label: 'HC Light', ideName: 'HC Light', icon: Contrast },
  { mode: 'hc-dark', label: 'HC Dark', ideName: 'HC Dark', icon: Contrast },
];

const EXPLORER_STORAGE_KEY = 'axiom.explorerOpen.v2';

interface TermLine {
  id: number;
  kind: 'cmd' | 'out' | 'ok' | 'err';
  text: string;
}

const AxiomMark: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className="shrink-0"
  >
    <rect x="1" y="1" width="22" height="22" rx="5" fill="var(--accent-solid)" stroke="var(--comic-ink)" strokeWidth="2" />
    <text
      x="12"
      y="16"
      textAnchor="middle"
      fill="var(--accent-on-solid)"
      fontFamily="'JetBrains Mono Variable', 'JetBrains Mono', monospace"
      fontSize="11"
      fontWeight="800"
      letterSpacing="-0.5"
    >
      Ax
    </text>
  </svg>
);

export const AppShell: React.FC<AppShellProps> = ({
  activeTab,
  selectedTrack = 'dsa',
  activeVisualizer = 'quicksort',
  activeProblemId,
  onSelectTab,
  onNavigate,
  onOpenVisualizer,
  onOpenProblem,
  user,
  authLoading,
  onSignIn,
  onSignOut,
  onOpenCommandPalette,
  themeMode,
  onChangeTheme,
  progress,
  preferences,
  onUpdatePreferences,
  onOpenOnboarding,
  onCompleteFocusSession,
  children,
}) => {
  const [explorerOpen, setExplorerOpen] = useState<boolean>(false);
  const [explorerHydrated, setExplorerHydrated] = useState(false);
  const [paneAutoClosed, setPaneAutoClosed] = useState(false);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [termInput, setTermInput] = useState('');
  const [termLines, setTermLines] = useState<TermLine[]>([
    {
      id: 1,
      kind: 'ok',
      text: 'Axiom workspace shell ready. Type "help" or click a quick command below.',
    },
  ]);

  const [tracksFolderOpen, setTracksFolderOpen] = useState(true);
  const [vizFolderOpen, setVizFolderOpen] = useState(true);
  const [practiceFolderOpen, setPracticeFolderOpen] = useState(true);

  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [hudPopoverOpen, setHudPopoverOpen] = useState(false);
  const [prefsPopoverOpen, setPrefsPopoverOpen] = useState(false);

  // Rolling XP animation in HUD
  const [displayXp, setDisplayXp] = useState(progress.xp);
  const [xpPulse, setXpPulse] = useState(false);
  const prevXpRef = useRef(progress.xp);
  const termEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (progress.xp === prevXpRef.current) return;
    const start = prevXpRef.current;
    const end = progress.xp;
    prevXpRef.current = end;
    setXpPulse(true);
    const pulseTimer = window.setTimeout(() => setXpPulse(false), 360);

    let frame = 0;
    const total = 14;
    const tick = () => {
      frame += 1;
      setDisplayXp(Math.round(start + ((end - start) * frame) / total));
      if (frame < total) requestAnimationFrame(tick);
    };
    const raf = requestAnimationFrame(tick);
    return () => {
      window.clearTimeout(pulseTimer);
      cancelAnimationFrame(raf);
    };
  }, [progress.xp]);

  // SSR-safe hydration of Explorer state
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(EXPLORER_STORAGE_KEY);
      if (saved === '1' && activeTab !== 'judge' && activeTab !== 'curriculum') {
        setExplorerOpen(true);
      }
    } catch {
      // ignore
    }
    setExplorerHydrated(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!explorerHydrated) return;
    try {
      window.localStorage.setItem(EXPLORER_STORAGE_KEY, explorerOpen ? '1' : '0');
    } catch {
      // ignore
    }
  }, [explorerOpen, explorerHydrated]);

  // Auto-collapse Explorer on Practice and Learn so there are never double sidebars
  useEffect(() => {
    if (activeTab === 'judge' || activeTab === 'curriculum') {
      if (explorerOpen) {
        setPaneAutoClosed(true);
        setExplorerOpen(false);
      }
    } else if (paneAutoClosed) {
      setPaneAutoClosed(false);
      setExplorerOpen(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  // Dismiss any open popover on Escape or outside click
  useEffect(() => {
    if (!themeMenuOpen && !prefsPopoverOpen && !hudPopoverOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setThemeMenuOpen(false);
        setPrefsPopoverOpen(false);
        setHudPopoverOpen(false);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-shell-popover="true"]')) return;
      setThemeMenuOpen(false);
      setPrefsPopoverOpen(false);
      setHudPopoverOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [themeMenuOpen, prefsPopoverOpen, hudPopoverOpen]);

  // Global VS Code keyboard shortcuts: Cmd/Ctrl+B (Explorer), Ctrl+` (Terminal)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inEditor =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable ||
          Boolean(target.closest('.cm-editor')));

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setExplorerOpen((o) => !o);
        return;
      }
      if (e.ctrlKey && e.key === '`') {
        e.preventDefault();
        setTerminalOpen((o) => !o);
        return;
      }
      if (!inEditor && e.key === '[' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setExplorerOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    termEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [termLines, terminalOpen]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, tab: AppTab) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    if (e.detail > 0) e.currentTarget.blur();
    onSelectTab(tab);
  };

  const runTerminalCommand = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    const lower = cmd.toLowerCase();
    const push = (kind: TermLine['kind'], text: string) =>
      setTermLines((prev) => [...prev, { id: Date.now() + Math.random(), kind, text }]);

    push('cmd', `$ ${cmd}`);

    if (lower === 'clear') {
      setTermLines([]);
      return;
    }
    if (lower === 'help') {
      push(
        'out',
        'Commands: help · ls · stats · open <dsa|c|csharp|python|quicksort|dijkstra|practice|dashboard> · theme <dark|light|hc-dark|hc-light> · clear'
      );
      return;
    }
    if (lower === 'ls') {
      push('out', 'welcome.tsx   tracks/   visualizers/   practice/   mastery.json');
      return;
    }
    if (lower === 'stats') {
      push(
        'ok',
        `XP: ${progress.xp} · Streak: ${progress.currentStreak}d · Lessons: ${progress.completedLessonIds.length}/${LESSONS.length} · Freezes: ${progress.streakFreezes}`
      );
      return;
    }
    if (lower.startsWith('theme ')) {
      const mode = lower.replace('theme ', '').trim() as ThemeMode;
      if (['dark', 'light', 'hc-dark', 'hc-light', 'system'].includes(mode)) {
        onChangeTheme(mode);
        push('ok', `Switched VS Code color theme → ${mode}`);
      } else {
        push('err', `Unknown theme "${mode}". Try: dark, light, hc-dark, hc-light, system`);
      }
      return;
    }
    if (lower.startsWith('open ')) {
      const target = lower.replace('open ', '').trim();
      if (['dsa', 'c', 'csharp', 'python'].includes(target)) {
        onNavigate?.('curriculum', { trackId: target as TrackId });
        push('ok', `Opened tracks/${target}`);
      } else if (['quicksort', 'mergesort', 'binarysearch', 'dijkstra', 'bfs', 'knapsack'].includes(target)) {
        onOpenVisualizer?.(target as VisualizerId);
        push('ok', `Launched visualizers/${target}.viz`);
      } else if (target === 'practice' || target === 'judge') {
        onSelectTab('judge');
        push('ok', 'Opened practice/two_sum.py');
      } else if (target === 'dashboard' || target === 'stats') {
        onSelectTab('dashboard');
        push('ok', 'Opened mastery.json');
      } else if (target === 'home') {
        onSelectTab('home');
        push('ok', 'Opened welcome.tsx');
      } else {
        push('err', `Unknown target "${target}". Try: dsa, python, quicksort, dijkstra, practice, dashboard`);
      }
      return;
    }
    push('err', `Command not found: "${cmd}". Type "help" for available workspace commands.`);
  };

  const trackFileMap: Record<TrackId, string> = {
    dsa: 'algorithms_dsa.py',
    c: 'c_systems.c',
    csharp: 'csharp_linq.cs',
    python: 'python_mastery.py',
  };

  const vizFileMap: Record<VisualizerId, string> = {
    quicksort: 'quicksort.viz',
    mergesort: 'mergesort.viz',
    insertionsort: 'insertion_sort.viz',
    binarysearch: 'binary_search.viz',
    twopointers: 'two_pointers.viz',
    linkedlist: 'linked_list.viz',
    bst: 'bst_traversal.viz',
    dijkstra: 'dijkstra.viz',
    bfs: 'bfs_graph.viz',
    knapsack: 'knapsack_dp.viz',
  };

  const getDynamicTabFile = (tabId: AppTab): string => {
    if (tabId === 'curriculum') return trackFileMap[selectedTrack] ?? 'algorithms_dsa.py';
    if (tabId === 'visualizer') return vizFileMap[activeVisualizer] ?? 'quicksort.viz';
    if (tabId === 'judge') {
      const slug = (activeProblemId || 'two-sum-sorted').replace(/-/g, '_');
      return `${slug}.py`;
    }
    return NAV_ITEMS.find((i) => i.id === tabId)?.fileName ?? 'welcome.tsx';
  };

  const activeThemeMeta = THEME_OPTIONS.find((t) => t.mode === themeMode) ?? THEME_OPTIONS[0];
  const ActiveThemeIcon = activeThemeMeta.icon;

  const todayIso = getTodayIsoDate();
  const todayXp = progress.activityByDate?.[todayIso]?.xp ?? 0;
  const dailyGoalPct = Math.min(100, Math.round((todayXp / Math.max(1, preferences.dailyXpGoal)) * 100));

  const trackCount = (tid: TrackId) => {
    const all = LESSONS.filter((l) => l.trackId === tid);
    const done = all.filter((l) => progress.completedLessonIds.includes(l.id)).length;
    return `${done}/${all.length}`;
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--surface-canvas)] text-[var(--ink-primary)]">
      {/* =====================================================================
          DESKTOP VS CODE TITLE BAR (38px)
         ===================================================================== */}
      <header
        aria-label="VS Code workspace title bar"
        className="hidden lg:grid grid-cols-12 items-center sticky top-0 z-40 h-[38px] px-3 border-b-2 border-[var(--comic-ink)] bg-[var(--vscode-titlebar)] select-none"
      >
        {/* Left: Window Dots + Brand */}
        <div className="col-span-4 flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
            <span className="w-3 h-3 rounded-full bg-[var(--color-danger)] border-[1.5px] border-[var(--comic-ink)]" />
            <span className="w-3 h-3 rounded-full bg-[var(--color-xp)] border-[1.5px] border-[var(--comic-ink)]" />
            <span className="w-3 h-3 rounded-full bg-[var(--color-success)] border-[1.5px] border-[var(--comic-ink)]" />
          </div>

          <a
            href="/"
            onClick={(e) => handleLinkClick(e, 'home')}
            className="inline-flex items-center gap-2 text-[12px] font-display font-extrabold tracking-tight text-[var(--ink-primary)] shrink-0"
          >
            <AxiomMark size={20} />
            <span>Axiom</span>
          </a>
        </div>

        {/* Center: Iconic VS Code Command Center Search Pill */}
        <div className="col-span-4 flex justify-center">
          <button
            type="button"
            onClick={onOpenCommandPalette}
            aria-label="Open Command Palette"
            className="w-full max-w-[380px] h-[27px] px-3 rounded-[var(--radius-control)] border-[1.5px] border-[var(--comic-ink)] bg-[var(--surface-card)] shadow-[0_2px_0_0_var(--comic-ink)] text-[11px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] flex items-center justify-between gap-2 transition-colors"
          >
            <span className="inline-flex items-center gap-1.5 truncate">
              <Search className="w-3 h-3 text-[var(--ink-muted)] shrink-0" aria-hidden="true" />
              <span className="truncate">axiom-studio: Search files, tracks, drills…</span>
            </span>
            <kbd className="px-1.5 py-0.5 rounded-[var(--radius-chip)] bg-[var(--surface-well)] border border-[var(--border-interactive)] font-mono text-[10px] leading-none text-[var(--ink-primary)] shrink-0">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Right: Clean Panel Toggles + Theme + Settings */}
        <div className="col-span-4 flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => setExplorerOpen((o) => !o)}
            aria-pressed={explorerOpen}
            aria-label="Toggle Explorer Sidebar"
            title="Toggle Explorer Sidebar (⌘B)"
            className={`w-7 h-7 rounded-[4px] flex items-center justify-center transition-colors ${
              explorerOpen
                ? 'bg-[var(--accent-tint)] text-[var(--accent-text)]'
                : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-s3)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <PanelLeft className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setTerminalOpen((o) => !o)}
            aria-pressed={terminalOpen}
            aria-label="Toggle Bottom Terminal"
            title="Toggle Terminal Panel (Ctrl+`)"
            className={`w-7 h-7 rounded-[4px] flex items-center justify-center transition-colors ${
              terminalOpen
                ? 'bg-[var(--accent-tint)] text-[var(--accent-text)]'
                : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-s3)] hover:text-[var(--ink-primary)]'
            }`}
          >
            <PanelBottom className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          <span className="w-px h-4 bg-[var(--border-subtle)] mx-0.5" aria-hidden="true" />

          {/* Single Unified Theme Picker */}
          <div className="relative" data-shell-popover="true">
            <button
              type="button"
              onClick={() => {
                setThemeMenuOpen((o) => !o);
                setPrefsPopoverOpen(false);
                setHudPopoverOpen(false);
              }}
              aria-expanded={themeMenuOpen}
              aria-haspopup="menu"
              aria-label={`Color theme: ${activeThemeMeta.label}`}
              title={`Color Theme: ${activeThemeMeta.ideName}`}
              className="h-7 px-2.5 rounded-[5px] border-[1.5px] border-[var(--comic-ink)] bg-[var(--surface-card)] shadow-[0_2px_0_0_var(--comic-ink)] hover:bg-[var(--surface-s3)] text-[var(--ink-primary)] text-[11px] font-bold inline-flex items-center gap-1.5 transition-colors"
            >
              <ActiveThemeIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden xl:inline">{activeThemeMeta.label}</span>
            </button>

            {themeMenuOpen && (
              <div
                role="menu"
                aria-label="Choose VS Code color theme"
                className="absolute right-0 top-full mt-1.5 w-80 p-1.5 rounded-[var(--radius-inner)] surface-glass z-50 space-y-0.5"
              >
                {THEME_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = opt.mode === themeMode;
                  return (
                    <button
                      key={opt.mode}
                      type="button"
                      role="menuitemradio"
                      aria-checked={active}
                      onClick={() => {
                        onChangeTheme(opt.mode);
                        setThemeMenuOpen(false);
                      }}
                      className={`w-full min-h-[34px] flex items-center justify-between gap-2 px-2.5 py-1 rounded-[var(--radius-chip)] text-[11px] font-medium whitespace-nowrap transition-colors ${
                        active
                          ? 'bg-[var(--accent-tint)] text-[var(--accent-text)] font-semibold'
                          : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-s3)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{opt.label}</span>
                        <span className="text-[10px] opacity-70">· {opt.ideName}</span>
                      </span>
                      {active && <span aria-hidden="true">✓</span>}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Settings & Focus Gear Popover */}
          <div className="relative" data-shell-popover="true">
            <button
              type="button"
              onClick={() => {
                setPrefsPopoverOpen((o) => !o);
                setThemeMenuOpen(false);
                setHudPopoverOpen(false);
              }}
              aria-expanded={prefsPopoverOpen}
              aria-label="Studio settings"
              title="Settings & Focus Timer"
              className="w-7 h-7 rounded-[4px] flex items-center justify-center text-[var(--ink-secondary)] hover:bg-[var(--surface-s3)] hover:text-[var(--ink-primary)] transition-colors"
            >
              <Settings className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            {prefsPopoverOpen && (
              <div className="absolute right-0 top-full mt-1.5 w-64 surface-glass rounded-[var(--radius-card)] p-4 z-50 space-y-3.5">
                <div className="font-display font-bold text-[length:var(--text-sm)] text-[var(--ink-primary)]">
                  Studio Settings
                </div>
                <div className="flex items-center justify-between gap-2 text-[length:var(--text-xs)]">
                  <span className="text-[var(--ink-secondary)]">Focus timer</span>
                  <FocusTimerWidget onCompleteSession={onCompleteFocusSession} />
                </div>
                <div className="flex items-center justify-between gap-2 text-[length:var(--text-xs)]">
                  <span className="text-[var(--ink-secondary)]">Sound effects</span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdatePreferences({
                        soundEffects: preferences.soundEffects === 'on' ? 'off' : 'on',
                      })
                    }
                    aria-pressed={preferences.soundEffects === 'on'}
                    className={`min-h-[26px] px-2.5 rounded-[var(--radius-chip)] border font-semibold inline-flex items-center gap-1 ${
                      preferences.soundEffects === 'on'
                        ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-text)]'
                        : 'bg-[var(--surface-card)] border-[var(--border-subtle)] text-[var(--ink-muted)]'
                    }`}
                  >
                    {preferences.soundEffects === 'on' ? (
                      <Volume2 className="w-3 h-3" aria-hidden="true" />
                    ) : (
                      <VolumeX className="w-3 h-3" aria-hidden="true" />
                    )}
                    {preferences.soundEffects === 'on' ? 'On' : 'Off'}
                  </button>
                </div>
                <div className="flex items-center justify-between gap-2 text-[length:var(--text-xs)]">
                  <span className="text-[var(--ink-secondary)]">Haptic feedback</span>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdatePreferences({
                        haptics: preferences.haptics === 'on' ? 'off' : 'on',
                      })
                    }
                    aria-pressed={preferences.haptics === 'on'}
                    className={`min-h-[26px] px-2.5 rounded-[var(--radius-chip)] border font-semibold ${
                      preferences.haptics === 'on'
                        ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-text)]'
                        : 'bg-[var(--surface-card)] border-[var(--border-subtle)] text-[var(--ink-muted)]'
                    }`}
                  >
                    {preferences.haptics === 'on' ? 'On' : 'Off'}
                  </button>
                </div>
                <div className="space-y-1.5">
                  <div className="text-[length:var(--text-xs)] text-[var(--ink-secondary)]">Celebrations</div>
                  <div className="grid grid-cols-3 gap-1">
                    {(['full', 'subtle', 'off'] as CelebrationLevel[]).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => onUpdatePreferences({ celebrations: lvl })}
                        className={`min-h-[28px] rounded-[var(--radius-chip)] border text-[11px] font-semibold capitalize ${
                          preferences.celebrations === lvl
                            ? 'bg-[var(--accent-tint)] border-[var(--accent-border)] text-[var(--accent-text)]'
                            : 'bg-[var(--surface-card)] border-[var(--border-subtle)] text-[var(--ink-muted)]'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* =====================================================================
          MOBILE VS CODE WORKBENCH HEADER (< 1024px)
         ===================================================================== */}
      <header className="lg:hidden sticky top-0 z-30 h-[52px] px-3 flex items-center justify-between gap-2 border-b-2 border-[var(--comic-ink)] bg-[var(--vscode-titlebar)]">
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, 'home')}
          className="flex items-center gap-2 min-w-0"
          aria-label="Axiom CS Studio Home"
        >
          <AxiomMark size={28} />
          <span className="hidden sm:inline font-display text-[length:var(--text-sm)] font-bold tracking-tight text-[var(--ink-primary)] truncate">
            Axiom
          </span>
        </a>

        <button
          type="button"
          onClick={() => onSelectTab('dashboard')}
          aria-label={`${progress.currentStreak} day streak, ${progress.xp} XP`}
          className="min-h-[36px] px-2.5 rounded-[6px] border-[1.5px] border-[var(--comic-ink)] bg-[var(--surface-card)] inline-flex items-center gap-2 text-[11px] font-mono font-semibold shrink-0"
        >
          <span className="inline-flex items-center gap-0.5 tabular-nums text-[var(--ink-primary)]">
            <Flame className="w-3.5 h-3.5 text-[var(--color-xp)]" aria-hidden="true" />
            {progress.currentStreak}d
          </span>
          <span id="axiom-hud-xp-mobile" className="inline-flex items-center gap-0.5 tabular-nums text-[var(--status-warning-text)]">
            <Zap className="w-3 h-3 text-[var(--color-xp)]" aria-hidden="true" />
            {displayXp} XP
          </span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            id="axiom-byte-mobile-trigger"
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent('axiom:toggle-byte'))}
            aria-label="Open Byte RPG hero companion"
            title="Byte RPG Companion"
            className="w-9 h-9 rounded-[5px] border-[1.5px] border-[var(--comic-ink)] bg-[var(--color-xp)] text-[var(--ink-on-warning)] flex items-center justify-center shrink-0"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onOpenCommandPalette}
            aria-label="Open Command Palette"
            className="w-9 h-9 rounded-[5px] border-[1.5px] border-[var(--comic-ink)] bg-[var(--surface-card)] flex items-center justify-center text-[var(--ink-primary)]"
          >
            <Search className="w-4 h-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => {
              const order: ThemeMode[] = ['light', 'dark', 'hc-light', 'hc-dark', 'system'];
              const idx = order.indexOf(themeMode);
              onChangeTheme(order[(idx + 1) % order.length]);
            }}
            aria-label={`Switch color theme (current: ${activeThemeMeta.label})`}
            className="w-9 h-9 rounded-[5px] border-[1.5px] border-[var(--comic-ink)] bg-[var(--surface-card)] flex items-center justify-center text-[var(--ink-primary)]"
          >
            <ActiveThemeIcon className="w-4 h-4" aria-hidden="true" />
          </button>

          {user ? (
            <button
              type="button"
              onClick={onSignOut}
              aria-label="Sign out"
              className="w-9 h-9 rounded-[5px] border-[1.5px] border-[var(--comic-ink)] bg-[var(--surface-card)] flex items-center justify-center text-[var(--ink-primary)]"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              disabled={authLoading}
              className="min-h-[36px] px-2.5 rounded-[5px] border-[1.5px] border-[var(--comic-ink)] bg-[var(--surface-card)] text-[var(--ink-primary)] text-[11px] font-bold whitespace-nowrap shrink-0 disabled:opacity-100"
            >
              Sign In
            </button>
          )}
        </div>
      </header>

      {/* =====================================================================
          MAIN VS CODE WORKBENCH BODY (Activity Bar + Explorer + Editor Group)
         ===================================================================== */}
      <div className="flex-1 flex min-w-0">
        {/* 1. Far-Left VS Code Activity Bar (48px Desktop Only) */}
        <aside
          aria-label="Activity bar"
          className="hidden lg:flex lg:flex-col lg:justify-between sticky top-[38px] h-[calc(100dvh-62px)] w-[48px] shrink-0 border-r-2 border-[var(--comic-ink)] bg-[var(--vscode-activitybar)] z-30 select-none"
        >
          <nav aria-label="Primary" className="flex flex-col py-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => {
                    if (isActive && item.id === 'home') {
                      e.preventDefault();
                      setExplorerOpen((o) => !o);
                      if (e.detail > 0) e.currentTarget.blur();
                      return;
                    }
                    handleLinkClick(e, item.id);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  title={`${item.label} (${item.fileName})`}
                  className={`relative h-[44px] w-full flex items-center justify-center transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)] focus-visible:outline-offset-[-2px] ${
                    isActive
                      ? 'text-[var(--ink-primary)] bg-[var(--surface-s1)]/85'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-s3)]/40'
                  }`}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1 bottom-1 w-[3.5px] rounded-r bg-[var(--color-xp)]"
                    />
                  )}
                  <Icon className="w-[20px] h-[20px]" aria-hidden="true" />
                </a>
              );
            })}
          </nav>

          <div className="flex flex-col items-center py-2 gap-1 border-t border-[var(--border-subtle)]/60">
            <button
              type="button"
              onClick={() => setTerminalOpen((o) => !o)}
              aria-label="Toggle integrated terminal"
              title="Integrated Terminal (Ctrl+`)"
              className={`w-9 h-9 rounded-[5px] flex items-center justify-center transition-colors ${
                terminalOpen
                  ? 'text-[var(--accent-text)] bg-[var(--accent-tint)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <Terminal className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>

            {user ? (
              <button
                type="button"
                onClick={onSignOut}
                aria-label="Sign out"
                title={`Signed in as ${user.displayName || 'Learner'} (Sign out)`}
                className="w-9 h-9 rounded-[5px] flex items-center justify-center text-[var(--status-success-text)] hover:bg-[var(--surface-s3)]"
              >
                <LogOut className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                disabled={authLoading}
                aria-label="Sign in with Google"
                title="Sign in with Google to sync cloud progress"
                className="w-9 h-9 rounded-[5px] flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-s3)]"
              >
                <LogIn className="w-[18px] h-[18px]" aria-hidden="true" />
              </button>
            )}
          </div>
        </aside>

        {/* 2. Collapsible VS Code Explorer File Tree Sidebar (224px Desktop Only) */}
        {explorerOpen && (
          <aside
            aria-label="Workspace explorer"
            className="hidden lg:flex lg:flex-col sticky top-[38px] h-[calc(100dvh-64px)] w-[224px] shrink-0 border-r-2 border-[var(--comic-ink)] bg-[var(--vscode-sidebar)] z-20 select-none"
          >
            <div className="h-[34px] px-3 flex items-center justify-between border-b border-[var(--border-subtle)] text-[11px] font-semibold text-[var(--ink-secondary)]">
              <span className="tracking-wider">EXPLORER</span>
              <span className="font-mono text-[10px] text-[var(--ink-muted)]">axiom-studio</span>
            </div>

            <div className="flex-1 overflow-y-auto py-1.5 text-[12px] font-mono">
              {/* Root File: welcome.tsx */}
              <button
                type="button"
                onClick={() => onSelectTab('home')}
                className={`w-full px-3 py-1.5 flex items-center justify-between gap-2 text-left transition-colors ${
                  activeTab === 'home'
                    ? 'bg-[var(--accent-tint)] text-[var(--ink-primary)] font-semibold'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-s3)]'
                }`}
              >
                <span className="inline-flex items-center gap-2 min-w-0 truncate">
                  <span className="text-[9px] font-bold px-1 rounded bg-[var(--accent-tint)] text-[var(--accent-text)]">TSX</span>
                  <span className="truncate">welcome.tsx</span>
                </span>
              </button>

              {/* Folder: tracks/ */}
              <div className="mt-1">
                <button
                  type="button"
                  onClick={() => setTracksFolderOpen((o) => !o)}
                  className="w-full px-2.5 py-1 flex items-center gap-1.5 text-[var(--ink-primary)] font-semibold hover:bg-[var(--surface-s3)]"
                >
                  {tracksFolderOpen ? <ChevronDown className="w-3.5 h-3.5 text-[var(--ink-muted)]" /> : <ChevronRight className="w-3.5 h-3.5 text-[var(--ink-muted)]" />}
                  {tracksFolderOpen ? <FolderOpen className="w-3.5 h-3.5 text-[var(--color-xp)]" /> : <Folder className="w-3.5 h-3.5 text-[var(--color-xp)]" />}
                  <span>tracks</span>
                </button>
                {tracksFolderOpen && (
                  <div className="pl-4 space-y-0.5">
                    {(
                      [
                        { id: 'dsa', file: 'algorithms_dsa.py', tag: 'PY', color: 'var(--status-success-text)' },
                        { id: 'c', file: 'c_systems.c', tag: 'C', color: 'var(--status-info-text)' },
                        { id: 'csharp', file: 'csharp_linq.cs', tag: 'C#', color: 'var(--color-pivot)' },
                        { id: 'python', file: 'python_mastery.py', tag: 'PY', color: 'var(--status-warning-text)' },
                      ] as const
                    ).map((t) => {
                      const active = activeTab === 'curriculum' && selectedTrack === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => onNavigate?.('curriculum', { trackId: t.id })}
                          className={`w-full px-2.5 py-1 flex items-center justify-between gap-1.5 text-left rounded-l-[4px] transition-colors ${
                            active
                              ? 'bg-[var(--accent-tint)] text-[var(--ink-primary)] font-semibold'
                              : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-s3)]'
                          }`}
                        >
                          <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                            <span className="text-[9px] font-bold w-5 text-center shrink-0" style={{ color: t.color }}>
                              {t.tag}
                            </span>
                            <span className="truncate">{t.file}</span>
                          </span>
                          <span className="text-[10px] text-[var(--ink-muted)] tabular-nums shrink-0">
                            {trackCount(t.id)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Folder: visualizers/ */}
              <div className="mt-1">
                <button
                  type="button"
                  onClick={() => setVizFolderOpen((o) => !o)}
                  className="w-full px-2.5 py-1 flex items-center gap-1.5 text-[var(--ink-primary)] font-semibold hover:bg-[var(--surface-s3)]"
                >
                  {vizFolderOpen ? <ChevronDown className="w-3.5 h-3.5 text-[var(--ink-muted)]" /> : <ChevronRight className="w-3.5 h-3.5 text-[var(--ink-muted)]" />}
                  {vizFolderOpen ? <FolderOpen className="w-3.5 h-3.5 text-[var(--color-pivot)]" /> : <Folder className="w-3.5 h-3.5 text-[var(--color-pivot)]" />}
                  <span>visualizers</span>
                </button>
                {vizFolderOpen && (
                  <div className="pl-4 space-y-0.5">
                    {(
                      [
                        { id: 'quicksort', file: 'quicksort.viz' },
                        { id: 'mergesort', file: 'mergesort.viz' },
                        { id: 'insertionsort', file: 'insertion_sort.viz' },
                        { id: 'binarysearch', file: 'binary_search.viz' },
                        { id: 'twopointers', file: 'two_pointers.viz' },
                        { id: 'linkedlist', file: 'linked_list.viz' },
                        { id: 'bst', file: 'bst_traversal.viz' },
                        { id: 'dijkstra', file: 'dijkstra.viz' },
                        { id: 'bfs', file: 'bfs_graph.viz' },
                        { id: 'knapsack', file: 'knapsack_dp.viz' },
                      ] as const
                    ).map((v) => {
                      const active = activeTab === 'visualizer' && activeVisualizer === v.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => onOpenVisualizer?.(v.id)}
                          className={`w-full px-2.5 py-1 flex items-center gap-1.5 text-left rounded-l-[var(--radius-chip)] transition-colors ${
                            active
                              ? 'bg-[var(--accent-tint)] text-[var(--ink-primary)] font-semibold'
                              : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-s3)]'
                          }`}
                        >
                          <span className="text-[9px] font-bold w-5 text-center shrink-0 text-[var(--color-pivot)]">VIZ</span>
                          <span className="truncate">{v.file}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Folder: practice/ */}
              <div className="mt-1">
                <button
                  type="button"
                  onClick={() => setPracticeFolderOpen((o) => !o)}
                  className="w-full px-2.5 py-1 flex items-center gap-1.5 text-[var(--ink-primary)] font-semibold hover:bg-[var(--surface-s3)]"
                >
                  {practiceFolderOpen ? <ChevronDown className="w-3.5 h-3.5 text-[var(--ink-muted)]" /> : <ChevronRight className="w-3.5 h-3.5 text-[var(--ink-muted)]" />}
                  {practiceFolderOpen ? <FolderOpen className="w-3.5 h-3.5 text-[var(--color-success)]" /> : <Folder className="w-3.5 h-3.5 text-[var(--color-success)]" />}
                  <span>practice</span>
                </button>
                {practiceFolderOpen && (
                  <div className="pl-4 space-y-0.5">
                    <button
                      type="button"
                      onClick={() => onOpenProblem?.('two-sum-sorted')}
                      className={`w-full px-2.5 py-1 flex items-center justify-between gap-1.5 text-left rounded-l-[4px] transition-colors ${
                        activeTab === 'judge'
                          ? 'bg-[var(--accent-tint)] text-[var(--ink-primary)] font-semibold'
                          : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-s3)]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5 truncate">
                        <span className="text-[9px] font-bold w-5 text-center shrink-0 text-[var(--status-warning-text)]">OJ</span>
                        <span className="truncate">two_sum.py</span>
                      </span>
                      <span className="text-[10px] text-[var(--ink-muted)] tabular-nums">
                        {progress.solvedProblemIds.length}/{JUDGE_PROBLEMS.length}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {/* Root File: mastery.json */}
              <button
                type="button"
                onClick={() => onSelectTab('dashboard')}
                className={`w-full mt-1 px-3 py-1.5 flex items-center gap-2 text-left transition-colors ${
                  activeTab === 'dashboard'
                    ? 'bg-[var(--accent-tint)] text-[var(--ink-primary)] font-semibold'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-s3)]'
                }`}
              >
                <span className="text-[9px] font-bold px-1 rounded bg-[var(--status-info-tint)] text-[var(--status-info-text)]">{'{}'}</span>
                <span className="truncate">mastery.json</span>
              </button>
            </div>

            {/* Explorer Account Status Footer */}
            <div className="p-2.5 border-t border-[var(--border-subtle)] text-[11px]">
              {user ? (
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-semibold text-[var(--ink-primary)]">
                    {user.displayName || 'Learner'}
                  </span>
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="text-[10px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                  >
                    Sign out
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  disabled={authLoading}
                  className="w-full min-h-[30px] px-2.5 rounded-[5px] border border-[var(--border-interactive)] bg-[var(--surface-card)] hover:bg-[var(--surface-s3)] text-[11px] font-semibold text-[var(--ink-primary)] inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{authLoading ? 'Signing in…' : 'Sync with Google'}</span>
                </button>
              )}
            </div>
          </aside>
        )}

        {/* 3. Main VS Code Editor Column (Editor Tabs + Breadcrumbs + Content + Terminal) */}
        <div
          className={`flex-1 min-w-0 flex flex-col pb-[72px] lab-workbench-bg ${
            terminalOpen ? 'lg:pb-[238px]' : 'lg:pb-[24px]'
          }`}
        >
          {/* Desktop VS Code Editor File Tabs (Clean Single Strip — No Redundant Breadcrumb Row) */}
          <div className="hidden lg:block sticky top-[38px] z-20">
            <div
              role="tablist"
              aria-label="Open workspace tabs"
              className="h-[36px] flex items-stretch bg-[var(--vscode-tabbar)] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden select-none"
            >
              {NAV_ITEMS.map((item) => {
                const isActive = activeTab === item.id;
                const tabFile = getDynamicTabFile(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onSelectTab(item.id)}
                    className={`relative px-4 flex items-center gap-2 text-[12px] font-mono border-r border-[var(--comic-ink)]/45 border-b-2 whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-[var(--surface-canvas)] text-[var(--ink-primary)] font-extrabold border-t-[3px] border-t-[var(--color-xp)] border-b-transparent z-10'
                        : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-s3)]/50 border-t-[3px] border-t-transparent border-b-[var(--comic-ink)]'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: item.dotColor }}
                      aria-hidden="true"
                    />
                    <span>{tabFile}</span>
                  </button>
                );
              })}
              <div className="flex-1 border-b-2 border-[var(--comic-ink)]" aria-hidden="true" />
            </div>
          </div>

          {/* Active Editor Page Content */}
          <div className="flex-1 min-w-0">{children}</div>

          {/* Interactive Collapsible VS Code Integrated Terminal Drawer */}
          {terminalOpen && (
            <section
              aria-label="Axiom integrated terminal"
              className="hidden lg:flex flex-col fixed bottom-[26px] left-[48px] right-0 z-30 h-[210px] border-t-2 border-[var(--comic-ink)] bg-[var(--syn-bg)] shadow-[var(--shadow-popover)]"
              style={{ left: explorerOpen ? '272px' : '48px' }}
            >
              <div className="h-[32px] px-3 flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--vscode-tabbar)] text-[11px] font-mono">
                <div className="flex items-center gap-3">
                  <span className="font-bold text-[var(--ink-primary)] border-b-2 border-[var(--accent-solid)] py-1.5">
                    TERMINAL
                  </span>
                  <div className="flex items-center gap-1">
                    {['help', 'stats', 'open quicksort', 'open practice', 'theme dark', 'theme light'].map((qc) => (
                      <button
                        key={qc}
                        type="button"
                        onClick={() => runTerminalCommand(qc)}
                        className="px-2 py-0.5 rounded-[4px] border border-[var(--border-subtle)] bg-[var(--surface-card)] hover:border-[var(--accent-solid)] text-[10px] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] transition-colors"
                      >
                        {qc}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setTerminalOpen(false)}
                  aria-label="Close terminal panel"
                  className="w-6 h-6 rounded flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-s3)]"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-2 font-mono text-[12px] space-y-1">
                {termLines.map((line) => (
                  <div
                    key={line.id}
                    className={
                      line.kind === 'cmd'
                        ? 'text-[var(--ink-primary)] font-semibold'
                        : line.kind === 'ok'
                          ? 'text-[var(--status-success-text)]'
                          : line.kind === 'err'
                            ? 'text-[var(--status-danger-text)]'
                            : 'text-[var(--ink-secondary)]'
                    }
                  >
                    {line.text}
                  </div>
                ))}
                <div ref={termEndRef} />
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  runTerminalCommand(termInput);
                  setTermInput('');
                }}
                className="px-4 py-1.5 border-t border-[var(--border-subtle)] flex items-center gap-2 font-mono text-[12px]"
              >
                <span className="text-[var(--accent-text)] font-bold shrink-0">axiom@studio %</span>
                <input
                  type="text"
                  value={termInput}
                  onChange={(e) => setTermInput(e.target.value)}
                  placeholder="Type a command (try: help, stats, open quicksort, theme dark)…"
                  aria-label="Terminal command input"
                  className="flex-1 bg-transparent text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none"
                />
              </form>
            </section>
          )}
        </div>
      </div>

      {/* =====================================================================
          ICONIC VS CODE BOTTOM STATUS BAR (Desktop Fixed 24px Cobalt/Azure Bar)
         ===================================================================== */}
      <footer
        aria-label="VS Code status bar"
        className="hidden lg:flex items-center justify-between fixed bottom-0 inset-x-0 z-40 h-[26px] px-3 border-t-2 border-[var(--comic-ink)] bg-[var(--vscode-statusbar)] text-[var(--vscode-statusbar-ink)] text-[11px] font-mono select-none"
      >
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1 font-semibold">
            <GitBranch className="w-3 h-3" aria-hidden="true" />
            <span>main</span>
          </span>

          {/* Interactive Study HUD Popover Trigger Inside Status Bar */}
          <div className="relative" data-shell-popover="true">
            <button
              type="button"
              onClick={() => {
                setHudPopoverOpen((o) => !o);
                setThemeMenuOpen(false);
                setPrefsPopoverOpen(false);
              }}
              aria-expanded={hudPopoverOpen}
              aria-label={`Study progress: ${progress.currentStreak} day streak, ${progress.xp} XP, ${progress.streakFreezes} streak freezes`}
              className="h-[20px] px-2 rounded-[4px] border border-[var(--comic-ink)]/70 bg-black/20 hover:bg-black/30 inline-flex items-center gap-2.5 font-bold transition-colors"
            >
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Flame className="w-3 h-3 text-[var(--color-xp)]" aria-hidden="true" />
                {progress.currentStreak}d
              </span>
              <span id="axiom-hud-xp" className={`inline-flex items-center gap-1 tabular-nums ${xpPulse ? 'anim-pop' : ''}`}>
                <Zap className="w-3 h-3 text-[var(--color-xp)]" aria-hidden="true" />
                {displayXp} XP
              </span>
            </button>

            {hudPopoverOpen && (
              <div className="absolute bottom-full left-0 mb-2 w-72 surface-glass rounded-[var(--radius-card)] p-4 z-50 space-y-3.5 text-[var(--ink-primary)] font-sans">
                <div className="flex items-center justify-between">
                  <span className="font-display font-bold text-[length:var(--text-sm)]">Today’s Goal</span>
                  <span className="text-[length:var(--text-xs)] font-mono tabular-nums text-[var(--accent-text)] font-bold">
                    {todayXp} / {preferences.dailyXpGoal} XP
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[var(--surface-s3)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--accent-solid)] transition-[width] duration-300"
                    style={{ width: `${dailyGoalPct}%` }}
                  />
                </div>
                <div className="rounded-[var(--radius-control)] bg-[var(--surface-well)] border border-[var(--border-subtle)] p-2.5 flex items-start gap-2 text-[11px] text-[var(--ink-secondary)]">
                  <Snowflake className="w-4 h-4 text-[var(--color-sky)] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <strong className="text-[var(--ink-primary)]">
                      {pluralize(progress.streakFreezes, 'Streak Freeze')} ready.
                    </strong>{' '}
                    Auto-protects your streak if you miss a day.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setHudPopoverOpen(false);
                    onOpenOnboarding();
                  }}
                  className="btn-secondary w-full !min-h-[34px] !text-[length:var(--text-xs)]"
                >
                  Adjust daily goal
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setTerminalOpen((o) => !o)}
            className="h-[20px] px-2 rounded-[3px] hover:bg-white/20 inline-flex items-center gap-1 transition-colors"
          >
            <Terminal className="w-3 h-3" aria-hidden="true" />
            <span>Terminal</span>
          </button>
          <span className="font-semibold">{activeThemeMeta.ideName}</span>
        </div>
      </footer>

      {/* =====================================================================
          MOBILE FIXED 5-ITEM ACTIVITY BAR (< 1024px)
         ===================================================================== */}
      <nav
        aria-label="Mobile primary navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[var(--vscode-activitybar)] border-t-2 border-[var(--comic-ink)] pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative min-h-[54px] flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors ${
                  isActive
                    ? 'text-[var(--accent-text)] bg-[var(--accent-tint)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 inset-x-2 h-[2px] bg-[var(--accent-solid)]"
                  />
                )}
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </a>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
