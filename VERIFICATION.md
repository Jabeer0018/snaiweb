# Study Desk release

The dashboard and sidebar replace the old homepage and carousel. Historical results below describe earlier releases only.

## Checks for this build

- Production export, TypeScript and link validation. The export has 156 HTML documents and 153 different internal link paths.
- Run npm test for command, grading, alternative solution, syllabus and assessment checks.
- Run python tests/preview.py to exercise a port conflict, the health endpoint and snapshot preservation on a malformed upload.
- Start node preview.mjs and set TEST_URL to its printed address without a trailing slash. With Python Playwright and Chromium available, run the files in tests individually. Set CHROMIUM_PATH if using a standalone browser.
- dashboard.py covers the system theme, sidebar, mobile menu, countdown and real lesson completion. studio.py covers search, resume, due review and doubt notes. interior.py covers 17 routes in both themes at five widths. study.py checks quiz retry, exam timing and encrypted restore. Use a temporary home directory for study.py because the preview writes a test profile. discovery.py exercises the terminal. labs.py checks coding and visualizers. model.py opens the seven AI experiments.

## Scope

Progress belongs to the local browser and origin. An encrypted profile is a manual snapshot. The terminal simulates a subset of shell behavior. This is a practice tool. The preview is loopback-only and is not a hosted assessment service. Browser tests used Chromium. Mac Safari and classroom usability remain unverified.

---

# Historical results

# Model Studio verification

The production export passed tests/model.py in Chromium for all seven guided experiments at 320, 390, 768 and 1366 pixels. Correct and incorrect feedback, lesson links, the homepage entry and live controls passed. The earlier Charcoal Workspace record follows.

# Charcoal Workspace verification

Next production export, lint and type checks passed. Browser tests used Chromium. No physical Safari test.

## Interior pages

    Homepage navigation, six sections, filtering, separate lab, manual shortcut, terminal and mobile reader passed
    light 17 routes across five widths passed
    dark 17 routes across five widths passed

## Site interface

    Lab carousel, arrow keys, search, menu and persistent theme passed
    Three sections and full-screen menu passed at six viewport sizes
    Lesson resume and due review count passed without page errors

## Study progress

    Locked after feedback, separate Learning mode and reload passed
    Notebook, category, retry persistence, first attempt and scheduled review passed
    Expired paper auto-submit and negative marking passed
    Model Studio, command sandbox and responsive layouts passed
    Encrypted profile save and restore passed
    Homepage target and browser error check passed

## Content

    30 coding tasks, 15 contests × 6 datasets, negatives and alternatives passed
    Branch switching, conflicts, redirects, command errors, review intervals, 32 lesson prompts and 66 knowledge checks passed.
    400 items, 10 unique keys, 267 templates. Full and retry grading passed.
    Discovery passed: 30 tasks, 90 dataset checks, blank and fixed answers rejected for full marks, required tools, alternative cut syntax and original input preservation.
    wc options, standard input, executable lookups, missing files and usage passed.
    562 item keys across 20 modules, blanks, penalties and invalid selections passed.

## Link audit

    154 HTML documents checked, 151 internal paths, zero missing targets.

## Playground

    submit {'solved': False, 'bestPassed': 4, 'totalChecks': 4, 'hiddenPassed': False}
    submit {'solved': True, 'bestPassed': 4, 'totalChecks': 4, 'hiddenPassed': True}
    restored draft
    dark smoke passed

## Visualizers

    visualizers OK
    recall OK []

## Discovery

    49 references, new tab and full screen passed
    Manual, workspace, three modes, reload, exam submission and expiry passed.
    All 30 exercises passed in browser worker.

## AI lessons

    quiz-11 attention-and-transformers 10/10, slider and recall passed
    quiz-12 training-and-bigrams 10/10, slider and recall passed
    quiz-13 perplexity-and-benchmarks 10/10, slider and recall passed
    quiz-14 models-and-learning 10/10, slider and recall passed
    quiz-15 learning-signals-and-agents 10/10, slider and recall passed
    All 50 questions, scores, reopening, retake and lesson return passed.
