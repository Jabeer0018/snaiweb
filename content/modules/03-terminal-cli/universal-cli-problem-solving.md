---
title: "The 10-Step Universal CLI Problem-Solving Framework"
description: "A repeatable, step-by-step engineering workflow for breaking down unfamiliar CLI contest problems, consulting manuals, testing small pieces, and verifying final state."
order: 3
source: "SNAI CLI Contest Training Curriculum"
addedAt: "2026-12-01"
updatedAt: "2026-12-01"
keywords: ["problem solving", "contest", "workflow", "pipes", "redirection", "validation", "permissions"]
estimatedMinutes: 10
---

## 1. Why Knowing Commands Isn't Enough

Many students know `ls`, `grep`, `sort`, `wc`, and `chmod` individually—yet still fail a practical contest task because they read a multi-paragraph prompt and try to type one giant command from memory. Treat every CLI problem like an engineering investigation using this **10-Step Framework**.

---

## 2. The 10-Step Framework

1. **Understand the Initial State:** Run `pwd`, `ls -la`, and `cat` (or `head`) to inspect where you start, what files/directories exist, and what permissions are set.
2. **Understand the Required Final State:** List every required output file, directory, exact format, permission mode, and what must remain untouched.
3. **Break the Problem into Atomic Operations:** Classify each sentence of the prompt into operations: *filtering*, *case-insensitive matching*, *line numbering*, *excluding patterns*, *sorting*, *counting*, *copying/moving*, *permission changes*, or *redirection*.
4. **Match Operations to Candidate Commands:** Map filtering -> `grep`, ordering -> `sort`, counting -> `wc`, tree searches -> `find`, permissions -> `chmod`.
5. **Consult Documentation (`man`):** Open `man <cmd>` to confirm exact flags (e.g., `-i` ignore case, `-n` line numbers, `-v` invert match, `-r` reverse sort) instead of guessing.
6. **Test Small Pieces First:** Run `grep -in "error" app.log` to stdout *without* `>` first so you visually verify the lines before writing any file.
7. **Construct the Combined Pipeline / Sequence:** Connect verified pieces using pipes (`|`) and redirection (`>`, `>>`).
8. **Verify the Final State:** Inspect every created file with `cat` and `ls -l` to confirm contents, line order, counts, and octal permissions.
9. **Check Restrictions:** Confirm original source files still exist, have unchanged contents, and restricted directories had their original permissions restored if temporarily modified.
10. **Generalize for Dynamic Inputs:** Never hardcode answers copied from the visible file—hidden evaluation runs your commands against freshly generated datasets with different line counts, orderings, and capitalization!

---

## 3. Worked Walkthrough: Applying All 10 Steps

Suppose a contest gives you `logs/events.txt` (dynamic lines, mixed case) and asks you to:
- Extract all lines containing `"warning"` (case-insensitive) **excluding** `"debug"`, keeping **original line numbers**, sorted in **reverse** order, saved to `reports/warnings_sorted.txt`.
- Save the total number of lines in `reports/warnings_sorted.txt` into `reports/total_count.txt`.
- Keep `logs/events.txt` untouched.

Breaking it down:
1. Inspect: `ls -la logs/ && head logs/events.txt`
2. Check manuals: `man grep` (`-i` case-insensitive, `-n` original line numbers, `-v` invert match), `man sort` (`-r` reverse), `man wc` (`-l` line count).
3. Test step 1 in terminal: `grep -in "warning" logs/events.txt`
4. Exclude `"debug"` case-insensitively while keeping **original** line numbers: notice why `grep -in "warning" logs/events.txt | grep -iv "debug"` preserves the `N:` prefix from the first `grep`!
5. Sort reverse and redirect: `mkdir -p reports && grep -in "warning" logs/events.txt | grep -iv "debug" | sort -r > reports/warnings_sorted.txt`
6. Count lines cleanly: `wc -l < reports/warnings_sorted.txt` (or `cat reports/warnings_sorted.txt | wc -l > reports/total_count.txt`).
7. Verify `cat reports/warnings_sorted.txt`, `cat reports/total_count.txt`, and `cat logs/events.txt`!
