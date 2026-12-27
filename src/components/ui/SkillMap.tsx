import React, { useState } from 'react';
import { Check, Play, Sparkles } from 'lucide-react';
import type { AppTab, Lesson, TrackId, TrackModule, UserProgress, VisualizerId } from '../../types';
import { PointerMascot } from './PointerMascot';

/* ==========================================================================
   HOME SKILL-TREE NODE PATH (Horizontal Winding Desktop / Vertical Mobile)
   ========================================================================== */

interface HomeSkillStage {
  id: string;
  stepNum: number;
  title: string;
  durationMin: number;
  xp: number;
  prereqHint: string;
  actionLabel: string;
  tab: AppTab;
  trackId?: TrackId;
  visualizerId?: VisualizerId;
  problemId?: string;
  isComplete: (p: UserProgress) => boolean;
}

const HOME_STAGES: HomeSkillStage[] = [
  {
    id: 'stage-1',
    stepNum: 1,
    title: 'Asymptotics & Invariants',
    durationMin: 12,
    xp: 120,
    prereqHint: 'Start here · No prerequisites',
    actionLabel: 'Open DSA Track',
    tab: 'curriculum',
    trackId: 'dsa',
    isComplete: (p) => p.completedLessonIds.some((id) => id.startsWith('dsa-')),
  },
  {
    id: 'stage-2',
    stepNum: 2,
    title: 'Two Pointers & Binary Search',
    durationMin: 10,
    xp: 100,
    prereqHint: 'Unlock faster by finishing Stage 1, or jump straight in',
    actionLabel: 'Trace Binary Search',
    tab: 'visualizer',
    visualizerId: 'binarysearch',
    isComplete: (p) =>
      p.exploredVisualizers.includes('binarysearch') ||
      p.exploredVisualizers.includes('twopointers'),
  },
  {
    id: 'stage-3',
    stepNum: 3,
    title: 'Trees, BSTs & Min-Heaps',
    durationMin: 15,
    xp: 150,
    prereqHint: 'Unlock faster by finishing Stage 2, or jump straight in',
    actionLabel: 'Solve BST Order',
    tab: 'judge',
    problemId: 'bst-kth-smallest',
    isComplete: (p) =>
      p.solvedProblemIds.includes('bst-kth-smallest') ||
      p.exploredVisualizers.includes('bst'),
  },
  {
    id: 'stage-4',
    stepNum: 4,
    title: 'Shortest Paths & 0/1 Knapsack',
    durationMin: 18,
    xp: 180,
    prereqHint: 'Unlock faster by finishing Stage 3, or jump straight in',
    actionLabel: 'Trace Dijkstra Graph',
    tab: 'visualizer',
    visualizerId: 'dijkstra',
    isComplete: (p) =>
      p.exploredVisualizers.includes('dijkstra') ||
      p.exploredVisualizers.includes('knapsack'),
  },
];

interface HomeSkillMapProps {
  progress: UserProgress;
  onNavigate: (tab: AppTab, opts?: { trackId?: TrackId; lessonId?: string }) => void;
  onOpenVisualizer: (id: VisualizerId) => void;
  onOpenProblem: (problemId: string) => void;
}

export const HomeSkillMap: React.FC<HomeSkillMapProps> = ({
  progress,
  onNavigate,
  onOpenVisualizer,
  onOpenProblem,
}) => {
  const firstIncompleteIdx = HOME_STAGES.findIndex((s) => !s.isComplete(progress));
  const currentIdx = firstIncompleteIdx === -1 ? HOME_STAGES.length - 1 : firstIncompleteIdx;

  const triggerStage = (stage: HomeSkillStage) => {
    if (stage.visualizerId) onOpenVisualizer(stage.visualizerId);
    else if (stage.problemId) onOpenProblem(stage.problemId);
    else onNavigate(stage.tab, { trackId: stage.trackId });
  };

  return (
    <div className="relative">
      {/* Winding SVG Connector Path on Desktop */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1000 64"
        preserveAspectRatio="none"
        className="hidden lg:block w-full h-14 -mb-8 pointer-events-none"
      >
        <path
          d="M 125 38 C 225 8, 275 8, 375 38 C 475 64, 525 64, 625 38 C 725 8, 775 8, 875 38"
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth="4"
          strokeDasharray="8 7"
          strokeLinecap="round"
        />
        {currentIdx > 0 && (
          <path
            d="M 125 38 C 225 8, 275 8, 375 38 C 475 64, 525 64, 625 38 C 725 8, 775 8, 875 38"
            fill="none"
            stroke="var(--accent-solid)"
            strokeWidth="4.5"
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray="100"
            strokeDashoffset={100 - Math.min(100, Math.round((currentIdx / 3) * 100))}
          />
        )}
      </svg>

      <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 relative z-10">
        {HOME_STAGES.map((stage, idx) => {
          const completed = stage.isComplete(progress);
          const isCurrent = idx === currentIdx && !completed;
          const isSoftLocked = !completed && idx > currentIdx;

          return (
            <li
              key={stage.id}
              className={`rounded-[var(--radius-card)] p-4 sm:p-5 flex flex-col justify-between gap-4 transition-colors ${
                isCurrent
                  ? 'surface-flat border-2 border-[var(--accent-solid)] bg-[var(--surface-card)]'
                  : completed
                    ? 'surface-flat border-[var(--accent-border)]'
                    : 'surface-flat border-dashed border-[var(--border-interactive)]/60'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`w-9 h-9 rounded-full flex items-center justify-center font-display font-bold text-sm shrink-0 ${
                      completed
                        ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)]'
                        : isCurrent
                          ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] ring-4 ring-[var(--accent-tint)]'
                          : 'bg-[var(--surface-well)] text-[var(--ink-muted)] border border-[var(--border-interactive)]'
                    }`}
                  >
                    {completed ? (
                      <Check className="w-4 h-4" aria-label="Completed" />
                    ) : (
                      stage.stepNum
                    )}
                  </span>

                  {isCurrent && (
                    <span className="inline-flex items-center gap-1.5">
                      <PointerMascot name="i" state="idle" size={30} />
                      <span className="px-2 py-0.5 rounded-full bg-[var(--accent-tint)] text-[var(--accent-text)] text-[11px] font-semibold">
                        Up next
                      </span>
                    </span>
                  )}
                  {completed && (
                    <span className="text-[11px] font-semibold text-[var(--accent-text)]">
                      Completed
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  <h3 className="type-h4 text-[var(--ink-primary)]">{stage.title}</h3>
                  <p className="text-[length:var(--text-xs)] text-[var(--ink-muted)] leading-relaxed">
                    {isSoftLocked ? stage.prereqHint : `~${stage.durationMin} min · +${stage.xp} XP`}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => triggerStage(stage)}
                className={
                  isCurrent
                    ? 'btn-primary w-full !min-h-[40px] !text-[length:var(--text-xs)]'
                    : 'btn-secondary w-full !min-h-[38px] !text-[length:var(--text-xs)]'
                }
              >
                {isCurrent ? (
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{isCurrent ? 'Start Stage' : stage.actionLabel}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

/* ==========================================================================
   CURRICULUM VERTICAL NODE SPINE (Grouped by Module, Track-Colored, Zero Clip)
   ========================================================================== */

interface CurriculumSkillSpineProps {
  modules: TrackModule[];
  lessons: Lesson[];
  activeLessonId: string;
  completedLessonIds: string[];
  onSelectLesson: (lessonId: string) => void;
}

export const CurriculumSkillSpine: React.FC<CurriculumSkillSpineProps> = ({
  modules,
  lessons,
  activeLessonId,
  completedLessonIds,
  onSelectLesson,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
    <div className="space-y-5">
      {modules.map((mod) => {
        const modLessons = lessons.filter((l) => l.moduleId === mod.id);
        return (
          <div key={mod.id} className="space-y-2.5">
            <div className="px-1">
              <div className="text-[11px] font-semibold text-[var(--track-text)]">
                Module {mod.index} · {mod.stage}
              </div>
              <h2 className="font-display text-[length:var(--text-sm)] font-bold text-[var(--ink-primary)]">
                {mod.title}
              </h2>
            </div>

            <ol className="relative pl-5 space-y-2">
              {/* Vertical track-colored spine */}
              <span
                aria-hidden="true"
                className="absolute left-[11px] top-3 bottom-3 w-[2px] bg-[var(--border-subtle)]"
              />

              {modLessons.map((lesson) => {
                const selected = lesson.id === activeLessonId;
                const done = completedLessonIds.includes(lesson.id);

                return (
                  <li key={lesson.id} className="relative">
                    {/* Spine node dot */}
                    <span
                      aria-hidden="true"
                      className={`absolute -left-5 top-3.5 w-6 h-6 rounded-full flex items-center justify-center border-2 transition-colors ${
                        done
                          ? 'bg-[var(--track-accent)] border-[var(--track-accent)] text-[var(--track-ink)]'
                          : selected
                            ? 'bg-[var(--surface-card)] border-[var(--track-accent)] ring-4 ring-[var(--track-tint)]'
                            : 'bg-[var(--surface-card)] border-[var(--border-interactive)]'
                      }`}
                    >
                      {done && <Check className="w-3.5 h-3.5" />}
                      {!done && selected && (
                        <span className="w-2 h-2 rounded-full bg-[var(--track-accent)]" />
                      )}
                    </span>

                    <button
                      type="button"
                      onClick={() => onSelectLesson(lesson.id)}
                      onMouseEnter={() => setHoveredId(lesson.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onFocus={() => setHoveredId(lesson.id)}
                      onBlur={() => setHoveredId(null)}
                      aria-current={selected ? 'true' : undefined}
                      title={lesson.title}
                      className={`relative w-full text-left px-3 py-2.5 rounded-[var(--radius-inner)] border transition-colors ${
                        selected
                          ? 'bg-[var(--track-tint)] border-[var(--track-border)] text-[var(--ink-primary)]'
                          : 'bg-[var(--surface-card)] border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:border-[var(--border-interactive)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      <div className="text-[length:var(--text-sm)] font-semibold leading-snug line-clamp-2 text-[var(--ink-primary)]">
                        {lesson.title}
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-[11px] font-mono text-[var(--ink-muted)]">
                        <span>{lesson.durationMin}m</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[var(--status-warning-text)] font-semibold">
                          +{lesson.xp} XP
                        </span>
                        {done && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[var(--track-text)] font-sans font-semibold">Done</span>
                          </>
                        )}
                      </div>

                      {hoveredId === lesson.id && lesson.title.length > 34 && (
                        <span
                          role="tooltip"
                          className="sr-only"
                        >
                          {lesson.title}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        );
      })}
    </div>
  );
};
