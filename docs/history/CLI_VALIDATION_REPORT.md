# CLI VALIDATION REPORT — SNAI COURSE

## 1. Automated Multi-Seed Engine Validation (`lib/sandbox-engine.ts` + `lib/contest-datasets.ts`)
- **Reference Solution Pass Rate:** **20 / 20 challenges** passed all 3 seeded datasets (`seeds = [101, 202, 303]`, `60 / 60` clean replays).
- **Negative Control Rejection:** **20 / 20 challenges** rejected hardcoded/incorrect output (`echo hardcoded_wrong_output`) across all 3 seeds (`60 / 60` rejected).
- **Supported Isolated Sandbox Features:**
  - Commands: `pwd`, `ls` (`-l`, `-a`, `-la`), `cd`, `mkdir` (`-p`), `rmdir`, `touch`, `cat` (`-n`), `echo`, `cp` (`-r`), `mv`, `rm` (`-r`, `-f`), `grep` (`-i`, `-n`, `-v`, `-c`, `-w`), `sort` (`-r`, `-n`, `-u`), `uniq`, `wc` (`-l`, `-w`, `-c`), `head` (`-n K`), `tail` (`-n K`), `find` (`-type`, `-name`), `chmod` (octal + symbolic), `man`, `man -k`, `whatis`, `apropos`, `which`, `clear`, `gzip`, and `git` subcommands.
  - Operators: Multi-stage pipes (`|`), stdout overwrite (`>`), append (`>>`), sequential (`&&`, `;`), quoted strings, relative/absolute paths.
  - Known Scope Boundary: Browser-isolated virtual filesystem only (never executes commands against the host server); interactive `vim`/`nano` editors, subshells `$()`, and `awk`/`sed` scripts are outside the supported subset and explicitly documented.

## 2. Build, Typecheck & Lint
- `npm run typecheck` (`tsc --noEmit`): **PASS** (0 errors)
- `npm run lint` (`next lint`): **PASS** (0 warnings, 0 errors)
- `npm run build` (`next build`): **PASS** (**146 / 146** static pages generated)
