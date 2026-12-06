# REGRESSION_TEST_REPORT.md

**Test Date:** 2026-12-01  
**Environment:** Next.js `15.5.29` production build (`http://localhost:3005`)  
**Tooling:** `tsc --noEmit`, `next lint`, `next build`, sandbox verification (`executeScript` + `validateAgainstMultipleSeeds`), and live browser verification (`1440×900`, `1024×768`, `768×1024`, `375×812`) in Light & Dark modes.

---

## 1. Build, Typecheck, Lint & Sandbox Validation Results

| Check | Result | Notes |
| :--- | :--- | :--- |
| `npm run typecheck` (`tsc --noEmit`) | **PASS** | 0 errors |
| `npm run lint` (`next lint`) | **PASS** | 0 warnings or errors |
| `npm run build` (`next build`) | **PASS** | 146/146 static pages compiled cleanly |
| Coding Challenges (`challenges-100.json`) | **PASS** | 30/30 reference solutions passed `executeScript()` |
| CLI Contest Multi-Seed (`contest-challenges.json`) | **PASS** | 20/20 worked solutions passed `validateAgainstMultipleSeeds()` across seeds `[101, 202, 303]` |

---

## 2. Browser QA Results (Light & Dark Modes)

- **Console Errors:** `0` across all routes and interactions.
- **Failed Network Requests (`status >= 400`):** `0`.
- **Viewports Tested:** `1440×900` (desktop), `1024×768` (narrow laptop), `768×1024` (tablet), `375×812` (mobile) — zero horizontal page overflow across all viewports.
- **ExpandableTable Modal:** Verified inline scroll, `"Expand table"` trigger, `~94%` desktop width (`1353.6px` @ `1440px`, `962.6px` @ `1024px`), full-screen mobile modal (`375×812`), sticky `thead`, `Escape` close, focus restoration, and preserved background scroll position.
- **Navigation & Integration:** Verified 5-item navbar (`Learn | Commands | Playground | Revision | Resources`), Papers inside `/resources` (with `/papers` & `/papers/[slug]` preserved), and Mock Tests inside `/playground?tab=mock-tests` (with `/mock-tests` & `/mock-tests/[examId]` preserved).
- **Interactive Difficulty Filters:** Verified `All Questions (30)`, `Easy (10)`, `Medium (12)`, and `Hard (8)` cards filter accurately and stay synchronized with the difficulty dropdown.

---

## 3. Root-Cause Bugs Discovered & Fixed

1. **`lib/sandbox-engine.ts` — `gzip -k` ignored `-k`:** `gzip` deleted the input file even when `-k` (`--keep`) was specified. Fixed to preserve source files when `flags.includes("k")`.
2. **`lib/sandbox-engine.ts` — `git checkout`/`switch` `args[0]` bug:** `args.find(...)` matched `"checkout"` instead of `args.slice(1).find(...)`. Fixed.
3. **`lib/sandbox-engine.ts` — `git push -u origin main` branch index bug:** `args.filter(...)` matched `"origin"` instead of `"main"`. Fixed using `args.slice(1).filter(...)`.
4. **`components/CommandBlock.tsx` — Table clipping:** `overflow-hidden` clipped wide flag tables on narrow screens; replaced with `<ExpandableTable>`.
5. **`components/PlaygroundClient.tsx` — Light-mode contrast & hardcoded counts:** Fixed `text-emerald-400`/`text-rose-400`/`text-blue-400` low contrast on light surfaces and replaced hardcoded `100` / `160` strings with dynamic counts.
6. **`components/Navbar.tsx` — `1024px` subtitle wrapping:** Restricted `"Systems & AI Essentials"` subtitle to `xl:inline-block whitespace-nowrap`.
7. **`lib/man-pages.ts` — Missing `man gzip`:** Added `gzip` manual entry covering `-d` and `-k`.
