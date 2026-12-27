import React, { useEffect, useRef, useState } from 'react';
import {
  Compass,
  Footprints,
  Heart,
  Minimize2,
  Moon,
  Sparkles,
  Sun,
  Swords,
  X,
} from 'lucide-react';
import type { AppTab, ResolvedTheme, StudioPreferences, UserProgress } from '../../types';
import { getMasteryRank } from '../../engine/masteryEngine';
import { soundEngine } from '../../utils/soundEngine';
import {
  ComicHeroSprite,
  HERO_CLASSES,
  isHeroClassId,
  type HeroClassId,
  type HeroMood,
} from './ComicRpgSprites';

export const BYTE_CLASS_STORAGE_KEY = 'axiom.byteClass.v1';
export const BYTE_CLASS_EVENT = 'axiom:byte-class-changed';
export const BYTE_TOGGLE_EVENT = 'axiom:toggle-byte';
export const TOWN_ACTIVITY_EVENT = 'axiom:town-event';
const BYTE_MIN_STORAGE_KEY = 'axiom.byteMinimized.v1';

export interface TownActivityDetail {
  type: 'house-built' | 'rune-collected' | 'duel-won' | 'interior-entered';
  message: string;
}

export function loadSavedHeroClass(): HeroClassId {
  if (typeof window === 'undefined') return 'knight';
  try {
    const raw = window.localStorage.getItem(BYTE_CLASS_STORAGE_KEY);
    if (isHeroClassId(raw)) return raw;
  } catch {
    // ignore
  }
  return 'knight';
}

interface RpgCompanionProps {
  activeTab: AppTab;
  progress: UserProgress;
  preferences: StudioPreferences;
  resolvedTheme: ResolvedTheme;
  onToggleThemeSpell: () => void;
  onEnterRpgWorld: () => void;
  onOpenPractice: () => void;
}

export const RpgCompanion: React.FC<RpgCompanionProps> = ({
  activeTab,
  progress,
  preferences,
  resolvedTheme,
  onToggleThemeSpell,
  onEnterRpgWorld,
  onOpenPractice,
}) => {
  const [open, setOpen] = useState(false);
  const [userMinimized, setUserMinimized] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [heroClass, setHeroClass] = useState<HeroClassId>('knight');
  const [mood, setMood] = useState<HeroMood>('idle');
  const [morale, setMorale] = useState(3);
  const [quipIdx, setQuipIdx] = useState(0);
  const [message, setMessage] = useState('Code comes to life here! Click a class or visit Axiom Town below.');
  const [peekBubble, setPeekBubble] = useState<string | null>(null);
  const [walkOffsetPx, setWalkOffsetPx] = useState(0);
  const [isPatrolling, setIsPatrolling] = useState(false);
  const [facingLeft, setFacingLeft] = useState(false);
  const [spellRingKey, setSpellRingKey] = useState(0);
  const [townInView, setTownInView] = useState(false);

  const prevXpRef = useRef(progress.xp);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const triggerBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const moodTimerRef = useRef<number | null>(null);
  const patrolTimerRef = useRef<number | null>(null);
  const patrolDoneTimerRef = useRef<number | null>(null);
  const peekTimerRef = useRef<number | null>(null);

  const rank = getMasteryRank(progress.xp);
  const heroLevel = Math.max(1, Math.floor(progress.xp / 100) + 1);
  const isDarkNow = resolvedTheme === 'dark' || resolvedTheme === 'hc-dark';
  const currentClassMeta = HERO_CLASSES.find((c) => c.id === heroClass) ?? HERO_CLASSES[0];

  const dynamicQuips = (tab: AppTab): string[] => {
    const lessons = progress.completedLessonIds.length;
    const solved = progress.solvedProblemIds.length;
    const streak = progress.currentStreak;
    const map: Record<AppTab, string[]> = {
      home: [
        `Code comes to life! Your ${progress.xp} XP already funds Axiom Town Gold below.`,
        `Switch Hero Classes anytime, and your sprite inside Axiom Town updates live!`,
        `Try Cast Theme to flip between Dusk Storybook and Sunlit Parchment.`,
      ],
      curriculum: [
        `${lessons} lessons mastered so far! Predict before running to earn Town Gold.`,
        'Loop invariants keep both your code and town walls rock-solid.',
        'Finishing a lesson boosts your INT stat in Axiom Town!',
      ],
      visualizer: [
        'Watch pointers i and j hop across every comparison step.',
        'Predict the next branch to grow your combo streak and AGI stat!',
        'Every explored visualizer helps your town grow stronger.',
      ],
      judge: [
        `${solved} drills solved! Run Sample Tests first, then Grade Solution for STR & Gold.`,
        'Use All Problems to filter by topic or search drills fast.',
        'Each solved coding problem adds Gold straight to your town treasury!',
      ],
      dashboard: [
        `${streak}-day streak active! Review due FSRS-6 cards to keep recall sharp.`,
        'Check your rank progress, then visit Axiom Town to decorate your cottage!',
        'Every active study day adds to your storybook legacy.',
      ],
    };
    return map[tab] ?? map.home;
  };

  // Auto-dock into the 48px desktop VS Code Activity Bar on coding tabs OR when Axiom Town is visible (0px D-Pad overlap!)
  // Keep undocked while actively patrolling so Patrol Page never vanishes mid-walk!
  const isCodingWorkspace = activeTab === 'judge' || activeTab === 'curriculum' || activeTab === 'visualizer';
  const isCompactDock = (userMinimized || isCodingWorkspace || townInView) && !open && !isPatrolling;

  const showPeek = (text: string, durationMs = 2600) => {
    setPeekBubble(text);
    if (peekTimerRef.current) window.clearTimeout(peekTimerRef.current);
    peekTimerRef.current = window.setTimeout(() => setPeekBubble(null), durationMs);
  };

  const flashMood = (nextMood: HeroMood, durationMs = 1200) => {
    setMood(nextMood);
    if (moodTimerRef.current) window.clearTimeout(moodTimerRef.current);
    moodTimerRef.current = window.setTimeout(() => setMood('idle'), durationMs);
  };

  useEffect(() => {
    try {
      setUserMinimized(window.localStorage.getItem(BYTE_MIN_STORAGE_KEY) === '1');
      setHeroClass(loadSavedHeroClass());
    } catch {
      // ignore
    }
    setHydrated(true);

    const onExternalClassChange = (e: Event) => {
      const detail = (e as CustomEvent<unknown>).detail;
      if (isHeroClassId(detail)) setHeroClass(detail);
    };
    const onToggleByte = () => {
      setUserMinimized(false);
      setOpen((v) => !v);
    };
    const onTownActivity = (e: Event) => {
      const detail = (e as CustomEvent<TownActivityDetail>).detail;
      if (detail && typeof detail.message === 'string') {
        setMessage(detail.message);
        setSpellRingKey((k) => k + 1);
        flashMood(detail.type === 'duel-won' || detail.type === 'house-built' ? 'cast' : 'happy', 1200);
        showPeek(detail.message, 2500);
      }
    };

    window.addEventListener(BYTE_CLASS_EVENT, onExternalClassChange);
    window.addEventListener(BYTE_TOGGLE_EVENT, onToggleByte);
    window.addEventListener(TOWN_ACTIVITY_EVENT, onTownActivity);
    return () => {
      window.removeEventListener(BYTE_CLASS_EVENT, onExternalClassChange);
      window.removeEventListener(BYTE_TOGGLE_EVENT, onToggleByte);
      window.removeEventListener(TOWN_ACTIVITY_EVENT, onTownActivity);
    };
  }, []);

  // Auto-dock Byte into the Activity Bar whenever #axiom-rpg-world enters view (zero D-pad overlap!)
  useEffect(() => {
    if (activeTab !== 'home' || typeof IntersectionObserver === 'undefined') {
      setTownInView(false);
      return;
    }
    const target = document.getElementById('axiom-rpg-world');
    if (!target) return;
    const obs = new IntersectionObserver(
      (entries) => {
        setTownInView(entries.some((entry) => entry.isIntersecting));
      },
      { threshold: 0.15 }
    );
    obs.observe(target);
    return () => obs.disconnect();
  }, [activeTab]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(BYTE_MIN_STORAGE_KEY, userMinimized ? '1' : '0');
    } catch {
      // ignore
    }
  }, [userMinimized, hydrated]);

  useEffect(() => {
    return () => {
      if (moodTimerRef.current) window.clearTimeout(moodTimerRef.current);
      if (patrolTimerRef.current) window.clearTimeout(patrolTimerRef.current);
      if (patrolDoneTimerRef.current) window.clearTimeout(patrolDoneTimerRef.current);
      if (peekTimerRef.current) window.clearTimeout(peekTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const lines = dynamicQuips(activeTab);
    setMessage(lines[0]);
    setQuipIdx(0);
    setOpen(false);
    if (patrolTimerRef.current) window.clearTimeout(patrolTimerRef.current);
    if (patrolDoneTimerRef.current) window.clearTimeout(patrolDoneTimerRef.current);
    setIsPatrolling(false);
    setFacingLeft(false);
    setWalkOffsetPx(0);
  }, [activeTab]);

  // True level-up vs XP gain detection + visible non-blocking speech peek
  useEffect(() => {
    if (progress.xp > prevXpRef.current) {
      const gained = progress.xp - prevXpRef.current;
      const prevLevel = Math.max(1, Math.floor(prevXpRef.current / 100) + 1);
      const nextLevel = Math.max(1, Math.floor(progress.xp / 100) + 1);
      prevXpRef.current = progress.xp;
      const nextMsg =
        nextLevel > prevLevel
          ? `Level Up! Byte reached Lv.${nextLevel} (+${gained} XP)!`
          : `+${gained} XP forged! Town Gold boosted too.`;
      setMessage(nextMsg);
      setSpellRingKey((k) => k + 1);
      flashMood('cast', 1400);
      showPeek(nextMsg, 2600);
    } else {
      prevXpRef.current = progress.xp;
    }
  }, [progress.xp]);

  // Focus management for role="dialog": focus Close on open, restore desktop or mobile trigger focus on close
  const closeDialogAndRestoreFocus = () => {
    setOpen(false);
    window.requestAnimationFrame(() => {
      if (triggerBtnRef.current && triggerBtnRef.current.offsetParent !== null) {
        triggerBtnRef.current.focus();
      } else {
        document.getElementById('axiom-byte-mobile-trigger')?.focus();
      }
    });
  };

  useEffect(() => {
    if (!open) return;
    window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDialogAndRestoreFocus();
    };
    const onDown = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [open]);

  const handleSelectClass = (nextClass: HeroClassId) => {
    setHeroClass(nextClass);
    setSpellRingKey((k) => k + 1);
    flashMood('cast', 900);
    const meta = HERO_CLASSES.find((c) => c.id === nextClass) ?? HERO_CLASSES[0];
    setMessage(`Class changed to ${meta.label}! Your town hero updates live too.`);
    try {
      window.localStorage.setItem(BYTE_CLASS_STORAGE_KEY, nextClass);
      window.dispatchEvent(new CustomEvent(BYTE_CLASS_EVENT, { detail: nextClass }));
    } catch {
      // ignore
    }
    if (preferences.soundEffects === 'on') soundEngine.play('xpTick');
  };

  const handlePet = () => {
    setMorale((m) => m + 1);
    setSpellRingKey((k) => k + 1);
    flashMood('happy', 1100);
    const lines = dynamicQuips(activeTab);
    const nextIdx = (quipIdx + 1) % lines.length;
    setQuipIdx(nextIdx);
    setMessage(`Morale +1! ${lines[nextIdx]}`);
    if (preferences.soundEffects === 'on') soundEngine.play('correct');
  };

  const handlePatrolPage = () => {
    setOpen(false);
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (patrolTimerRef.current) window.clearTimeout(patrolTimerRef.current);
    if (patrolDoneTimerRef.current) window.clearTimeout(patrolDoneTimerRef.current);

    const patrolText = 'Patrolling the viewport... all DOM invariants hold!';
    setMessage(patrolText);
    showPeek(patrolText, 2400);
    if (preferences.soundEffects === 'on') soundEngine.play('click');

    if (reducedMotion) {
      flashMood('happy', 900);
      return;
    }

    setIsPatrolling(true);
    setFacingLeft(true);
    flashMood('walk', 2500);
    const maxShift = Math.min(220, Math.max(90, Math.round(window.innerWidth * 0.18)));
    setWalkOffsetPx(-maxShift);

    patrolTimerRef.current = window.setTimeout(() => {
      setFacingLeft(false);
      setWalkOffsetPx(0);
    }, 1250);

    patrolDoneTimerRef.current = window.setTimeout(() => {
      flashMood('happy', 680);
      patrolTimerRef.current = window.setTimeout(() => {
        setIsPatrolling(false);
      }, 700);
    }, 2400);
  };

  const handleCastTheme = () => {
    setSpellRingKey((k) => k + 1);
    flashMood('cast', 1000);
    onToggleThemeSpell();
    setMessage(isDarkNow ? 'Cast Parchment Daylight spell!' : 'Cast Dusk Storybook spell!');
    if (preferences.soundEffects === 'on') soundEngine.play('xpTick');
  };

  // On desktop compact dock (coding tabs / town visible / minimized): dock inside the 48px far-left Activity Bar (0px overlap!)
  // On mobile (< lg), the compact trigger lives inside AppShell's 52px top header bar so ZERO floating overlay ever obscures mobile controls!
  if (isCompactDock) {
    return (
      <>
        {/* Desktop Activity Bar Compact Dock + Live Non-Blocking Speech Peek */}
        <div className="hidden lg:flex items-center gap-2 fixed z-40 left-1.5 bottom-[124px] pointer-events-none">
          <div className="pointer-events-auto relative inline-flex">
            <button
              ref={triggerBtnRef}
              type="button"
              onClick={() => {
                setUserMinimized(false);
                setOpen(true);
                if (preferences.soundEffects === 'on') soundEngine.play('click');
              }}
              aria-label={`Summon Byte RPG companion (${currentClassMeta.label}, Level ${heroLevel})`}
              title={`Summon Byte (${currentClassMeta.label} · Lv.${heroLevel})`}
              className="w-9 h-9 rounded-[var(--radius-control)] surface-glass text-[var(--accent-text)] inline-flex items-center justify-center hover:scale-105 transition-transform"
            >
              {spellRingKey > 0 && peekBubble && (
                <span
                  key={spellRingKey}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[var(--radius-control)] border-2 border-[var(--color-xp)] anim-spell-ring"
                />
              )}
              <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
            <span
              aria-hidden="true"
              className="pointer-events-none inline-flex absolute -bottom-2 left-1/2 -translate-x-1/2 px-1 rounded-[var(--radius-chip)] bg-[var(--color-xp)] text-[var(--ink-on-warning)] border border-[var(--comic-ink)] text-[10px] font-extrabold leading-none py-0.5 tabular-nums"
            >
              L{heroLevel}
            </span>
          </div>

          {peekBubble && (
            <div
              role="status"
              aria-live="polite"
              className="pointer-events-none max-w-[260px] px-3 py-1.5 rounded-[var(--radius-control)] surface-glass text-[11px] font-mono font-bold text-[var(--ink-primary)] anim-enter-lift"
            >
              {peekBubble}
            </div>
          )}
        </div>

        {/* Mobile Non-Blocking Speech Peek Below Header (Zero Button Overlap!) */}
        {peekBubble && (
          <div
            role="status"
            aria-live="polite"
            className="lg:hidden pointer-events-none fixed z-40 top-[58px] right-3 max-w-[260px] px-3 py-1.5 rounded-[var(--radius-control)] surface-glass text-[11px] font-mono font-bold text-[var(--ink-primary)] anim-enter-lift"
          >
            {peekBubble}
          </div>
        )}
      </>
    );
  }

  return (
    <div
      ref={panelRef}
      style={{
        transform: `translateX(${walkOffsetPx}px)`,
        transition: 'transform 1.15s cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={`${
        open || isPatrolling || peekBubble ? 'flex' : 'hidden lg:flex'
      } fixed z-40 right-3 sm:right-5 bottom-[72px] lg:bottom-[42px] flex-col items-end gap-2 pointer-events-none`}
    >
      {/* Non-Blocking Auto-Dismissing Speech Peek (XP, Level-Ups, Patrols, Town Milestones) */}
      {!open && peekBubble && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none max-w-[240px] px-3 py-1.5 rounded-[var(--radius-control)] surface-glass text-[11px] font-mono font-bold text-[var(--ink-primary)] anim-enter-lift"
        >
          {peekBubble}
        </div>
      )}

      {/* Interactive Storybook Comic-RPG Command Panel */}
      {open && (
        <div
          role="dialog"
          aria-label="Byte RPG Hero companion menu"
          className="pointer-events-auto w-[294px] sm:w-[326px] surface-glass rounded-[var(--radius-card)] p-4 space-y-3 anim-enter-lift"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="comic-ribbon !py-0.5 !px-2 !text-[10px]">
                Lv.{heroLevel}
              </span>
              <span className="font-mono text-[12px] font-extrabold text-[var(--ink-primary)] truncate">
                Byte &middot; {currentClassMeta.label}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setUserMinimized(true);
                  closeDialogAndRestoreFocus();
                }}
                aria-label="Dock Byte companion"
                title="Dock Byte"
                className="w-9 h-9 rounded-[var(--radius-control)] border border-[var(--border-subtle)] hover:bg-[var(--surface-s3)] flex items-center justify-center text-[var(--ink-secondary)]"
              >
                <Minimize2 className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeDialogAndRestoreFocus}
                aria-label="Close Byte menu"
                className="w-9 h-9 rounded-[var(--radius-control)] border border-[var(--border-subtle)] hover:bg-[var(--surface-s3)] flex items-center justify-center text-[var(--ink-secondary)]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Storybook Dialogue Bubble */}
          <p className="text-[12px] text-[var(--ink-primary)] leading-relaxed bg-[var(--surface-well)] border-2 border-[var(--comic-ink)] rounded-[var(--radius-inner)] px-3 py-2 font-medium">
            &ldquo;{message}&rdquo;
          </p>

          {/* Hero Class Picker (Image 1 Iconic Party Classes) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[10px] font-mono font-bold text-[var(--ink-muted)]">
              <span>HERO CLASS ({rank.title})</span>
              <span className="text-[var(--status-warning-text)]">Synced w/ Town</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Choose Byte RPG Hero Class">
              {HERO_CLASSES.map((cls) => {
                const selected = cls.id === heroClass;
                return (
                  <button
                    key={cls.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleSelectClass(cls.id)}
                    className={`min-h-[38px] px-1.5 py-1 rounded-[var(--radius-control)] border-2 text-[10px] font-extrabold transition-transform active:translate-y-0.5 ${
                      selected
                        ? 'bg-[var(--accent-tint)] border-[var(--accent-solid)] text-[var(--accent-text)]'
                        : 'bg-[var(--surface-card)] border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:border-[var(--border-interactive)]'
                    }`}
                  >
                    {cls.label.split(' ')[1]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Actions */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handlePet}
              className="btn-secondary !min-h-[38px] !px-2 !py-1 !text-[11px]"
            >
              <Heart className="w-3.5 h-3.5 text-[var(--status-danger-text)]" aria-hidden="true" />
              <span>Pet ({morale})</span>
            </button>

            <button
              type="button"
              onClick={handlePatrolPage}
              className="btn-secondary !min-h-[38px] !px-2 !py-1 !text-[11px]"
            >
              <Footprints className="w-3.5 h-3.5 text-[var(--accent-text)]" aria-hidden="true" />
              <span>Patrol Page</span>
            </button>

            <button
              type="button"
              onClick={handleCastTheme}
              className="btn-secondary !min-h-[38px] !px-2 !py-1 !text-[11px]"
            >
              {isDarkNow ? (
                <Sun className="w-3.5 h-3.5 text-[var(--status-warning-text)]" aria-hidden="true" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-[var(--accent-text)]" aria-hidden="true" />
              )}
              <span>Cast Theme</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenPractice();
              }}
              className="btn-secondary !min-h-[38px] !px-2 !py-1 !text-[11px]"
            >
              <Swords className="w-3.5 h-3.5 text-[var(--status-success-text)]" aria-hidden="true" />
              <span>Code Arena</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onEnterRpgWorld();
            }}
            className="btn-primary w-full !min-h-[40px] !text-[length:var(--text-xs)]"
          >
            <Compass className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Visit Axiom Town</span>
          </button>
        </div>
      )}

      {/* Living Clickable Desktop Comic-RPG Hero Orb (Also Shows Temporarily on Mobile During Active Patrol!) */}
      <div className={`${isPatrolling ? 'inline-flex' : 'hidden lg:inline-flex'} pointer-events-auto relative`}>
        <button
          ref={triggerBtnRef}
          type="button"
          onClick={() => {
            setOpen((v) => !v);
            flashMood('happy', 700);
            if (preferences.soundEffects === 'on') soundEngine.play('click');
          }}
          aria-expanded={open}
          aria-label={`Interact with Byte, your Level ${heroLevel} ${currentClassMeta.label}`}
          title={`Byte (${currentClassMeta.label} · Lv.${heroLevel}) - Click to interact`}
          className="relative group w-16 h-16 rounded-full surface-glass flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
        >
          {spellRingKey > 0 && (
            <span
              key={spellRingKey}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full border-2 border-[var(--color-xp)] anim-spell-ring"
            />
          )}
          <ComicHeroSprite heroClass={heroClass} mood={mood} size={46} facingLeft={facingLeft} />
        </button>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-[var(--radius-chip)] bg-[var(--color-xp)] text-[var(--ink-on-warning)] border-2 border-[var(--comic-ink)] font-mono text-[10px] font-extrabold leading-none tabular-nums"
        >
          L{heroLevel}
        </span>
      </div>
    </div>
  );
};
