# DESIGN.md — Axiom CS Studio ("Tidepool Lab")

Lead product design and frontend engineering specification for **Axiom CS Studio**, an interactive computer science learning platform (PRIMM curriculum, Naps-leveled algorithm visualizer, multi-language Online Judge in Python 3 / ISO C17 / C# .NET, and FSRS-6 spaced-repetition mastery dashboard).

## Tech Stack
- Tailwind CSS v4 (CSS-first `@theme` tokens) with semantic OKLCH custom properties and CSS Relative Color Syntax.
- 5 themes: `system` (default, resolves to `light` unless OS prefers dark), `light`, `dark`, `hc-dark`, `hc-light`.
- Routes: `/` (Home), `/learn/:track` (Curriculum), `/visualizer/:algo` (Visualizer), `/judge/:problem` (Online Judge), `/dashboard` (Mastery).

## Core Visual Direction: "Tidepool Lab"
Data structures are physical toys you can touch, compare, and solve. The app must feel crisp, alive, warm, and human-made — NEVER like a generic dark SaaS dashboard or an AI-generated template.

### Color System (60-30-10 Rule — OKLCH)
- **Light Mode (default for reading clarity):**
  - Canvas: `#F4F8F7` (cool aqua-tinted off-white, never harsh `#FFFFFF` or generic beige/cream)
  - Surface 1 / 2: `#FFFFFF` / `#EAF1F0`
  - Primary Ink: `#0E2328` | Muted Ink: `#4A6066` (>= 4.5:1 on canvas)
- **Dark Mode (tinted, never pure black):**
  - Canvas: `#0B1A1D` (deep teal-ink)
  - Surface 1 / 2: `#11252A` / `#183238`
  - Primary Ink: `#E6F1F0` | Muted Ink: `#9FB5B8`
- **Brand & Semantic Accents (<10% of viewport):**
  - Brand / Correct / Settled: Aqua `#1FB5A5` (light) / `#3CD3C1` (dark). **CRITICAL CONTRAST RULE:** Text on solid Aqua fills MUST be dark teal `#05302B` (~7:1), NEVER white.
  - XP / Comparing / Warning: Amber `#F5A623` (light) / `#FFB940` (dark).
  - Swap / Error / Danger: Coral `#E8553F` (light) / `#FF6E58` (dark).
  - Pivot / Data Highlight ONLY: Violet `#7A5CF0` (light) / `#9C85FF` (dark) — NEVER use violet/purple as the global brand accent.
- **Track Color Identities:**
  - Algorithms & DSA (`data-track="dsa"`): Aqua `#1FB5A5`
  - C Systems (`data-track="c"`): Sky `#3D9BF0`
  - C# & .NET (`data-track="csharp"`): Violet `#7A5CF0`
  - Python Mastery (`data-track="python"`): Amber `#F5A623`

### Typography (Loud/Quiet Pairing)
- **Display & Big Numbers:** `Bricolage Grotesque` (variable) — bold, expressive headings and KPI counters (`tabular-nums`).
- **UI & Reading Body:** `Inter Variable` — clean, legible body copy (`16px` base, `1.5`–`1.6` line-height, max `68ch`–`72ch` measure).
- **Code & Data Values ONLY:** `JetBrains Mono Variable` — NEVER use monospace ALL-CAPS eyebrow labels above headings.

### Three-Material System (Depth = Affordance)
1. **Flat (`.surface-flat`):** Reading surfaces, lesson text, code editors, judge statements. Zero unnecessary shadows.
2. **Tactile (`.surface-tactile`):** Primary CTAs, answer choices, array tiles, sorting bars. Subtle top highlight + solid 3–4px bottom lip shadow that compresses (`translateY(2px)` in 90ms) on press.
3. **Disciplined Glass (`.surface-glass`):** Floating layers ONLY (mobile bottom tab bar, ⌘K command palette, top-bar HUD chip, celebration overlay). Never place frosted glass behind dense text.

### Hard Guardrails
- **Anti-AI-Slop Rules:** No indigo/blue-500 primary buttons, no purple-to-cyan hero glows, no uniform `grid-cols-3` identical card rows, no tracked-out ALL-CAPS mono eyebrows, no `→` appended to every link, no emojis used as UI icons (always use Lucide/custom SVG).
- **Accessibility (WCAG 2.2 AA):** Minimum `4.5:1` text contrast; `24×24px` minimum target size (`44px` preferred on touch); floating UI/toasts must NEVER obscure focused or interactive elements (SC 2.4.11); preserve WCAG 2.1.2 keyboard-safe Tab handling in code editors; preserve dual encoding (color + pattern + icon) in visualizers; respect `prefers-reduced-motion: reduce` and `prefers-reduced-transparency: reduce`.
- **Ethical Gamification:** No guilt-tripping copy, no paywalled streak freezes, XP rewards correctness and spaced recall, and every celebration is skippable.
