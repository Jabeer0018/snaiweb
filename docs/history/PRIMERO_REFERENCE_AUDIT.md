# PRIMERO_REFERENCE_AUDIT.md

**Target Reference:** `https://primero.com/`  
**Inspection Date:** 2026-12-01  
**Viewports Inspected:** Desktop (`1440×900`) and Mobile (`390×844`)  
**Inspection Method:** Live browser navigation, interactive DOM state inspection (tabs, dropdowns, hover selectors, accordions, mobile menu, scroll), bounding box measurements, and served stylesheet extraction (`/_astro/index.C-EK2AQV.css`, `/_astro/hero-2000-claro2.DaP64MTn.css`).

---

## 1. Observed Design Characteristics

Primero.com is an editorial enterprise AI website built around generous whitespace, crisp geometric sans-serif typography, subtle paper/dot-grid textures, interactive window-framed technical previews, and restrained scroll/hover choreography.

### Key Architectural Pattern
1. **Transparent-to-Frosted Floating Navigation (`#nav`)** — `62px` height (`56px` inner bar). At `y=0`, transparent over the hero; on downward scroll it tucks upward (`is-tucked`), and on upward scroll it reveals with a frosted `backdrop-filter: blur(14px)` surface (`is-roam`). Mobile (`390×844`) uses a right-aligned `Menu` toggle opening a full-screen navigation pane.
2. **Full-Width Editorial Hero (`#hero`)** — Large, light-weight geometric sans headline (`clamp(2.25rem, 4.6vw, 4.25rem)`, `font-weight: 400`, `line-height: 1.04`, `letter-spacing: -0.03em`), concise subheadline (`17px`), primary pill CTA with an inset dark rounded-square diagonal arrow badge (`.pw-btn-ic`), secondary anchor link with downward arrow, and a horizontal proof/status strip below.
3. **Scroll-Scrubbed Vision Statement (`.statement`)** — Transitional editorial statement bridging the hero into the main content sheet.
4. **Main Content Sheet (`.sheet.is-card`)** — Rounded `40px` sheet (`width: 1359.94px` at `1440px` viewport, `40px` horizontal edge gutters) with subtle paper grain and cursor-masked dot grid.
5. **Interactive Platform Explorer (`#que-hacemos`)** — 12-column grid (`24px` gap) with a sticky left index (cols 1–4, `top: clamp(110px, 18vh, 180px)`) and right-hand preview frames (cols 5–12). Clicking any of the 4 items (`Ontology`, `Business Intelligence`, `Agents`, `Internal Apps`) expands its accordion description (`grid-template-rows: 0fr → 1fr`) and swaps/focuses the corresponding technical preview. On mobile, converts to stacked `<article>` cards with preview above text.
6. **Numbered Methodology Cards (`#como`)** — 3-column grid (`.pw-steps`) with `30px` radius cards using distinct surface contrasts (primary accent, dark ink `#0b1220`, and crisp white `#ffffff`), `tabular-nums` step numbers (`01.`, `02.`, `03.`), and fine-line technical SVG diagrams. Enters with staggered upward reveal (`translateY(56px)` → `0`, `calc(var(--i) * 0.14s)`).
7. **Interactive Category Selector (`#industrias`)** — Desktop displays inline slash-separated items (`Consumer Goods / Financial Services / ...`) where inactive items dim (`rgb(11 18 32 / 0.22)`) and the active/hovered item stays full ink (`#0b1220`) while updating a `16:10` preview card on the right. Mobile displays a vertical stacked list with `↗` links.
8. **Case Study Split Showcase (`#caso`)** — Clean white/elevated surface featuring a real structured operational preview (hourly schedule rows with monospace metrics) paired with headline, concise evidence, and a `View case study →` CTA.
9. **Dark Ink Trust & Evidence Panel (`.trv2-panel`)** — `#0b1220` dark surface (`30px` radius) with subtle radial-dot matrix and cursor spotlight, large editorial headline, primary CTA, structured metadata rows, and an expandable security/controls accordion (`aria-expanded`).
10. **Editorial Footer (`#cierre` / `footer.pie`)** — Full-bleed contrast footer with left CTA block, 2×2 link directory columns on the right, and a minimal uppercase bottom bar (`12px`, `letter-spacing: 0.06em`) with brand mark, copyright, Easter egg `404` link, `PRIVACY`, and `TERMS`.

---

## 2. Observed Typography Specification

| Token / Role | Observed Font | Size | Weight | Line Height | Letter Spacing |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Display XL (`h1.hero-frase`) | Rethink Sans | `clamp(2.25rem, 4.6vw, 4.25rem)` (~`66px` @ 1440) | `400` | `1.04` | `-0.03em` |
| Section Title (`h2.wd-title`, `.how-top h2`) | Rethink Sans | `clamp(1.875rem, 3.3vw, 3rem)` (`47.5px` @ 1440) | `400` | `1.04` | `-0.025em` to `-0.03em` |
| Sub-section (`h3.pw-step`, `.hi-h`) | Rethink Sans | `clamp(1.375rem, 1.9vw, 1.875rem)` / `1.375rem` | `400` | `1.15` | `-0.02em` |
| Body Large (`.hero-lede`) | Rethink Sans | `1.0625rem` (`17px`) | `400` | `1.5` | `0` |
| Body Base | Rethink Sans | `1rem` (`16px`) | `400` | `1.5` | `0` |
| Nav / UI (`.pw-ui`) | Rethink Sans | `0.96875rem` (`15.5px`) | `400–500` | `1.2` | `0` |
| Button (`.pw-btn`) | Rethink Sans | `0.9375rem` (`15px`) / `0.875rem` (`14px`) | `600` | `1` | `-0.005em` |
| Kicker / Eyebrow | Space Mono / Sans | `0.6875rem` (`11px`) | `500` | `1.2` | `0.12em` |
| Step Numbers / Footer Bar | Space Mono / Tabular | `0.9375rem` / `0.75rem` (`12px`) | `500` | `1.2` | `0.06em` |

---

## 3. Observed Colour & Surface Specification

- **Surfaces (Light)**: `#f3f4f6` (`--pw-paper`), `#ffffff` (`--pw-surface`), `#e6e8ec` (`--pw-surface-sunk`)
- **Ink / Foreground**: `#0b1220` (`--pw-ink`), `rgb(11 18 32 / 0.55)` (`--pw-ink-2`), `rgb(11 18 32 / 0.22)` (`--pw-ink-idle`)
- **Brand Accent (Primero)**: `#0062d3` (`--pw-sky`), `#00479c` (`--pw-sky-deep`), `#f3f6fb` (`--pw-cloud`)
- **Hairlines**: `rgb(11 18 32 / 0.06)` (light), `rgb(243 246 251 / 0.26)` (dark)
- **Radii**: Sheet `40px`, Cards `30px`, Buttons/Windows `18px`, Inner Scenes `4px`, Pills `999px`

---

## 4. Observed Layout & Spacing Specification

- **Max Container Width**: Up to `1920px` with `20px` mobile gutters shifting to `40px` at `≥1200px` (`1360px` effective sheet width at `1440px` viewport).
- **Grid**: 12-column CSS grid, `24px` column gap.
- **Section Vertical Rhythm**: `clamp(80px, 7.7vw, 128px)` (`~111px` at `1440px`).
- **Block Vertical Rhythm**: `clamp(48px, 5vw, 84px)` (`72px` at `1440px`).
- **Responsive Breakpoints**: `350px`, `600px`, `640px`, `760px`, `860px`, `900px`, `1024px`, `1200px`, `1440px`.

---

## 5. Observed Motion Specification

- **Primary Easing**: `cubic-bezier(0.16, 1, 0.3, 1)` (`--pw-ease`) for dramatic editorial reveals; `cubic-bezier(0.2, 0, 0, 1)` (`--pw-ease-ui`) for crisp UI transitions.
- **Durations**: `0.15s` (quick hover), `0.35s` (tab crossfade), `0.6s` (accordion/opacity), `1.1s` (scroll-triggered card translate).
- **Techniques**:
  - Staggered hero entrance (`0.1s`, `0.3s`, `1s` delays).
  - Scroll-direction-aware header tuck/reveal.
  - Smooth CSS `grid-template-rows: 0fr → 1fr` accordion expansion.
  - IntersectionObserver-triggered staggered card entrance (`calc(var(--i) * 0.14s)`).
  - Subtle cursor-following radial spotlight on dark panels.
  - Strict `@media (prefers-reduced-motion: reduce)` fallbacks.

---

## 6. Reference Screenshots Captured

- Desktop (`1440×900`):
  - Hero & Nav: `/Users/jabeer/.gemini/antigravity/brain/65d07592-2d82-4279-acbc-594f72e3e656/browser_sandbox/screenshots/step_23_shot_2.png`
  - Nav Dropdown: `/Users/jabeer/.gemini/antigravity/brain/65d07592-2d82-4279-acbc-594f72e3e656/browser_sandbox/screenshots/step_45_shot_1.png`
  - Interactive Platform Tabs: `step_27_shot_1.png` through `step_27_shot_5.png`
  - Methodology Cards: `step_33_shot_2.png`
  - Industries Selector: `step_33_shot_3.png`, `step_33_shot_4.png`
  - Case Study: `step_33_shot_5.png`
  - Trust Panel: `step_33_shot_6.png`
  - Footer: `step_33_shot_7.png`
- Mobile (`390×844`):
  - Full-page & Sections: `step_39_shot_1.png` through `step_39_shot_12.png`

---

## 7. Planned SNAI Adaptations

1. **Monochromatic Identity Override**: Replace Primero's `#0062d3` blue sky and landscape photography with SNAI's monochromatic white/black/grey palette (`#FFFFFF`, `#F5F5F5`, `#FAFAFA`, `#171717`, `#525252`, `#737373`, `#E5E5E5` in light mode; `#0A0A0A`, `#171717`, `#202020`, `#FAFAFA`, `#A3A3A3`, `#303030` in dark mode) + dot-grid technical engineering canvas.
2. **Typography Adaptation**: Replace proprietary `Rethink Sans` / `Space Mono` with legally available `Inter` (or `Plus Jakarta Sans` / `Inter` geometric grotesque) for display & body, and `JetBrains Mono` for technical metadata, CLI commands, and numbered labels.
3. **Hero Technical Visual**: Replace Primero's rolling-hill photo with an original interactive isometric/axonometric SVG system architecture diagram (`SNAI.` CPU/chip connected to `TERMINAL / CLI`, `NETWORK`, `MEMORY`, and `AI MODEL` with animated data pulses and interactive node inspection).
4. **4-Tab Learning Explorer (`01 / THE LEARNING EXPERIENCE`)**: Map Primero's 4-part platform section to `Learn`, `Practise`, `Explore`, and `Test` with live interactive previews (lesson terminal + system stack, CLI command & contest preview, interactive visualizers & papers, mock exam preview).
5. **4-Stage Methodology (`01 — Learn`, `02 — Understand`, `03 — Apply`, `04 — Master`)**: Adapt `.pw-steps` into a 4-column monochromatic card sequence with custom SVG technical diagrams and staggered scroll reveals.
6. **Curriculum Explorer**: Adapt Primero's interactive category selector so students can click, hover, or keyboard-navigate every actual SNAI module (`01`..`N`) to inspect topics, commands, labs, and start learning.
7. **Practical CLI Challenge & Labs**: Adapt the Case Study split panel to showcase a real university CLI contest problem (`man`-page discovery + terminal preview) and showcase the 8 interactive laboratories.
8. **Research Timeline & Examination Centre**: Present actual course papers in an editorial timeline and adapt Primero's `.trv2-panel` dark ink panel for the 10 full-length mock examinations.
