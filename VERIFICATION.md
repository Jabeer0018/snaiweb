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
