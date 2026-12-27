import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, BookOpen, Code2, Compass, LayoutDashboard, Search, X } from 'lucide-react';
import { LESSONS } from '../data/curriculum';
import { JUDGE_PROBLEMS } from '../data/judgeProblems';
import { VISUALIZER_CATALOG } from '../engine/visualizerEngine';
import type { AppTab, TrackId, VisualizerId } from '../types';

interface CommandPaletteProps {
  open: boolean;
  activeTab: AppTab;
  onClose: () => void;
  onNavigateTab: (tab: AppTab, opts?: { trackId?: TrackId; lessonId?: string }) => void;
  onOpenVisualizer: (id: VisualizerId) => void;
  onOpenProblem: (problemId: string) => void;
}

interface PaletteItem {
  id: string;
  group: 'Navigation' | 'Visualizers' | 'Online Judge' | 'Curriculum';
  title: string;
  subtitle: string;
  keywords: string;
  action: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  activeTab,
  onClose,
  onNavigateTab,
  onOpenVisualizer,
  onOpenProblem,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const pointerDownOnBackdropRef = useRef(false);

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const allItems = useMemo<PaletteItem[]>(() => {
    const navItems: PaletteItem[] = [
      {
        id: 'nav-home',
        group: 'Navigation',
        title: 'Home Overview',
        subtitle: 'Interactive 60-second warmup & skill path',
        keywords: 'home start overview tracks',
        action: () => onNavigateTab('home'),
      },
      {
        id: 'nav-curriculum',
        group: 'Navigation',
        title: 'Mastery Curriculum',
        subtitle: 'DSA, ISO C17, C#/.NET, and Python interactive lessons',
        keywords: 'curriculum learn primm lessons dsa c csharp python',
        action: () => onNavigateTab('curriculum'),
      },
      {
        id: 'nav-visualizer',
        group: 'Navigation',
        title: 'Algorithm Visualizer',
        subtitle: 'Guided prediction, custom inputs & sorting arcade',
        keywords: 'visualizer trace animation sorting graph dp arcade',
        action: () => onNavigateTab('visualizer'),
      },
      {
        id: 'nav-judge',
        group: 'Navigation',
        title: 'Online Judge',
        subtitle: 'Multi-language compiler & test-suite grader',
        keywords: 'judge oj problems python c csharp compile',
        action: () => onNavigateTab('judge'),
      },
      {
        id: 'nav-dashboard',
        group: 'Navigation',
        title: 'Mastery Dashboard',
        subtitle: 'Today plan, memory review deck, heatmap & badges',
        keywords: 'dashboard stats streak fsrs badges recall memory review',
        action: () => onNavigateTab('dashboard'),
      },
    ];

    const vizItems: PaletteItem[] = VISUALIZER_CATALOG.map((v) => ({
      id: `viz-${v.id}`,
      group: 'Visualizers',
      title: v.title,
      subtitle: `${v.categoryLabel} · ${v.timeComplexity}`,
      keywords: `${v.id} ${v.title} ${v.categoryLabel} ${v.summary}`.toLowerCase(),
      action: () => onOpenVisualizer(v.id),
    }));

    const problemItems: PaletteItem[] = JUDGE_PROBLEMS.map((p) => ({
      id: `prob-${p.id}`,
      group: 'Online Judge',
      title: p.title,
      subtitle: `${p.topicLabel} · ${p.difficulty} · ${p.timeComplexity}`,
      keywords: `${p.id} ${p.title} ${p.topicLabel} ${p.difficulty}`.toLowerCase(),
      action: () => onOpenProblem(p.id),
    }));

    const lessonItems: PaletteItem[] = LESSONS.map((l) => ({
      id: `lesson-${l.id}`,
      group: 'Curriculum',
      title: l.title,
      subtitle: `${l.trackId.toUpperCase()} · ${l.moduleTitle}`,
      keywords: `${l.id} ${l.title} ${l.trackId} ${l.moduleTitle}`.toLowerCase(),
      action: () => onNavigateTab('curriculum', { trackId: l.trackId, lessonId: l.id }),
    }));

    const priorityMap: Record<AppTab, PaletteItem[]> = {
      home: [...navItems, ...vizItems, ...problemItems, ...lessonItems],
      curriculum: [...lessonItems, ...navItems, ...vizItems, ...problemItems],
      visualizer: [...vizItems, ...navItems, ...problemItems, ...lessonItems],
      judge: [...problemItems, ...navItems, ...vizItems, ...lessonItems],
      dashboard: [...navItems, ...lessonItems, ...problemItems, ...vizItems],
    };

    return priorityMap[activeTab];
  }, [activeTab, onNavigateTab, onOpenProblem, onOpenVisualizer]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 12);
    return allItems
      .filter((item) => item.title.toLowerCase().includes(q) || item.keywords.includes(q))
      .slice(0, 14);
  }, [allItems, query]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      setQuery('');
      setActiveIndex(0);
      if (!dialog.open) {
        dialog.showModal();
      }
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (dialog.open) {
      dialog.close();
      previousFocusRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open || filtered.length === 0) return;
    const activeEl = document.getElementById(`cmd-opt-${filtered[activeIndex]?.id}`);
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, filtered, open]);

  const executeItem = (item: PaletteItem | undefined) => {
    if (!item) return;
    onClose();
    item.action();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((idx) => (filtered.length === 0 ? 0 : (idx + 1) % filtered.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((idx) =>
        filtered.length === 0 ? 0 : (idx - 1 + filtered.length) % filtered.length
      );
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveIndex(Math.max(0, filtered.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      executeItem(filtered[activeIndex]);
    }
  };

  const getGroupIcon = (group: PaletteItem['group']) => {
    switch (group) {
      case 'Visualizers':
        return <Activity className="w-4 h-4 text-[var(--accent-text)] shrink-0" aria-hidden="true" />;
      case 'Online Judge':
        return <Code2 className="w-4 h-4 text-[var(--status-warning-text)] shrink-0" aria-hidden="true" />;
      case 'Curriculum':
        return <BookOpen className="w-4 h-4 text-[var(--status-info-text)] shrink-0" aria-hidden="true" />;
      default:
        return activeTab === 'dashboard' ? (
          <LayoutDashboard className="w-4 h-4 text-[var(--ink-muted)] shrink-0" aria-hidden="true" />
        ) : (
          <Compass className="w-4 h-4 text-[var(--ink-muted)] shrink-0" aria-hidden="true" />
        );
    }
  };

  const activeOptionId = filtered[activeIndex] ? `cmd-opt-${filtered[activeIndex].id}` : undefined;

  return (
    <dialog
      ref={dialogRef}
      aria-label="Quick jump command palette"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onPointerDown={(e) => {
        pointerDownOnBackdropRef.current = e.target === dialogRef.current;
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current && pointerDownOnBackdropRef.current) {
          onClose();
        }
        pointerDownOnBackdropRef.current = false;
      }}
      className="axiom-dialog"
    >
      {/* Material 3 Disciplined Glass Modal with Opaque Sticky Header & Footer */}
      <div className="surface-glass rounded-[var(--radius-mid)] overflow-hidden flex flex-col max-h-[min(520px,80vh)]">
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--surface-card)]">
          <Search className="w-4 h-4 text-[var(--ink-muted)] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-autocomplete="list"
            aria-controls="command-palette-listbox"
            aria-activedescendant={activeOptionId}
            aria-label="Search lessons, visualizers, and online judge problems"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Jump to a lesson, visualizer, or judge problem…"
            className="flex-1 bg-transparent text-[length:var(--text-sm)] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] outline-none py-1"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="min-w-[32px] min-h-[32px] rounded-[var(--radius-control)] flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--surface-s3)]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="sr-only" aria-live="polite" aria-atomic="true">
          {open ? `${filtered.length} matching commands available.` : ''}
        </div>

        <ul
          id="command-palette-listbox"
          role="listbox"
          aria-label="Matching workspace destinations"
          className="flex-1 overflow-y-auto p-2 pb-4 space-y-0.5 scroll-pb-4"
        >
          {filtered.length === 0 ? (
            <li className="px-4 py-8 text-center text-[length:var(--text-sm)] text-[var(--ink-muted)]">
              No matching lessons, visualizers, or judge problems found.
            </li>
          ) : (
            filtered.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <li
                  key={item.id}
                  id={`cmd-opt-${item.id}`}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => executeItem(item)}
                  className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-[var(--radius-control)] cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[var(--accent-tint)] text-[var(--ink-primary)] border border-[var(--accent-border)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-s3)] border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {getGroupIcon(item.group)}
                    <div className="min-w-0">
                      <div className="text-[length:var(--text-sm)] font-medium text-[var(--ink-primary)] truncate">
                        {item.title}
                      </div>
                      <div className="text-[length:var(--text-xs)] text-[var(--ink-muted)] truncate">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] font-medium text-[var(--ink-muted)] shrink-0">
                    {item.group}
                  </span>
                </li>
              );
            })
          )}
        </ul>

        {/* Opaque footer with crisp top border so list items NEVER bleed behind hints */}
        <div className="relative z-10 flex items-center justify-between px-4 py-2.5 border-t border-[var(--border-subtle)] bg-[var(--surface-card)] text-[11px] text-[var(--ink-muted)]">
          <span>↑↓ Navigate · Enter Open · Esc Close</span>
          <span className="font-mono tabular-nums">{filtered.length} shown</span>
        </div>
      </div>
    </dialog>
  );
};
