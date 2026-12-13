# SNAI_DESIGN_SYSTEM.md

**Product:** SNAI. — Systems & AI Essentials  
**Primary Reference:** `https://primero.com/`  
**Design Intelligence Layer:** `ui-ux-pro-max` skill (executed via `scripts/search.py`)  
**Palette Direction:** Monochromatic (White / Black / Grey) with Light, Dark, and System theme support.

---

## 1. Design Philosophy & Hierarchy

SNAI combines **Primero's editorial restraint, spatial rhythm, and interactive technical storytelling** with a **strictly monochromatic academic engineering palette**. Functional accent colors (`emerald`, `red`, `amber`) are reserved exclusively for semantic feedback (correct answers, failed checks, warnings, active status dots).

---

## 2. Color System (Semantic Tokens)

### Light Theme
| Token | Hex / Value | Role |
| :--- | :--- | :--- |
| `--bg-primary` | `#FFFFFF` | Primary page canvas |
| `--bg-surface` | `#F5F5F5` | Secondary / recessed surface |
| `--bg-elevated` | `#FAFAFA` | Elevated cards, panels, modals |
| `--text-primary` | `#171717` | Primary headings & body copy |
| `--text-secondary` | `#525252` | Supporting descriptions & metadata |
| `--text-tertiary` | `#737373` | Captions, kickers, muted labels |
| `--border-subtle` | `#E5E5E5` | Hairline dividers & card borders |
| `--border-strong` | `#D4D4D4` | Hover borders & input outlines |
| `--accent` | `#171717` | Primary CTA fill |
| `--accent-hover` | `#262626` | Primary CTA hover |
| `--accent-fg` | `#FFFFFF` | Text on primary CTA |
| `--code-bg` | `#F5F5F5` | Code block background (light) |
| `--code-fg` | `#171717` | Code block foreground (light) |
| `--code-header-bg` | `#EBEBEB` | Code block header bar (light) |
| `--terminal-bg` | `#111111` | Terminal simulation surface |
| `--terminal-fg` | `#FAFAFA` | Terminal text |

### Dark Theme
| Token | Hex / Value | Role |
| :--- | :--- | :--- |
| `--bg-primary` | `#0A0A0A` | Primary page canvas |
| `--bg-surface` | `#171717` | Secondary / card surface |
| `--bg-elevated` | `#202020` | Elevated panels, hover states |
| `--text-primary` | `#FAFAFA` | Primary headings & body copy |
| `--text-secondary` | `#A3A3A3` | Supporting descriptions |
| `--text-tertiary` | `#737373` | Captions, kickers, muted labels |
| `--border-subtle` | `#303030` | Hairline dividers & card borders |
| `--border-strong` | `#404040` | Hover borders & active outlines |
| `--accent` | `#FAFAFA` | Primary CTA fill |
| `--accent-hover` | `#E5E5E5` | Primary CTA hover |
| `--accent-fg` | `#0A0A0A` | Text on primary CTA |
| `--code-bg` | `#141414` | Code block background (dark) |
| `--code-fg` | `#FAFAFA` | Code block foreground (dark) |
| `--code-header-bg` | `#1E1E1E` | Code block header bar (dark) |
| `--terminal-bg` | `#050505` | Terminal simulation surface |
| `--terminal-fg` | `#FAFAFA` | Terminal text |

### Functional Status Tokens (Sparingly Used)
- **Success / Correct**: `#15803D` (light) / `#4ADE80` (dark)
- **Error / Incorrect**: `#B91C1C` (light) / `#F87171` (dark)
- **Warning / Attention**: `#B45309` (light) / `#FBBF24` (dark)

---

## 3. Typography System

- **Display & UI Sans (`--font-sans` / `--font-display`)**: `Inter` (`400`, `500`, `600`, `700`), matching Primero's crisp geometric grotesque hierarchy (avoiding decorative serifs).
- **Monospace (`--font-mono`)**: `JetBrains Mono` (`400`, `500`, `600`) for terminal commands, module IDs (`01`, `02`), binary values, technical diagrams, and kickers.

### Type Scale
| Role | Size | Weight | Line Height | Tracking |
| :--- | :--- | :--- | :--- | :--- |
| Hero Statement (`h1`) | `clamp(2.5rem, 4.6vw, 4.25rem)` | `600` | `1.04` | `-0.035em` |
| Section Headline (`h2`) | `clamp(1.875rem, 3.2vw, 2.875rem)` | `500` | `1.06` | `-0.03em` |
| Module / Card Title (`h3`) | `clamp(1.25rem, 1.8vw, 1.625rem)` | `500` | `1.15` | `-0.02em` |
| Body Large | `1.0625rem` (`17px`) | `400` | `1.55` | `-0.005em` |
| Body Base | `1rem` (`16px`) | `400` | `1.6` | `0` |
| Reading Prose (Lessons) | `1rem` (`16px`), max-width `68ch` | `400` | `1.7` | `0` |
| Kicker / Eyebrow (`mono`) | `0.6875rem` (`11px`) | `500` | `1.2` | `0.12em` |
| Metadata / Caption | `0.8125rem` (`13px`) | `400–500` | `1.4` | `0` |

---

## 4. Layout, Spacing & Radii

- **Container Max Width**: `1440px` (`max-w-[1440px]`) for editorial landing & explorer sections with `px-5 sm:px-8 lg:px-10` gutters; `max-w-7xl` (`1280px`) for documentation/reading & workspace pages.
- **Radii**:
  - Editorial Showcase Panels: `24px` (`rounded-3xl`)
  - Interactive Cards / Terminal Windows: `16px` (`rounded-2xl`)
  - Controls / Inputs: `10px` (`rounded-xl`)
  - Primary Pill CTAs: `9999px` (`rounded-full`) with inset `↗` / `→` icon badge.
- **Breakpoints**: `375px`, `390px`, `640px`, `768px`, `1024px`, `1280px`, `1440px`, `1920px`.

---

## 5. Motion & Interaction System

- **Easing**: `cubic-bezier(0.16, 1, 0.3, 1)` (editorial reveal) and `cubic-bezier(0.2, 0, 0, 1)` (UI feedback).
- **Durations**: `150ms` hover/press, `300ms` tab swap, `500ms` accordion/panel expand, `700ms` scroll reveal.
- **Scroll Behavior**: Lightweight IntersectionObserver (`Reveal` wrapper component) with `once: true`, subtle `translateY(20px) → 0` + `opacity: 0 → 1`.
- **Reduced Motion**: `@media (prefers-reduced-motion: reduce)` disables all non-essential transforms, pulses, and transitions.

---

## 6. Accessibility & Theme Parity Checklist

- Contrast ≥ 4.5:1 for all body & secondary text in both `#FFFFFF` and `#0A0A0A` modes.
- Visible `:focus-visible` ring (`2px solid var(--accent)`, `offset: 2px`) on every interactive element.
- Touch targets `>= 44×44px` on mobile controls.
- Dual-theme Shiki & inline code blocks using `--code-bg` / `--code-fg` / `--inline-code-bg` / `--inline-code-fg` so dark-on-dark never occurs.
- Theme switching persists via `localStorage` (`snai-theme`) without resetting React state, terminal history, or exam answers.
