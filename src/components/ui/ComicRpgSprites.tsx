import React, { useId } from 'react';

export type HeroClassId = 'knight' | 'mage' | 'rogue' | 'paladin';
export type HeroMood = 'idle' | 'happy' | 'cast' | 'walk' | 'oof';
export type BuildingKind = 'cottage' | 'forge' | 'tavern' | 'observatory';
export type RoofColorId = 'crimson' | 'cobalt' | 'gold' | 'plum';
export type ExteriorPropId =
  | 'oak-tree'
  | 'pine-tree'
  | 'flower-bed'
  | 'wood-fence'
  | 'lantern-post'
  | 'forge-anvil'
  | 'stone-well'
  | 'banner-flag';
export type InteriorItemId =
  | 'code-desk'
  | 'hearth'
  | 'bookshelf'
  | 'woven-rug'
  | 'cozy-bed'
  | 'potted-plant'
  | 'trophy-stand'
  | 'potion-rack';

const INK = '#1F172E';

export function isHeroClassId(val: unknown): val is HeroClassId {
  return val === 'knight' || val === 'mage' || val === 'rogue' || val === 'paladin';
}

export const ROOF_PALETTES: Record<RoofColorId, { label: string; main: string; shade: string; highlight: string }> = {
  crimson: { label: 'Crimson', main: '#D94348', shade: '#992533', highlight: '#F47974' },
  cobalt: { label: 'Cobalt', main: '#3876C9', shade: '#22488A', highlight: '#70AEF6' },
  gold: { label: 'Gold', main: '#E5A82B', shade: '#AC6F12', highlight: '#FCD872' },
  plum: { label: 'Plum', main: '#7B4BBF', shade: '#4D2B82', highlight: '#B385F2' },
};

export const HERO_CLASSES: { id: HeroClassId; label: string; title: string; color: string }[] = [
  { id: 'knight', label: 'Sky Knight', title: 'Binary Blade', color: '#3B82C4' },
  { id: 'mage', label: 'Crimson Mage', title: 'Syntax Caster', color: '#D9383A' },
  { id: 'rogue', label: 'Shadow Rogue', title: 'Pointer Scout', color: '#7D45C8' },
  { id: 'paladin', label: 'Iron Paladin', title: 'Invariant Guard', color: '#C83B44' },
];

/**
 * Chunky Chibi Hero Sprite styled directly after Reference Image 1 ("IDLE: Yet Another RPG"):
 * Thick #1F172E plum-ink outlines, 2-tone cel shading, forehead hair shadows, angled brows,
 * rim highlights, distinct looping walk vs celebratory hop vs startled oof moods.
 * Zero CSS transition on scaleX(-1) so 2D turns are razor-snappy without paper-thin squish.
 */
export const ComicHeroSprite: React.FC<{
  heroClass?: HeroClassId;
  mood?: HeroMood;
  size?: number;
  facingLeft?: boolean;
}> = ({ heroClass = 'knight', mood = 'idle', size = 46, facingLeft = false }) => {
  const animClass =
    mood === 'walk'
      ? 'anim-rpg-walk'
      : mood === 'happy'
      ? 'anim-rpg-hop'
      : mood === 'cast'
      ? 'anim-rpg-cast'
      : mood === 'oof'
      ? 'anim-rpg-oof'
      : 'anim-rpg-bob';

  const isHappy = mood === 'happy';
  const isCast = mood === 'cast';
  const isOof = mood === 'oof';

  return (
    <span
      className="inline-flex items-center justify-center shrink-0"
      style={{
        width: size,
        height: size,
        transform: facingLeft ? 'scaleX(-1)' : undefined,
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 56 56"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${animClass} select-none`}
        aria-hidden="true"
      >
        {/* Hard cel contact shadow */}
        <ellipse cx="28" cy="51.5" rx="15" ry="3.8" fill={INK} fillOpacity="0.4" />

        {/* Back fluttering cape with 2-tone cel shadow plane */}
        {heroClass === 'knight' && (
          <>
            <path d="M16 29 C7 32 6 42 12 46 L23 44 Z" fill="#2A62A8" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M11 38 L22 43 L12 46 Z" fill="#1D4478" />
          </>
        )}
        {heroClass === 'mage' && (
          <>
            <path d="M14 28 C6 33 6 44 13 47 L26 44 Z" fill="#B62832" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M10 39 L24 43 L13 47 Z" fill="#851A24" />
          </>
        )}
        {heroClass === 'rogue' && (
          <>
            <path d="M13 30 C5 33 6 43 14 45 L24 42 Z" fill="#3B2E52" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M9 39 L23 41 L14 45 Z" fill="#261D38" />
          </>
        )}
        {heroClass === 'paladin' && (
          <>
            <path d="M15 29 C7 34 8 44 15 47 L25 44 Z" fill="#B52B34" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M11 40 L24 43 L15 47 Z" fill="#821C25" />
          </>
        )}

        {/* Chibi Boots with toe highlight */}
        <rect x="19.5" y="42" width="7" height="7.5" rx="2.5" fill="#4A332D" stroke={INK} strokeWidth="2.3" />
        <rect x="29.5" y="42" width="7" height="7.5" rx="2.5" fill="#4A332D" stroke={INK} strokeWidth="2.3" />
        <path d="M21 44 H24 M31 44 H34" stroke="#7A564A" strokeWidth="1.4" strokeLinecap="round" />

        {/* Body / Tunic / Armor with 2-tone cel shading */}
        {heroClass === 'knight' && (
          <>
            <path d="M19 30 H37 L39 44 H17 Z" fill="#3B82C4" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M31 30 H37 L39 44 H32 Z" fill="#296199" />
            <rect x="25" y="30" width="6" height="14" fill="#FAF2E1" />
            <rect x="18" y="38" width="20" height="3.5" fill="#C93B3E" stroke={INK} strokeWidth="1.8" />
            <rect x="25.5" y="37.5" width="5" height="4.5" rx="1" fill="#F6C445" stroke={INK} strokeWidth="1.6" />
          </>
        )}
        {heroClass === 'mage' && (
          <>
            <path d="M17 30 H39 L41 45 H15 Z" fill="#D9383A" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M32 30 H39 L41 45 H33 Z" fill="#A6232B" />
            <path d="M23 30 L28 45 L33 30 Z" fill="#2A1F3D" />
            <path d="M17 42 H39" stroke="#F6C445" strokeWidth="2.5" />
            <circle cx="28" cy="36" r="2.6" fill="#58D68D" stroke="#F6C445" strokeWidth="1.5" />
          </>
        )}
        {heroClass === 'rogue' && (
          <>
            <path d="M19 30 H37 L38 44 H18 Z" fill="#2E2440" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
            <path d="M31 30 H37 L38 44 H32 Z" fill="#1F172E" />
            <path d="M18 32 L28 38 L38 32" stroke="#D15A92" strokeWidth="2.6" strokeLinecap="round" />
            <rect x="18.5" y="39" width="19" height="3" fill="#4D3D69" stroke={INK} strokeWidth="1.6" />
          </>
        )}
        {heroClass === 'paladin' && (
          <>
            <path d="M17 30 H39 L40 44 H16 Z" fill="#D63A3E" stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
            <rect x="21" y="31" width="14" height="11" rx="2" fill="#8D889E" stroke={INK} strokeWidth="2" />
            <rect x="29" y="31" width="6" height="11" fill="#6D687F" />
            <path d="M28 32 V41 M24 36 H32" stroke="#FAF2E1" strokeWidth="2" strokeLinecap="round" />
          </>
        )}

        {/* Chibi Head, Forehead Cel Shadow & Image 1 Signature Hair / Hood / Helmet */}
        {heroClass === 'knight' && (
          <>
            <rect x="17" y="13" width="22" height="18" rx="6" fill="#FFE0C2" stroke={INK} strokeWidth="2.4" />
            {/* Forehead cel shadow under spiky hair */}
            <path d="M18 18 H38 V21 H18 Z" fill="#E8B894" fillOpacity="0.65" />
            {/* Spiky Golden Blonde Hair + warm cel shadow */}
            <path
              d="M14 19 C13 10 20 6 28 7 C34 5 41 10 42 18 L38 16 L35 20 L31 15 L26 20 L21 15 L17 20 Z"
              fill="#F7D56B"
              stroke={INK}
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
            <path d="M18 12 Q24 8 30 10" stroke="#FFF4C2" strokeWidth="2" strokeLinecap="round" />
          </>
        )}
        {heroClass === 'mage' && (
          <>
            <path
              d="M14 28 C12 16 18 7 29 7 C38 7 43 16 42 28 L37 31 H19 Z"
              fill="#D9383A"
              stroke={INK}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path d="M31 8 C38 9 42 17 41 27 L36 30 V16 Z" fill="#A6232B" />
            <path d="M16 26 C16 15 21 10 28 10 C35 10 40 15 40 26" stroke="#F6C445" strokeWidth="2.2" fill="none" />
            <rect x="19" y="16" width="18" height="14" rx="5" fill="#FFE0C2" stroke={INK} strokeWidth="2.2" />
            <path d="M20 18 H36 V21 H20 Z" fill="#E8B894" fillOpacity="0.6" />
            <path d="M19 18 L23 15 L27 19 L32 15 L37 18 V15 H19 Z" fill="#8B5A3C" />
          </>
        )}
        {heroClass === 'rogue' && (
          <>
            <path
              d="M15 29 C13 16 19 8 28 8 C37 8 43 16 41 29 Z"
              fill="#3F3354"
              stroke={INK}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path d="M31 9 C38 11 42 19 40 28 L35 28 V14 Z" fill="#2A203B" />
            <rect x="19" y="16" width="18" height="13" rx="4.5" fill="#FFE0C2" stroke={INK} strokeWidth="2.1" />
            <path d="M19 24 H37 V29 C37 30 35 31 28 31 C21 31 19 30 19 29 Z" fill="#292038" stroke={INK} strokeWidth="2" />
            <path d="M19 18 L24 16 L28 19 L33 16 L37 18" fill={INK} />
          </>
        )}
        {heroClass === 'paladin' && (
          <>
            <path d="M27 4 C33 3 39 7 41 13 L35 12 C33 9 30 8 26 9 Z" fill="#D9383A" stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
            <rect x="16" y="10" width="24" height="20" rx="7" fill="#7D7891" stroke={INK} strokeWidth="2.4" />
            <path d="M19 13 H26" stroke="#C5C0D6" strokeWidth="2" strokeLinecap="round" />
            <path d="M17 17 H39" stroke={INK} strokeWidth="2.2" />
            <rect x="20" y="19" width="16" height="9" rx="2.5" fill="#FFE0C2" stroke={INK} strokeWidth="2" />
          </>
        )}

        {/* Signature Image 1 Expressive Pill-Eyes, Angled Brows & Mouth */}
        {isOof ? (
          <>
            <path d="M22 21 L26 24.5 M26 21 L22 24.5" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M30.5 21 L34.5 24.5 M34.5 21 L30.5 24.5" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="28.5" cy="27.5" r="2.2" fill={INK} />
          </>
        ) : isHappy ? (
          <>
            <path d="M22.5 23 Q24.5 20.5 26.5 23" stroke={INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
            <path d="M30.5 23 Q32.5 20.5 34.5 23" stroke={INK} strokeWidth="2.4" strokeLinecap="round" fill="none" />
            {heroClass !== 'rogue' && (
              <path d="M25.5 26.5 Q28.5 30 31.5 26.5 Z" fill="#FFFFFF" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
            )}
          </>
        ) : (
          <>
            {/* Determined Image-1 Angled Eyebrows */}
            <path d="M21.5 19.5 L26 20.6 M35 19.5 L30.5 20.6" stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
            <rect x="22.5" y="20.5" width="3" height="5" rx="1.4" fill={INK} />
            <rect x="31" y="20.5" width="3" height="5" rx="1.4" fill={INK} />
            {heroClass !== 'rogue' && (
              <path
                d={isCast ? 'M25.5 27 Q28.5 30 31.5 27 Z' : 'M26 27.5 H31'}
                fill={isCast ? '#FFFFFF' : 'none'}
                stroke={INK}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}
          </>
        )}

        {/* Weapon / Staff with Rim Highlights */}
        {heroClass === 'knight' && (
          <g transform="translate(39, 10)">
            <rect x="3" y="2" width="4.5" height="19" rx="1.5" fill="#E6EEF8" stroke={INK} strokeWidth="2.1" />
            <path d="M4.5 4 V18" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
            <rect x="0" y="19" width="10.5" height="3.5" rx="1" fill="#F6C445" stroke={INK} strokeWidth="1.8" />
            <rect x="3.8" y="22.5" width="3" height="5" fill="#7A4932" stroke={INK} strokeWidth="1.6" />
          </g>
        )}
        {heroClass === 'mage' && (
          <g transform="translate(41, 9)">
            <rect x="3" y="9" width="3.5" height="32" rx="1.2" fill="#7C5343" stroke={INK} strokeWidth="2" />
            <path d="M5 10 C1 8 1 2 6 2 C10 2 11 6 7 8" fill="none" stroke="#F6C445" strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="6.5" cy="5.5" r="2.2" fill="#64E2D5" stroke={INK} strokeWidth="1.4" />
          </g>
        )}
        {heroClass === 'rogue' && (
          <g transform="translate(39, 24)">
            <path d="M2 11 L12 2 L10 13 Z" fill="#D4E2F4" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
            <path d="M5 9 L10 4" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
          </g>
        )}
        {heroClass === 'paladin' && (
          <g transform="translate(40, 14)">
            <path d="M2 24 L8 3 L12 5 L6 24 Z" fill="#E6EEF8" stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
            <path d="M6 12 L9 5 L11 6 L8 13 Z" fill="#D9383A" />
            <rect x="0" y="22" width="9" height="3.5" rx="1" fill="#F6C445" stroke={INK} strokeWidth="1.7" />
          </g>
        )}

        {/* Cast Sparkles */}
        {isCast && (
          <g>
            <path d="M10 12 L12 7 L14 12 L19 14 L14 16 L12 21 L10 16 L5 14 Z" fill="#F6C445" stroke={INK} strokeWidth="1.5" />
          </g>
        )}
      </svg>
    </span>
  );
};

/**
 * Grand Stardew-Proportioned Comic-RPG Buildings (Image 1 bold ink, 2-tone cel roofs,
 * halftone dots, eave cast shadows, shingle texture, stone plinths, React.useId() safe).
 */
export const ComicBuildingSprite: React.FC<{
  kind: BuildingKind;
  roofColor: RoofColorId;
  size?: number;
  className?: string;
}> = ({ kind, roofColor, size = 128, className = '' }) => {
  const uid = useId().replace(/:/g, '');
  const roof = ROOF_PALETTES[roofColor] ?? ROOF_PALETTES.crimson;
  const patId = `ht-${kind}-${roofColor}-${uid}`;

  return (
    <svg
      width={size}
      height={Math.round(size * 0.86)}
      viewBox="0 0 128 110"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`select-none drop-shadow-[0_4px_0_rgba(18,12,32,0.52)] ${className}`}
    >
      <defs>
        <pattern id={patId} width="6" height="6" patternUnits="userSpaceOnUse">
          <circle cx="2.2" cy="2.2" r="1.3" fill={roof.shade} fillOpacity="0.65" />
        </pattern>
      </defs>

      {/* Bold cel contact shadow */}
      <ellipse cx="64" cy="103" rx="54" ry="6.5" fill={INK} fillOpacity="0.38" />

      {kind === 'cottage' && (
        <>
          {/* Chimney */}
          <rect x="89" y="11" width="14" height="28" rx="2" fill="#8B7E99" stroke={INK} strokeWidth="3" />
          <rect x="86" y="8" width="20" height="6" rx="1.5" fill="#BEB3CD" stroke={INK} strokeWidth="2.6" />
          {/* Stone Plinth + Cream Timber Wall */}
          <rect x="16" y="52" width="96" height="48" rx="3" fill="#F5E6CB" stroke={INK} strokeWidth="3.2" />
          <rect x="16" y="92" width="96" height="8" fill="#A99FB8" stroke={INK} strokeWidth="2.4" />
          {/* Eave Cast Shadow + Side Shade Plane */}
          <rect x="17" y="53" width="94" height="9" fill="#C9B090" />
          <rect x="90" y="53" width="21" height="39" fill="#DEC8A8" />
          {/* Timber Corner Posts */}
          <rect x="16" y="52" width="7" height="40" fill="#8C593B" stroke={INK} strokeWidth="2.4" />
          <rect x="105" y="52" width="7" height="40" fill="#73452C" stroke={INK} strokeWidth="2.4" />
          {/* Pitched Comic Roof + 2-Tone Cel Plane + Halftone Dots + Shingles */}
          <path d="M6 56 L64 12 L122 56 Z" fill={roof.main} stroke={INK} strokeWidth="3.4" strokeLinejoin="round" />
          <path d="M64 12 L122 56 H64 Z" fill={roof.shade} fillOpacity="0.32" />
          <path d="M64 12 L122 56 H64 Z" fill={`url(#${patId})`} />
          <path d="M24 44 H104 M38 33 H90" stroke={roof.shade} strokeWidth="1.8" strokeDasharray="8 6" strokeOpacity="0.55" />
          <path d="M16 52 L64 16 L112 52" stroke={roof.highlight} strokeWidth="2.8" strokeLinecap="round" fill="none" />
          {/* Wooden Front Door & Doormat */}
          <rect x="52" y="65" width="24" height="33" rx="3" fill="#9E6240" stroke={INK} strokeWidth="2.8" />
          <path d="M64 66 V97" stroke="#6E4128" strokeWidth="1.8" />
          <circle cx="70" cy="82" r="2.5" fill="#F6C445" stroke={INK} strokeWidth="1.5" />
          <rect x="54" y="96" width="20" height="6" rx="1.5" fill="#58D68D" stroke={INK} strokeWidth="2.2" />
          {/* Warm Glowing Windows + Flower Boxes */}
          <rect x="27" y="64" width="18" height="16" rx="2" fill="#FFE082" stroke={INK} strokeWidth="2.5" />
          <path d="M36 64 V80 M27 72 H45" stroke={INK} strokeWidth="2" />
          <rect x="25" y="79" width="22" height="6" rx="1.5" fill="#7D4E35" stroke={INK} strokeWidth="2.2" />
          <circle cx="31" cy="78" r="2.8" fill="#58D68D" /><circle cx="39" cy="78" r="2.8" fill="#FF7B82" />

          <rect x="83" y="64" width="18" height="16" rx="2" fill="#FFE082" stroke={INK} strokeWidth="2.5" />
          <path d="M92 64 V80 M83 72 H101" stroke={INK} strokeWidth="2" />
          <rect x="81" y="79" width="22" height="6" rx="1.5" fill="#7D4E35" stroke={INK} strokeWidth="2.2" />
          <circle cx="87" cy="78" r="2.8" fill="#F6C445" /><circle cx="95" cy="78" r="2.8" fill="#58D68D" />
        </>
      )}

      {kind === 'forge' && (
        <>
          <rect x="85" y="6" width="20" height="44" rx="3" fill="#736B85" stroke={INK} strokeWidth="3" />
          <circle cx="95" cy="5" r="5" fill="#EFE7F4" stroke={INK} strokeWidth="2.2" />
          {/* Heavy Stone Workshop + Plinth + Eave Shadow */}
          <rect x="14" y="48" width="100" height="52" rx="3" fill="#B5AEC2" stroke={INK} strokeWidth="3.2" />
          <rect x="15" y="49" width="98" height="9" fill="#8C84A0" />
          <rect x="14" y="92" width="100" height="8" fill="#7D7591" stroke={INK} strokeWidth="2.4" />
          <path d="M16 64 H112 M16 79 H112 M44 49 V64 M78 49 V64 M30 64 V79 M62 64 V79" stroke="#706885" strokeWidth="2" />
          {/* Sloped Comic Roof + 2-Tone Halftone */}
          <path d="M6 52 L22 22 H106 L122 52 Z" fill={roof.main} stroke={INK} strokeWidth="3.4" strokeLinejoin="round" />
          <path d="M64 22 H106 L122 52 H64 Z" fill={roof.shade} fillOpacity="0.34" />
          <path d="M64 22 H106 L122 52 H64 Z" fill={`url(#${patId})`} />
          <path d="M16 48 L26 26 H102" stroke={roof.highlight} strokeWidth="2.6" strokeLinecap="round" fill="none" />
          {/* Glowing Furnace Arch */}
          <path d="M77 99 V72 C77 62 99 62 99 72 V99 Z" fill="#2E1E36" stroke={INK} strokeWidth="2.8" />
          <path d="M81 97 C81 83 95 83 95 97 Z" fill="#FF8C3B" />
          <path d="M84 97 C84 88 92 88 92 97 Z" fill="#FFE066" />
          {/* Heavy Forge Door + Sword Emblem */}
          <rect x="28" y="65" width="26" height="34" rx="3" fill="#7B4C38" stroke={INK} strokeWidth="2.8" />
          <path d="M54 37 H74 M64 31 V43" stroke="#FAF2E1" strokeWidth="3.2" strokeLinecap="round" />
        </>
      )}

      {kind === 'tavern' && (
        <>
          <rect x="14" y="46" width="100" height="54" rx="3" fill="#F2DEC0" stroke={INK} strokeWidth="3.2" />
          <rect x="15" y="47" width="98" height="8" fill="#CFB797" />
          <rect x="14" y="64" width="100" height="7" fill="#8C593B" stroke={INK} strokeWidth="2.4" />
          <rect x="14" y="92" width="100" height="8" fill="#A99FB8" stroke={INK} strokeWidth="2.4" />
          <path d="M6 50 L64 10 L122 50 Z" fill={roof.main} stroke={INK} strokeWidth="3.4" strokeLinejoin="round" />
          <path d="M64 10 L122 50 H64 Z" fill={roof.shade} fillOpacity="0.34" />
          <path d="M64 10 L122 50 H64 Z" fill={`url(#${patId})`} />
          <path d="M16 46 L64 14 L112 46" stroke={roof.highlight} strokeWidth="2.6" strokeLinecap="round" fill="none" />
          {/* Striped Awning */}
          <path d="M22 71 H106 L110 82 H18 Z" fill="#D94348" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          <rect x="36" y="71" width="14" height="11" fill="#FAF2E1" />
          <rect x="78" y="71" width="14" height="11" fill="#FAF2E1" />
          {/* Door & Upper Windows */}
          <rect x="52" y="78" width="24" height="22" rx="2" fill="#7E4D35" stroke={INK} strokeWidth="2.6" />
          <rect x="27" y="50" width="16" height="12" rx="2" fill="#FFE082" stroke={INK} strokeWidth="2.4" />
          <rect x="85" y="50" width="16" height="12" rx="2" fill="#FFE082" stroke={INK} strokeWidth="2.4" />
          {/* Hanging Golden Code Mug Sign */}
          <rect x="102" y="58" width="18" height="16" rx="3" fill="#F6C445" stroke={INK} strokeWidth="2.4" />
          <text x="111" y="70" textAnchor="middle" fill={INK} fontSize="9.5" fontWeight="900">{'{}'}</text>
        </>
      )}

      {kind === 'observatory' && (
        <>
          <rect x="34" y="38" width="60" height="62" rx="3" fill="#EAE3F2" stroke={INK} strokeWidth="3.2" />
          <rect x="35" y="39" width="58" height="8" fill="#C7BDD6" />
          <rect x="18" y="58" width="22" height="42" rx="2" fill="#D7CEE4" stroke={INK} strokeWidth="3" />
          <rect x="88" y="58" width="22" height="42" rx="2" fill="#C5BAD6" stroke={INK} strokeWidth="3" />
          <rect x="18" y="92" width="92" height="8" fill="#9D93B0" stroke={INK} strokeWidth="2.4" />
          <path d="M26 42 L64 4 L102 42 Z" fill={roof.main} stroke={INK} strokeWidth="3.4" strokeLinejoin="round" />
          <path d="M64 4 L102 42 H64 Z" fill={roof.shade} fillOpacity="0.34" />
          <path d="M64 4 L102 42 H64 Z" fill={`url(#${patId})`} />
          <path d="M64 4 V1 M64 1 L78 5.5 L64 10 Z" fill="#F6C445" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M13 61 L29 40 L43 61 Z" fill={roof.main} stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M85 61 L99 40 L115 61 Z" fill={roof.main} stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
          <circle cx="64" cy="56" r="8.5" fill="#60AEFA" stroke={INK} strokeWidth="2.6" />
          <path d="M54 100 V78 C54 70 74 70 74 78 V100 Z" fill="#2A1F42" stroke={INK} strokeWidth="2.8" />
          <circle cx="64" cy="86" r="3.4" fill="#F6C445" />
        </>
      )}
    </svg>
  );
};

/**
 * Illustrated Cozy Village Construction Plot (replaces generic web wireframe dropzones!):
 * Tilled earth foundation pad, wooden corner stakes with rope, and a wooden blueprint signpost.
 */
export const ComicEmptyLotSvg: React.FC<{ label?: string; costLabel?: string }> = ({
  label = 'Build Plot',
  costLabel = 'From 40g',
}) => (
  <svg
    viewBox="0 0 132 104"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className="w-full h-full select-none"
  >
    {/* Warm tilled dirt foundation pad */}
    <rect x="8" y="14" width="116" height="78" rx="10" fill="#B8875E" fillOpacity="0.72" stroke={INK} strokeWidth="2.6" />
    <rect x="14" y="20" width="104" height="66" rx="7" fill="#D1A173" fillOpacity="0.65" stroke={INK} strokeWidth="1.8" strokeDasharray="6 5" />
    {/* Corner wooden stakes */}
    <rect x="6" y="10" width="8" height="14" rx="2" fill="#8C593B" stroke={INK} strokeWidth="2.2" />
    <rect x="118" y="10" width="8" height="14" rx="2" fill="#8C593B" stroke={INK} strokeWidth="2.2" />
    <rect x="6" y="80" width="8" height="14" rx="2" fill="#8C593B" stroke={INK} strokeWidth="2.2" />
    <rect x="118" y="80" width="8" height="14" rx="2" fill="#8C593B" stroke={INK} strokeWidth="2.2" />
    {/* Wooden Storybook Signpost */}
    <rect x="61" y="58" width="10" height="24" rx="2" fill="#7D4E35" stroke={INK} strokeWidth="2.2" />
    <rect x="22" y="26" width="88" height="38" rx="6" fill="#FAF0D7" stroke={INK} strokeWidth="2.6" />
    <text x="66" y="43" textAnchor="middle" fill={INK} fontSize="11.5" fontWeight="900" fontFamily="monospace">
      {label}
    </text>
    <text x="66" y="57" textAnchor="middle" fill="#8A5205" fontSize="10" fontWeight="800" fontFamily="monospace">
      {costLabel}
    </text>
  </svg>
);

/**
 * Cozy Architectural Comic Interior Window with wood frame, curtains, sill, glass shine & light beam.
 */
export const ComicInteriorWindowSvg: React.FC<{ isDark?: boolean }> = ({ isDark = false }) => (
  <svg
    viewBox="0 0 72 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className="w-14 sm:w-18 h-12 sm:h-15 select-none overflow-visible"
  >
    {/* Soft warm light pool falling onto floorboards below */}
    <polygon
      points="12,52 60,52 72,88 0,88"
      fill={isDark ? '#F6C445' : '#FFF4B8'}
      fillOpacity={isDark ? '0.14' : '0.28'}
    />
    {/* Outer wood frame */}
    <rect x="8" y="6" width="56" height="44" rx="4" fill="#8C593B" stroke={INK} strokeWidth="2.8" />
    {/* Sky glass pane */}
    <rect x="13" y="11" width="46" height="34" rx="2" fill={isDark ? '#3B4278' : '#FFE499'} stroke={INK} strokeWidth="2" />
    {/* Sunset / Starlight sky accent */}
    {isDark ? (
      <>
        <circle cx="24" cy="21" r="4.5" fill="#F6C445" />
        <circle cx="48" cy="18" r="1.5" fill="#FAF2E1" />
        <circle cx="42" cy="31" r="1.5" fill="#FAF2E1" />
      </>
    ) : (
      <>
        <rect x="13" y="29" width="46" height="16" fill="#F5B58B" fillOpacity="0.65" />
        <path d="M18 39 L30 15 M36 39 L44 22" stroke="#FFFFFF" strokeWidth="2.5" strokeOpacity="0.55" strokeLinecap="round" />
      </>
    )}
    {/* Mullions */}
    <path d="M36 11 V45 M13 28 H59" stroke={INK} strokeWidth="2.4" />
    {/* Cozy Crimson Curtains */}
    <path d="M12 10 H24 C22 22 18 32 12 44 Z" fill="#C93B44" stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
    <path d="M60 10 H48 C50 22 54 32 60 44 Z" fill="#C93B44" stroke={INK} strokeWidth="2.1" strokeLinejoin="round" />
    {/* Projecting Window Sill */}
    <rect x="4" y="48" width="64" height="7" rx="2.5" fill="#A86E48" stroke={INK} strokeWidth="2.6" />
  </svg>
);

/**
 * Placeable Exterior Town Decorations (Rich 2-tone cel shading, halftone crescents, lantern glow).
 */
export const ComicExteriorPropSvg: React.FC<{ id: ExteriorPropId; size?: number }> = ({ id, size = 48 }) => {
  const uid = useId().replace(/:/g, '');
  const patId = `prop-ht-${id}-${uid}`;
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <pattern id={patId} width="5" height="5" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.05" fill="#1F172E" fillOpacity="0.28" />
        </pattern>
      </defs>
      <ellipse cx="24" cy="43" rx="14" ry="3.8" fill={INK} fillOpacity="0.34" />
      {id === 'oak-tree' && (
        <>
          <rect x="19" y="27" width="10" height="16" rx="2.5" fill="#8C593B" stroke={INK} strokeWidth="2.6" />
          <rect x="24" y="28" width="4" height="14" fill="#6E4229" />
          <circle cx="24" cy="18" r="15" fill="#44B86B" stroke={INK} strokeWidth="2.8" />
          <circle cx="14" cy="22" r="8.5" fill="#369958" stroke={INK} strokeWidth="2.6" />
          <circle cx="34" cy="22" r="8.5" fill="#2D834B" stroke={INK} strokeWidth="2.6" />
          <path d="M24 3 C33 3 39 10 39 19 C39 27 32 32 24 32 Z" fill={`url(#${patId})`} />
          <circle cx="18" cy="12" r="5" fill="#7CE39D" />
          <circle cx="26" cy="10" r="3" fill="#7CE39D" />
        </>
      )}
      {id === 'pine-tree' && (
        <>
          <rect x="20" y="32" width="8" height="11" rx="2" fill="#7D4E35" stroke={INK} strokeWidth="2.5" />
          <path d="M7 35 Q15 31 24 18 Q33 31 41 35 Q33 37 24 35 Q15 37 7 35 Z" fill="#297A52" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M10 26 Q17 22 24 10 Q31 22 38 26 Q31 28 24 26 Q17 28 10 26 Z" fill="#3AA36B" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M14 17 Q19 13 24 4 Q29 13 34 17 Q29 19 24 17 Q19 19 14 17 Z" fill="#59C486" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M24 4 L38 35 H24 Z" fill={`url(#${patId})`} />
        </>
      )}
      {id === 'flower-bed' && (
        <>
          <ellipse cx="24" cy="33" rx="16" ry="8.5" fill="#46B36A" stroke={INK} strokeWidth="2.6" />
          <ellipse cx="24" cy="36" rx="14" ry="4" fill="#2F854D" />
          <circle cx="15" cy="29" r="4.2" fill="#FF7B82" stroke={INK} strokeWidth="2" />
          <circle cx="24" cy="25" r="4.6" fill="#F6C445" stroke={INK} strokeWidth="2" />
          <circle cx="33" cy="30" r="4.2" fill="#FAF2E1" stroke={INK} strokeWidth="2" />
          <circle cx="15" cy="29" r="1.4" fill="#FAF2E1" />
          <circle cx="24" cy="25" r="1.5" fill="#B5651D" />
          <circle cx="33" cy="30" r="1.4" fill="#F6C445" />
        </>
      )}
      {id === 'wood-fence' && (
        <>
          <rect x="4" y="21" width="40" height="6" rx="2" fill="#B57B4C" stroke={INK} strokeWidth="2.4" />
          <rect x="4" y="31" width="40" height="6" rx="2" fill="#9A6238" stroke={INK} strokeWidth="2.4" />
          <rect x="9" y="13" width="8" height="30" rx="2.5" fill="#CE915D" stroke={INK} strokeWidth="2.5" />
          <rect x="31" y="13" width="8" height="30" rx="2.5" fill="#CE915D" stroke={INK} strokeWidth="2.5" />
          <path d="M11 16 H15 M33 16 H37" stroke="#ECC090" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}
      {id === 'lantern-post' && (
        <>
          {/* Warm ambient dusk glow halo */}
          <circle cx="32" cy="22" r="15" fill="#F6C445" fillOpacity="0.28" />
          <circle cx="32" cy="22" r="9" fill="#FFE680" fillOpacity="0.38" />
          <rect x="19" y="12" width="5" height="30" rx="1.5" fill="#4A4461" stroke={INK} strokeWidth="2.5" />
          <path d="M19 12 H33" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
          <rect x="26" y="15" width="12" height="14" rx="3" fill="#FFE066" stroke={INK} strokeWidth="2.5" />
          <circle cx="32" cy="22" r="3.2" fill="#FFFDF5" />
        </>
      )}
      {id === 'forge-anvil' && (
        <>
          <rect x="13" y="31" width="22" height="10" rx="2.5" fill="#8C593B" stroke={INK} strokeWidth="2.5" />
          <path d="M7 20 H40 L34 29 H15 L12 25 H7 Z" fill="#6E6B85" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          <rect x="14" y="18" width="18" height="4" fill="#B2AFC9" />
        </>
      )}
      {id === 'stone-well' && (
        <>
          <rect x="9" y="25" width="30" height="17" rx="3.5" fill="#B8B0C8" stroke={INK} strokeWidth="2.6" />
          <path d="M10 33 H38 M20 25 V33 M30 33 V42" stroke="#7A728F" strokeWidth="1.8" />
          <rect x="12" y="13" width="4" height="13" fill="#8C593B" stroke={INK} strokeWidth="2" />
          <rect x="32" y="13" width="4" height="13" fill="#8C593B" stroke={INK} strokeWidth="2" />
          <path d="M6 16 L24 5 L42 16 Z" fill="#3876C9" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          <path d="M24 5 L42 16 H24 Z" fill={`url(#${patId})`} />
        </>
      )}
      {id === 'banner-flag' && (
        <>
          <rect x="12" y="7" width="4" height="35" rx="1.5" fill="#F6C445" stroke={INK} strokeWidth="2.2" />
          <path d="M16 9 H38 L32 18 L38 27 H16 Z" fill="#D9383A" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
          <circle cx="24" cy="18" r="3.4" fill="#F6C445" stroke={INK} strokeWidth="1.6" />
        </>
      )}
    </svg>
  );
};

/**
 * Generously Scaled Interior Furniture Pieces (Image 1 cel-shaded comic detail).
 */
export const ComicInteriorItemSvg: React.FC<{ id: InteriorItemId; size?: number; className?: string }> = ({
  id,
  size = 64,
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 56 56"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={`select-none ${className}`}
  >
    {id !== 'woven-rug' && <ellipse cx="28" cy="51" rx="18" ry="4" fill={INK} fillOpacity="0.3" />}
    {id === 'code-desk' && (
      <>
        {/* Oak Studio Desk + Dual Monitor VS Code */}
        <rect x="6" y="30" width="44" height="18" rx="3" fill="#B57B4C" stroke={INK} strokeWidth="2.8" />
        <rect x="6" y="30" width="44" height="6" rx="2" fill="#D49B6A" stroke={INK} strokeWidth="2.2" />
        <rect x="12" y="10" width="32" height="20" rx="3" fill="#251E3D" stroke={INK} strokeWidth="2.8" />
        <path d="M16 16 H28 M16 20 H38 M16 24 H25" stroke="#64DF98" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="38" cy="16" r="2" fill="#F6C445" />
        <rect x="25" y="30" width="6" height="4" fill={INK} />
      </>
    )}
    {id === 'hearth' && (
      <>
        {/* Warm firelight glow */}
        <circle cx="28" cy="36" r="22" fill="#FF9838" fillOpacity="0.22" />
        <rect x="8" y="8" width="40" height="40" rx="4" fill="#A59DB8" stroke={INK} strokeWidth="3" />
        <path d="M9 22 H47 M20 8 V22 M36 8 V22" stroke="#766E8C" strokeWidth="2" />
        <rect x="5" y="7" width="46" height="8" rx="2.5" fill="#8C593B" stroke={INK} strokeWidth="2.6" />
        <path d="M16 48 V30 C16 22 40 22 40 30 V48 Z" fill="#241933" stroke={INK} strokeWidth="2.6" />
        <path d="M20 46 C20 33 36 33 36 46 Z" fill="#FF8C3B" />
        <path d="M23 46 C23 38 33 38 33 46 Z" fill="#FFE066" />
      </>
    )}
    {id === 'bookshelf' && (
      <>
        <rect x="9" y="6" width="38" height="43" rx="3" fill="#8C593B" stroke={INK} strokeWidth="3" />
        <rect x="13" y="11" width="30" height="11" fill="#241933" />
        <rect x="15" y="12" width="5" height="10" fill="#D94348" />
        <rect x="21" y="12" width="5" height="10" fill="#60AEFA" />
        <rect x="27" y="12" width="6" height="10" fill="#F6C445" />
        <rect x="34" y="13" width="6" height="9" fill="#58D68D" />
        <rect x="13" y="27" width="30" height="11" fill="#241933" />
        <rect x="15" y="28" width="6" height="10" fill="#58D68D" />
        <rect x="22" y="28" width="5" height="10" fill="#C58AF9" />
        <rect x="28" y="28" width="6" height="10" fill="#FF8C69" />
        <rect x="35" y="28" width="6" height="10" fill="#60AEFA" />
      </>
    )}
    {id === 'woven-rug' && (
      <>
        {/* Fringe tassels on left & right */}
        <path d="M2 14 H6 M2 21 H6 M2 28 H6 M2 35 H6 M2 42 H6 M50 14 H54 M50 21 H54 M50 28 H54 M50 35 H54 M50 42 H54" stroke="#FAF2E1" strokeWidth="2.4" strokeLinecap="round" />
        <rect x="5" y="10" width="46" height="36" rx="4" fill="#C93B44" stroke={INK} strokeWidth="2.6" />
        <rect x="10" y="15" width="36" height="26" rx="2" fill="#F6C445" stroke={INK} strokeWidth="2" />
        <rect x="16" y="20" width="24" height="16" rx="1.5" fill="#3876C9" stroke={INK} strokeWidth="1.8" />
        <polygon points="28,22 34,28 28,34 22,28" fill="#FAF2E1" stroke={INK} strokeWidth="1.5" />
      </>
    )}
    {id === 'cozy-bed' && (
      <>
        <rect x="9" y="8" width="38" height="41" rx="4" fill="#8C593B" stroke={INK} strokeWidth="2.8" />
        <circle cx="11" cy="8" r="3" fill="#B57B4C" stroke={INK} strokeWidth="2" />
        <circle cx="45" cy="8" r="3" fill="#B57B4C" stroke={INK} strokeWidth="2" />
        <rect x="13" y="12" width="30" height="10" rx="2.5" fill="#FAF2E1" stroke={INK} strokeWidth="2" />
        <rect x="13" y="23" width="30" height="22" rx="2.5" fill="#3B82C4" stroke={INK} strokeWidth="2" />
        <path d="M13 29 H43" stroke="#F6C445" strokeWidth="3.2" />
        <path d="M13 38 H43" stroke="#25578F" strokeWidth="2.4" />
      </>
    )}
    {id === 'potted-plant' && (
      <>
        <path d="M18 31 H38 L34 48 H22 Z" fill="#C86646" stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
        <rect x="15" y="28" width="26" height="6" rx="2" fill="#DF7B59" stroke={INK} strokeWidth="2.4" />
        <circle cx="28" cy="18" r="10.5" fill="#46B86C" stroke={INK} strokeWidth="2.8" />
        <circle cx="18" cy="22" r="7" fill="#359958" stroke={INK} strokeWidth="2.5" />
        <circle cx="38" cy="22" r="7" fill="#359958" stroke={INK} strokeWidth="2.5" />
        <circle cx="24" cy="14" r="3.5" fill="#7CE39D" />
      </>
    )}
    {id === 'trophy-stand' && (
      <>
        <rect x="16" y="34" width="24" height="14" rx="2.5" fill="#8C593B" stroke={INK} strokeWidth="2.6" />
        <path d="M16 11 H40 C40 24 34 29 28 29 C22 29 16 24 16 11 Z" fill="#F6C445" stroke={INK} strokeWidth="2.6" />
        <path d="M11 14 C11 21 15 23 18 22 M45 14 C45 21 41 23 38 22" stroke="#F6C445" strokeWidth="3" strokeLinecap="round" fill="none" />
        <rect x="25" y="29" width="6" height="5" fill="#D98C16" stroke={INK} strokeWidth="2" />
      </>
    )}
    {id === 'potion-rack' && (
      <>
        <rect x="10" y="10" width="36" height="37" rx="3" fill="#8C593B" stroke={INK} strokeWidth="2.8" />
        <rect x="14" y="15" width="28" height="25" fill="#241933" />
        <circle cx="20" cy="31" r="4.8" fill="#FF6B78" stroke={INK} strokeWidth="1.8" />
        <circle cx="28" cy="31" r="4.8" fill="#60AEFA" stroke={INK} strokeWidth="1.8" />
        <circle cx="36" cy="31" r="4.8" fill="#58D68D" stroke={INK} strokeWidth="1.8" />
        <path d="M18 22 H38" stroke="#8C593B" strokeWidth="2.4" />
      </>
    )}
  </svg>
);

/**
 * Reference Image 1 Storybook Sunset Clouds & Castle Horizon (Zero Collision Behind Hero CTA!).
 * Positioned strictly in the open center gap and lower-right hills with unique React.useId() pattern.
 */
export const StorybookHorizonSvg: React.FC = () => {
  const uid = useId().replace(/:/g, '');
  const dotPatId = `hero-halftone-dots-${uid}`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-36 sm:h-44 storybook-horizon-backdrop select-none overflow-hidden"
    >
      {/* Layer 1: 100% Edge-to-Edge Full-Bleed Rolling Halftone Hills (Zero Left/Right Cutoff!) */}
      <svg
        viewBox="0 0 1200 180"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full"
      >
        <defs>
          <pattern id={dotPatId} width="8" height="8" patternUnits="userSpaceOnUse">
            <circle cx="2.5" cy="2.5" r="1.45" fill="currentColor" fillOpacity="0.48" />
          </pattern>
        </defs>
        <path d="M0 146 Q240 104 540 132 T1080 116 L1200 122 V180 H0 Z" fill="var(--accent-solid)" fillOpacity="0.44" />
        <path d="M0 154 Q300 122 640 148 T1200 132 V180 H0 Z" fill={`url(#${dotPatId})`} />
        <path d="M0 166 Q420 144 840 162 T1200 152 V180 H0 Z" fill="var(--comic-ink)" fillOpacity="0.38" />
      </svg>

      {/* Layer 2: Centered Aspect-Locked Sunset Clouds & 3-Spire Comic Castle (Zero Spire Clipping!) */}
      <svg
        viewBox="0 0 800 190"
        preserveAspectRatio="xMidYMax meet"
        className="absolute inset-0 w-full h-full"
      >
        {/* Billowy Image 1 Sunset Clouds */}
        <g fill="var(--color-xp)" fillOpacity="0.3">
          <circle cx="290" cy="64" r="20" />
          <circle cx="316" cy="56" r="26" />
          <circle cx="346" cy="66" r="18" />
          <circle cx="426" cy="70" r="16" />
        </g>

        {/* Iconic Ivory & Crimson Castle with Crisp Subtle Comic Outlines in Open Mid-Gap */}
        <g stroke="#1F172E" strokeWidth="1.6" strokeLinejoin="round">
          <rect x="342" y="96" width="15" height="44" fill="var(--ink-secondary)" />
          <polygon points="338,98 349.5,72 361,98" fill="var(--color-danger)" />
          <rect x="360" y="82" width="19" height="58" fill="var(--ink-secondary)" />
          <polygon points="356,84 369.5,52 383,84" fill="var(--color-danger)" />
          <rect x="382" y="100" width="14" height="40" fill="var(--ink-secondary)" />
          <polygon points="378,102 389,78 400,102" fill="var(--color-danger)" />
        </g>
      </svg>
    </div>
  );
};
