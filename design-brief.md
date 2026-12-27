# Axiom CS Studio: Higgsfield Website Design Brief & Brand Lock

Animation mode: non-animated (explicit user choice: interactive VS Code IDE coding platform with live playable toys, CodeMirror 6 editor, and tactile FLIP algorithm animations rather than passive scroll-scrub video)

## 1. Anti-Convergence Ledger & Tier-1 Technique (`review-rubric.md` §A.9d, §A.9f.3)
- **Previous Session Axes:** Tidepool Lab teal `#1FB5A5` on warm `#F4F8F7` canvas, Bricolage Grotesque + Inter pairing, 3-CTA hero cluster, flat static cards, uniform rounded-xl cards, permanent double sidebars.
- **Current Build Axes (Differs on 6/6):**
  1. **Palette family:** Dual-Polarity VS Code `Tokyo Storm` (`#11141F` / `#1B2030` / `#225FD9`) + `Daylight Modern` (`#F9FBFD` / `#FFFFFF` / `#1A6CE0`) — explicitly requested by user ("make the website look like vs code ide both in dark and light mode").
  2. **Type pairing:** Unified `JetBrains Mono Variable` across display (`50.4px` Hero, `41.6px` Page H1), UI, and code, with semantic multi-colored syntax tokens — explicitly requested by user ("make the text look like a coding text which is multi colored and please use the same fonts as them").
  3. **Hero architecture:** Asymmetric 50/50 Interactive Workbench Split (2-line numbered display title + single primary CTA + quiet `Personalize goal` link on left; live playable Binary Search / Swap Sort lab bench on right).
  4. **Tier-1 interactive technique (non-animated path):** Live in-hero Binary Search & Swap Sort playground + 4 interactive mini-IDE Track Sandboxes (`dijkstra.viz`, `memory_ptr.c`, `linq_pipe.cs`, `fib_gen.py`) + GPU-composited FLIP dual-encoded algorithm visualizer with optional pentatonic marimba audio.
  5. **CTA garments:** Tactile 2px-lip primary button (`<= 3` words), quiet hairline secondary controls, underlined text link (`Personalize goal`), and native IDE segmented tabs with full WCAG 2.1.1 arrow-key navigation.
  6. **Corner language:** Sharp concentric VS Code IDE radii (`10px` outer / `8px` card / `6px` control / `4px` chip).

## 2. Exact 8-Scene Storyboard & Layout Plan (`reference-boards.md` + `game-2d-animation.md` + `game-textures.md`)
Zero consecutive layout family repeats across all 8 scenes:
1. **Scene 01 (`/` Hero):** Asymmetric 50/50 Interactive Split (`01 master how` / `02 code thinks()` + HeroLabBench + tactile brushed slate / cotton paper surface textures).
2. **Scene 02 (`/` Track Gallery):** 2x2 Interactive Mini-IDE Playground Grid (`pick your track()` + spring hover physics).
3. **Scene 03 (`/` Skill Map):** Connected Horizontal 4-Stage SVG Node Path (`skill.map()`).
4. **Scene 04 (`/learn/:track`):** 33/67 Collapsible Syllabus Spine + Flat PRIMM Workbench (`track::Algorithms & DSA`).
5. **Scene 05 (`/visualizer/:algo`):** 58/42 (`7/5`) Live Instrument Deck + `trace.live()` Synced Multi-Language Code (`algo::Quick Sort`).
6. **Scene 06 (`/judge/:problem`):** Resizable 42/58 Problem Spec (`Description` / `Hints` tabs) + CodeMirror 6 IDE Split (`practice.solve()`).
7. **Scene 07 (`/dashboard`):** Daylight Modern Light Polarity 2-Row Bento (`today.plan(15m)` + Unified Streak & Rank + 3D-Flip `memory.review()` + `heatmap[12w]`) with collapsible `account.privacy()`.
8. **Scene 08 (`/#axiom-rpg-world` + Global Familiar):** Interactive Bottom RPG Overworld (`citadel.explore()`) with seamless toroidal terrain textures (`rpg_circuit_turf.png`, `rpg_cobble_path.png`), 4 interactive landmark portals + Arena Boss Duel, collectible `+5 XP` syntax runes, AND **Byte**, a global interactive RPG Mage-Knight companion who reacts to XP, patrols the page, and casts real Light/Dark theme spells!

## 2b. Tactile Seamless Texture System (`public/textures/`)
- `ide_slate_grain.png` (RGBA transparent micro-grain preserving `#1B2030` card elevation in Tokyo Storm; disabled in HC/forced-colors)
- `ide_paper_grain.png` (RGBA transparent cotton drafting grain preserving `#FFFFFF` card elevation in Daylight Modern; disabled in HC/forced-colors)
- `rpg_circuit_turf.png` & `rpg_cobble_path.png` (Crisp geometric Tokyo Storm nocturnal courtyard & basalt path)
- `rpg_daylight_turf.png` & `rpg_daylight_path.png` (Sunlit Daylight Modern architectural courtyard & limestone path; disabled in HC/forced-colors)

## 3. Brand Lock (`higgsfield-brandkit`)
- **Brand Name & Mark:** `Axiom CS Studio` with locked vector geometric `Ax` mark (`public/favicon.svg` + inline `<AxiomMark />`).
- **Primary Brand Accent:** Sapphire `#60A5FA` (Dark, ink `#0E1629`, ~8.2:1 AAA) / Royal Azure `#1A6CE0` (Light, ink `#FFFFFF`, ~5.4:1 AA+). High-Contrast modes lock to Sapphire/Azure hue `258` (`>= 7:1` AAA).
- **Track Color Signatures:**
  - Algorithms & DSA (`dsa`): Emerald `#34D399` (Dark) / `#059669` (Light)
  - C Systems (`c`): Cyan-Sky `#38BDF8` (Dark) / `#0284C7` (Light)
  - C# & .NET (`csharp`): Lavender `#A78BFA` (Dark, dark ink `#160B2E`) / `#7C3AED` (Light, white ink `#FFFFFF`)
  - Python Mastery (`python`): Sunburst Gold `#FBBF24` (Dark, dark ink) / Marigold `#F59E0B` & Burnt Amber `#B45309` text (Light)
- **Syntax Highlighting Lock (WCAG AA+ >= 5.1:1 Light, >= 7.0:1 Dark):**
  - Keyword: `#C084FC` (Dark) / `#6D28D9` (Light)
  - Function: `#38BDF8` (Dark) / `#0369A1` (Light)
  - String: `#34D399` (Dark) / `#047857` (Light)
  - Number: `#FBBF24` (Dark) / `#B45309` (Light)
  - Type: `#2DD4BF` (Dark) / `#0F766E` (Light)
  - Operator: `#FB7185` (Dark) / `#BE123C` (Light)
- **Strict Guards:** Zero em-dashes or en-dashes in user-visible UI copy, zero `h-screen` / `100vh` traps (`min-h-dvh` / `100dvh` only), zero ambient hero glows, zero double sidebars, zero hardcoded OS emojis as UI icons, local code persistence in `localStorage`, and full WCAG 2.1.1 arrow-key navigation on all `role="tablist"` groups.

## 4. Higgsfield CLI Production Pipeline
- **Reference Boards (`gpt_image_2_6`, 0.75 credits/board):** 8 landscape 16:9 2K boards (`--aspect_ratio 16:9 --resolution 2k`)
- **Vector Brand Mark (`recraft_v4_1 --model_type vector`):** 3 geometric `Ax` SVG candidates
- **Showcase Motion Clip (`seedance_2_5`, 1080p):** 12s continuous camera glide from Hero Binary Search cut through Quick Sort bars into Daylight Modern Dashboard
- **Tactile Audio Foley (`seed_audio`):** Crisp wooden keycap clicks, pentatonic marimba sorting notes, warm 3-note solve chord
- **2D RPG Spritesheets (`autosprite` + `seedance1_5`):** Generate animated walk/idle/cast spritesheets for Byte and NPC guardians (`higgsfield generate create autosprite --kind walk --frame_count 12 --frame_size 256 --remove_bg default --wait`)
- **Seamless PBR Terrain Tiles (`gpt_image_2` + `scripts/pipeline.py`):** Seamless tileable dark slate, cotton paper, circuit turf, and basalt stone tiles
- **Creative Retention Check (`brain_activity` Virality Predictor):** Attention and hook verification on final launch video
