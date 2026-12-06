# VISUAL_COMPARISON_REPORT.md

**Reference Benchmark:** `https://primero.com/`  
**Redesigned Target:** `http://localhost:3005/` (SNAI. — Systems & AI Essentials)  
**Comparison Viewports:** Desktop `1440×900`, Mobile `390×844`

---

## 1. Side-by-Side Comparison Matrix

| Dimension | Primero.com (Observed) | SNAI. Redesigned (`localhost:3005`) | Intentional Adaptation Notes |
| :--- | :--- | :--- | :--- |
| **Navigation** | `62px` sticky bar, brand left, links center-right, frosted backdrop on scroll, full-screen mobile overlay | `62px` sticky bar, `SNAI. \| SYSTEMS & AI ESSENTIALS` left, 7 core links center, Search (`⌘K`) + Saved + ThemeToggle right, full-screen dark mobile overlay | Added `⌘K` global search, Saved bookmarks, and 3-way ThemeToggle for student study workflow |
| **Hero Proportions** | Geometric sans `h1` (`clamp(2.25rem, 4.6vw, 4.25rem)`), `1.04` line-height, `-0.03em` tracking, pill CTA with inset dark square `↗` badge | Geometric sans `h1` (`Inter`, `clamp(2.5rem, 4.6vw, 3.75rem)`), `1.03` line-height, `-0.035em` tracking, pill CTA with inset `↗` badge + `Explore curriculum →` | Replaced landscape sky photo with interactive monochromatic `HeroSystemVisual` architecture diagram (`SNAI.` core chip + 4 clickable system buses) |
| **Color Palette** | `#f3f4f6` / `#ffffff` / `#0b1220` + `#0062d3` sky blue | Strictly monochromatic `#FFFFFF` / `#F5F5F5` / `#FAFAFA` / `#171717` (Light) and `#0A0A0A` / `#171717` / `#202020` / `#FAFAFA` (Dark) | Preserves user's monochromatic black/white/grey preference; functional colors used sparingly for pass/fail/status |
| **Interactive Platform** | 4-part sticky index (`Ontology`, `BI`, `Agents`, `Internal Apps`) + macOS-framed previews | 4-tab explorer (`Learn`, `Practise`, `Explore`, `Test`) inside dark `#141414` showcase panel with terminal window + 4-layer OS stack | Adapted to SNAI's 4 core student workflows |
| **Methodology** | 3-column `.pw-steps` contrast cards (`01.`, `02.`, `03.`) with line-art SVGs | 4-column contrast cards (`01. Learn`, `02. Understand`, `03. Apply`, `04. Master`) with geometric SVGs | Expanded to 4 stages matching SNAI's pedagogical sequence |
| **Category Selector** | Interactive industry list with hover/click state updating right preview | Interactive `CurriculumShowcase` listing all actual SNAI modules (`C00`–`C16`) with click, hover, and keyboard focus updating the sticky module inspector | Accessible via keyboard & mobile tap (not hover-only) |
| **Case Study / CLI** | White split panel (`Sede Café`) with operational table + `View case study →` | Elevated split panel featuring a real university CLI contest problem (`man`-page discovery + dynamic validator) + `Start Challenge ↗` | Adapted from enterprise case study to practical CLI contest showcase |
| **Dark Ink Panel** | `.trv2-panel` (`#0b1220`) with radial dot matrix | `07 / Examination Centre` dark `#141414` panel with `.bg-dot-matrix-dark` showcasing the 10 full-length mock examinations | Adapted from investor/security trust panel to SNAI's 10 mock exams |
| **Footer** | Contrast footer with left CTA + 2×2 link columns + uppercase bottom bar | Dark `#171717` / `#050505` footer with left CTA + 4 link columns + uppercase bottom bar (`Student Learning Resource · Public Edition`) | Explicitly states student learning resource status without claiming official university endorsement |

---

## 2. Reference & Verification Screenshots

- **Primero Desktop (`1440×900`):** `step_23_shot_2.png` (Hero), `step_27_shot_2.png` (Platform), `step_33_shot_2.png` (Methodology), `step_33_shot_3.png` (Industries)
- **SNAI Desktop (`1440×900`):** `step_2_shot_1_desktop_hero_light.png`, `step_6_shot_1_desktop_sec01_fixed.png`, `step_14_shot_1_desktop_sec02_methodology_1440.png`, `step_14_shot_2_desktop_sec03_curriculum_1440.png`, `step_14_shot_3_desktop_sec07_exam_centre_1440.png`, `step_14_shot_4_desktop_footer_1440.png`, `step_14_shot_5_desktop_hero_dark_1440.png`
- **SNAI Mobile (`390×844`):** `step_38_shot_1_mobile_hero_header.png`, `step_40_shot_1_mobile_nav_menu_open.png`
