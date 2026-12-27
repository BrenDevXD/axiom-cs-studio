import React, { useRef } from 'react';
import { ChevronRight, Play } from 'lucide-react';
import { LESSONS, TRACKS } from '../data/curriculum';
import type { AppTab, StudioPreferences, TrackId, UserProgress, VisualizerId } from '../types';
import { recommendedTrackForGoal } from '../utils/preferences';
import { AxiomRpgWorld } from './ui/AxiomRpgWorld';
import { StorybookHorizonSvg } from './ui/ComicRpgSprites';
import { HeroLabBench } from './ui/HeroLabBench';
import { RadialProgressRing } from './ui/RadialProgressRing';
import { HomeSkillMap } from './ui/SkillMap';
import { SpotlightSurface } from './ui/SpotlightSurface';
import { AutoSyntaxText } from './ui/SyntaxText';
import { TrackCardArtwork } from './ui/TrackCardArtwork';

interface HomeViewProps {
  progress: UserProgress;
  preferences: StudioPreferences;
  onNavigate: (tab: AppTab, opts?: { trackId?: TrackId; lessonId?: string }) => void;
  onOpenVisualizer: (id: VisualizerId) => void;
  onOpenProblem: (problemId: string) => void;
  onAwardWarmupXp: (amount: number, fromX: number, fromY: number) => void;
  onOpenOnboarding: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  progress,
  preferences,
  onNavigate,
  onOpenVisualizer,
  onOpenProblem,
  onAwardWarmupXp,
  onOpenOnboarding,
}) => {
  const benchRef = useRef<HTMLDivElement | null>(null);
  const firstChoiceRef = useRef<HTMLDivElement | null>(null);

  const hasProgress =
    progress.xp > 0 ||
    progress.completedLessonIds.length > 0 ||
    progress.solvedProblemIds.length > 0;

  const recommendedTrackId = recommendedTrackForGoal(preferences.studyGoal);

  const resumeLesson =
    LESSONS.find(
      (l) =>
        l.id === progress.lastVisitedLessonId &&
        !progress.completedLessonIds.includes(l.id)
    ) ??
    LESSONS.find(
      (l) =>
        l.trackId === (progress.lastVisitedTrackId ?? recommendedTrackId) &&
        !progress.completedLessonIds.includes(l.id)
    ) ??
    LESSONS.find((l) => !progress.completedLessonIds.includes(l.id)) ??
    LESSONS[0];

  const getTrackStats = (trackId: TrackId) => {
    const trackLessons = LESSONS.filter((l) => l.trackId === trackId);
    const done = trackLessons.filter((l) => progress.completedLessonIds.includes(l.id)).length;
    const pct = trackLessons.length ? Math.round((done / trackLessons.length) * 100) : 0;
    return { done, total: trackLessons.length, pct };
  };

  return (
    <main id="main-content" className="max-w-6xl mx-auto w-full px-4 sm:px-8 py-6 sm:py-10 space-y-16 sm:space-y-20">
      {/* Spacious, High-Impact Hero Stage ("Code Comes to Life" Comic-RPG × VS Code) */}
      <section className="relative overflow-hidden rounded-[var(--radius-outer)] surface-elevated hero-sunset-wash p-6 sm:p-10 lg:p-12 anim-enter-lift">
        <StorybookHorizonSvg />
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="comic-ribbon">
                Code Comes to Life
              </span>
              <span className="font-mono text-[11px] font-semibold text-[var(--ink-muted)]">
                VS Code IDE &times; Cozy RPG Town
              </span>
            </div>

            <h1 className="font-mono font-extrabold tracking-[-0.035em] text-[1.85rem] leading-[1.12] sm:text-[2.65rem] xl:text-[3.15rem] sm:leading-[1.1] space-y-1.5">
              <span className="flex items-baseline gap-3 sm:gap-4">
                <span aria-hidden="true" className="text-[13px] sm:text-[15px] font-medium text-[var(--ink-muted)] select-none shrink-0">01</span>
                <span>
                  <span className="syn-kw">master</span>{' '}
                  <span className="syn-type">how</span>
                </span>
              </span>
              <span className="flex items-baseline gap-3 sm:gap-4">
                <span aria-hidden="true" className="text-[13px] sm:text-[15px] font-medium text-[var(--ink-muted)] select-none shrink-0">02</span>
                <span>
                  <span className="syn-num">code</span>{' '}
                  <span className="syn-str">thinks</span>
                  <span className="syn-op">()</span>
                </span>
              </span>
            </h1>

            <p className="text-[length:var(--text-sm)] sm:text-[length:var(--text-base)] text-[var(--ink-secondary)] prose-measure leading-relaxed">
              <span className="syn-cmt">// </span>
              Predict each step, watch algorithms move, and code in{' '}
              <span className="syn-num font-semibold">Python</span>,{' '}
              <span className="syn-type font-semibold">C</span>, and{' '}
              <span className="syn-kw font-semibold">C#</span>.
            </p>

            {/* Single Focused Primary CTA + Quiet Goal Personalizer */}
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() =>
                  onNavigate('curriculum', {
                    trackId: hasProgress ? resumeLesson.trackId : recommendedTrackId,
                    lessonId: resumeLesson.id,
                  })
                }
                className="btn-primary !px-6 !min-h-[48px] !text-[length:var(--text-sm)]"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                {hasProgress ? 'Resume Track' : 'Start Learning'}
              </button>

              <button
                type="button"
                onClick={onOpenOnboarding}
                className="min-h-[44px] px-2 text-[length:var(--text-xs)] font-semibold text-[var(--ink-secondary)] hover:text-[var(--accent-text)] underline underline-offset-4 transition-colors"
              >
                Personalize goal
              </button>
            </div>
          </div>

          {/* Right 6 cols — Interactive Hero Lab Toy */}
          <div className="lg:col-span-6">
            <HeroLabBench
              preferences={preferences}
              onOpenVisualizer={onOpenVisualizer}
              onAwardXp={onAwardWarmupXp}
              benchRef={benchRef}
              firstChoiceRef={firstChoiceRef}
            />
          </div>
        </div>
      </section>

      {/* Four Curriculum Lab Benches — Airy 2x2 Grid */}
      <section aria-labelledby="tracks-heading" className="space-y-7 scroll-mt-20">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="tracks-heading" className="type-h1">
            <span className="syn-kw">pick</span>{' '}
            <span className="syn-op">your</span>{' '}
            <span className="syn-fn">track</span>
            <span className="syn-op">()</span>
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="min-h-[44px] px-3 rounded-[var(--radius-control)] hover:bg-[var(--accent-tint)] text-[length:var(--text-sm)] font-semibold text-[var(--accent-text)] inline-flex items-center gap-1 transition-colors"
          >
            <span>Mastery Stats</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {[...TRACKS]
            .sort((a, b) => (a.id === recommendedTrackId ? -1 : b.id === recommendedTrackId ? 1 : 0))
            .map((track) => {
              const stats = getTrackStats(track.id);
              return (
                <SpotlightSurface
                  key={track.id}
                  data-track={track.id}
                  className="group rpg-interactive-card rounded-[var(--radius-card)] overflow-hidden flex flex-col justify-between"
                >
                  <div className="relative h-[196px] sm:h-[212px] w-full overflow-hidden bg-[var(--syn-bg)] border-b-2 border-[var(--comic-ink)]">
                    <TrackCardArtwork trackId={track.id} imageUrl={track.imageUrl} />
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-2 min-w-0">
                        <h3 className="type-h3 leading-tight" style={{ color: 'var(--track-text)' }}>
                          {track.title}
                        </h3>
                        <p className="text-[length:var(--text-sm)] text-[var(--ink-secondary)] leading-relaxed">
                          <span className="syn-cmt">// </span>
                          <AutoSyntaxText text={track.tagline} />
                        </p>
                      </div>
                      {stats.done > 0 && (
                        <RadialProgressRing
                          value={stats.pct}
                          size={48}
                          color="var(--track-accent)"
                          label={`${stats.pct}%`}
                          ariaLabel={`${track.title}: ${stats.done} of ${stats.total} lessons complete`}
                        />
                      )}
                    </div>

                    <div className="flex items-center justify-end pt-3 border-t border-[var(--border-subtle)]">
                      <button
                        type="button"
                        onClick={() => onNavigate('curriculum', { trackId: track.id })}
                        className="btn-primary !min-h-[40px] !text-[length:var(--text-xs)]"
                      >
                        {stats.done > 0 ? 'Continue' : 'Start Track'}
                      </button>
                    </div>
                  </div>
                </SpotlightSurface>
              );
            })}
        </div>
      </section>

      {/* Interactive Skill-Tree Progression Map */}
      <section aria-labelledby="skill-dag-heading" className="space-y-7">
        <h2 id="skill-dag-heading" className="type-h1">
          <span className="syn-type">skill</span>
          <span className="syn-op">.</span>
          <span className="syn-fn">map</span>
          <span className="syn-op">()</span>
        </h2>

        <HomeSkillMap
          progress={progress}
          onNavigate={onNavigate}
          onOpenVisualizer={onOpenVisualizer}
          onOpenProblem={onOpenProblem}
        />
      </section>

      {/* Lowest Part of the Website: Playable Textured 2D RPG Overworld */}
      <AxiomRpgWorld
        progress={progress}
        preferences={preferences}
        onNavigate={onNavigate}
        onOpenVisualizer={onOpenVisualizer}
        onAwardXp={onAwardWarmupXp}
      />
    </main>
  );
};
