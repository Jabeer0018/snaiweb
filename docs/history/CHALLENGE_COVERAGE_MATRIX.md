# CHALLENGE COVERAGE MATRIX — CLI CONTEST & PROBLEM-SOLVING LAB

All **20** curated practical challenges in `content/playground/contest-challenges.json` map directly to the `C03` Manual Mastery & 10-Step Problem-Solving curriculum and `C06` Filesystem/Permissions:

| # | Level | Title | Skills & Flags Assessed | Dynamic Seeded Behavior | Restrictions |
| --- | --- | --- | --- | --- | --- |
| 01 | A | Explore & Inventory the Lab Directory | `pwd`, `ls -la`, `mkdir`, `wc -l`, `>` | Varying line counts (4–6 lines) | Keep `inventory.txt` untouched |
| 02 | A | Manual Discovery: Case-Insensitive Log Search | `man grep`, `grep -i`, `>` | Mixed case (`ERROR`/`Error`/`error`) & order | Keep `app.log` untouched |
| 03 | A | Manual Discovery: Line Numbers & Exclusion | `man grep`, `grep -in`, `grep -iv`, `\|` | Varying order & mixed case `mock` | Preserve original 1-based line numbers |
| 04 | A | Organize & Lock Reports with Permissions | `cp`, `chmod 600`, `chmod 444` | Dynamic token seed in `draft.txt` | Keep exact content; lock `draft.txt` `444` |
| 05 | A | Sort Student Roster & Clean Up Empty Dirs | `sort`, `rmdir`, `>` | Varying names & order | Keep `names.txt` intact |
| 06 | B | College Event Registration Filtering | `mkdir -p`, `grep -in`, `grep -iv`, `sort`, `wc -l` | Mixed case & row order | Keep `registrations.txt` untouched |
| 07 | B | Library Overdue Books Reverse Report | `mkdir -p`, `grep -in`, `grep -iv`, `sort -r`, `wc -l` | Dynamic loan rows | Keep `loans.txt` untouched |
| 08 | B | Canteen Notice Read-Only Publishing | `chmod 644`, `echo >>`, `chmod 444` | Dynamic header seed | Restore `444`; keep `drafts/` (`555`) untouched |
| 09 | B | Application Log Error Triage & Security Lock | `grep -in`, `grep -iv`, `sort -r`, `wc -l`, `chmod 600` | Dynamic syslog order & case | Lock output `600`; keep `syslog.txt` untouched |
| 10 | B | Lab Equipment Deduplication & Vault Lock | `find`, `sort -u`, `chmod 555` | Dynamic shuffled duplicates | Lock `vault/` `555` *after* creating file |
| 11 | B | Attendance Sheet Normalization | `grep -in`, `grep -iv`, `sort -r`, `wc -l` | Mixed case `present`/`excused` | Keep `sheet.txt` untouched |
| 12 | B | Assignment Submission Collector | `find`, `cp`, `chmod 555` | Dynamic submission content | Exclude `notes.tmp`; lock `grading/` `555` |
| 13 | C | Campus Hackathon Judging Pipeline | `mkdir -p`, `grep -in`, `grep -iv`, `sort -r`, `wc -l`, `chmod 444` | Mixed case `priority`/`ignored`, order | Preserve `input/records.txt` (`444`) & `locked/` (`555`) |
| 14 | C | Security Incident Forensics & Evidence Chain | `cp`, `chmod 755/555/644/444/600`, `mv`, `echo >>` | Dynamic incident/log seed | Leave `classified.txt` (`000`) untouched |
| 15 | C | Research Dataset Cleaning & Archival | `grep -in`, `grep -iv`, `sort -r`, `wc -l`, `chmod 444` | Dynamic records & case | Preserve `444` input & `555` dir |
| 16 | C | System Admin Daemon Watchlist | `grep -in`, `grep -iv`, `sort -r`, `wc -l`, `chmod 444` | Dynamic records & case | Preserve `444` input & `555` dir |
| 17 | C | Student Club Audit & Ledger Verification | `grep -in`, `grep -iv`, `sort -r`, `wc -l`, `chmod 444` | Dynamic records & case | Preserve `444` input & `555` dir |
| 18 | D | Mock Contest 1: University Exam Cell Processing | Full pipeline + hidden multi-seed replay | Dynamic records & case | Preserve `444` input & `555` dir |
| 19 | D | Mock Contest 2: Production Server Incident & Audit | Full forensics + permission restoration | Dynamic incident/log seed | Leave `classified.txt` (`000`) untouched |
| 20 | D | Mock Contest 3: Cluster Log & Release Triage | Full pipeline + hidden multi-seed replay | Dynamic records & case | Preserve `444` input & `555` dir |
