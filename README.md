# SNAI Course | Systems and AI Essentials

Run node preview.mjs with Node 24. See PLAYGROUND.md for Linux execution and course grading.
 

Public Next.js study site with 21 modules, 32 lessons, 66 command references, 30 discovery exercises, 30 coding tasks, 15 CLI contests, 15 theory quizzes with 210 questions and 10 practice exams. Progress stays in your browser.

## Study Desk
Use Playground to switch between Command Discovery, CLI labs, coding
challenges, quizzes, visualizers and mock tests. Browse questions jumps
to the bank. The difficulty filter groups levels 1–2, 3–4 and 5.
Click a command in the task to read its manual. Press q to return.
Choose Run to execute a Bash script inside Linux. See PLAYGROUND.md.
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
a snapshot manually. Keep your passphrase safe. A backup passphrase cannot be recovered.
Older quiz and mock scores remain separate from these revised attempts.

Local preview recomputes custom paper grades and stores optional encrypted backups under ~/.snai-study. Static hosting uses client grading and file backups. The browser receives answers. Use this for self-study only. Run python3 scripts/build-practice.py from the project root after source bank updates, then test and rebuild.

## Open the bundled site

Extract the entire archive. Run `node preview.mjs` from this folder with Node 22 or 24. On macOS the launcher requests the default browser. Keep the terminal open. The preview uses the bundled static export in `out` and binds only to the loopback interface. The first available port from 3000 to 3015 is used. Switching between localhost and 127.0.0.1 or between ports changes the browser storage origin.


See PLAYGROUND.md for Linux, course grading and exam instructions. See LAUNCH.md for hosting.
