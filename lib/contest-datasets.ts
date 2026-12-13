import {
  ChallengeCheck,
  ContestChallenge,
  executeScript,
  FsNode,
  HiddenSeedResult,
} from "./sandbox-engine";

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(arr: T[], rand: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function mixCase(word: string, rand: () => number): string {
  const r = rand();
  if (r < 0.33) return word.toLowerCase();
  if (r < 0.66) return word.toUpperCase();
  return word[0].toUpperCase() + word.slice(1).toLowerCase();
}

export interface GeneratedChallengeInstance {
  initialFs: Record<string, FsNode>;
  initialCwd: string[];
  directoryTree: string;
  suppliedFiles: { path: string; preview: string; perm: number }[];
  checks: ChallengeCheck[];
}

function grepSim(
  lines: string[],
  pattern: string,
  opts: { i?: boolean; v?: boolean; n?: boolean }
): string[] {
  const out: string[] = [];
  lines.forEach((l, idx) => {
    const hit = opts.i
      ? l.toLowerCase().includes(pattern.toLowerCase())
      : l.includes(pattern);
    const keep = opts.v ? !hit : hit;
    if (keep) out.push(opts.n ? `${idx + 1}:${l}` : l);
  });
  return out;
}

export function generateChallengeInstance(
  challenge: ContestChallenge,
  seed: number
): GeneratedChallengeInstance {
  const rand = mulberry32(seed + challenge.number * 97);

  switch (challenge.datasetTemplate) {
    case "a1_lab_inventory": {
      const extra = shuffle(
        ["scope_A", "sensor_B", "voltmeter_C", "oscilloscope_D", "cable_E"],
        rand
      ).slice(0, 3 + Math.floor(rand() * 3));
      const lines = ["lab_items_header", ...extra];
      const raw = lines.join("\n");
      return {
        initialFs: {
          lab: {
            type: "dir",
            perm: 755,
            children: {
              "inventory.txt": { type: "file", perm: 644, content: raw },
              ".hidden_note": { type: "file", perm: 644, content: "seed=" + seed },
            },
          },
        },
        initialCwd: ["lab"],
        directoryTree: "lab/\n├── inventory.txt (644)\n└── .hidden_note (644)",
        suppliedFiles: [{ path: "lab/inventory.txt", preview: raw, perm: 644 }],
        checks: [
          { type: "dirExists", path: "lab/output", label: "Directory lab/output/ exists" },
          { type: "fileExists", path: "lab/output/count.txt", label: "lab/output/count.txt exists" },
          {
            type: "countOutput",
            path: "lab/output/count.txt",
            count: lines.length, source:"lab/inventory.txt",
            label: "Line count matches dynamic inventory.txt",
          },
          { type: "fileEquals", path: "lab/inventory.txt", expected: raw, label: "Original inventory.txt untouched" },
        ],
      };
    }

    case "a2_case_insensitive": {
      const rawLines = shuffle(
        [
          `${mixCase("ERROR", rand)}: disk full on /dev/sda1`,
          "INFO: heartbeat ok",
          `${mixCase("error", rand)}: socket timeout`,
          "WARN: temperature high",
          `${mixCase("Error", rand)}: permission denied`,
          "INFO: backup finished",
        ],
        rand
      ).slice(0, 4 + Math.floor(rand() * 3));
      const raw = rawLines.join("\n");
      const expected = grepSim(rawLines, "error", { i: true }).join("\n");
      return {
        initialFs: {
          logs: {
            type: "dir",
            perm: 755,
            children: {
              "app.log": { type: "file", perm: 644, content: raw },
            },
          },
        },
        initialCwd: ["logs"],
        directoryTree: "logs/\n└── app.log (644)",
        suppliedFiles: [{ path: "logs/app.log", preview: raw, perm: 644 }],
        checks: [
          { type: "fileEquals", path: "logs/errors.txt", expected, label: "errors.txt contains all case-insensitive error lines" },
          { type: "fileEquals", path: "logs/app.log", expected: raw, label: "Original app.log preserved" },
        ],
      };
    }

    case "a3_numbered_exclusion": {
      const rawLines = shuffle(
        [
          "PASS: auth module",
          `${mixCase("FAIL", rand)}: database timeout`,
          `${mixCase("fail", rand)}: mock test skipped`,
          `${mixCase("Fail", rand)}: port 8080 busy`,
          "PASS: ui build",
          `${mixCase("FAIL", rand)}: mock network offline`,
        ],
        rand
      );
      const raw = rawLines.join("\n");
      const step1 = grepSim(rawLines, "fail", { i: true, n: true });
      const expected = grepSim(step1, "mock", { i: true, v: true }).join("\n");
      return {
        initialFs: {
          ci: {
            type: "dir",
            perm: 755,
            children: {
              "results.txt": { type: "file", perm: 644, content: raw },
            },
          },
        },
        initialCwd: ["ci"],
        directoryTree: "ci/\n└── results.txt (644)",
        suppliedFiles: [{ path: "ci/results.txt", preview: raw, perm: 644 }],
        checks: [
          { type: "fileEquals", path: "ci/real_failures.txt", expected, label: "Original line numbers preserved & mock lines excluded" },
          { type: "fileEquals", path: "ci/results.txt", expected: raw, label: "Original results.txt untouched" },
        ],
      };
    }

    case "a4_permissions_copy": {
      const secret = `TOKEN_${seed}_VERIFIED`;
      return {
        initialFs: {
          vault: {
            type: "dir",
            perm: 755,
            children: {
              "draft.txt": { type: "file", perm: 644, content: secret },
              archive: { type: "dir", perm: 755, children: {} },
            },
          },
        },
        initialCwd: ["vault"],
        directoryTree: "vault/\n├── draft.txt (644)\n└── archive/ (755)",
        suppliedFiles: [{ path: "vault/draft.txt", preview: secret, perm: 644 }],
        checks: [
          { type: "fileEquals", path: "vault/archive/final.txt", expected: secret, label: "vault/archive/final.txt copied accurately" },
          { type: "permEquals", path: "vault/archive/final.txt", perm: 600, label: "final.txt permission set to 600" },
          { type: "permEquals", path: "vault/draft.txt", perm: 444, label: "draft.txt locked read-only (444)" },
        ],
      };
    }

    case "a5_sort_cleanup": {
      const names = shuffle(["Zara", "Areen", "Kabir", "Meera", "Dev", "Nadia"], rand).slice(
        0,
        4 + Math.floor(rand() * 3)
      );
      const raw = names.join("\n");
      const sorted = [...names].sort((a, b) => a.localeCompare(b)).join("\n");
      return {
        initialFs: {
          roster: {
            type: "dir",
            perm: 755,
            children: {
              "names.txt": { type: "file", perm: 644, content: raw },
              temp_empty: { type: "dir", perm: 755, children: {} },
            },
          },
        },
        initialCwd: ["roster"],
        directoryTree: "roster/\n├── names.txt (644)\n└── temp_empty/ (755)",
        suppliedFiles: [{ path: "roster/names.txt", preview: raw, perm: 644 }],
        checks: [
          { type: "fileEquals", path: "roster/sorted_names.txt", expected: sorted, label: "sorted_names.txt sorted alphabetically" },
          { type: "notExists", path: "roster/temp_empty", label: "Empty temp_empty/ directory removed" },
          { type: "fileEquals", path: "roster/names.txt", expected: raw, label: "Original names.txt preserved" },
        ],
      };
    }

    case "b1_event_registration":
    case "b2_library_overdue":
    case "b4_log_triage":
    case "b6_attendance": {
      const configs: Record<
        string,
        {
          dir: string;
          src: string;
          outDir: string;
          outFile: string;
          countFile: string;
          includeKw: string;
          excludeKw: string;
          reverse: boolean;
          perm: number;
          pool: string[];
        }
      > = {
        b1_event_registration: {
          dir: "event",
          src: "registrations.txt",
          outDir: "reports",
          outFile: "confirmed_list.txt",
          countFile: "total_confirmed.txt",
          includeKw: "confirmed",
          excludeKw: "cancelled",
          reverse: false,
          perm: 644,
          pool: [
            `Areen | ${mixCase("CONFIRMED", rand)} | AI Track`,
            `Riya | ${mixCase("Confirmed", rand)} | cancelled duplicate`,
            `Karan | ${mixCase("confirmed", rand)} | Systems`,
            `Neha | PENDING | AI Track`,
            `Vikram | ${mixCase("CONFIRMED", rand)} | Systems`,
            `Sara | ${mixCase("confirmed", rand)} | CANCELLED slot`,
          ],
        },
        b2_library_overdue: {
          dir: "library",
          src: "loans.txt",
          outDir: "notices",
          outFile: "overdue_sorted.txt",
          countFile: "overdue_count.txt",
          includeKw: "overdue",
          excludeKw: "returned",
          reverse: true,
          perm: 644,
          pool: [
            `BK101 | ${mixCase("OVERDUE", rand)} | Operating Systems`,
            `BK102 | ${mixCase("overdue", rand)} | RETURNED late`,
            `BK103 | ON_TIME | Computer Networks`,
            `BK104 | ${mixCase("Overdue", rand)} | Algorithms`,
            `BK105 | ${mixCase("OVERDUE", rand)} | AI Foundations`,
          ],
        },
        b4_log_triage: {
          dir: "server",
          src: "syslog.txt",
          outDir: "triage",
          outFile: "critical_sorted.txt",
          countFile: "critical_count.txt",
          includeKw: "error",
          excludeKw: "timeout",
          reverse: true,
          perm: 600,
          pool: [
            `01:10 | ${mixCase("ERROR", rand)} | kernel panic`,
            `01:12 | ${mixCase("error", rand)} | client timeout`,
            `01:15 | INFO | healthcheck ok`,
            `01:18 | ${mixCase("Error", rand)} | disk checksum mismatch`,
            `01:22 | ${mixCase("ERROR", rand)} | auth service crashed`,
          ],
        },
        b6_attendance: {
          dir: "attendance",
          src: "sheet.txt",
          outDir: "summary",
          outFile: "present_numbered.txt",
          countFile: "present_count.txt",
          includeKw: "present",
          excludeKw: "excused",
          reverse: true,
          perm: 644,
          pool: [
            `STU01 | ${mixCase("PRESENT", rand)} | Lab 1`,
            `STU02 | ${mixCase("present", rand)} | EXCUSED medical`,
            `STU03 | ABSENT | Lab 1`,
            `STU04 | ${mixCase("Present", rand)} | Lab 1`,
            `STU05 | ${mixCase("PRESENT", rand)} | Lab 1`,
          ],
        },
      };
      const cfg = configs[challenge.datasetTemplate];
      const optional = Array.from({length: seed % 3}, (_,i) =>
        `EXTRA-${i+1} | ${mixCase(cfg.includeKw,rand)} | additional record`);
      const rawLines = shuffle([...cfg.pool,...optional], rand);
      const raw = rawLines.join("\n");
      const s1 = grepSim(rawLines, cfg.includeKw, { i: true, n: true });
      const s2 = grepSim(s1, cfg.excludeKw, { i: true, v: true });
      const sorted = [...s2].sort((a, b) => a.localeCompare(b));
      if (cfg.reverse) sorted.reverse();
      const expectedOut = sorted.join("\n");
      return {
        initialFs: {
          [cfg.dir]: {
            type: "dir",
            perm: 755,
            children: {
              [cfg.src]: { type: "file", perm: 644, content: raw },
            },
          },
        },
        initialCwd: [cfg.dir],
        directoryTree: `${cfg.dir}/\n└── ${cfg.src} (644)`,
        suppliedFiles: [{ path: `${cfg.dir}/${cfg.src}`, preview: raw, perm: 644 }],
        checks: [
          { type: "dirExists", path: `${cfg.dir}/${cfg.outDir}`, label: `Directory ${cfg.outDir}/ created` },
          { type: "fileEquals", path: `${cfg.dir}/${cfg.outDir}/${cfg.outFile}`, expected: expectedOut, label: `${cfg.outFile} filtered, numbered, and sorted correctly` },
          { type: "countOutput", path: `${cfg.dir}/${cfg.outDir}/${cfg.countFile}`, count: sorted.length, source:`${cfg.dir}/${cfg.outDir}/${cfg.outFile}`, label: `${cfg.countFile} contains dynamic count (${sorted.length})` },
          { type: "permEquals", path: `${cfg.dir}/${cfg.outDir}/${cfg.outFile}`, perm: cfg.perm, label: `${cfg.outFile} permission is ${cfg.perm}` },
          { type: "fileEquals", path: `${cfg.dir}/${cfg.src}`, expected: raw, label: `Original ${cfg.src} untouched` },
        ],
      };
    }

    case "b3_canteen_notice": {
      const initialNotice = `Menu Updated Seed-${seed}`;
      const expected = `${initialNotice}\nSpecial: Masala Dosa\nClosed at 9 PM`;
      return {
        initialFs: {
          canteen: {
            type: "dir",
            perm: 755,
            children: {
              "notice.txt": { type: "file", perm: 444, content: initialNotice },
              drafts: {
                type: "dir",
                perm: 555,
                children: {
                  "old_menu.txt": { type: "file", perm: 444, content: "Legacy" },
                },
              },
            },
          },
        },
        initialCwd: ["canteen"],
        directoryTree: "canteen/\n├── notice.txt (444)\n└── drafts/ (555)\n    └── old_menu.txt (444)",
        suppliedFiles: [{ path: "canteen/notice.txt", preview: initialNotice, perm: 444 }],
        checks: [
          { type: "fileEquals", path: "canteen/notice.txt", expected, label: "notice.txt contains both appended lines" },
          { type: "permEquals", path: "canteen/notice.txt", perm: 444, label: "notice.txt restored to 444" },
          { type: "fileEquals", path: "canteen/drafts/old_menu.txt", expected: "Legacy", label: "drafts/old_menu.txt untouched" },
        ],
      };
    }

    case "b5_equipment_find": {
      const tags = shuffle(["OSC-01", "DMM-02", "OSC-01", "PSU-03", "GEN-04"], rand);
      const raw = tags.join("\n");
      const uniqueSorted = Array.from(new Set(tags)).sort((a, b) => a.localeCompare(b)).join("\n");
      return {
        initialFs: {
          hardware_lab: {
            type: "dir",
            perm: 755,
            children: {
              bay1: { type: "dir", perm: 755, children: { "tags.txt": { type: "file", perm: 644, content: raw } } },
              vault: { type: "dir", perm: 755, children: {} },
            },
          },
        },
        initialCwd: ["hardware_lab"],
        directoryTree: "hardware_lab/\n├── bay1/\n│   └── tags.txt (644)\n└── vault/ (755)",
        suppliedFiles: [{ path: "hardware_lab/bay1/tags.txt", preview: raw, perm: 644 }],
        checks: [
          { type: "fileEquals", path: "hardware_lab/vault/unique_tags.txt", expected: uniqueSorted, label: "unique_tags.txt deduplicated and sorted" },
          { type: "permEquals", path: "hardware_lab/vault", perm: 555, label: "vault/ locked to 555" },
          { type: "fileEquals", path: "hardware_lab/bay1/tags.txt", expected: raw, label: "Original tags.txt preserved" },
        ],
      };
    }

    case "b7_assignment_collector": {
      const contentA = `Submission A seed ${seed}`;
      return {
        initialFs: {
          course: {
            type: "dir",
            perm: 755,
            children: {
              inbox: {
                type: "dir",
                perm: 755,
                children: {
                  "sub1.py": { type: "file", perm: 644, content: contentA },
                  "notes.tmp": { type: "file", perm: 644, content: "ignore" },
                },
              },
              grading: { type: "dir", perm: 755, children: {} },
            },
          },
        },
        initialCwd: ["course"],
        directoryTree: "course/\n├── inbox/\n│   ├── sub1.py (644)\n│   └── notes.tmp (644)\n└── grading/ (755)",
        suppliedFiles: [{ path: "course/inbox/sub1.py", preview: contentA, perm: 644 }],
        checks: [
          { type: "fileEquals", path: "course/grading/sub1.py", expected: contentA, label: "sub1.py copied to grading/" },
          { type: "notExists", path: "course/grading/notes.tmp", label: "notes.tmp excluded from grading/" },
          { type: "permEquals", path: "course/grading", perm: 555, label: "grading/ locked read-only (555)" },
          { type: "fileEquals", path: "course/inbox/sub1.py", expected: contentA, label: "Original inbox/sub1.py preserved" },
        ],
      };
    }

    case "c2_breach_response": {
      const logData = `ALERT seed=${seed}: unauthorized ssh login`;
      const initSummary = `Incident #${seed}`;
      const finalSummary = `${initSummary}\nBreach confirmed\nEscalated to security team`;
      return {
        initialFs: {
          breach_response: {
            type: "dir",
            perm: 755,
            children: {
              evidence: {
                type: "dir",
                perm: 555,
                children: {
                  "log_dump.txt": { type: "file", perm: 444, content: logData },
                },
              },
              secure: { type: "dir", perm: 755, children: {} },
              reports: {
                type: "dir",
                perm: 755,
                children: {
                  "incident_summary.txt": { type: "file", perm: 444, content: initSummary },
                },
              },
              "classified.txt": { type: "file", perm: 0, content: "TOP_SECRET" },
            },
          },
        },
        initialCwd: ["breach_response"],
        directoryTree:
          "breach_response/\n├── evidence/ (555)\n│   └── log_dump.txt (444)\n├── secure/ (755)\n├── reports/\n│   └── incident_summary.txt (444)\n└── classified.txt (000)",
        suppliedFiles: [
          { path: "breach_response/evidence/log_dump.txt", preview: logData, perm: 444 },
          { path: "breach_response/reports/incident_summary.txt", preview: initSummary, perm: 444 },
        ],
        checks: [
          { type: "fileEquals", path: "breach_response/log_dump.txt", expected: logData, label: "Copied log_dump.txt to breach_response/" },
          { type: "dirExists", path: "breach_response/secure/evidence", label: "Moved evidence/ into secure/evidence/" },
          { type: "permEquals", path: "breach_response/secure/evidence", perm: 555, label: "secure/evidence/ restored to 555" },
          { type: "fileEquals", path: "breach_response/reports/incident_summary.txt", expected: finalSummary, label: "Both incident summary lines appended" },
          { type: "permEquals", path: "breach_response/reports/incident_summary.txt", perm: 444, label: "incident_summary.txt restored to 444" },
          { type: "fileEquals", path: "breach_response/secure/forensics_report.txt", expected: "Forensics Complete", label: "secure/forensics_report.txt created" },
          { type: "permEquals", path: "breach_response/secure/forensics_report.txt", perm: 600, label: "forensics_report.txt set to 600" },
          { type: "permEquals", path: "breach_response/classified.txt", perm: 0, label: "classified.txt remains untouched at 000" },
        ],
      };
    }

    case "c3_log_rotation": {
      const pool = shuffle(
        [
          "10:01:02 GET /index.html 200",
          "10:02:14 POST /api/checkout 500 internal error",
          "10:03:05 GET /healthcheck 500 standby",
          "10:04:41 POST /api/auth 500 token timeout",
          "10:05:19 GET /healthcheck 200 ok",
          "10:06:33 GET /api/orders 500 db timeout",
          ...Array.from({length: seed % 3}, (_,i) => `10:07:0${i} GET /report 500 retry`),
        ],
        rand
      );
      const raw = pool.join("\n");
      const matched = grepSim(grepSim(pool, "500", {}), "healthcheck", {
        i: true,
        v: true,
      });
      const expectedFailures = matched.join("\n");
      return {
        initialFs: {
          srv: {
            type: "dir",
            perm: 755,
            children: {
              "access.log": { type: "file", perm: 400, content: raw },
              archive: { type: "dir", perm: 755, children: {} },
            },
          },
        },
        initialCwd: ["srv"],
        directoryTree: "srv/\n├── access.log (400)\n└── archive/ (755)",
        suppliedFiles: [
          { path: "srv/access.log", preview: raw, perm: 400 },
        ],
        checks: [
          {
            type: "fileEquals",
            path: "srv/access.log",
            expected: raw,
            label: "Original access.log preserved untouched",
          },
          {
            type: "fileEquals",
            path: "srv/archive/access.log",
            expected: raw,
            label: "Copied access.log into archive/",
          },
          {
            type: "fileExists",
            path: "srv/archive/access.log.gz",
            label: "Compressed archive/access.log.gz created",
          },
          {
            type: "permEquals",
            path: "srv/archive/access.log",
            perm: 444,
            label: "archive/access.log locked read-only (444)",
          },
          {
            type: "fileEquals",
            path: "srv/archive/failures.txt",
            expected: expectedFailures,
            label: "archive/failures.txt contains only real HTTP 500 errors (excluding healthcheck)",
          },
          {
            type: "countOutput",
            path: "srv/archive/failure_count.txt",
            count: matched.length, source:"srv/archive/failures.txt",
            label: "archive/failure_count.txt records dynamic error count",
          },
        ],
      };
    }

    case "d1_release_triage": {
      const pool = shuffle(
        [
          `BOOT-01 | ${mixCase("ERROR", rand)} | Disk mount failed`,
          `BOOT-02 | ${mixCase("error", rand)} | test probe skipped`,
          "BOOT-03 | INFO | Kernel modules loaded",
          `BOOT-04 | ${mixCase("Error", rand)} | Missing TLS cert`,
          `BOOT-05 | ${mixCase("ERROR", rand)} | TEST dry-run warning`,
        ],
        rand
      );
      const raw = pool.join("\n");
      const s1 = grepSim(pool, "error", { i: true, n: true });
      const s2 = grepSim(s1, "test", { i: true, v: true });
      const expectedErrs = s2.join("\n");
      return {
        initialFs: {
          release: {
            type: "dir",
            perm: 755,
            children: {
              bin: {
                type: "dir",
                perm: 755,
                children: {
                  "start.sh": {
                    type: "file",
                    perm: 644,
                    content: "#!/bin/sh\necho starting",
                  },
                },
              },
              config: {
                type: "dir",
                perm: 755,
                children: {
                  "secrets.env": {
                    type: "file",
                    perm: 644,
                    content: "API_KEY=prod_" + seed,
                  },
                },
              },
              logs: {
                type: "dir",
                perm: 755,
                children: {
                  "boot.log": { type: "file", perm: 444, content: raw },
                },
              },
              ".deploy.lock": { type: "file", perm: 444, content: "LOCKED" },
            },
          },
        },
        initialCwd: ["release"],
        directoryTree:
          "release/\n├── bin/\n│   └── start.sh (644)\n├── config/\n│   └── secrets.env (644)\n├── logs/\n│   └── boot.log (444)\n└── .deploy.lock (444)",
        suppliedFiles: [
          { path: "release/logs/boot.log", preview: raw, perm: 444 },
          {
            path: "release/config/secrets.env",
            preview: "API_KEY=prod_" + seed,
            perm: 644,
          },
        ],
        checks: [
          {
            type: "permEquals",
            path: "release/bin/start.sh",
            perm: 755,
            label: "bin/start.sh is executable (755)",
          },
          {
            type: "permEquals",
            path: "release/config/secrets.env",
            perm: 600,
            label: "config/secrets.env restricted to owner-only (600)",
          },
          {
            type: "notExists",
            path: "release/.deploy.lock",
            label: "Stale .deploy.lock removed",
          },
          {
            type: "fileEquals",
            path: "release/logs/real_errors.txt",
            expected: expectedErrs,
            label: "logs/real_errors.txt preserves original line numbers for non-test errors",
          },
          {
            type: "fileEquals",
            path: "release/STATUS",
            expected: "READY",
            label: "STATUS marker file contains READY",
          },
        ],
      };
    }

    default: {
      // Covers c1, c3, c4, c5, d1, d2, d3 with rich dynamic seeded datasets
      const pool = shuffle(
        [
          `REC-101 | ${mixCase("PRIORITY", rand)} | Alpha cluster node`,
          `REC-102 | ${mixCase("priority", rand)} | IGNORED legacy test`,
          `REC-103 | NORMAL | Background sync`,
          `REC-104 | ${mixCase("Priority", rand)} | Beta gateway alert`,
          `REC-105 | ${mixCase("PRIORITY", rand)} | IGNORED sandbox`,
          `REC-106 | ${mixCase("priority", rand)} | Gamma storage check`,
          ...Array.from({length:seed % 3}, (_,i) => `REC-20${i} | PRIORITY | Review`),
        ],
        rand
      );
      const raw = pool.join("\n");
      const s1 = grepSim(pool, "priority", { i: true, n: true });
      const s2 = grepSim(s1, "ignored", { i: true, v: true });
      const sorted = [...s2].sort((a, b) => a.localeCompare(b)).reverse();
      const expected = sorted.join("\n");
      return {
        initialFs: {
          workspace: {
            type: "dir",
            perm: 755,
            children: {
              input: {
                type: "dir",
                perm: 755,
                children: {
                  "records.txt": { type: "file", perm: 444, content: raw },
                },
              },
              locked: { type: "dir", perm: 555, children: {} },
            },
          },
        },
        initialCwd: ["workspace"],
        directoryTree:
          "workspace/\n├── input/\n│   └── records.txt (444)\n└── locked/ (555)",
        suppliedFiles: [{ path: "workspace/input/records.txt", preview: raw, perm: 444 }],
        checks: [
          { type: "dirExists", path: "workspace/output", label: "workspace/output/ directory created" },
          { type: "fileEquals", path: "workspace/output/filtered.txt", expected, label: "filtered.txt has case-insensitive matches (excluding IGNORED), original line numbers, reverse-sorted" },
          { type: "countOutput", path: "workspace/output/total.txt", count: sorted.length, source:"workspace/output/filtered.txt", label: `total.txt records dynamic line count (${sorted.length})` },
          { type: "permEquals", path: "workspace/output/filtered.txt", perm: 444, label: "filtered.txt set read-only (444)" },
          { type: "fileEquals", path: "workspace/input/records.txt", expected: raw, label: "Original input/records.txt preserved intact (444)" },
          { type: "permEquals", path: "workspace/locked", perm: 555, label: "locked/ directory permission preserved at 555" },
        ],
      };
    }
  }
}

export function validateAgainstMultipleSeeds(
  challenge: ContestChallenge,
  script: string,
  seeds: number[]
): HiddenSeedResult[] {
  return seeds.map((seed) => {
    const instance = generateChallengeInstance(challenge, seed);
    const res = executeScript(
      {
        initialFs: instance.initialFs,
        initialCwd: instance.initialCwd,
        checks: instance.checks,
      },
      script
    );
    return {
      seed,
      allPassed: res.allPassed,
      checks: res.checks,
      stderr: res.stderr,
    };
  });
}
