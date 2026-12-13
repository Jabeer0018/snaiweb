# SNAI Course | Systems and AI Essentials

Public Next.js study site with 21 modules, 32 lessons, 66 command references, 30 discovery exercises, 30 coding tasks, 15 CLI contests, 15 theory quizzes with 210 questions and 10 practice exams. No account, database or API key is required.

## Study Desk
Use Playground to switch between Command Discovery, CLI labs, coding
challenges, quizzes, visualizers and mock tests. Browse questions jumps
to the bank. The difficulty filter groups levels 1–2, 3–4 and 5.
Click a command in the task to read its manual. Press q to return.
The ls shortcut fills the prompt. Press Enter to run the command.
On a lesson, Focus mode hides the navigation and sidebars. Escape exits.
The visualizer address now follows the selection, so reload keeps the lab.

Dashboard
Open Settings to add a display name and exam date. Progress shows your
lesson checklist. Use the sidebar or phone menu to open each study area.
Search with Command or Control + K. Your system theme is used unless you
choose light or dark. The dashboard counts lessons marked complete, and
accuracy uses the latest independent answer per recorded question.
Use Settings to save an encrypted profile before moving to a new address.
Coding drafts stay on this browser. Doubt notes can be copied for a tutor.
The study plan uses this browser's reading history and scheduled reviews.

Study Edition
Use Practice for a scored first attempt or Learning to change answers.
Open Revision > Mistake Notebook to tag a miss, retry and plan a review.
Open /practice on the preview address to build a timed exam. Try a
command from Commands, or open Playground > Visualizers > Model studio.
Progress stays in this browser. Use the encrypted backup controls to move
a snapshot manually. Keep your passphrase safe. There is no password reset.
Older quiz and mock scores remain separate from these revised attempts.

Local preview recomputes custom paper grades and stores optional encrypted backups under ~/.snai-study. Static hosting uses client grading and file backups. The browser receives answers. Use this for self-study only. Run python3 scripts/build-practice.py from the project root after source bank updates, then test and rebuild.

## Open the bundled site

Extract the entire archive. Run `node preview.mjs` from this folder with Node 22 or 24. On macOS the launcher requests the default browser. Keep the terminal open. The preview uses the bundled static export in `out` and binds only to the loopback interface. The first available port from 3000 to 3015 is used. Switching between localhost and 127.0.0.1 or between ports changes the browser storage origin.

### Command Discovery

Each Command Discovery link opens a dedicated /lab tab. Click the expand icon for true fullscreen when your browser allows it. Drag the divider, use arrow keys or double-click it to reset. The bank stays open and receives score changes.

The default Playground opens 30 tasks across five levels. Search for placement in Guided mode, then type `man cut`. Use / to search, Enter to confirm, n/N for matches, arrows for scrolling, Space/b for pages, g/G for the ends and q to return. Independent unlocks hints after an attempt. Exam offers one submission per attempt with no hints. The clock runs through reloads. Expiry checks the script when the workspace is active or restored.

Use Script to submit. A browser worker runs each submission in fresh in-memory filesystems for the sample and two additional inputs. The grader checks the tool, output, destination and preserved inputs. Replay with individual tools disabled helps detect unrelated invocations. This heuristic can miss workarounds. The exercises, reference answers and timer are client-side. Use these marks for practice only.

Type `help` for the reference index and `help wc` to see why Bash treats external tools differently. Try `wc --help`, `man wc`, `info wc`, `apropos count`, `whatis wc`, `type wc` and `which wc`. The manual combines local explanations with utility help and examples. The info shortcut opens this same reference. It does not ship GNU Info. Tab completes commands or initial filenames. Arrow keys recall terminal commands. Ctrl+L clears the terminal and Cmd/Ctrl+Enter submits from Script.

Best scores, non-exam drafts, split and font preferences use local storage. Other users of the same browser profile can see saved work. Active attempts use tab session storage. Reloading resets experimental files and terminal history in Discovery. References include options outside the supported lab subset. See public/discovery/REFERENCE.txt for attribution. Shell behaviour and options can differ from a full Linux installation. See public/discovery/NOTICE.txt for the bundled runtime. Edit content/discovery.json and run npm test after changing a question.

### Original CLI labs and other practice

Open the link below the Discovery bank or visit `/playground?tab=contest` for the 15 original labs.

- Choose Guided to start or resume a lab. Timed mode is a self-paced countdown and permits work after the clock reaches zero. Terminal history and simulated files in guided labs stay in the current tab through reloads when session storage is available. History is limited to 50 commands and the saved output to 120 entries.
- Open History or press Control + R in the terminal. Select one command to edit it or append history to the script. Review the result before submitting. The editor accepts Command/Control + Enter to submit in CLI labs. In coding challenges that shortcut runs a preview and adding Shift submits the script.
- Zen mode reduces surrounding navigation. Escape exits fullscreen first and then Zen. Use A− and A+ for terminal font size.
- Each lesson includes a prediction prompt and suggested practice. Revision shows due knowledge checks locally. A wrong answer becomes due immediately. Correct answers schedule reviews at intervals of 1, 3, 7, 14 and 30 days. Early correct answers do not advance the schedule. These are in-app reviews with no notifications.
- CLI and coding exercises grade a simulated filesystem. Git supports basic tracked snapshots and simple clean merges. There is no actual repository, remote connection or full Unix compatibility. The simulator stores text and models compressed files without real binary compression. Do not paste private information into a lab.
- Earlier accepted coding completions in this browser remain historical results. Re-submit a task to test your solution against the new checks.

## Edit the source

Open a terminal in this folder. The release was tested with Node 24 and npm 11. Internet access is needed to install packages and obtain the Google fonts used by Next during compilation.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. To verify a production build, stop the development server and run these commands.

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm start
```

## How it works

- Learn includes shortcuts to the reading and knowledge checks. Commands supports combined filters and a reset control. Resources includes papers.
- Playground → CLI contest. Run checks tests only the visible workspace. Open Solution Script and submit to replay the script against three fresh datasets. Only a successful submission earns Solved. Drafts use tab session storage. The simulator approximates a subset of Linux and Git, without a host shell or real remote pushes.
- Playground → Mock Tests. Each test contains 40 questions worth 144 points. The opening section mixes theory-bank review with scenario questions. Some cases share a structure. Use Retry Incorrect to practise missed items. A retry is scored only against its own questions.
- Revision groups the last answer for each attempted mock question by module or paper. It excludes skips. Each exam retains up to 20 results in the current browser. The static Next route at /api/practice/[module] supplies follow-up checks for the 20 modules with questions.
- The test hub receives metadata only. Each individual mock page receives its own question bank including answers. These are self-study materials and cannot enforce proctored marks.

## Upgrading from the original

Keep a backup of your old source. Deploy the new folder as a complete project. Existing browser data is tied to the site origin. Bookmarks and reading history use their previous keys. CLI progress now checks hiddenPassed before awarding Solved. Existing non-Git coding completions carry over. The five revised Git exercises need fresh submissions. Version 3 keeps new mock results separate because question order and answer positions changed. Previous results and unfinished attempts remain under the old local storage key and are not shown in the new interface. Clearing site data removes them.

## Maintaining the project

See tests/verify.mjs for executable checks. Edit the active JSON files under content/playground and content/quizzes, not the archive files. The name challenges-100.json is retained for compatibility. Run the checks after editing content. The original project reports in docs/history are historical only.

## Optional browser regression test

With the production server running on port 3000, run the following from the project root in a separate terminal with Python 3 and a virtual environment.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium
python3 tests/browser.py
python3 tests/labs.py
python3 tests/discovery.py
python3 tests/ai-lessons.py
```

Set TEST_URL to a different local origin if needed. The test uses a new browser context. It checks the page widths, a scored retry after a reload, revision practice, provisional checks, validated submissions and a draft restored after reloading.

## Refresh the preview

On macOS or Linux, run `npm run build:preview` and `python3 tests/links.py`. The preview stays at its last exported version until rebuilt. Normal Next.js development uses `npm run dev`. The bundled launcher needs no installed JavaScript dependencies.
