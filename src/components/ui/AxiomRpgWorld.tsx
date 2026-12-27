import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  Coins,
  Compass,
  DoorOpen,
  Eraser,
  Hammer,
  Home,
  Paintbrush,
  RotateCcw,
  Sparkles,
  Swords,
  Trash2,
  Trees,
  Undo2,
} from 'lucide-react';
import type { AppTab, StudioPreferences, TrackId, UserProgress, VisualizerId } from '../../types';
import { getMasteryRank, getTodayIsoDate } from '../../engine/masteryEngine';
import { handleTabListKeyDown } from '../../utils/a11y';
import { soundEngine } from '../../utils/soundEngine';
import {
  ComicBuildingSprite,
  ComicEmptyLotSvg,
  ComicExteriorPropSvg,
  ComicHeroSprite,
  ComicInteriorItemSvg,
  ComicInteriorWindowSvg,
  ROOF_PALETTES,
  isHeroClassId,
  type BuildingKind,
  type ExteriorPropId,
  type HeroClassId,
  type HeroMood,
  type InteriorItemId,
  type RoofColorId,
} from './ComicRpgSprites';
import {
  BYTE_CLASS_EVENT,
  TOWN_ACTIVITY_EVENT,
  loadSavedHeroClass,
  type TownActivityDetail,
} from './RpgCompanion';

interface AxiomRpgWorldProps {
  progress: UserProgress;
  preferences: StudioPreferences;
  onNavigate: (tab: AppTab, opts?: { trackId?: TrackId; lessonId?: string }) => void;
  onOpenVisualizer: (id: VisualizerId) => void;
  onAwardXp: (amount: number, fromX: number, fromY: number) => void;
}

type WorldMode = 'explore' | 'build' | 'decorate';
type InteriorMode = 'walk' | 'decorate';
type WallStyleId = 'timber' | 'stone' | 'twilight';
type FloorStyleId = 'oak' | 'pine' | 'stone' | 'checker';

interface PlacedExteriorProp {
  id: ExteriorPropId;
  paidCost: number;
}

interface PlacedInteriorItem {
  id: InteriorItemId;
  paidCost: number;
}

interface PlacedRug {
  paidCost: number;
}

interface TownBuilding {
  lotId: string;
  kind: BuildingKind;
  roofColor: RoofColorId;
  name: string;
  paidCost: number;
  wallStyle: WallStyleId;
  floorStyle: FloorStyleId;
  interior: Record<string, PlacedInteriorItem>; // key = "x,y" inside 8x5 room
  rugs: Record<string, PlacedRug>; // dedicated z-15 floor rug under-layer
}

interface TownSaveState {
  buildings: Record<string, TownBuilding>;
  exteriorProps: Record<string, PlacedExteriorProp>; // key = "x,y" on 12x7 town grid
  goldEarned: number;
  goldSpent: number;
}

interface DailyCitadelState {
  orbs: string[];
  duelsWon: number;
}

interface TownLot {
  id: string;
  x: number;
  y: number;
  doorX: number;
  doorY: number;
  defaultKind: BuildingKind;
  defaultName: string;
  roleLabel: string;
  linkedActionLabel: string;
  linkedTab: AppTab;
}

interface SyntaxOrb {
  id: string;
  x: number;
  y: number;
  glyph: string;
  label: string;
}

interface DuelEncounter {
  id: string;
  enemy: string;
  prompt: string;
  options: string[];
  correctIdx: number;
}

interface FloatingLootState {
  key: number;
  x: number;
  y: number;
  text: string;
  scope: 'outdoor' | 'interior';
}

const TOWN_W = 12;
const TOWN_H = 7;
const ROOM_W = 8;
const ROOM_H = 5;
const BASE_STARTING_GOLD = 140;
const TOWN_STORAGE_KEY = 'axiom.town.v3';

const PIP_TILE = { x: 1, y: 4 };
const SMITHY_TILE = { x: 8, y: 5 };
const ADA_PATROL_PATH = [
  { x: 0, y: 2 },
  { x: 0, y: 3 },
  { x: 1, y: 3 },
  { x: 0, y: 3 },
];

const TOWN_LOTS: TownLot[] = [
  {
    id: 'lot-nw',
    x: 3,
    y: 1,
    doorX: 3,
    doorY: 3,
    defaultKind: 'cottage',
    defaultName: 'Code Cottage',
    roleLabel: 'Lessons',
    linkedActionLabel: 'Open Lessons',
    linkedTab: 'curriculum',
  },
  {
    id: 'lot-ne',
    x: 6,
    y: 1,
    doorX: 6,
    doorY: 3,
    defaultKind: 'forge',
    defaultName: 'Algorithm Forge',
    roleLabel: 'Visualizer',
    linkedActionLabel: 'Open Visualizer',
    linkedTab: 'visualizer',
  },
  {
    id: 'lot-sw',
    x: 3,
    y: 4,
    doorX: 3,
    doorY: 6,
    defaultKind: 'tavern',
    defaultName: 'Syntax Tavern',
    roleLabel: 'Practice',
    linkedActionLabel: 'Open Practice',
    linkedTab: 'judge',
  },
  {
    id: 'lot-se',
    x: 6,
    y: 4,
    doorX: 6,
    doorY: 6,
    defaultKind: 'observatory',
    defaultName: 'Binary Spire',
    roleLabel: 'Dashboard',
    linkedActionLabel: 'Open Dashboard',
    linkedTab: 'dashboard',
  },
];

const BUILDING_CATALOG: { kind: BuildingKind; label: string; cost: number; desc: string }[] = [
  { kind: 'cottage', label: 'Code Cottage', cost: 40, desc: 'Warm timber cottage with flower boxes' },
  { kind: 'forge', label: 'Algorithm Forge', cost: 45, desc: 'Stone hearth workshop with glowing furnace' },
  { kind: 'tavern', label: 'Syntax Tavern', cost: 55, desc: 'Two-story guild inn with striped awning' },
  { kind: 'observatory', label: 'Binary Spire', cost: 65, desc: 'Ivory castle tower from the hero hill' },
];

const EXTERIOR_CATALOG: { id: ExteriorPropId; label: string; cost: number; size: number; walkable?: boolean }[] = [
  { id: 'oak-tree', label: 'Oak Tree', cost: 10, size: 58 },
  { id: 'pine-tree', label: 'Pine Tree', cost: 10, size: 58 },
  { id: 'flower-bed', label: 'Flowers', cost: 8, size: 44, walkable: true },
  { id: 'wood-fence', label: 'Fence', cost: 6, size: 44 },
  { id: 'lantern-post', label: 'Lantern', cost: 12, size: 48 },
  { id: 'forge-anvil', label: 'Anvil', cost: 15, size: 46 },
  { id: 'stone-well', label: 'Well', cost: 20, size: 50 },
  { id: 'banner-flag', label: 'Banner', cost: 12, size: 48 },
];

const INTERIOR_CATALOG: { id: InteriorItemId; label: string; cost: number; flavor: string }[] = [
  { id: 'code-desk', label: 'VS Code Desk', cost: 15, flavor: 'Dual monitors glow with clean syntax. Click "Code at Desk" to jump into Practice!' },
  { id: 'hearth', label: 'Fireplace', cost: 20, flavor: 'Crackling embers warm the floorboards. Morale feels cozy!' },
  { id: 'bookshelf', label: 'Bookshelf', cost: 12, flavor: 'Packed with CLRS, loop invariants, and C17 memory manuals.' },
  { id: 'woven-rug', label: 'Woven Rug', cost: 10, flavor: 'Soft hand-woven rug! You can place furniture right on top of it.' },
  { id: 'cozy-bed', label: 'Cozy Bed', cost: 15, flavor: 'A quick power nap consolidates FSRS-6 long-term memory!' },
  { id: 'potted-plant', label: 'Fern', cost: 8, flavor: 'Fresh leafy fern brightening up your coding sanctuary.' },
  { id: 'trophy-stand', label: 'Trophy', cost: 18, flavor: 'A gleaming golden chalice honoring your algorithm mastery!' },
  { id: 'potion-rack', label: 'Elixirs', cost: 14, flavor: 'Fizzy O(1) espresso vials lined up neatly on the shelf.' },
];

const WALL_STYLES: { id: WallStyleId; label: string; wallClass: string }[] = [
  { id: 'timber', label: 'Timber', wallClass: 'rpg-wall-timber' },
  { id: 'stone', label: 'Castle Stone', wallClass: 'rpg-wall-stone' },
  { id: 'twilight', label: 'Royal Plum', wallClass: 'rpg-wall-twilight' },
];

const FLOOR_STYLES: { id: FloorStyleId; label: string; floorClass: string }[] = [
  { id: 'oak', label: 'Oak', floorClass: 'rpg-floor-oak' },
  { id: 'pine', label: 'Honey Pine', floorClass: 'rpg-floor-pine' },
  { id: 'stone', label: 'Stone', floorClass: 'rpg-floor-stone' },
  { id: 'checker', label: 'Checker', floorClass: 'rpg-floor-checker' },
];

const INITIAL_ORBS: SyntaxOrb[] = [
  { id: 'orb-o1', x: 1, y: 2, glyph: 'O(1)', label: 'Constant-Time Rune' },
  { id: 'orb-ptr', x: 9, y: 2, glyph: '*p', label: 'Pointer Rune' },
  { id: 'orb-fn', x: 9, y: 5, glyph: '=>', label: 'Lambda Rune' },
];

const DUELS: DuelEncounter[] = [
  {
    id: 'duel-bs',
    enemy: 'Null-Pointer Slime',
    prompt: 'Null-Pointer Slime ambushes the town road! What is the worst-case time complexity of Binary Search on n sorted items?',
    options: ['O(1)', 'O(log n)', 'O(n)'],
    correctIdx: 1,
  },
  {
    id: 'duel-stack',
    enemy: 'Infinite-Loop Golem',
    prompt: 'Infinite-Loop Golem blocks the gate! Which data structure guarantees LIFO (Last-In, First-Out) bracket matching?',
    options: ['Queue', 'Stack', 'Min-Heap'],
    correctIdx: 1,
  },
  {
    id: 'duel-hash',
    enemy: 'Collision Wraith',
    prompt: 'Collision Wraith strikes! What is the expected average-case lookup time of a well-sized Hash Map?',
    options: ['O(1)', 'O(n log n)', 'O(n^2)'],
    correctIdx: 0,
  },
];

// Runtime schema allowlist Sets (prevents corrupt localStorage crashes & NaN poisoning)
const VALID_LOT_IDS = new Set(TOWN_LOTS.map((l) => l.id));
const VALID_BUILDING_KINDS = new Set<BuildingKind>(['cottage', 'forge', 'tavern', 'observatory']);
const VALID_ROOF_COLORS = new Set<RoofColorId>(['crimson', 'cobalt', 'gold', 'plum']);
const VALID_WALL_STYLES = new Set<WallStyleId>(['timber', 'stone', 'twilight']);
const VALID_FLOOR_STYLES = new Set<FloorStyleId>(['oak', 'pine', 'stone', 'checker']);
const VALID_EXTERIOR_IDS = new Set<ExteriorPropId>(EXTERIOR_CATALOG.map((e) => e.id));
const VALID_INTERIOR_IDS = new Set<InteriorItemId>(INTERIOR_CATALOG.map((i) => i.id));
const VALID_ORB_IDS = new Set(INITIAL_ORBS.map((o) => o.id));
const WORLD_MODES: readonly WorldMode[] = ['explore', 'build', 'decorate'];

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return val !== null && typeof val === 'object' && !Array.isArray(val);
}

function isLotTile(x: number, y: number): TownLot | undefined {
  return TOWN_LOTS.find((l) => x >= l.x && x <= l.x + 1 && y >= l.y && y <= l.y + 1);
}

function parseTileKey(key: string, maxW: number, maxH: number, minY = 0): { x: number; y: number } | null {
  const parts = key.split(',');
  if (parts.length !== 2) return null;
  const x = Number(parts[0]);
  const y = Number(parts[1]);
  if (!Number.isInteger(x) || !Number.isInteger(y)) return null;
  if (x < 0 || x >= maxW || y < minY || y >= maxH) return null;
  return { x, y };
}

function createDefaultTownState(preserveGoldEarned = 0): TownSaveState {
  // Starter town items have paidCost: 0 (non-refundable gift) so demolishing/erasing never mints phantom gold!
  return {
    buildings: {
      'lot-nw': {
        lotId: 'lot-nw',
        kind: 'cottage',
        roofColor: 'crimson',
        name: 'Code Cottage',
        paidCost: 0,
        wallStyle: 'timber',
        floorStyle: 'oak',
        interior: {
          '1,1': { id: 'code-desk', paidCost: 0 },
          '4,1': { id: 'hearth', paidCost: 0 },
          '6,1': { id: 'bookshelf', paidCost: 0 },
          '1,3': { id: 'potted-plant', paidCost: 0 },
          '6,3': { id: 'cozy-bed', paidCost: 0 },
        },
        rugs: {
          '3,2': { paidCost: 0 },
          '4,2': { paidCost: 0 },
        },
      },
    },
    exteriorProps: {
      '2,2': { id: 'flower-bed', paidCost: 0 },
      '2,4': { id: 'lantern-post', paidCost: 0 },
      '2,5': { id: 'wood-fence', paidCost: 0 },
      '5,2': { id: 'stone-well', paidCost: 0 },
      '10,1': { id: 'oak-tree', paidCost: 0 },
      '11,1': { id: 'pine-tree', paidCost: 0 },
      '11,2': { id: 'oak-tree', paidCost: 0 },
      '10,4': { id: 'oak-tree', paidCost: 0 },
      '11,4': { id: 'pine-tree', paidCost: 0 },
      '11,5': { id: 'oak-tree', paidCost: 0 },
      '10,6': { id: 'flower-bed', paidCost: 0 },
    },
    goldEarned: Math.max(0, preserveGoldEarned),
    goldSpent: 0,
  };
}

function loadTownState(): TownSaveState {
  if (typeof window === 'undefined') return createDefaultTownState();
  try {
    const raw = window.localStorage.getItem(TOWN_STORAGE_KEY);
    if (!raw) return createDefaultTownState();
    const parsed: unknown = JSON.parse(raw);
    if (!isPlainObject(parsed)) return createDefaultTownState();

    const buildings: Record<string, TownBuilding> = {};
    if (isPlainObject(parsed.buildings)) {
      for (const [lotId, rawB] of Object.entries(parsed.buildings)) {
        if (!VALID_LOT_IDS.has(lotId) || !isPlainObject(rawB)) continue;
        const lotMeta = TOWN_LOTS.find((l) => l.id === lotId);
        const kind = VALID_BUILDING_KINDS.has(rawB.kind as BuildingKind)
          ? (rawB.kind as BuildingKind)
          : (lotMeta?.defaultKind ?? 'cottage');
        const roofColor = VALID_ROOF_COLORS.has(rawB.roofColor as RoofColorId)
          ? (rawB.roofColor as RoofColorId)
          : 'crimson';
        const wallStyle = VALID_WALL_STYLES.has(rawB.wallStyle as WallStyleId)
          ? (rawB.wallStyle as WallStyleId)
          : 'timber';
        const floorStyle = VALID_FLOOR_STYLES.has(rawB.floorStyle as FloorStyleId)
          ? (rawB.floorStyle as FloorStyleId)
          : 'oak';
        const rawName = typeof rawB.name === 'string' ? rawB.name.trim().slice(0, 20) : '';
        const name = rawName || lotMeta?.defaultName || 'Code Cottage';
        const paidCost =
          typeof rawB.paidCost === 'number' && Number.isFinite(rawB.paidCost)
            ? Math.max(0, rawB.paidCost)
            : 0;

        const interior: Record<string, PlacedInteriorItem> = {};
        if (isPlainObject(rawB.interior)) {
          for (const [tileKey, rawItem] of Object.entries(rawB.interior)) {
            if (!parseTileKey(tileKey, ROOM_W, ROOM_H, 1)) continue;
            if (isPlainObject(rawItem) && VALID_INTERIOR_IDS.has(rawItem.id as InteriorItemId) && rawItem.id !== 'woven-rug') {
              const itemPaid =
                typeof rawItem.paidCost === 'number' && Number.isFinite(rawItem.paidCost)
                  ? Math.max(0, rawItem.paidCost)
                  : 0;
              interior[tileKey] = { id: rawItem.id as InteriorItemId, paidCost: itemPaid };
            }
          }
        }

        const rugs: Record<string, PlacedRug> = {};
        if (isPlainObject(rawB.rugs)) {
          for (const [tileKey, rawRug] of Object.entries(rawB.rugs)) {
            if (!parseTileKey(tileKey, ROOM_W, ROOM_H, 1)) continue;
            if (isPlainObject(rawRug)) {
              const rugPaid =
                typeof rawRug.paidCost === 'number' && Number.isFinite(rawRug.paidCost)
                  ? Math.max(0, rawRug.paidCost)
                  : 0;
              rugs[tileKey] = { paidCost: rugPaid };
            }
          }
        }

        buildings[lotId] = { lotId, kind, roofColor, name, paidCost, wallStyle, floorStyle, interior, rugs };
      }
    }

    const exteriorProps: Record<string, PlacedExteriorProp> = {};
    if (isPlainObject(parsed.exteriorProps)) {
      for (const [tileKey, rawProp] of Object.entries(parsed.exteriorProps)) {
        const coords = parseTileKey(tileKey, TOWN_W, TOWN_H, 0);
        if (!coords || isLotTile(coords.x, coords.y)) continue;
        if (isPlainObject(rawProp) && VALID_EXTERIOR_IDS.has(rawProp.id as ExteriorPropId)) {
          const propPaid =
            typeof rawProp.paidCost === 'number' && Number.isFinite(rawProp.paidCost)
              ? Math.max(0, rawProp.paidCost)
              : 0;
          exteriorProps[tileKey] = { id: rawProp.id as ExteriorPropId, paidCost: propPaid };
        }
      }
    }

    const goldEarned =
      typeof parsed.goldEarned === 'number' && Number.isFinite(parsed.goldEarned)
        ? Math.max(0, parsed.goldEarned)
        : 0;
    const goldSpent =
      typeof parsed.goldSpent === 'number' && Number.isFinite(parsed.goldSpent)
        ? Math.max(0, parsed.goldSpent)
        : 0;

    return { buildings, exteriorProps, goldEarned, goldSpent };
  } catch {
    return createDefaultTownState();
  }
}

function loadDailyCitadel(todayKey: string): DailyCitadelState {
  if (typeof window === 'undefined') return { orbs: [], duelsWon: 0 };
  try {
    const raw = window.localStorage.getItem(`axiom.citadel.${todayKey}`);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (isPlainObject(parsed)) {
        const orbs = Array.isArray(parsed.orbs)
          ? Array.from(new Set(parsed.orbs.filter((id): id is string => typeof id === 'string' && VALID_ORB_IDS.has(id))))
          : [];
        const duelsWon =
          typeof parsed.duelsWon === 'number' && Number.isFinite(parsed.duelsWon)
            ? Math.max(0, Math.floor(parsed.duelsWon))
            : 0;
        return { orbs, duelsWon };
      }
    }
  } catch {
    // ignore
  }
  return { orbs: [], duelsWon: 0 };
}

function dispatchTownEvent(detail: TownActivityDetail) {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new CustomEvent(TOWN_ACTIVITY_EVENT, { detail }));
  } catch {
    // ignore
  }
}

export const AxiomRpgWorld: React.FC<AxiomRpgWorldProps> = ({
  progress,
  preferences,
  onNavigate,
  onOpenVisualizer,
  onAwardXp,
}) => {
  const todayIso = getTodayIsoDate();

  // Persistent Town & Daily State
  const [town, setTown] = useState<TownSaveState>(() => createDefaultTownState());
  const [undoSnapshot, setUndoSnapshot] = useState<TownSaveState | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [collectedOrbs, setCollectedOrbs] = useState<string[]>([]);
  const [duelsWonCount, setDuelsWonCount] = useState(0);
  const [heroClass, setHeroClass] = useState<HeroClassId>('knight');

  // Navigation & Mode State
  const [worldMode, setWorldMode] = useState<WorldMode>('explore');
  const [activeLotId, setActiveLotId] = useState<string>('lot-nw');
  const [insideLotId, setInsideLotId] = useState<string | null>(null);
  const [interiorMode, setInteriorMode] = useState<InteriorMode>('decorate');

  // Decorator Brushes & Hover Ghost Preview
  const [selectedExteriorTool, setSelectedExteriorTool] = useState<ExteriorPropId | 'erase'>('oak-tree');
  const [selectedInteriorTool, setSelectedInteriorTool] = useState<InteriorItemId | 'erase'>('code-desk');
  const [hoveredTile, setHoveredTile] = useState<{ x: number; y: number } | null>(null);

  // Hero Avatar Coordinates
  const [pos, setPos] = useState<{ x: number; y: number }>({ x: 4, y: 3 });
  const posRef = useRef(pos);
  posRef.current = pos;

  const [roomPos, setRoomPos] = useState<{ x: number; y: number }>({ x: 3, y: 3 });
  const roomPosRef = useRef(roomPos);
  roomPosRef.current = roomPos;

  // Villager Liveliness State (Separate Timer Refs — Zero Mood Collision!)
  const [adaStep, setAdaStep] = useState(0);
  const [adaFacingLeft, setAdaFacingLeft] = useState(false);
  const [adaMood, setAdaMood] = useState<HeroMood>('idle');
  const [smithyMood, setSmithyMood] = useState<HeroMood>('idle');
  const [pipMood, setPipMood] = useState<HeroMood>('idle');

  const [facingLeft, setFacingLeft] = useState(false);
  const [heroMood, setHeroMood] = useState<HeroMood>('idle');
  const [floatingLoot, setFloatingLoot] = useState<FloatingLootState | null>(null);
  const [statusMessage, setStatusMessage] = useState(
    'Welcome to Axiom Town! Walk Byte, build cottages and forges, decorate outside, or enter any house.'
  );
  const [srAnnouncement, setSrAnnouncement] = useState('Byte is standing in Axiom Town square at tile 4, 3.');

  // Arena Boss Duel State
  const [duelOpen, setDuelOpen] = useState(false);
  const [duelIdx, setDuelIdx] = useState(0);
  const [duelStatus, setDuelStatus] = useState<'idle' | 'won-xp' | 'won-practice' | 'wrong'>('idle');

  const stageRef = useRef<HTMLDivElement | null>(null);
  const moodTimerRef = useRef<number | null>(null);
  const pipTimerRef = useRef<number | null>(null);
  const smithyTimerRef = useRef<number | null>(null);
  const adaTimerRef = useRef<number | null>(null);
  const lootTimerRef = useRef<number | null>(null);
  const townRef = useRef(town);
  townRef.current = town;

  const rank = getMasteryRank(progress.xp);
  const heroLevel = Math.max(1, Math.floor(progress.xp / 100) + 1);
  const statInt = 10 + progress.completedLessonIds.length * 4;
  const statStr = 10 + progress.solvedProblemIds.length * 5;
  const statAgi = 10 + progress.exploredVisualizers.length * 3;

  // Ironclad Coding-XP-to-Gold Economy
  const codingGoldBonus = Math.floor(progress.xp / 5);
  const currentGold = Math.max(0, BASE_STARTING_GOLD + codingGoldBonus + town.goldEarned - town.goldSpent);

  const activeLot = TOWN_LOTS.find((l) => l.id === activeLotId) ?? TOWN_LOTS[0];
  const activeLotBuilding = town.buildings[activeLot.id];
  const insideBuilding = insideLotId ? town.buildings[insideLotId] : null;
  const insideLot = insideLotId ? TOWN_LOTS.find((l) => l.id === insideLotId) : null;
  const builtCount = Object.keys(town.buildings).length;
  const exteriorCount = Object.keys(town.exteriorProps).length;
  const adaTile = ADA_PATROL_PATH[adaStep % ADA_PATROL_PATH.length];

  const [isDarkTheme, setIsDarkTheme] = useState(false);

  useEffect(() => {
    const syncTheme = () => {
      const t = document.documentElement.dataset.theme;
      setIsDarkTheme(t === 'dark' || t === 'hc-dark');
    };
    syncTheme();
    const obs = new MutationObserver(syncTheme);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    setTown(loadTownState());
    const daily = loadDailyCitadel(todayIso);
    setCollectedOrbs(daily.orbs);
    setDuelsWonCount(daily.duelsWon);
    setHeroClass(loadSavedHeroClass());
    setHydrated(true);

    const onClassChange = (e: Event) => {
      const detail = (e as CustomEvent<unknown>).detail;
      if (isHeroClassId(detail)) setHeroClass(detail);
    };
    window.addEventListener(BYTE_CLASS_EVENT, onClassChange);
    return () => window.removeEventListener(BYTE_CLASS_EVENT, onClassChange);
  }, [todayIso]);

  // Obstacle-aware, no-moonwalking villager patrol for Tinkerer Ada (respects prefers-reduced-motion)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => {
      setAdaStep((prevStep) => {
        const nextStep = (prevStep + 1) % ADA_PATROL_PATH.length;
        const prevTile = ADA_PATROL_PATH[prevStep % ADA_PATROL_PATH.length];
        const nextTile = ADA_PATROL_PATH[nextStep];
        // Skip stepping onto Byte or a non-walkable prop
        const blockedByByte = posRef.current.x === nextTile.x && posRef.current.y === nextTile.y;
        const propHere = townRef.current.exteriorProps[`${nextTile.x},${nextTile.y}`];
        const propMeta = propHere ? EXTERIOR_CATALOG.find((p) => p.id === propHere.id) : null;
        if (blockedByByte || (propMeta && !propMeta.walkable)) {
          return prevStep;
        }
        if (nextTile.x < prevTile.x) setAdaFacingLeft(true);
        else if (nextTile.x > prevTile.x) setAdaFacingLeft(false);
        setAdaMood('walk');
        if (adaTimerRef.current) window.clearTimeout(adaTimerRef.current);
        adaTimerRef.current = window.setTimeout(() => setAdaMood('idle'), 880);
        return nextStep;
      });
    }, 3800);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(TOWN_STORAGE_KEY, JSON.stringify(town));
    } catch {
      // ignore
    }
  }, [town, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        `axiom.citadel.${todayIso}`,
        JSON.stringify({ orbs: collectedOrbs, duelsWon: duelsWonCount })
      );
    } catch {
      // ignore
    }
  }, [collectedOrbs, duelsWonCount, hydrated, todayIso]);

  useEffect(() => {
    return () => {
      if (moodTimerRef.current) window.clearTimeout(moodTimerRef.current);
      if (pipTimerRef.current) window.clearTimeout(pipTimerRef.current);
      if (smithyTimerRef.current) window.clearTimeout(smithyTimerRef.current);
      if (adaTimerRef.current) window.clearTimeout(adaTimerRef.current);
      if (lootTimerRef.current) window.clearTimeout(lootTimerRef.current);
    };
  }, []);

  const flashMood = useCallback((nextMood: HeroMood, ms = 650) => {
    setHeroMood(nextMood);
    if (moodTimerRef.current) window.clearTimeout(moodTimerRef.current);
    moodTimerRef.current = window.setTimeout(() => setHeroMood('idle'), ms);
  }, []);

  const clearFloatingLoot = useCallback(() => {
    if (lootTimerRef.current) window.clearTimeout(lootTimerRef.current);
    lootTimerRef.current = null;
    setFloatingLoot(null);
  }, []);

  const triggerLoot = useCallback((x: number, y: number, text: string, scope: 'outdoor' | 'interior') => {
    if (lootTimerRef.current) window.clearTimeout(lootTimerRef.current);
    setFloatingLoot({ key: Date.now(), x, y, text, scope });
    lootTimerRef.current = window.setTimeout(() => {
      setFloatingLoot(null);
      lootTimerRef.current = null;
    }, 1250);
  }, []);

  const announce = useCallback((msg: string) => {
    setStatusMessage(msg);
    setSrAnnouncement(msg);
  }, []);

  const saveUndo = useCallback((snapshot: TownSaveState) => {
    setUndoSnapshot(snapshot);
    setConfirmReset(false);
  }, []);

  const handleUndo = () => {
    if (!undoSnapshot) return;
    setTown((prev) => ({
      ...undoSnapshot,
      goldEarned: Math.max(prev.goldEarned, undoSnapshot.goldEarned),
    }));
    setUndoSnapshot(null);
    clearFloatingLoot();
    announce('Undid last town edit (earned Gold preserved).');
    if (preferences.soundEffects === 'on') soundEngine.play('click');
  };

  // Collision helper for outdoor tiles
  const isOutdoorBlockedForWalk = useCallback(
    (nx: number, ny: number, customProps?: Record<string, PlacedExteriorProp>): string | null => {
      const lot = isLotTile(nx, ny);
      if (lot && town.buildings[lot.id]) {
        return `Bumped into ${town.buildings[lot.id].name}! Click it or press Enter to step inside.`;
      }
      if (nx === SMITHY_TILE.x && ny === SMITHY_TILE.y) {
        return 'Smithy Sparks stands ready for a Boss Duel!';
      }
      if (nx === PIP_TILE.x && ny === PIP_TILE.y) {
        return 'Elder Pip greets you from the cobblestone plaza!';
      }
      if (nx === adaTile.x && ny === adaTile.y) {
        return 'Tinkerer Ada waves from the cobblestone promenade!';
      }
      const propsMap = customProps ?? town.exteriorProps;
      const prop = propsMap[`${nx},${ny}`];
      if (prop) {
        const meta = EXTERIOR_CATALOG.find((p) => p.id === prop.id);
        if (meta && !meta.walkable) {
          return `Blocked by ${meta.label} at (${nx}, ${ny}).`;
        }
      }
      return null;
    },
    [adaTile.x, adaTile.y, town.buildings, town.exteriorProps]
  );

  // Safe open-tile search helpers (ensures Byte is NEVER nudged onto roofs, NPCs, or solid furniture)
  const findNearestOpenOutdoorTile = useCallback(
    (originX: number, originY: number, nextProps?: Record<string, PlacedExteriorProp>): { x: number; y: number } => {
      const candidates = [
        { x: originX, y: originY + 1 },
        { x: originX, y: originY - 1 },
        { x: originX - 1, y: originY },
        { x: originX + 1, y: originY },
        { x: 4, y: 3 },
        { x: 3, y: 3 },
        { x: 2, y: 3 },
      ];
      for (const c of candidates) {
        if (c.x >= 0 && c.x < TOWN_W && c.y >= 0 && c.y < TOWN_H && !isOutdoorBlockedForWalk(c.x, c.y, nextProps)) {
          return c;
        }
      }
      for (let y = 0; y < TOWN_H; y++) {
        for (let x = 0; x < TOWN_W; x++) {
          if (!isOutdoorBlockedForWalk(x, y, nextProps)) return { x, y };
        }
      }
      return { x: 4, y: 3 };
    },
    [isOutdoorBlockedForWalk]
  );

  const findNearestOpenIndoorTile = useCallback(
    (originX: number, originY: number, interiorMap: Record<string, PlacedInteriorItem>): { x: number; y: number } => {
      const candidates = [
        { x: originX, y: originY + 1 },
        { x: originX, y: originY - 1 },
        { x: originX - 1, y: originY },
        { x: originX + 1, y: originY },
        { x: 3, y: 3 },
        { x: 4, y: 3 },
      ];
      for (const c of candidates) {
        if (c.x >= 0 && c.x < ROOM_W && c.y >= 1 && c.y < ROOM_H && !interiorMap[`${c.x},${c.y}`]) {
          return c;
        }
      }
      for (let y = 1; y < ROOM_H; y++) {
        for (let x = 0; x < ROOM_W; x++) {
          if (!interiorMap[`${x},${y}`]) return { x, y };
        }
      }
      return { x: 3, y: 3 };
    },
    []
  );

  // Outdoor Movement & Rune Collection
  const moveOutdoorTo = useCallback(
    (nx: number, ny: number, ignoreCollision = false) => {
      const clampedX = Math.max(0, Math.min(TOWN_W - 1, nx));
      const clampedY = Math.max(0, Math.min(TOWN_H - 1, ny));
      const cur = posRef.current;
      if (clampedX < cur.x) setFacingLeft(true);
      if (clampedX > cur.x) setFacingLeft(false);

      if (!ignoreCollision && worldMode === 'explore') {
        const blockMsg = isOutdoorBlockedForWalk(clampedX, clampedY);
        if (blockMsg) {
          announce(blockMsg);
          return;
        }
      }

      posRef.current = { x: clampedX, y: clampedY };
      setPos({ x: clampedX, y: clampedY });
      flashMood('walk', 420);
      if (preferences.soundEffects === 'on') soundEngine.play('click');

      const hitOrb = INITIAL_ORBS.find(
        (o) => o.x === clampedX && o.y === clampedY && !collectedOrbs.includes(o.id)
      );
      if (hitOrb) {
        setCollectedOrbs((prev) => (prev.includes(hitOrb.id) ? prev : [...prev, hitOrb.id]));
        setTown((prev) => ({ ...prev, goldEarned: prev.goldEarned + 10 }));
        flashMood('happy', 850);
        triggerLoot(clampedX, clampedY, '+5 XP · +10g', 'outdoor');
        const msg = `Collected ${hitOrb.glyph} (${hitOrb.label}) for +5 XP and +10 Gold!`;
        announce(msg);
        dispatchTownEvent({ type: 'rune-collected', message: msg });
        if (preferences.soundEffects === 'on') soundEngine.play('correct');
        const rect = stageRef.current?.getBoundingClientRect();
        onAwardXp(
          5,
          rect ? rect.left + ((clampedX + 0.5) / TOWN_W) * rect.width : window.innerWidth / 2,
          rect ? rect.top + ((clampedY + 0.5) / TOWN_H) * rect.height : window.innerHeight / 2
        );
        return;
      }

      const nearLot = TOWN_LOTS.find(
        (l) => clampedX >= l.x - 1 && clampedX <= l.x + 2 && clampedY >= l.y - 1 && clampedY <= l.y + 2
      );
      if (nearLot) {
        setActiveLotId(nearLot.id);
        const b = town.buildings[nearLot.id];
        setSrAnnouncement(
          b
            ? `Byte walked beside ${b.name} at tile ${clampedX}, ${clampedY}.`
            : `Byte walked beside open plot ${nearLot.defaultName} at tile ${clampedX}, ${clampedY}.`
        );
      } else {
        setSrAnnouncement(`Byte moved to outdoor tile ${clampedX}, ${clampedY}.`);
      }
    },
    [
      collectedOrbs,
      flashMood,
      isOutdoorBlockedForWalk,
      onAwardXp,
      preferences.soundEffects,
      town.buildings,
      triggerLoot,
      worldMode,
      announce,
    ]
  );

  // Indoor Movement with Cozy Furniture Interactions & Solid Collision
  const moveIndoorTo = useCallback(
    (nx: number, ny: number, allowCursorAnywhere = false) => {
      const clampedX = Math.max(0, Math.min(ROOM_W - 1, nx));
      const clampedY = Math.max(1, Math.min(ROOM_H - 1, ny));
      const cur = roomPosRef.current;
      if (clampedX < cur.x) setFacingLeft(true);
      if (clampedX > cur.x) setFacingLeft(false);

      if (insideBuilding && !allowCursorAnywhere) {
        const hitItem = insideBuilding.interior[`${clampedX},${clampedY}`];
        if (hitItem) {
          const spec = INTERIOR_CATALOG.find((i) => i.id === hitItem.id);
          flashMood('happy', 650);
          announce(spec ? spec.flavor : `Examining ${hitItem.id}.`);
          return;
        }
      }

      roomPosRef.current = { x: clampedX, y: clampedY };
      setRoomPos({ x: clampedX, y: clampedY });
      flashMood('walk', 380);
      if (preferences.soundEffects === 'on') soundEngine.play('click');

      if (insideBuilding) {
        if (clampedX === 3 && clampedY === ROOM_H - 1) {
          announce('Standing on the welcome doormat. Press Enter or click "Exit to Town" to step outside.');
        } else if (insideBuilding.rugs[`${clampedX},${clampedY}`]) {
          setSrAnnouncement(`Byte stepped onto the woven rug at tile ${clampedX}, ${clampedY}.`);
        } else {
          setSrAnnouncement(`Byte moved inside ${insideBuilding.name} to tile ${clampedX}, ${clampedY}.`);
        }
      }
    },
    [flashMood, insideBuilding, preferences.soundEffects, announce]
  );

  const moveBy = useCallback(
    (dx: number, dy: number) => {
      if (insideLotId) {
        const cur = roomPosRef.current;
        moveIndoorTo(cur.x + dx, cur.y + dy, interiorMode === 'decorate');
      } else {
        const cur = posRef.current;
        moveOutdoorTo(cur.x + dx, cur.y + dy, worldMode === 'decorate');
      }
    },
    [insideLotId, interiorMode, moveIndoorTo, moveOutdoorTo, worldMode]
  );

  const enterInterior = useCallback(
    (lotId: string) => {
      const b = town.buildings[lotId];
      if (!b) return;
      clearFloatingLoot();
      setHoveredTile(null);
      setActiveLotId(lotId);
      setInsideLotId(lotId);
      setInteriorMode('decorate');
      roomPosRef.current = { x: 3, y: 3 };
      setRoomPos({ x: 3, y: 3 });
      setDuelOpen(false);
      flashMood('happy', 700);
      const msg = `Entered ${b.name}! Click or press Space/Enter on floor tiles to place furniture.`;
      announce(msg);
      dispatchTownEvent({ type: 'interior-entered', message: `Stepped inside ${b.name}!` });
      if (preferences.soundEffects === 'on') soundEngine.play('correct');
    },
    [announce, clearFloatingLoot, flashMood, preferences.soundEffects, town.buildings]
  );

  const exitInterior = useCallback(() => {
    clearFloatingLoot();
    setHoveredTile(null);
    setInsideLotId(null);
    announce('Stepped back outside into Axiom Town.');
    if (preferences.soundEffects === 'on') soundEngine.play('click');
  }, [announce, clearFloatingLoot, preferences.soundEffects]);

  // Building Construction (Zero Infinite-Money Glitch: starter items carry paidCost: 0)
  const handleConstructBuilding = (lot: TownLot, kind: BuildingKind, roofColor: RoofColorId = 'crimson') => {
    const existing = town.buildings[lot.id];
    if (existing?.kind === kind) return;

    const spec = BUILDING_CATALOG.find((b) => b.kind === kind) ?? BUILDING_CATALOG[0];
    const existingPaid = existing ? existing.paidCost : 0;
    const netCost = spec.cost - existingPaid;

    if (netCost > currentGold) {
      announce(`Need ${netCost}g to build ${spec.label} (you have ${currentGold}g). Collect runes or solve drills!`);
      return;
    }

    saveUndo(town);
    setTown((prev) => ({
      ...prev,
      goldSpent: Math.max(0, prev.goldSpent + netCost),
      buildings: {
        ...prev.buildings,
        [lot.id]: {
          lotId: lot.id,
          kind,
          roofColor: existing?.roofColor ?? roofColor,
          name: existing ? existing.name : spec.label,
          paidCost: spec.cost,
          wallStyle: existing?.wallStyle ?? 'timber',
          floorStyle: existing?.floorStyle ?? 'oak',
          interior: existing?.interior ?? {
            '1,1': { id: 'code-desk', paidCost: 0 },
            '6,1': { id: 'bookshelf', paidCost: 0 },
          },
          rugs: existing?.rugs ?? {
            '3,2': { paidCost: 0 },
          },
        },
      },
    }));

    // If Byte was standing on the plot footprint, nudge Byte cleanly to the front door
    if (isLotTile(posRef.current.x, posRef.current.y)?.id === lot.id) {
      posRef.current = { x: lot.doorX, y: lot.doorY };
      setPos({ x: lot.doorX, y: lot.doorY });
    }

    flashMood('cast', 900);
    triggerLoot(lot.x, lot.y, `Built ${spec.label}!`, 'outdoor');
    const msg = `Constructed ${spec.label}! Click "Enter Interior" to customize its rooms.`;
    announce(msg);
    dispatchTownEvent({ type: 'house-built', message: `Built ${spec.label} in Axiom Town!` });
    if (preferences.soundEffects === 'on') soundEngine.play('correct');
  };

  const handleRecolorRoof = (lotId: string, roofColor: RoofColorId) => {
    saveUndo(town);
    setTown((prev) => {
      const target = prev.buildings[lotId];
      if (!target) return prev;
      return {
        ...prev,
        buildings: {
          ...prev.buildings,
          [lotId]: { ...target, roofColor },
        },
      };
    });
    flashMood('happy', 600);
    announce(`Painted roof ${ROOF_PALETTES[roofColor].label}!`);
    if (preferences.soundEffects === 'on') soundEngine.play('click');
  };

  const handleDemolishBuilding = (lotId: string) => {
    const target = town.buildings[lotId];
    if (!target) return;
    const furnitureRefund = Object.values(target.interior).reduce((s, item) => s + item.paidCost, 0);
    const rugRefund = Object.values(target.rugs).reduce((s, r) => s + r.paidCost, 0);
    const totalRefund = target.paidCost + furnitureRefund + rugRefund;

    saveUndo(town);
    clearFloatingLoot();
    setTown((prev) => {
      const nextBuildings = { ...prev.buildings };
      delete nextBuildings[lotId];
      return {
        ...prev,
        goldSpent: Math.max(0, prev.goldSpent - totalRefund),
        buildings: nextBuildings,
      };
    });
    if (insideLotId === lotId) setInsideLotId(null);
    announce(
      totalRefund > 0
        ? `Cleared ${target.name} and refunded ${totalRefund}g to your treasury.`
        : `Cleared starter ${target.name}.`
    );
    if (preferences.soundEffects === 'on') soundEngine.play('click');
  };

  // Exterior Decoration Tile Interaction
  const canPlaceExteriorAt = useCallback(
    (tx: number, ty: number): string | null => {
      if (isLotTile(tx, ty)) return 'Cannot place exterior props on a building plot.';
      if (tx === SMITHY_TILE.x && ty === SMITHY_TILE.y) return 'Smithy Sparks is standing there!';
      if (tx === PIP_TILE.x && ty === PIP_TILE.y) return 'Elder Pip is standing there!';
      if (ADA_PATROL_PATH.some((p) => p.x === tx && p.y === ty)) {
        return 'Keep Tinkerer Ada\'s cobblestone promenade clear!';
      }
      if (
        INITIAL_ORBS.some(
          (o) => o.x === tx && o.y === ty && !collectedOrbs.includes(o.id)
        )
      ) {
        return 'Collect the Syntax Rune on this tile first!';
      }
      return null;
    },
    [collectedOrbs]
  );

  const handleOutdoorTileClick = useCallback(
    (tx: number, ty: number) => {
      if (worldMode === 'explore') {
        moveOutdoorTo(tx, ty);
        return;
      }

      const hitLot = isLotTile(tx, ty);
      if (worldMode === 'build') {
        if (hitLot) {
          setActiveLotId(hitLot.id);
          announce(`Selected plot: ${town.buildings[hitLot.id]?.name ?? hitLot.defaultName}. Choose a blueprint below.`);
        } else {
          announce('Click one of the 4 marked Town Plots to build, recolor, or upgrade a house.');
        }
        return;
      }

      // Decorate Exterior mode
      const blockedReason = canPlaceExteriorAt(tx, ty);
      if (blockedReason) {
        announce(blockedReason);
        return;
      }

      const key = `${tx},${ty}`;
      const existing = town.exteriorProps[key];

      if (selectedExteriorTool === 'erase') {
        if (!existing) {
          announce('That tile is already empty.');
          return;
        }
        saveUndo(town);
        setTown((prev) => {
          const nextProps = { ...prev.exteriorProps };
          delete nextProps[key];
          return { ...prev, goldSpent: Math.max(0, prev.goldSpent - existing.paidCost), exteriorProps: nextProps };
        });
        triggerLoot(tx, ty, existing.paidCost > 0 ? `+${existing.paidCost}g` : 'Removed', 'outdoor');
        announce(
          existing.paidCost > 0
            ? `Removed exterior prop and refunded +${existing.paidCost}g.`
            : 'Removed starter exterior prop.'
        );
        if (preferences.soundEffects === 'on') soundEngine.play('click');
        return;
      }

      const item = EXTERIOR_CATALOG.find((p) => p.id === selectedExteriorTool);
      if (!item) return;

      if (existing?.id === item.id) {
        saveUndo(town);
        setTown((prev) => {
          const nextProps = { ...prev.exteriorProps };
          delete nextProps[key];
          return { ...prev, goldSpent: Math.max(0, prev.goldSpent - existing.paidCost), exteriorProps: nextProps };
        });
        triggerLoot(tx, ty, existing.paidCost > 0 ? `+${existing.paidCost}g` : 'Removed', 'outdoor');
        announce(`Picked up ${item.label}${existing.paidCost > 0 ? ` (+${existing.paidCost}g refunded)` : ''}.`);
        if (preferences.soundEffects === 'on') soundEngine.play('click');
        return;
      }

      const oldRefund = existing ? existing.paidCost : 0;
      const netCost = item.cost - oldRefund;
      if (netCost > currentGold) {
        announce(`Need ${netCost}g for ${item.label} (you have ${currentGold}g).`);
        return;
      }

      saveUndo(town);
      const nextProps: Record<string, PlacedExteriorProp> = {
        ...town.exteriorProps,
        [key]: { id: item.id, paidCost: item.cost },
      };
      setTown((prev) => ({
        ...prev,
        goldSpent: Math.max(0, prev.goldSpent + netCost),
        exteriorProps: { ...prev.exteriorProps, [key]: { id: item.id, paidCost: item.cost } },
      }));
      // Safely nudge Byte to the nearest genuinely open walkable tile
      if (!item.walkable && posRef.current.x === tx && posRef.current.y === ty) {
        const safe = findNearestOpenOutdoorTile(tx, ty, nextProps);
        posRef.current = safe;
        setPos(safe);
      }
      flashMood('happy', 600);
      triggerLoot(tx, ty, item.label, 'outdoor');
      announce(`Placed ${item.label} at (${tx}, ${ty})!`);
      if (preferences.soundEffects === 'on') soundEngine.play('xpTick');
    },
    [
      announce,
      canPlaceExteriorAt,
      currentGold,
      flashMood,
      moveOutdoorTo,
      preferences.soundEffects,
      saveUndo,
      selectedExteriorTool,
      town,
      triggerLoot,
      worldMode,
    ]
  );

  // Interior Tile Interaction (Supports Separate Rug Layer + Always-Working EXIT Doormat!)
  const handleInteriorTileClick = useCallback(
    (rx: number, ry: number) => {
      if (!insideLotId || !insideBuilding) return;
      if (ry === 0) {
        announce('Top row is the wall! Choose a Wall Style below or click a floorboard tile.');
        return;
      }

      // Clicking the green EXIT doormat ALWAYS exits cleanly even in Decorate mode!
      if (rx === 3 && ry === ROOM_H - 1) {
        exitInterior();
        return;
      }

      if (interiorMode === 'walk') {
        moveIndoorTo(rx, ry, false);
        return;
      }

      const key = `${rx},${ry}`;
      const existingItem = insideBuilding.interior[key];
      const existingRug = insideBuilding.rugs[key];

      if (selectedInteriorTool === 'erase') {
        if (!existingItem && !existingRug) {
          announce('That floor tile is already clear.');
          return;
        }
        saveUndo(town);
        // Remove furniture first if present, else remove rug
        if (existingItem) {
          setTown((prev) => {
            const b = prev.buildings[insideLotId];
            if (!b) return prev;
            const nextInterior = { ...b.interior };
            delete nextInterior[key];
            return {
              ...prev,
              goldSpent: Math.max(0, prev.goldSpent - existingItem.paidCost),
              buildings: { ...prev.buildings, [insideLotId]: { ...b, interior: nextInterior } },
            };
          });
          triggerLoot(rx, ry, existingItem.paidCost > 0 ? `+${existingItem.paidCost}g` : 'Removed', 'interior');
          announce(`Removed furniture${existingItem.paidCost > 0 ? ` (+${existingItem.paidCost}g refunded)` : ''}.`);
        } else if (existingRug) {
          setTown((prev) => {
            const b = prev.buildings[insideLotId];
            if (!b) return prev;
            const nextRugs = { ...b.rugs };
            delete nextRugs[key];
            return {
              ...prev,
              goldSpent: Math.max(0, prev.goldSpent - existingRug.paidCost),
              buildings: { ...prev.buildings, [insideLotId]: { ...b, rugs: nextRugs } },
            };
          });
          triggerLoot(rx, ry, existingRug.paidCost > 0 ? `+${existingRug.paidCost}g` : 'Removed', 'interior');
          announce(`Removed rug${existingRug.paidCost > 0 ? ` (+${existingRug.paidCost}g refunded)` : ''}.`);
        }
        if (preferences.soundEffects === 'on') soundEngine.play('click');
        return;
      }

      const item = INTERIOR_CATALOG.find((i) => i.id === selectedInteriorTool);
      if (!item) return;

      // Dedicated Rug Under-Layer! Never overwrites furniture!
      if (item.id === 'woven-rug') {
        if (existingRug) {
          saveUndo(town);
          setTown((prev) => {
            const b = prev.buildings[insideLotId];
            if (!b) return prev;
            const nextRugs = { ...b.rugs };
            delete nextRugs[key];
            return {
              ...prev,
              goldSpent: Math.max(0, prev.goldSpent - existingRug.paidCost),
              buildings: { ...prev.buildings, [insideLotId]: { ...b, rugs: nextRugs } },
            };
          });
          triggerLoot(rx, ry, existingRug.paidCost > 0 ? `+${existingRug.paidCost}g` : 'Removed', 'interior');
          announce(`Picked up Woven Rug${existingRug.paidCost > 0 ? ` (+${existingRug.paidCost}g refunded)` : ''}.`);
          if (preferences.soundEffects === 'on') soundEngine.play('click');
          return;
        }
        if (item.cost > currentGold) {
          announce(`Need ${item.cost}g for Woven Rug (you have ${currentGold}g).`);
          return;
        }
        saveUndo(town);
        setTown((prev) => {
          const b = prev.buildings[insideLotId];
          if (!b) return prev;
          return {
            ...prev,
            goldSpent: Math.max(0, prev.goldSpent + item.cost),
            buildings: {
              ...prev.buildings,
              [insideLotId]: { ...b, rugs: { ...b.rugs, [key]: { paidCost: item.cost } } },
            },
          };
        });
        flashMood('happy', 600);
        triggerLoot(rx, ry, 'Woven Rug', 'interior');
        announce(`Laid Woven Rug at (${rx}, ${ry})! You can walk and place furniture right on top.`);
        if (preferences.soundEffects === 'on') soundEngine.play('xpTick');
        return;
      }

      // Furniture Layer (Sits cleanly on top of any Woven Rug!)
      if (existingItem?.id === item.id) {
        saveUndo(town);
        setTown((prev) => {
          const b = prev.buildings[insideLotId];
          if (!b) return prev;
          const nextInterior = { ...b.interior };
          delete nextInterior[key];
          return {
            ...prev,
            goldSpent: Math.max(0, prev.goldSpent - existingItem.paidCost),
            buildings: { ...prev.buildings, [insideLotId]: { ...b, interior: nextInterior } },
          };
        });
        triggerLoot(rx, ry, existingItem.paidCost > 0 ? `+${existingItem.paidCost}g` : 'Removed', 'interior');
        announce(`Picked up ${item.label}${existingItem.paidCost > 0 ? ` (+${existingItem.paidCost}g refunded)` : ''}.`);
        if (preferences.soundEffects === 'on') soundEngine.play('click');
        return;
      }

      const oldRefund = existingItem ? existingItem.paidCost : 0;
      const netCost = item.cost - oldRefund;
      if (netCost > currentGold) {
        announce(`Need ${netCost}g for ${item.label} (you have ${currentGold}g).`);
        return;
      }

      saveUndo(town);
      const nextInteriorMap: Record<string, PlacedInteriorItem> = {
        ...insideBuilding.interior,
        [key]: { id: item.id, paidCost: item.cost },
      };
      setTown((prev) => {
        const b = prev.buildings[insideLotId];
        if (!b) return prev;
        return {
          ...prev,
          goldSpent: Math.max(0, prev.goldSpent + netCost),
          buildings: {
            ...prev.buildings,
            [insideLotId]: {
              ...b,
              interior: { ...b.interior, [key]: { id: item.id, paidCost: item.cost } },
            },
          },
        };
      });
      // Safely nudge Byte to nearest open floor tile if solid furniture was placed on Byte's tile
      if (roomPosRef.current.x === rx && roomPosRef.current.y === ry) {
        const safe = findNearestOpenIndoorTile(rx, ry, nextInteriorMap);
        roomPosRef.current = safe;
        setRoomPos(safe);
      }
      flashMood('happy', 600);
      triggerLoot(rx, ry, item.label, 'interior');
      announce(`Placed ${item.label} inside ${insideBuilding.name}!`);
      if (preferences.soundEffects === 'on') soundEngine.play('xpTick');
    },
    [
      announce,
      currentGold,
      exitInterior,
      flashMood,
      insideBuilding,
      insideLotId,
      interiorMode,
      moveIndoorTo,
      preferences.soundEffects,
      saveUndo,
      selectedInteriorTool,
      town,
      triggerLoot,
    ]
  );

  // Full WCAG 2.1.1 Keyboard Stage Controller (WASD/Arrows + Space/Enter Decorating + Escape Exit)
  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const key = e.key.toLowerCase();
    if (key === 'arrowup' || key === 'w') {
      e.preventDefault();
      moveBy(0, -1);
    } else if (key === 'arrowdown' || key === 's') {
      e.preventDefault();
      moveBy(0, 1);
    } else if (key === 'arrowleft' || key === 'a') {
      e.preventDefault();
      moveBy(-1, 0);
    } else if (key === 'arrowright' || key === 'd') {
      e.preventDefault();
      moveBy(1, 0);
    } else if (key === 'escape' && insideLotId) {
      e.preventDefault();
      exitInterior();
    } else if ((key === 'enter' || key === ' ') && e.target === e.currentTarget) {
      e.preventDefault();
      if (insideLotId && insideBuilding) {
        if (interiorMode === 'decorate') {
          handleInteriorTileClick(roomPosRef.current.x, roomPosRef.current.y);
        } else if (roomPosRef.current.x === 3 && roomPosRef.current.y === ROOM_H - 1) {
          exitInterior();
        } else {
          const itemHere = insideBuilding.interior[`${roomPosRef.current.x},${roomPosRef.current.y}`];
          if (itemHere?.id === 'code-desk') {
            onNavigate('judge');
          } else {
            announce(`Standing on tile (${roomPosRef.current.x}, ${roomPosRef.current.y}). Press Escape or step on EXIT to leave.`);
          }
        }
      } else {
        if (worldMode === 'decorate') {
          handleOutdoorTileClick(posRef.current.x, posRef.current.y);
        } else if (worldMode === 'build') {
          const lotHere = isLotTile(posRef.current.x, posRef.current.y);
          if (lotHere) {
            setActiveLotId(lotHere.id);
            announce(`Selected plot ${town.buildings[lotHere.id]?.name ?? lotHere.defaultName}. Choose a blueprint below.`);
          } else {
            announce('Move onto a Town Plot or use the Plot buttons below to build.');
          }
        } else if (activeLotBuilding) {
          enterInterior(activeLot.id);
        }
      }
    }
  };

  const handleClearRoom = () => {
    if (!insideLotId || !insideBuilding) return;
    const furnRefund = Object.values(insideBuilding.interior).reduce((s, i) => s + i.paidCost, 0);
    const rugRefund = Object.values(insideBuilding.rugs).reduce((s, r) => s + r.paidCost, 0);
    const total = furnRefund + rugRefund;
    saveUndo(town);
    clearFloatingLoot();
    setTown((prev) => {
      const b = prev.buildings[insideLotId];
      if (!b) return prev;
      return {
        ...prev,
        goldSpent: Math.max(0, prev.goldSpent - total),
        buildings: {
          ...prev.buildings,
          [insideLotId]: { ...b, interior: {}, rugs: {} },
        },
      };
    });
    announce(
      total > 0
        ? `Cleared ${insideBuilding.name} room and refunded +${total}g!`
        : `Cleared all starter furniture in ${insideBuilding.name}.`
    );
    if (preferences.soundEffects === 'on') soundEngine.play('click');
  };

  const handleWallStyleChange = (wallStyle: WallStyleId) => {
    if (!insideLotId) return;
    setTown((prev) => {
      const b = prev.buildings[insideLotId];
      if (!b) return prev;
      return { ...prev, buildings: { ...prev.buildings, [insideLotId]: { ...b, wallStyle } } };
    });
    announce(`Switched walls to ${WALL_STYLES.find((w) => w.id === wallStyle)?.label ?? wallStyle}!`);
    if (preferences.soundEffects === 'on') soundEngine.play('click');
  };

  const handleFloorStyleChange = (floorStyle: FloorStyleId) => {
    if (!insideLotId) return;
    setTown((prev) => {
      const b = prev.buildings[insideLotId];
      if (!b) return prev;
      return { ...prev, buildings: { ...prev.buildings, [insideLotId]: { ...b, floorStyle } } };
    });
    announce(`Switched floor to ${FLOOR_STYLES.find((f) => f.id === floorStyle)?.label ?? floorStyle}!`);
    if (preferences.soundEffects === 'on') soundEngine.play('click');
  };

  const handleLaunchLinkedTool = (lot: TownLot) => {
    if (lot.linkedTab === 'visualizer') {
      onOpenVisualizer('quicksort');
    } else {
      onNavigate(lot.linkedTab);
    }
  };

  // Arena Boss Duel
  const encounter = DUELS[duelIdx % DUELS.length];
  const handleDuelAnswer = (idx: number, e: React.MouseEvent<HTMLButtonElement>) => {
    if (idx === encounter.correctIdx) {
      const earnedDailyXp = duelsWonCount < 3;
      const nextCount = duelsWonCount + 1;
      setDuelsWonCount(nextCount);
      setDuelStatus(earnedDailyXp ? 'won-xp' : 'won-practice');
      flashMood('cast', 1000);
      setSmithyMood('happy');
      if (smithyTimerRef.current) window.clearTimeout(smithyTimerRef.current);
      smithyTimerRef.current = window.setTimeout(() => setSmithyMood('idle'), 1100);
      if (preferences.soundEffects === 'on') soundEngine.play('fanfare');
      if (earnedDailyXp) {
        setTown((prev) => ({ ...prev, goldEarned: prev.goldEarned + 20 }));
        const rect = e.currentTarget.getBoundingClientRect();
        onAwardXp(15, rect.left + rect.width / 2, rect.top);
        const msg = `Victory! Bug defeated (+15 XP & +20g awarded, ${nextCount}/3 daily).`;
        announce(msg);
        dispatchTownEvent({ type: 'duel-won', message: `Won Boss Duel! +15 XP & +20g!` });
      } else {
        announce('Victory! Bug defeated (3/3 daily Arena bonus claimed, practice mode).');
      }
    } else {
      setDuelStatus('wrong');
      flashMood('oof', 650);
      setSmithyMood('oof');
      if (smithyTimerRef.current) window.clearTimeout(smithyTimerRef.current);
      smithyTimerRef.current = window.setTimeout(() => setSmithyMood('idle'), 700);
      if (preferences.soundEffects === 'on') soundEngine.play('wrong');
      announce('Missed strike! Rethink the complexity bound and strike again.');
    }
  };

  const selectWorldMode = (nextMode: WorldMode) => {
    setWorldMode(nextMode);
    setDuelOpen(false);
    setHoveredTile(null);
    // If leaving Decorate mode while Byte stood on a roof/prop, safely nudge Byte to nearest open tile
    if (nextMode !== 'decorate' && isOutdoorBlockedForWalk(posRef.current.x, posRef.current.y)) {
      const safe = findNearestOpenOutdoorTile(posRef.current.x, posRef.current.y);
      posRef.current = safe;
      setPos(safe);
    }
    if (preferences.soundEffects === 'on') soundEngine.play('click');
    announce(
      nextMode === 'explore'
        ? 'Explore mode: walk Byte, chat with villagers, collect runes, or enter any built house.'
        : nextMode === 'build'
        ? 'Build Town mode: click any of the 4 plots to construct or customize buildings.'
        : 'Decorate Exterior mode: pick a prop and click (or move Byte + press Space/Enter) on any tile!'
    );
  };

  const activeWallClass =
    WALL_STYLES.find((w) => w.id === (insideBuilding?.wallStyle ?? 'timber'))?.wallClass ??
    WALL_STYLES[0].wallClass;
  const activeFloorClass =
    FLOOR_STYLES.find((f) => f.id === (insideBuilding?.floorStyle ?? 'oak'))?.floorClass ??
    FLOOR_STYLES[0].floorClass;

  const insideFurnitureCount = insideBuilding ? Object.keys(insideBuilding.interior).length : 0;
  const insideRugCount = insideBuilding ? Object.keys(insideBuilding.rugs).length : 0;

  return (
    <section
      id="axiom-rpg-world"
      aria-labelledby="rpg-world-heading"
      className="space-y-4 anim-enter-lift"
    >
      {/* Accessible Live Status Region */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {srAnnouncement}
      </div>

      {/* Section Header + Storybook RPG Hero Stats & Gold Treasury */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="comic-ribbon">
              Stardew &times; Comic-RPG Town
            </span>
            <span className="font-mono text-[11px] text-[var(--ink-muted)]">
              Build cottages, decorate outside &amp; step indoors
            </span>
          </div>
          <h2 id="rpg-world-heading" className="type-h2 font-mono font-extrabold">
            <span className="syn-str">axiom_town</span>
            <span className="syn-op">.</span>
            <span className="syn-fn">build</span>
            <span className="syn-op">()</span>
          </h2>
          <p className="text-[length:var(--text-xs)] sm:text-[length:var(--text-sm)] text-[var(--ink-secondary)] prose-measure">
            <span className="syn-cmt">// </span>
            Your coding XP earns <strong className="text-[var(--status-warning-text)]">Town Gold</strong>. Construct buildings, place trees and lanterns outside, or enter any house to furnish its rooms.
          </p>
        </div>

        {/* Live RPG Character Sheet & Gold Counter */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] tabular-nums">
          <span className="comic-ribbon !px-3 !py-1.5 !text-[12px]">
            <Coins className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{currentGold}g</span>
          </span>
          <span className="px-2.5 py-1 rounded-[var(--radius-chip)] bg-[var(--accent-tint)] border-2 border-[var(--comic-ink)] text-[var(--accent-text)] font-bold">
            Lv.{heroLevel} {rank.title}
          </span>
          <span className="px-2.5 py-1 rounded-[var(--radius-chip)] bg-[var(--surface-card)] border-2 border-[var(--comic-ink)] text-[var(--ink-secondary)]">
            INT <strong className="text-[var(--status-success-text)]">{statInt}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-[var(--radius-chip)] bg-[var(--surface-card)] border-2 border-[var(--comic-ink)] text-[var(--ink-secondary)]">
            STR <strong className="text-[var(--accent-text)]">{statStr}</strong>
          </span>
          <span className="px-2.5 py-1 rounded-[var(--radius-chip)] bg-[var(--surface-card)] border-2 border-[var(--comic-ink)] text-[var(--ink-secondary)]">
            AGI <strong className="text-[var(--status-warning-text)]">{statAgi}</strong>
          </span>
        </div>
      </div>

      {/* Main Comic-RPG Town Container */}
      <div className="surface-elevated rounded-[var(--radius-outer)] overflow-hidden">
        {/* Top VS Code × RPG Mode Toolbar */}
        <div className="px-3 sm:px-4 py-2.5 bg-[var(--vscode-tabbar)] border-b-2 border-[var(--comic-ink)] flex flex-wrap items-center justify-between gap-2.5">
          {!insideLotId ? (
            <div
              role="tablist"
              aria-label="Axiom Town interaction mode"
              className="inline-flex items-center gap-1.5 flex-wrap"
            >
              {(
                [
                  { id: 'explore', label: 'Explore', icon: Compass },
                  { id: 'build', label: 'Build Town', icon: Hammer },
                  { id: 'decorate', label: 'Decorate Exterior', icon: Trees },
                ] as const
              ).map(({ id, label, icon: Icon }) => {
                const active = worldMode === id;
                return (
                  <button
                    key={id}
                    id={`town-tab-${id}`}
                    type="button"
                    role="tab"
                    tabIndex={active ? 0 : -1}
                    aria-selected={active}
                    aria-controls="axiom-town-tabpanel"
                    onKeyDown={(e) => handleTabListKeyDown(e, WORLD_MODES, worldMode, selectWorldMode)}
                    onClick={() => selectWorldMode(id)}
                    className={`min-h-[38px] px-3 rounded-[var(--radius-control)] border-2 font-mono text-[11px] font-extrabold inline-flex items-center gap-1.5 transition-transform active:translate-y-0.5 ${
                      active
                        ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] border-[var(--comic-ink)] shadow-[0_2px_0_0_var(--comic-ink)]'
                        : 'bg-[var(--surface-card)] text-[var(--ink-secondary)] border-[var(--border-subtle)] hover:border-[var(--comic-ink)]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={exitInterior}
                className="btn-secondary !min-h-[38px] !px-3 !py-1 !text-[11px]"
              >
                <DoorOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Exit to Town</span>
              </button>
              <div className="inline-flex items-center gap-1.5" role="group" aria-label="Interior mode">
                <button
                  type="button"
                  aria-pressed={interiorMode === 'decorate'}
                  onClick={() => setInteriorMode('decorate')}
                  className={`min-h-[38px] px-3 rounded-[var(--radius-control)] border-2 font-mono text-[11px] font-extrabold inline-flex items-center gap-1.5 ${
                    interiorMode === 'decorate'
                      ? 'bg-[var(--color-xp)] text-[var(--ink-on-warning)] border-[var(--comic-ink)]'
                      : 'bg-[var(--surface-card)] text-[var(--ink-secondary)] border-[var(--border-subtle)]'
                  }`}
                >
                  <Paintbrush className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Decorate Room</span>
                </button>
                <button
                  type="button"
                  aria-pressed={interiorMode === 'walk'}
                  onClick={() => {
                    setInteriorMode('walk');
                    if (insideBuilding && insideBuilding.interior[`${roomPosRef.current.x},${roomPosRef.current.y}`]) {
                      const safe = findNearestOpenIndoorTile(roomPosRef.current.x, roomPosRef.current.y, insideBuilding.interior);
                      roomPosRef.current = safe;
                      setRoomPos(safe);
                    }
                  }}
                  className={`min-h-[38px] px-3 rounded-[var(--radius-control)] border-2 font-mono text-[11px] font-extrabold inline-flex items-center gap-1.5 ${
                    interiorMode === 'walk'
                      ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] border-[var(--comic-ink)]'
                      : 'bg-[var(--surface-card)] text-[var(--ink-secondary)] border-[var(--border-subtle)]'
                  }`}
                >
                  <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Walk Inside</span>
                </button>
              </div>
            </div>
          )}

          {/* Contextual Counters (Outdoor vs Indoor Room) */}
          <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[var(--ink-secondary)] tabular-nums">
            {!insideLotId ? (
              <>
                <span>
                  Houses: <strong className="text-[var(--ink-primary)]">{builtCount}/4</strong>
                </span>
                <span aria-hidden="true">&middot;</span>
                <span>
                  Props: <strong className="text-[var(--status-success-text)]">{exteriorCount}</strong>
                </span>
                <span aria-hidden="true">&middot;</span>
                <span>
                  Runes: <strong className="text-[var(--status-warning-text)]">{collectedOrbs.length}/{INITIAL_ORBS.length}</strong>
                </span>
                <span aria-hidden="true">&middot;</span>
                <span>
                  Duels: <strong className="text-[var(--accent-text)]">{Math.min(duelsWonCount, 3)}/3</strong>
                </span>
              </>
            ) : (
              <>
                <span>
                  Furniture: <strong className="text-[var(--ink-primary)]">{insideFurnitureCount}</strong>
                </span>
                <span aria-hidden="true">&middot;</span>
                <span>
                  Rugs: <strong className="text-[var(--status-warning-text)]">{insideRugCount}</strong>
                </span>
                <span aria-hidden="true">&middot;</span>
                <span>
                  Floor: <strong className="text-[var(--accent-text)]">{FLOOR_STYLES.find((f) => f.id === insideBuilding?.floorStyle)?.label ?? 'Oak'}</strong>
                </span>
              </>
            )}
          </div>
        </div>

        {/* Mobile Horizontal Pan Hint (keeps 390px buildings & labels full-sized, zero 57px squashing!) */}
        <div className="sm:hidden px-3 py-1.5 bg-[var(--surface-well)] border-b border-[var(--border-subtle)] font-mono text-[10px] text-[var(--ink-muted)] flex items-center justify-between gap-3">
          <span>Swipe map sideways</span>
          <span>Tap tiles or D-Pad</span>
        </div>

        <div
          id="axiom-town-tabpanel"
          role="tabpanel"
          aria-labelledby={!insideLotId ? `town-tab-${worldMode}` : undefined}
          className="overflow-x-auto [scrollbar-width:thin]"
        >
          {/* ================================================================
              VIEW A: OUTDOOR STARDEW × COMIC-RPG TOWN OVERWORLD (12x7)
             ================================================================ */}
          {!insideLotId && (
            <div
              ref={stageRef}
              tabIndex={0}
              role="region"
              aria-label="Axiom Town interactive RPG overworld. Focus and use WASD or Arrow keys to move Byte; press Space or Enter to place or remove decorations in Decorate mode or enter the selected house in Explore mode."
              onKeyDown={handleStageKeyDown}
              onMouseLeave={() => setHoveredTile(null)}
              className="rpg-world-ground rpg-stage-focus relative w-full min-w-[640px] sm:min-w-0 min-h-[360px] sm:min-h-[420px] aspect-[12/7] max-h-[500px] select-none overflow-hidden focus:outline-none"
            >
              {/* Seamless Single-Origin L-Shaped Cobblestone Plaza (Zero T-Junction Seam!) */}
              <div
                aria-hidden="true"
                className="rpg-world-path pointer-events-none absolute inset-0"
                style={{
                  clipPath:
                    'polygon(0% 0%, 16.6667% 0%, 16.6667% 42.8571%, 66.6667% 42.8571%, 66.6667% 57.1429%, 16.6667% 57.1429%, 16.6667% 100%, 0% 100%)',
                }}
              />

              {/* Exact-Grid Winding Ochre Dirt Trail (Cols 8..9 = 66.6667%..83.3333%) */}
              <div
                aria-hidden="true"
                className="rpg-world-dirt pointer-events-none absolute top-0 bottom-0"
                style={{
                  left: '66.6667%',
                  width: '16.6667%',
                }}
              />

              {/* Rendered ABOVE Dirt Road (z-[5]): Organic Stone Curbing, Theme-Aware Stepping Stones & Scalloped Grass Overhangs */}
              <svg
                viewBox="0 0 1200 700"
                preserveAspectRatio="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 w-full h-full z-[5]"
              >
                {/* Cobble plaza outer ink curb (zero vertical cut at T-junction!) */}
                <path
                  d="M200 0 V300 H800 M800 400 H200 V700"
                  fill="none"
                  stroke="#1F172E"
                  strokeWidth="4"
                  strokeDasharray="18 5 10 4"
                  strokeOpacity="0.62"
                />
                {/* Organic scalloped grass tufts overhanging left (x=800, skipping junction y=300..400) & right (x=1000) dirt edges */}
                <g fill={isDarkTheme ? '#2F525A' : '#7EBE5F'} stroke="#1F172E" strokeWidth="2.4">
                  <path d="M800 0 C812 22 794 46 808 72 C796 98 814 126 802 156 C812 186 794 218 808 250 C796 274 806 290 800 300 L794 300 V0 Z" />
                  <path d="M800 400 C812 426 794 456 808 488 C796 520 814 554 802 588 C812 624 794 660 804 700 L794 700 V400 Z" />
                  <path d="M1000 0 C988 28 1006 58 992 92 C1004 128 986 164 998 202 C988 242 1006 282 992 324 C1004 366 986 410 998 456 C988 504 1006 552 992 602 C1004 648 992 676 1000 700 L1008 700 V0 Z" />
                </g>
                {/* Intact Theme-Aware Stepping Stones Bridging Cobble Plaza Into Dirt Road */}
                <rect x="786" y="312" width="26" height="16" rx="6" fill={isDarkTheme ? '#5A5075' : '#CFC7DA'} stroke="#1F172E" strokeWidth="2.6" />
                <rect x="794" y="342" width="28" height="18" rx="6" fill={isDarkTheme ? '#675C85' : '#DDD6E6'} stroke="#1F172E" strokeWidth="2.6" />
                <rect x="784" y="374" width="24" height="16" rx="6" fill={isDarkTheme ? '#52496B' : '#C6BDD2'} stroke="#1F172E" strokeWidth="2.6" />
              </svg>

              {/* Interactive 12x7 Tile Grid (Walk / Decorate / Hover Ghost Preview / Keyboard Cursor) */}
              <div
                className="absolute inset-0 grid z-10"
                style={{
                  gridTemplateColumns: `repeat(${TOWN_W}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${TOWN_H}, minmax(0, 1fr))`,
                }}
              >
                {Array.from({ length: TOWN_W * TOWN_H }).map((_, idx) => {
                  const tx = idx % TOWN_W;
                  const ty = Math.floor(idx / TOWN_W);
                  const key = `${tx},${ty}`;
                  const prop = town.exteriorProps[key];
                  const propMeta = prop ? EXTERIOR_CATALOG.find((p) => p.id === prop.id) : null;
                  const lotHere = isLotTile(tx, ty);
                  const isDecorating = worldMode === 'decorate';
                  const isHovered = hoveredTile?.x === tx && hoveredTile?.y === ty;
                  const isKbdTarget = isDecorating && pos.x === tx && pos.y === ty;
                  const blocked = isDecorating ? canPlaceExteriorAt(tx, ty) : null;
                  const previewMeta =
                    selectedExteriorTool !== 'erase'
                      ? EXTERIOR_CATALOG.find((p) => p.id === selectedExteriorTool)
                      : null;

                  return (
                    <button
                      key={key}
                      type="button"
                      tabIndex={-1}
                      aria-label={
                        propMeta
                          ? `Town tile ${tx}, ${ty} with ${propMeta.label}`
                          : `Town tile ${tx}, ${ty}`
                      }
                      onMouseEnter={() => setHoveredTile({ x: tx, y: ty })}
                      onClick={() => handleOutdoorTileClick(tx, ty)}
                      className={`relative flex items-center justify-center focus:outline-none transition-colors ${
                        isDecorating && !lotHere
                          ? blocked
                            ? 'hover:bg-[var(--color-danger)]/25 cursor-not-allowed'
                            : 'border border-dashed border-[var(--comic-ink)]/30 hover:bg-[var(--color-xp)]/20 cursor-crosshair'
                          : worldMode === 'explore'
                          ? 'hover:bg-white/10 cursor-pointer'
                          : 'cursor-default'
                      } ${isKbdTarget ? 'rpg-kbd-cursor z-20' : ''}`}
                    >
                      {prop && propMeta && (
                        <span className="pointer-events-none anim-prop-pop flex items-center justify-center -mt-2">
                          <ComicExteriorPropSvg id={prop.id} size={propMeta.size} />
                        </span>
                      )}

                      {/* Hover Ghost Preview in Decorate Exterior Mode */}
                      {isDecorating && isHovered && !lotHere && !blocked && (
                        <span className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center z-30">
                          {selectedExteriorTool === 'erase' ? (
                            prop && (
                              <span className="px-1.5 py-0.5 rounded-[var(--radius-chip)] bg-[var(--status-danger-fill)] text-[var(--ink-on-danger)] border border-[var(--comic-ink)] font-mono text-[10px] font-extrabold">
                                {prop.paidCost > 0 ? `+${prop.paidCost}g` : 'Remove'}
                              </span>
                            )
                          ) : (
                            previewMeta && (
                              <>
                                <span className="opacity-70 -mt-2">
                                  <ComicExteriorPropSvg id={previewMeta.id} size={previewMeta.size} />
                                </span>
                                <span className="absolute -bottom-1 px-1 py-0.5 rounded-[var(--radius-chip)] bg-[var(--color-xp)] text-[var(--ink-on-warning)] border border-[var(--comic-ink)] font-mono text-[10px] font-extrabold leading-none">
                                  {prop?.id === previewMeta.id
                                    ? prop.paidCost > 0
                                      ? `+${prop.paidCost}g`
                                      : 'Pick up'
                                    : `-${previewMeta.cost}g`}
                                </span>
                              </>
                            )
                          )}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* 4 Grand Buildable Town Lots (2x2 footprint filled ~90% with architectural buildings!) */}
              {TOWN_LOTS.map((lot) => {
                const built = town.buildings[lot.id];
                const isSelected = activeLotId === lot.id;
                return (
                  <button
                    key={lot.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveLotId(lot.id);
                      if (worldMode === 'explore') {
                        moveOutdoorTo(lot.doorX, lot.doorY, true);
                        if (built) {
                          announce(`Selected ${built.name}! Click "Enter Interior" to decorate inside or "${lot.linkedActionLabel}".`);
                        } else {
                          setWorldMode('build');
                          announce(`Open plot selected (${lot.roleLabel})! Pick a building blueprint below.`);
                        }
                      } else {
                        announce(
                          built
                            ? `Editing ${built.name}: rename, repaint roof, swap structure, or enter interior below.`
                            : `Ready to build on ${lot.defaultName} plot! Choose a blueprint below.`
                        );
                      }
                    }}
                    style={{
                      left: `${(lot.x / TOWN_W) * 100}%`,
                      top: `${(lot.y / TOWN_H) * 100}%`,
                      width: `${(2 / TOWN_W) * 100}%`,
                      height: `${(2 / TOWN_H) * 100}%`,
                    }}
                    aria-label={
                      built
                        ? `${built.name} (${built.kind}) - click to select or enter interior`
                        : `Empty build plot (${lot.roleLabel}) - click to construct a building`
                    }
                    className={`absolute z-20 p-1 flex flex-col items-center justify-end rounded-[var(--radius-card)] transition-transform hover:scale-[1.03] active:scale-[0.98] ${
                      isSelected ? 'rpg-lot-selected' : ''
                    }`}
                  >
                    {built ? (
                      <>
                        <div className="w-[92%] flex-1 flex items-end justify-center -mb-2">
                          <ComicBuildingSprite
                            kind={built.kind}
                            roofColor={built.roofColor}
                            size={132}
                            className="w-full h-auto max-h-[108px]"
                          />
                        </div>
                        <span className="relative z-10 max-w-full truncate px-2 py-0.5 rounded-[var(--radius-chip)] bg-[var(--surface-card)] border-2 border-[var(--comic-ink)] font-mono text-[10px] font-extrabold text-[var(--ink-primary)] shadow-[0_2px_0_0_var(--comic-ink)]">
                          {built.name}
                        </span>
                      </>
                    ) : (
                      <ComicEmptyLotSvg label={lot.roleLabel} costLabel="From 40g" />
                    )}
                  </button>
                );
              })}

              {/* Villager #1: Elder Pip (Crimson Mage Mentor on the Cobblestone Plaza!) */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  // Walk Byte onto clear cobblestone plaza directly above Pip (1, 3), never onto lantern (2, 4)!
                  moveOutdoorTo(PIP_TILE.x, PIP_TILE.y - 1, true);
                  setFacingLeft(false);
                  setPipMood('happy');
                  if (pipTimerRef.current) window.clearTimeout(pipTimerRef.current);
                  pipTimerRef.current = window.setTimeout(() => setPipMood('idle'), 1100);
                  if (preferences.soundEffects === 'on') soundEngine.play('correct');
                  announce(
                    `Elder Pip: "Splendid town! ${builtCount}/4 houses built, ${progress.completedLessonIds.length} lessons mastered, and ${progress.solvedProblemIds.length} drills solved!"`
                  );
                }}
                style={{
                  left: `${((PIP_TILE.x + 0.5) / TOWN_W) * 100}%`,
                  top: `${((PIP_TILE.y + 0.5) / TOWN_H) * 100}%`,
                  transform: 'translate(-50%, -62%)',
                }}
                aria-label="Talk to Elder Pip in the cobblestone plaza"
                className="absolute z-20 flex flex-col items-center group"
              >
                <ComicHeroSprite heroClass="mage" mood={pipMood} size={42} facingLeft={pos.x < PIP_TILE.x} />
                <span className="px-1.5 py-0.5 -mt-1 rounded-[var(--radius-chip)] bg-[var(--surface-card)] text-[var(--ink-primary)] border-2 border-[var(--comic-ink)] font-mono text-[10px] font-extrabold shadow-[0_2px_0_0_var(--comic-ink)] group-hover:scale-105 transition-transform">
                  Pip
                </span>
              </button>

              {/* Villager #2: Tinkerer Ada (Strolling Shadow Rogue Along the Open Cobble Promenade!) */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setAdaFacingLeft(pos.x < adaTile.x);
                  setAdaMood('happy');
                  if (adaTimerRef.current) window.clearTimeout(adaTimerRef.current);
                  adaTimerRef.current = window.setTimeout(() => setAdaMood('idle'), 1000);
                  if (preferences.soundEffects === 'on') soundEngine.play('click');
                  announce(
                    `Tinkerer Ada: "Tip: Switch to Decorate Room inside any cottage to lay Woven Rugs underneath your VS Code Desk!"`
                  );
                }}
                style={{
                  left: `${((adaTile.x + 0.5) / TOWN_W) * 100}%`,
                  top: `${((adaTile.y + 0.5) / TOWN_H) * 100}%`,
                  transform: 'translate(-50%, -64%)',
                  transition: 'left 880ms ease-in-out, top 880ms ease-in-out',
                }}
                aria-label="Talk to Tinkerer Ada strolling in Axiom Town"
                className="absolute z-20 flex flex-col items-center group"
              >
                <ComicHeroSprite heroClass="rogue" mood={adaMood} size={38} facingLeft={adaFacingLeft} />
                <span className="px-1.5 py-0.5 -mt-1 rounded-[var(--radius-chip)] bg-[var(--surface-card)] text-[var(--ink-primary)] border-2 border-[var(--comic-ink)] font-mono text-[10px] font-extrabold shadow-[0_2px_0_0_var(--comic-ink)]">
                  Ada
                </span>
              </button>

              {/* Villager #3: Smithy Sparks (Iron Paladin — Arena Boss Challenger on the Dirt Road!) */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  // Walk Byte onto clear open dirt road directly above Smithy (8, 4), never inside lot-se!
                  moveOutdoorTo(SMITHY_TILE.x, SMITHY_TILE.y - 1, true);
                  setFacingLeft(false);
                  setDuelOpen(true);
                  setDuelStatus('idle');
                  if (preferences.soundEffects === 'on') soundEngine.play('click');
                  announce('Smithy Sparks challenges you to a CS Boss Duel! Win for +15 XP & +20 Gold.');
                }}
                style={{
                  left: `${((SMITHY_TILE.x + 0.5) / TOWN_W) * 100}%`,
                  top: `${((SMITHY_TILE.y + 0.5) / TOWN_H) * 100}%`,
                  transform: 'translate(-50%, -62%)',
                }}
                aria-label="Challenge Smithy Sparks to a Quick CS Arena Boss Duel"
                title="Smithy Sparks - Click for Arena Boss Duel (+15 XP & +20g)"
                className="absolute z-20 flex flex-col items-center group"
              >
                <ComicHeroSprite
                  heroClass="paladin"
                  mood={smithyMood}
                  size={42}
                  facingLeft={pos.x <= SMITHY_TILE.x}
                />
                <span className="px-1.5 py-0.5 -mt-1 rounded-[var(--radius-chip)] bg-[var(--color-danger)] text-[var(--ink-on-danger)] border-2 border-[var(--comic-ink)] font-mono text-[10px] font-extrabold shadow-[0_2px_0_0_var(--comic-ink)] group-hover:scale-105 transition-transform">
                  Duel
                </span>
              </button>

              {/* Collectible Daily Syntax Runes (+5 XP & +10g) */}
              {INITIAL_ORBS.filter((o) => !collectedOrbs.includes(o.id)).map((orb) => (
                <button
                  key={orb.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    moveOutdoorTo(orb.x, orb.y, true);
                  }}
                  style={{
                    left: `${((orb.x + 0.5) / TOWN_W) * 100}%`,
                    top: `${((orb.y + 0.5) / TOWN_H) * 100}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  aria-label={`Collect ${orb.label} (${orb.glyph}) for +5 XP and +10 Gold`}
                  className="absolute z-20 min-w-[38px] min-h-[38px] px-2 rounded-full bg-[var(--color-xp)] text-[var(--ink-on-warning)] border-2 border-[var(--comic-ink)] shadow-[0_2px_0_0_var(--comic-ink)] font-mono text-[11px] font-extrabold flex items-center justify-center anim-orb-float hover:scale-110 transition-transform"
                >
                  {orb.glyph}
                </button>
              ))}

              {/* Playable Chibi Hero "Byte" (Synced With Global RPG Class!) */}
              <div
                aria-hidden="true"
                style={{
                  left: `${((pos.x + 0.5) / TOWN_W) * 100}%`,
                  top: `${((pos.y + 0.5) / TOWN_H) * 100}%`,
                  transform: 'translate(-50%, -62%)',
                  transition: 'left 240ms cubic-bezier(0.22, 1, 0.36, 1), top 240ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="pointer-events-none absolute z-30 flex flex-col items-center"
              >
                <ComicHeroSprite heroClass={heroClass} mood={heroMood} size={46} facingLeft={facingLeft} />
              </div>

              {/* Auto-Dismissing Scope-Tagged Outdoor Floating Loot */}
              {floatingLoot && floatingLoot.scope === 'outdoor' && (
                <div
                  key={floatingLoot.key}
                  aria-hidden="true"
                  style={{
                    left: `${((floatingLoot.x + 0.5) / TOWN_W) * 100}%`,
                    top: `${Math.max(14, ((floatingLoot.y + 0.2) / TOWN_H) * 100)}%`,
                  }}
                  className="pointer-events-none absolute z-40 px-2 py-0.5 rounded-[var(--radius-chip)] bg-[var(--color-xp)] text-[var(--ink-on-warning)] border-2 border-[var(--comic-ink)] font-mono text-[11px] font-extrabold shadow-[0_2px_0_0_var(--comic-ink)] anim-loot-float"
                >
                  {floatingLoot.text}
                </div>
              )}
            </div>
          )}

          {/* ================================================================
              VIEW B: BUILDING INTERIOR ROOM DECORATOR (8x5 Stardew Cabin!)
             ================================================================ */}
          {insideLotId && insideBuilding && (
            <div
              ref={stageRef}
              tabIndex={0}
              role="region"
              aria-label={`Inside ${insideBuilding.name}. Focus and use WASD or Arrow keys to move Byte; press Space or Enter to place or remove furniture in Decorate Room mode, or Escape to exit.`}
              onKeyDown={handleStageKeyDown}
              onMouseLeave={() => setHoveredTile(null)}
              className={`${activeFloorClass} rpg-stage-focus relative w-full min-w-[540px] sm:min-w-0 min-h-[320px] sm:min-h-[390px] aspect-[8/5] max-h-[460px] select-none overflow-hidden focus:outline-none`}
            >
              {/* Architectural Top Wall Band with Wainscoting, Framed Comic Windows & Cast Floor Shadow */}
              <div
                className={`absolute inset-x-0 top-0 h-[20%] ${activeWallClass} border-b-4 border-[var(--comic-ink)] flex items-center justify-around px-6 z-10`}
                style={{ boxShadow: '0 8px 0 0 rgba(20, 12, 34, 0.22)' }}
              >
                <ComicInteriorWindowSvg isDark={isDarkTheme} />
                <span className="comic-ribbon !text-[11px] truncate max-w-[200px]">
                  <Home className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{insideBuilding.name}</span>
                </span>
                <ComicInteriorWindowSvg isDark={isDarkTheme} />
              </div>

              {/* Dedicated z-15 Woven Rug Under-Layer (Always Beneath Furniture & Byte!) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 grid z-[15]"
                style={{
                  gridTemplateColumns: `repeat(${ROOM_W}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${ROOM_H}, minmax(0, 1fr))`,
                }}
              >
                {Array.from({ length: ROOM_W * ROOM_H }).map((_, idx) => {
                  const rx = idx % ROOM_W;
                  const ry = Math.floor(idx / ROOM_W);
                  const key = `${rx},${ry}`;
                  const hasRug = Boolean(insideBuilding.rugs[key]);
                  return (
                    <div key={key} className="flex items-center justify-center p-0.5">
                      {hasRug && (
                        <ComicInteriorItemSvg id="woven-rug" size={86} className="w-[96%] h-[88%]" />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Interactive 8x5 Indoor Room Furniture & Doormat Grid */}
              <div
                className="absolute inset-0 grid z-20"
                style={{
                  gridTemplateColumns: `repeat(${ROOM_W}, minmax(0, 1fr))`,
                  gridTemplateRows: `repeat(${ROOM_H}, minmax(0, 1fr))`,
                }}
              >
                {Array.from({ length: ROOM_W * ROOM_H }).map((_, idx) => {
                  const rx = idx % ROOM_W;
                  const ry = Math.floor(idx / ROOM_W);
                  const key = `${rx},${ry}`;
                  const item = insideBuilding.interior[key];
                  const hasRug = Boolean(insideBuilding.rugs[key]);
                  const isWall = ry === 0;
                  const isDoormat = rx === 3 && ry === ROOM_H - 1;
                  const isHovered = hoveredTile?.x === rx && hoveredTile?.y === ry;
                  const isKbdTarget = interiorMode === 'decorate' && roomPos.x === rx && roomPos.y === ry;
                  const previewMeta =
                    selectedInteriorTool !== 'erase'
                      ? INTERIOR_CATALOG.find((i) => i.id === selectedInteriorTool)
                      : null;

                  if (isWall) {
                    return <div key={key} aria-hidden="true" />;
                  }

                  return (
                    <button
                      key={key}
                      type="button"
                      tabIndex={-1}
                      aria-label={
                        isDoormat
                          ? 'Exit doormat - step outside to Axiom Town'
                          : item
                          ? `Room tile ${rx}, ${ry} with ${item.id}`
                          : hasRug
                          ? `Room tile ${rx}, ${ry} with woven rug`
                          : `Room floor tile ${rx}, ${ry}`
                      }
                      onMouseEnter={() => setHoveredTile({ x: rx, y: ry })}
                      onClick={() => handleInteriorTileClick(rx, ry)}
                      className={`relative flex items-center justify-center focus:outline-none transition-colors ${
                        isDoormat
                          ? 'cursor-pointer'
                          : interiorMode === 'decorate'
                          ? 'border border-dashed border-[var(--comic-ink)]/30 hover:bg-[var(--color-xp)]/20 cursor-crosshair'
                          : 'hover:bg-white/10 cursor-pointer'
                      } ${isKbdTarget ? 'rpg-kbd-cursor z-20' : ''}`}
                    >
                      {isDoormat && (
                        <span className="px-2.5 py-1 rounded-[var(--radius-chip)] bg-[var(--color-success)] text-[var(--ink-on-success)] border-2 border-[var(--comic-ink)] font-mono text-[10px] font-extrabold shadow-[0_2px_0_0_var(--comic-ink)] hover:scale-105 transition-transform">
                          EXIT
                        </span>
                      )}
                      {item && !isDoormat && (
                        <span
                          className={`pointer-events-none anim-prop-pop flex items-center justify-center ${
                            ry === 1 ? '-translate-y-5' : ''
                          }`}
                        >
                          <ComicInteriorItemSvg id={item.id} size={66} />
                        </span>
                      )}

                      {/* Hover Ghost Preview Inside Room (With Exact Refund Amounts!) */}
                      {interiorMode === 'decorate' && isHovered && !isDoormat && (
                        <span className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center z-30">
                          {selectedInteriorTool === 'erase' ? (
                            (item || hasRug) && (
                              <span className="px-1.5 py-0.5 rounded-[var(--radius-chip)] bg-[var(--status-danger-fill)] text-[var(--ink-on-danger)] border border-[var(--comic-ink)] font-mono text-[10px] font-extrabold">
                                {item
                                  ? item.paidCost > 0
                                    ? `+${item.paidCost}g`
                                    : 'Remove'
                                  : insideBuilding.rugs[key]?.paidCost
                                  ? `+${insideBuilding.rugs[key].paidCost}g`
                                  : 'Remove'}
                              </span>
                            )
                          ) : (
                            previewMeta && (
                              <>
                                <span className={`opacity-70 ${ry === 1 && previewMeta.id !== 'woven-rug' ? '-translate-y-5' : ''}`}>
                                  <ComicInteriorItemSvg id={previewMeta.id} size={62} />
                                </span>
                                <span className="absolute -bottom-0.5 px-1.5 py-0.5 rounded-[var(--radius-chip)] bg-[var(--color-xp)] text-[var(--ink-on-warning)] border border-[var(--comic-ink)] font-mono text-[10px] font-extrabold leading-none">
                                  {previewMeta.id === 'woven-rug' && hasRug
                                    ? insideBuilding.rugs[key]?.paidCost
                                      ? `+${insideBuilding.rugs[key].paidCost}g`
                                      : 'Pick up'
                                    : item?.id === previewMeta.id
                                    ? item.paidCost > 0
                                      ? `+${item.paidCost}g`
                                      : 'Pick up'
                                    : `-${previewMeta.cost}g`}
                                </span>
                              </>
                            )
                          )}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Byte Standing Inside the Decorated Room */}
              <div
                aria-hidden="true"
                style={{
                  left: `${((roomPos.x + 0.5) / ROOM_W) * 100}%`,
                  top: `${((roomPos.y + 0.5) / ROOM_H) * 100}%`,
                  transform: 'translate(-50%, -62%)',
                  transition: 'left 220ms cubic-bezier(0.22, 1, 0.36, 1), top 220ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="pointer-events-none absolute z-30"
              >
                <ComicHeroSprite heroClass={heroClass} mood={heroMood} size={46} facingLeft={facingLeft} />
              </div>

              {/* Auto-Dismissing Scope-Tagged Indoor Floating Loot */}
              {floatingLoot && floatingLoot.scope === 'interior' && (
                <div
                  key={floatingLoot.key}
                  aria-hidden="true"
                  style={{
                    left: `${((floatingLoot.x + 0.5) / ROOM_W) * 100}%`,
                    top: `${Math.max(24, ((floatingLoot.y + 0.2) / ROOM_H) * 100)}%`,
                  }}
                  className="pointer-events-none absolute z-40 px-2 py-0.5 rounded-[var(--radius-chip)] bg-[var(--color-xp)] text-[var(--ink-on-warning)] border-2 border-[var(--comic-ink)] font-mono text-[11px] font-extrabold shadow-[0_2px_0_0_var(--comic-ink)] anim-loot-float"
                >
                  {floatingLoot.text}
                </div>
              )}
            </div>
          )}
        </div>

        {/* ================================================================
            CONTEXTUAL ACTION, BUILDER & DECORATOR DOCK BELOW THE STAGE
           ================================================================ */}
        <div className="p-4 bg-[var(--surface-card)] border-t-2 border-[var(--comic-ink)] space-y-3.5">
          {/* Status Dialogue + Quick Controls + Always-Visible D-Pad */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <p className="text-[length:var(--text-xs)] sm:text-[length:var(--text-sm)] text-[var(--ink-primary)] font-medium leading-relaxed">
              {statusMessage}
            </p>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {!insideLotId && activeLotBuilding && (
                <>
                  <button
                    type="button"
                    onClick={() => enterInterior(activeLot.id)}
                    className="btn-primary !min-h-[38px] !px-3.5 !text-[length:var(--text-xs)]"
                  >
                    <DoorOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Enter Interior</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLaunchLinkedTool(activeLot)}
                    className="btn-secondary !min-h-[38px] !px-3 !text-[length:var(--text-xs)]"
                  >
                    <span>{activeLot.linkedActionLabel}</span>
                  </button>
                </>
              )}

              {!insideLotId && (
                <button
                  type="button"
                  onClick={() => {
                    setDuelOpen((v) => !v);
                    setDuelStatus('idle');
                  }}
                  className="btn-secondary !min-h-[38px] !px-3 !text-[length:var(--text-xs)]"
                >
                  <Swords className="w-3.5 h-3.5 text-[var(--status-danger-text)]" aria-hidden="true" />
                  <span>Boss Duel</span>
                </button>
              )}

              {insideLotId && insideLot && (
                <>
                  <button
                    type="button"
                    onClick={() => onNavigate('judge')}
                    className="btn-primary !min-h-[38px] !px-3.5 !text-[length:var(--text-xs)]"
                  >
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Code at Desk</span>
                  </button>
                  {insideLot.linkedTab !== 'judge' && (
                    <button
                      type="button"
                      onClick={() => handleLaunchLinkedTool(insideLot)}
                      className="btn-secondary !min-h-[38px] !px-3 !text-[length:var(--text-xs)]"
                    >
                      <span>{insideLot.linkedActionLabel}</span>
                    </button>
                  )}
                </>
              )}

              {undoSnapshot && (
                <button
                  type="button"
                  onClick={handleUndo}
                  aria-label="Undo last town edit"
                  className="btn-secondary !min-h-[38px] !px-2.5 !text-[length:var(--text-xs)]"
                >
                  <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Undo</span>
                </button>
              )}

              {/* Always-Visible Accessible D-Pad */}
              <div className="inline-flex items-center gap-1.5" role="group" aria-label="Move Byte hero">
                <button
                  type="button"
                  onClick={() => moveBy(-1, 0)}
                  aria-label="Walk left"
                  className="w-9 h-9 rounded-[var(--radius-control)] border-2 border-[var(--comic-ink)] bg-[var(--surface-well)] hover:bg-[var(--surface-s3)] flex items-center justify-center text-[var(--ink-primary)]"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => moveBy(0, -1)}
                  aria-label="Walk up"
                  className="w-9 h-9 rounded-[var(--radius-control)] border-2 border-[var(--comic-ink)] bg-[var(--surface-well)] hover:bg-[var(--surface-s3)] flex items-center justify-center text-[var(--ink-primary)]"
                >
                  <ArrowUp className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => moveBy(0, 1)}
                  aria-label="Walk down"
                  className="w-9 h-9 rounded-[var(--radius-control)] border-2 border-[var(--comic-ink)] bg-[var(--surface-well)] hover:bg-[var(--surface-s3)] flex items-center justify-center text-[var(--ink-primary)]"
                >
                  <ArrowDown className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => moveBy(1, 0)}
                  aria-label="Walk right"
                  className="w-9 h-9 rounded-[var(--radius-control)] border-2 border-[var(--comic-ink)] bg-[var(--surface-well)] hover:bg-[var(--surface-s3)] flex items-center justify-center text-[var(--ink-primary)]"
                >
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* BUILD TOWN PANEL */}
          {!insideLotId && worldMode === 'build' && (
            <div className="rounded-[var(--radius-inner)] bg-[var(--surface-well)] border-2 border-[var(--comic-ink)] p-3.5 space-y-3 anim-enter-lift">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] font-extrabold text-[var(--ink-primary)]">
                    Plot:
                  </span>
                  {TOWN_LOTS.map((lot, idx) => {
                    const b = town.buildings[lot.id];
                    return (
                      <button
                        key={lot.id}
                        type="button"
                        aria-pressed={activeLotId === lot.id}
                        onClick={() => setActiveLotId(lot.id)}
                        className={`min-h-[36px] px-2.5 rounded-[var(--radius-chip)] border-2 font-mono text-[11px] font-bold ${
                          activeLotId === lot.id
                            ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] border-[var(--comic-ink)]'
                            : 'bg-[var(--surface-card)] text-[var(--ink-secondary)] border-[var(--border-subtle)]'
                        }`}
                      >
                        {idx + 1}. {b ? b.name : `Empty (${lot.roleLabel})`}
                      </button>
                    );
                  })}
                </div>

                {activeLotBuilding && (
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      maxLength={20}
                      aria-label="Custom building name"
                      value={activeLotBuilding.name}
                      onChange={(e) => {
                        const nextName = e.target.value;
                        setTown((prev) => {
                          const target = prev.buildings[activeLot.id];
                          if (!target) return prev;
                          return {
                            ...prev,
                            buildings: {
                              ...prev.buildings,
                              [activeLot.id]: { ...target, name: nextName },
                            },
                          };
                        });
                      }}
                      onBlur={() => {
                        setTown((prev) => {
                          const target = prev.buildings[activeLot.id];
                          if (!target || target.name.trim()) return prev;
                          return {
                            ...prev,
                            buildings: {
                              ...prev.buildings,
                              [activeLot.id]: { ...target, name: activeLot.defaultName },
                            },
                          };
                        });
                      }}
                      className="min-h-[40px] sm:min-h-[36px] w-44 px-2.5 rounded-[var(--radius-chip)] bg-[var(--surface-card)] border-2 border-[var(--comic-ink)] font-mono text-[16px] sm:text-[12px] font-bold text-[var(--ink-primary)]"
                    />
                    <span className="font-mono text-[11px] font-bold text-[var(--ink-muted)]">Roof:</span>
                    {(Object.keys(ROOF_PALETTES) as RoofColorId[]).map((rc) => {
                      const activeRoof = activeLotBuilding.roofColor === rc;
                      return (
                        <button
                          key={rc}
                          type="button"
                          aria-label={`Paint roof ${ROOF_PALETTES[rc].label}`}
                          aria-pressed={activeRoof}
                          onClick={() => handleRecolorRoof(activeLot.id, rc)}
                          className={`roof-swatch w-9 h-9 rounded-full border-2 border-[var(--comic-ink)] inline-flex items-center justify-center transition-transform ${
                            activeRoof ? 'scale-105 ring-2 ring-[var(--focus-ring)]' : ''
                          }`}
                          style={{ backgroundColor: ROOF_PALETTES[rc].main }}
                        >
                          {activeRoof && (
                            <Check
                              className={`w-4 h-4 ${
                                rc === 'gold'
                                  ? 'text-[#1F172E]'
                                  : 'text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.85)]'
                              }`}
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={() => handleDemolishBuilding(activeLot.id)}
                      className="min-h-[36px] px-2.5 rounded-[var(--radius-chip)] border-2 border-[var(--comic-ink)] bg-[var(--status-danger-tint)] text-[var(--status-danger-text)] font-mono text-[11px] font-extrabold"
                    >
                      Demolish
                    </button>
                  </div>
                )}
              </div>

              {/* 4 Building Blueprints (1-col on 390px mobile -> zero name truncation!) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {BUILDING_CATALOG.map((bp) => {
                  const isCurrent = activeLotBuilding?.kind === bp.kind;
                  return (
                    <button
                      key={bp.kind}
                      type="button"
                      disabled={isCurrent}
                      onClick={() => handleConstructBuilding(activeLot, bp.kind)}
                      className={`min-h-[60px] p-2.5 rounded-[var(--radius-control)] border-2 text-left flex items-center gap-3 transition-transform ${
                        isCurrent
                          ? 'bg-[var(--accent-tint)] border-[var(--accent-solid)] opacity-85 cursor-default'
                          : 'bg-[var(--surface-card)] border-[var(--comic-ink)] shadow-[0_2px_0_0_var(--comic-ink)] hover:-translate-y-0.5'
                      }`}
                    >
                      <ComicBuildingSprite
                        kind={bp.kind}
                        roofColor={activeLotBuilding?.roofColor ?? 'crimson'}
                        size={52}
                      />
                      <div className="min-w-0">
                        <div className="font-mono text-[12px] font-extrabold text-[var(--ink-primary)] truncate">
                          {bp.label}
                        </div>
                        <div className="font-mono text-[11px] font-bold text-[var(--status-warning-text)]">
                          {isCurrent ? 'Built here' : `${bp.cost}g`}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* DECORATE EXTERIOR PALETTE */}
          {!insideLotId && worldMode === 'decorate' && (
            <div className="rounded-[var(--radius-inner)] bg-[var(--surface-well)] border-2 border-[var(--comic-ink)] p-3.5 space-y-2.5 anim-enter-lift">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                <span className="font-extrabold text-[var(--ink-primary)]">
                  Pick a prop, then click (or move Byte + press Space/Enter) on any open tile:
                </span>
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="min-h-[36px] px-2.5 rounded-[var(--radius-chip)] border border-[var(--border-subtle)] bg-[var(--surface-card)] inline-flex items-center gap-1.5 text-[11px] font-bold text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Reset Starter Town</span>
                  </button>
                ) : (
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        saveUndo(town);
                        clearFloatingLoot();
                        setTown((prev) => createDefaultTownState(prev.goldEarned));
                        setConfirmReset(false);
                        announce('Reset town layout (your earned Gold was preserved!).');
                        if (preferences.soundEffects === 'on') soundEngine.play('click');
                      }}
                      className="min-h-[36px] px-2.5 rounded-[var(--radius-chip)] border-2 border-[var(--comic-ink)] bg-[var(--status-danger-fill)] text-[var(--ink-on-danger)] text-[11px] font-extrabold"
                    >
                      Confirm Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="min-h-[36px] px-2.5 rounded-[var(--radius-chip)] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[11px] font-bold text-[var(--ink-primary)]"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {EXTERIOR_CATALOG.map((item) => {
                  const selected = selectedExteriorTool === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setSelectedExteriorTool(item.id)}
                      className={`min-h-[40px] px-2.5 py-1 rounded-[var(--radius-control)] border-2 font-mono text-[11px] font-bold inline-flex items-center gap-1.5 transition-transform ${
                        selected
                          ? 'bg-[var(--color-xp)] text-[var(--ink-on-warning)] border-[var(--comic-ink)] shadow-[0_2px_0_0_var(--comic-ink)]'
                          : 'bg-[var(--surface-card)] text-[var(--ink-primary)] border-[var(--border-subtle)] hover:border-[var(--comic-ink)]'
                      }`}
                    >
                      <ComicExteriorPropSvg id={item.id} size={24} />
                      <span>{item.label}</span>
                      <span className="text-[10px] opacity-85">{item.cost}g</span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  aria-pressed={selectedExteriorTool === 'erase'}
                  onClick={() => setSelectedExteriorTool('erase')}
                  className={`min-h-[40px] px-3 py-1 rounded-[var(--radius-control)] border-2 font-mono text-[11px] font-extrabold inline-flex items-center gap-1.5 ${
                    selectedExteriorTool === 'erase'
                      ? 'bg-[var(--status-danger-fill)] text-[var(--ink-on-danger)] border-[var(--comic-ink)]'
                      : 'bg-[var(--surface-card)] text-[var(--status-danger-text)] border-[var(--border-subtle)]'
                  }`}
                >
                  <Eraser className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Remove (Refund)</span>
                </button>
              </div>
            </div>
          )}

          {/* DECORATE INTERIOR ROOM PALETTE (Wall + Floor Styles + Furniture + Rug Layer + Clear Room!) */}
          {insideLotId && insideBuilding && interiorMode === 'decorate' && (
            <div className="rounded-[var(--radius-inner)] bg-[var(--surface-well)] border-2 border-[var(--comic-ink)] p-3.5 space-y-3 anim-enter-lift">
              <div className="flex flex-wrap items-center justify-between gap-2.5 text-[11px] font-mono">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-[var(--ink-muted)]">Walls:</span>
                  {WALL_STYLES.map((ws) => (
                    <button
                      key={ws.id}
                      type="button"
                      aria-pressed={insideBuilding.wallStyle === ws.id}
                      onClick={() => handleWallStyleChange(ws.id)}
                      className={`min-h-[36px] px-2.5 rounded-[var(--radius-chip)] border-2 text-[11px] font-bold ${
                        insideBuilding.wallStyle === ws.id
                          ? 'bg-[var(--accent-solid)] text-[var(--accent-on-solid)] border-[var(--comic-ink)]'
                          : 'bg-[var(--surface-card)] text-[var(--ink-secondary)] border-[var(--border-subtle)]'
                      }`}
                    >
                      {ws.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-[var(--ink-muted)]">Floor:</span>
                  {FLOOR_STYLES.map((fs) => (
                    <button
                      key={fs.id}
                      type="button"
                      aria-pressed={insideBuilding.floorStyle === fs.id}
                      onClick={() => handleFloorStyleChange(fs.id)}
                      className={`min-h-[36px] px-2.5 rounded-[var(--radius-chip)] border-2 text-[11px] font-bold ${
                        insideBuilding.floorStyle === fs.id
                          ? 'bg-[var(--color-xp)] text-[var(--ink-on-warning)] border-[var(--comic-ink)]'
                          : 'bg-[var(--surface-card)] text-[var(--ink-secondary)] border-[var(--border-subtle)]'
                      }`}
                    >
                      {fs.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={handleClearRoom}
                    className="min-h-[36px] px-2.5 rounded-[var(--radius-chip)] border-2 border-[var(--comic-ink)] bg-[var(--status-danger-tint)] text-[var(--status-danger-text)] inline-flex items-center gap-1.5 text-[11px] font-extrabold"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Clear Room</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {INTERIOR_CATALOG.map((item) => {
                  const selected = selectedInteriorTool === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setSelectedInteriorTool(item.id)}
                      className={`min-h-[40px] px-2.5 py-1 rounded-[var(--radius-control)] border-2 font-mono text-[11px] font-bold inline-flex items-center gap-1.5 transition-transform ${
                        selected
                          ? 'bg-[var(--color-xp)] text-[var(--ink-on-warning)] border-[var(--comic-ink)] shadow-[0_2px_0_0_var(--comic-ink)]'
                          : 'bg-[var(--surface-card)] text-[var(--ink-primary)] border-[var(--border-subtle)] hover:border-[var(--comic-ink)]'
                      }`}
                    >
                      <ComicInteriorItemSvg id={item.id} size={24} />
                      <span>{item.label}</span>
                      <span className="text-[10px] opacity-85">{item.cost}g</span>
                    </button>
                  );
                })}
                <button
                  type="button"
                  aria-pressed={selectedInteriorTool === 'erase'}
                  onClick={() => setSelectedInteriorTool('erase')}
                  className={`min-h-[40px] px-3 py-1 rounded-[var(--radius-control)] border-2 font-mono text-[11px] font-extrabold inline-flex items-center gap-1.5 ${
                    selectedInteriorTool === 'erase'
                      ? 'bg-[var(--status-danger-fill)] text-[var(--ink-on-danger)] border-[var(--comic-ink)]'
                      : 'bg-[var(--surface-card)] text-[var(--status-danger-text)] border-[var(--border-subtle)]'
                  }`}
                >
                  <Eraser className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Remove (Refund)</span>
                </button>
              </div>
            </div>
          )}

          {/* QUICK ARENA BOSS DUEL DRAWER */}
          {!insideLotId && duelOpen && (
            <div className="rounded-[var(--radius-inner)] bg-[var(--surface-well)] border-2 border-[var(--comic-ink)] p-4 space-y-3 anim-enter-lift">
              <div className="flex items-center justify-between gap-2">
                <span className="comic-ribbon !bg-[var(--color-danger)] !text-[var(--ink-on-danger)]">
                  Boss Encounter: {encounter.enemy}
                </span>
                <button
                  type="button"
                  onClick={() => setDuelOpen(false)}
                  className="min-h-[36px] min-w-[36px] px-3 rounded-[var(--radius-chip)] border border-[var(--border-subtle)] bg-[var(--surface-card)] text-[11px] font-mono font-bold text-[var(--ink-primary)] hover:bg-[var(--surface-s3)]"
                >
                  Close
                </button>
              </div>
              <p className="text-[length:var(--text-xs)] sm:text-[length:var(--text-sm)] font-semibold text-[var(--ink-primary)]">
                {encounter.prompt}
              </p>
              <div className="flex flex-wrap gap-2">
                {encounter.options.map((opt, idx) => (
                  <button
                    key={opt}
                    type="button"
                    disabled={duelStatus === 'won-xp' || duelStatus === 'won-practice'}
                    onClick={(e) => handleDuelAnswer(idx, e)}
                    className="btn-secondary !min-h-[40px] !text-[length:var(--text-xs)]"
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {(duelStatus === 'won-xp' || duelStatus === 'won-practice') && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-[length:var(--text-xs)] text-[var(--status-success-text)] font-bold">
                  <span>
                    {duelStatus === 'won-xp'
                      ? `Victory! Bug defeated (+15 XP & +20g awarded, ${Math.min(duelsWonCount, 3)}/3 daily).`
                      : 'Victory! Bug defeated (3/3 daily Arena bonus claimed, practice mode).'}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setDuelIdx((i) => i + 1);
                      setDuelStatus('idle');
                    }}
                    className="btn-primary !min-h-[38px] !px-3.5 !text-[length:var(--text-xs)]"
                  >
                    Next Encounter
                  </button>
                </div>
              )}
              {duelStatus === 'wrong' && (
                <p className="text-[length:var(--text-xs)] text-[var(--status-danger-text)] font-bold">
                  Missed strike! Rethink the complexity bound and strike again.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
