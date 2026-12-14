"use client";
import {recordBatch} from "@/lib/learning";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { LabCoach } from "./LabCoach";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  Eraser,
  FileText,
  Folder,
  FolderTree,
  HelpCircle,
  Maximize2,
  Minimize2,
  Play,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Terminal as TerminalIcon,
  X,
  XCircle,
} from "lucide-react";
import {
  ContestChallenge,
  createInitialState,
  evaluateChecks,
  executeCommandOnState,
  FsNode,
  HiddenSeedResult,
  permToString,
  SandboxState,
} from "@/lib/sandbox-engine";
import {
  generateChallengeInstance,
  validateAgainstMultipleSeeds,
} from "@/lib/contest-datasets";
import { ManViewer } from "./ManViewer";
import { cn } from "@/lib/utils";

const CONTEST_PROGRESS_KEY = "snai_cli_contest_progress_v1";

interface ProgressEntry {
  solved: boolean;
  bestPassed: number;
  totalChecks: number;
  hiddenPassed: boolean;
}

function getStudentDifficulty(
  ch: ContestChallenge,
): "Easy" | "Medium" | "Hard" {
  if (ch.level === "A") return "Easy";
  if (ch.level === "B") return "Medium";
  return "Hard";
}

const DIFFICULTY_STYLES: Record<"Easy" | "Medium" | "Hard", string> = {
  Easy: "border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:border-emerald-500/30 dark:text-emerald-400",
  Medium:
    "border-amber-600/30 bg-amber-500/10 text-amber-700 dark:border-amber-500/30 dark:text-amber-400",
  Hard: "border-rose-600/30 bg-rose-500/10 text-rose-700 dark:border-rose-500/30 dark:text-rose-400",
};

/**
 * Renders inline `code` and **bold** spans cleanly without exposing raw Markdown backticks.
 */
function FormattedInlineText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
          return (
            <code
              key={idx}
              className="mx-0.5 rounded border border-border bg-elevated px-1.5 py-0.5 font-mono text-[0.86em] text-foreground"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
          return (
            <strong key={idx} className="font-semibold text-foreground">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
}

function renderFsTree(
  node: FsNode,
  prefix = "",
): { path: string; node: FsNode }[] {
  const rows: { path: string; node: FsNode }[] = [];
  if (node.type === "dir" && node.children) {
    for (const [name, child] of Object.entries(node.children).sort(([a], [b]) =>
      a.localeCompare(b),
    )) {
      const full = prefix ? `${prefix}/${name}` : name;
      rows.push({ path: full, node: child });
      if (child.type === "dir") {
        rows.push(...renderFsTree(child, full));
      }
    }
  }
  return rows;
}

export function CliContestWorkspace({
  challenges,
}: {
  challenges: ContestChallenge[];
}) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [mode, setMode] = useState<"learning" | "practice" | "contest">("learning");
  const [seed, setSeed] = useState<number>(101);
  const [progress, setProgress] = useState<Record<string, ProgressEntry>>({});

  // Live Interactive Terminal + Workspace State
  const [liveState, setLiveState] = useState<SandboxState | null>(null);
  const [termInput, setTermInput] = useState("");
  const [termLog, setTermLog] = useState<
    {
      cmd?: string;
      cwd?: string;
      out: string[];
      err: string[];
      info?: boolean;
    }[]
  >([]);
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const [rightTab, setRightTab] = useState<
    "terminal" | "files" | "manual" | "script" | "results"
  >("terminal");
  const [manCmd, setManCmd] = useState("grep");
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [copiedOutput, setCopiedOutput] = useState(false);
  const [multilineNotice, setMultilineNotice] = useState(false);

  // Script & Validation
  const [scriptText, setScriptText] = useState("");
  const [visibleChecks, setVisibleChecks] = useState<
    { label: string; passed: boolean; detail?: string }[] | null
  >(null);
  const [hiddenResults, setHiddenResults] = useState<HiddenSeedResult[] | null>(
    null,
  );
  useEffect(() => {
    if (!activeId) return;
    try {
      sessionStorage.setItem("snai_draft_" + activeId, scriptText);
    } catch {
      /* The editor still works when storage is unavailable. */
    }
  }, [activeId, scriptText]);
  const [hintLevel, setHintLevel] = useState<0 | 1 | 2 | 3>(0);
  const [showSolution, setShowSolution] = useState(false);

  // Workspace UX & Layout
  const [leftPct, setLeftPct] = useState<number>(40);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [mobilePane, setMobilePane] = useState<"problem" | "workspace">(
    "problem",
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [timerSec, setTimerSec] = useState<number | null>(null);

  const [zen, setZen] = useState(false);
  const [fontSize, setFontSize] = useState(14);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historySearch, setHistorySearch] = useState("");
  const [filter, setFilter] = useState("");
  const [tierFilter, setTierFilter] = useState("All");
  const [lastId, setLastId] = useState("");
  const [resumed, setResumed] = useState(false);
  useEffect(() => {
    try {
      setLastId(localStorage.getItem("snai_last_cli") || "");
      const size = Number(localStorage.getItem("snai_lab_font"));
      if (size >= 12 && size <= 20) setFontSize(size);
    } catch {
      /* optional preferences */
    }
  }, []);
  useEffect(() => {
    if (!activeId || !liveState) return;
    try {
      sessionStorage.setItem(
        "snai_work_3_" + activeId,
        JSON.stringify({
          seed,
          liveState,
          termLog: termLog.slice(-120),
          cmdHistory,
        }),
      );
    } catch {
      /* Keep the live workspace usable without storage. */
    }
  }, [activeId, seed, liveState, termLog, cmdHistory]);
  useEffect(() => {
    if (!activeId) return;
    function keys(e: KeyboardEvent) {
      if (e.key === "Escape" && !isFullscreen) {
        setZen(false);
        setHistoryOpen(false);
      }
      if (e.ctrlKey && e.key.toLowerCase() === "r" && rightTab === "terminal") {
        e.preventDefault();
        setHistoryOpen(true);
      }
    }
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [activeId, rightTab, isFullscreen]);
  useEffect(() => {
    if (activeId) window.scrollTo(0, 0);
  }, [activeId]);
  const splitRef = useRef<HTMLDivElement>(null);
  const termInputRef = useRef<HTMLInputElement>(null);
  const termScrollRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
 const reloadProgress=()=>{
    try {
      const raw = window.localStorage.getItem(CONTEST_PROGRESS_KEY);
      if (raw) {
        const entries = JSON.parse(raw) as Record<string, ProgressEntry>;
        for (const entry of Object.values(entries))
          entry.solved = !!entry.hiddenPassed;
        setProgress(entries);
      }
    } catch {
      // ignore
    }

 };
 reloadProgress();
 const changed=(e:StorageEvent)=>{if(e.key===CONTEST_PROGRESS_KEY)reloadProgress()};
 window.addEventListener("storage",changed);
 return ()=>window.removeEventListener("storage",changed);
  }, []);

  useEffect(() => {
    if (mode !== "contest" || timerSec === null || timerSec <= 0 || !activeId) {
      return;
    }
    const id = setInterval(() => {
      setTimerSec((s) => (s !== null && s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [mode, timerSec, activeId]);

  useEffect(() => {
    if (!isFullscreen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setIsFullscreen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isFullscreen]);

  useEffect(() => {
    if (!settingsOpen) return;
    function onDocClick(e: MouseEvent) {
      if (
        settingsRef.current &&
        !settingsRef.current.contains(e.target as Node)
      ) {
        setSettingsOpen(false);
      }
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [settingsOpen]);

  // Auto-scroll terminal log when new entries arrive
  useEffect(() => {
    if (rightTab === "terminal" && termScrollRef.current) {
      termScrollRef.current.scrollTop = termScrollRef.current.scrollHeight;
    }
  }, [termLog, rightTab]);

  const activeChallenge = useMemo(
    () => challenges.find((c) => c.id === activeId) || null,
    [challenges, activeId],
  );

  const instance = useMemo(() => {
    if (!activeChallenge) return null;
    return generateChallengeInstance(activeChallenge, seed);
  }, [activeChallenge, seed]);

  const validChallengeIds = useMemo(
    () => new Set(challenges.map((c) => c.id)),
    [challenges],
  );

  function saveProgressEntry(id: string, entry: ProgressEntry) {
    setProgress((prev) => {
      const existing = prev[id];
      const merged: ProgressEntry = {
        solved: Boolean(existing?.hiddenPassed || entry.hiddenPassed),
        bestPassed: Math.max(existing?.bestPassed ?? 0, entry.bestPassed),
        totalChecks: entry.totalChecks,
        hiddenPassed: Boolean(existing?.hiddenPassed || entry.hiddenPassed),
      };
      const next = { ...prev, [id]: merged };
      try {
        window.localStorage.setItem(CONTEST_PROGRESS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }

  useEffect(()=>{const id=new URLSearchParams(location.search).get("exercise");const ch=challenges.find(x=>x.id===id);if(ch){location.replace("/lab?question="+encodeURIComponent(ch.id)+"&mode=Practice")}
  // Restore a linked exercise only once when its workspace mounts.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[])
  function launch(ch:ContestChallenge){try{localStorage.setItem("snai_last_cli",ch.id)}catch{}
window.open("/lab?question="+encodeURIComponent(ch.id)+"&mode="+(mode==="learning"?"Learning":mode==="practice"?"Practice":"Exam"),"_blank","noopener")}
  function startChallenge(ch: ContestChallenge, customSeed = 101) {
    const inst = generateChallengeInstance(ch, customSeed);
    if (!progress[ch.id])
      saveProgressEntry(ch.id, {
        solved: false,
        hiddenPassed: false,
        bestPassed: 0,
        totalChecks: inst.checks.length,
      });
    setActiveId(ch.id);
    setSeed(customSeed);
    setLiveState(
      createInitialState({
        initialFs: inst.initialFs,
        initialCwd: inst.initialCwd,
      }),
    );
    setTermLog([
      {
        out: [
          `Workspace ready at ${ch.initialCwdLabel} — type 'ls -la' or 'man grep' to begin.`,
        ],
        err: [],
        info: true,
      },
    ]);
    setTermInput("");
    setCmdHistory([]);
    setHistIdx(-1);
    try {
      setScriptText(sessionStorage.getItem("snai_draft_" + ch.id) ?? "");
    } catch {
      setScriptText("");
    }
    setVisibleChecks(null);
    setHiddenResults(null);
    setHintLevel(0);
    setShowSolution(false);
    setSelectedFile(null);
    setRightTab("terminal");
    setMobilePane("problem");
    setIsFullscreen(false);
    setSettingsOpen(false);
    setMultilineNotice(false);
    setHistoryOpen(false);
    setHistorySearch("");
    setResumed(false);
    setLastId(ch.id);
    try {
      localStorage.setItem("snai_last_cli", ch.id);
      const saved = JSON.parse(
        sessionStorage.getItem("snai_work_3_" + ch.id) || "null",
      );
      if (
        mode === "learning" &&
        saved?.liveState?.root &&
        Array.isArray(saved.termLog) &&
        Array.isArray(saved.cmdHistory)
      ) {
        setSeed(saved.seed);
        setLiveState(saved.liveState);
        setTermLog(saved.termLog);
        setCmdHistory(saved.cmdHistory);
        setResumed(true);
      }
    } catch {
      /* start a clean exercise */
    }
    setTimerSec(mode === "contest" ? ch.estimatedMinutes * 60 : null);
  }

  function resetWorkspace(newSeed?: number) {
    if (!activeChallenge) return;
    const targetSeed = newSeed ?? seed;
    const inst = generateChallengeInstance(activeChallenge, targetSeed);
    setResumed(false);
    setCmdHistory([]);
    setHistIdx(-1);
    setTermInput("");
    setSeed(targetSeed);
    setLiveState(
      createInitialState({
        initialFs: inst.initialFs,
        initialCwd: inst.initialCwd,
      }),
    );
    setTermLog([
      {
        out: [`Workspace reset (Dataset #${targetSeed}).`],
        err: [],
        info: true,
      },
    ]);
    setVisibleChecks(null);
    setHiddenResults(null);
    setSelectedFile(null);
    setSettingsOpen(false);
    setMultilineNotice(false);
  }

  function handleRunTerminalCommand(e?: React.FormEvent) {
    e?.preventDefault();
    if (!liveState || !termInput.trim()) return;
    const cmdStr = termInput.trim();
    const cwdBefore = "/" + liveState.cwd.join("/");
    const cloned = structuredClone(liveState) as SandboxState;
    const res = executeCommandOnState(cloned, cmdStr);
    setResumed(false);
    setLiveState(cloned);
    setVisibleChecks(null);
    setHiddenResults(null);
    setCmdHistory((prev) => [cmdStr, ...prev].slice(0, 50));
    setHistIdx(-1);
    setTermInput("");
    setMultilineNotice(false);

    if (res.clearScreen) {
      setTermLog([]);
    } else {
      setTermLog((prev) => [
        ...prev,
        { cmd: cmdStr, cwd: cwdBefore, out: res.stdout, err: res.stderr },
      ]);
    }
    if (res.openMan) {
      setManCmd(res.openMan);
      setRightTab("manual");
    }
  }

  function handleTerminalKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowUp" && cmdHistory.length > 0) {
      e.preventDefault();
      const nextIdx = Math.min(histIdx + 1, cmdHistory.length - 1);
      setHistIdx(nextIdx);
      setTermInput(cmdHistory[nextIdx]);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (histIdx <= 0) {
        setHistIdx(-1);
        setTermInput("");
      } else {
        const nextIdx = histIdx - 1;
        setHistIdx(nextIdx);
        setTermInput(cmdHistory[nextIdx]);
      }
    } else if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      setTermLog([]);
    } else if (e.ctrlKey && !e.metaKey && e.key.toLowerCase() === "c") {
      // Never interfere with copying selected text
      const sel = window.getSelection()?.toString();
      if (sel && sel.length > 0) return;
      e.preventDefault();
      const cwdNow = liveState ? "/" + liveState.cwd.join("/") : "/";
      setTermLog((prev) => [
        ...prev,
        { cmd: `${termInput}^C`, cwd: cwdNow, out: [], err: [] },
      ]);
      setTermInput("");
      setHistIdx(-1);
    }
  }

  function handleTerminalPaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const pasted = e.clipboardData.getData("text");
    if (!pasted.includes("\n")) return;
    e.preventDefault();
    const lines = pasted
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length <= 1) {
      setTermInput((prev) => prev + (lines[0] ?? ""));
      return;
    }
    setVisibleChecks(null);
    setHiddenResults(null);
    setScriptText((prev) =>
      prev ? `${prev}\n${lines.join("\n")}` : lines.join("\n"),
    );
    setMultilineNotice(true);
  }

  async function handleCopyTerminalOutput() {
    const text = termLog
      .map((entry) => {
        const lines: string[] = [];
        if (entry.cmd) lines.push(`${entry.cwd}$ ${entry.cmd}`);
        lines.push(...entry.out, ...entry.err);
        return lines.join("\n");
      })
      .join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopiedOutput(true);
      setTimeout(() => setCopiedOutput(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  }

  function handleCheckVisibleWorkspace() {
    if (!liveState || !instance || !activeChallenge) return;
    const checks = evaluateChecks(
      liveState,
      termLog.flatMap((t) => t.out),
      instance.checks,
    );
    setHiddenResults(null);
    setVisibleChecks(checks);
    setRightTab("results");
    setMobilePane("workspace");
    const passedCount = checks.filter((c) => c.passed).length;
    saveProgressEntry(activeChallenge.id, {
      solved: false,
      bestPassed: passedCount,
      totalChecks: checks.length,
      hiddenPassed: false,
    });
  }

  function handleSubmitScript() {
    if (!activeChallenge || !instance) return;
    const seeds = [seed, seed + 101, seed + 202];
    const results = validateAgainstMultipleSeeds(
      activeChallenge,
      scriptText,
      seeds,
    );
    setHiddenResults(results);
    setVisibleChecks(results[0].checks);
    setRightTab("results");
    setMobilePane("workspace");

    const allSeedsPassed = results.every((r) => r.allPassed);
    recordBatch([{id:"classic-"+activeChallenge.id,topic:"Classic CLI",source:"Classic labs",question:activeChallenge.title,answer:allSeedsPassed?"Passed":"Checks failed",expected:"Pass all validation inputs",why:activeChallenge.hints.level1,correct:allSeedsPassed,assisted:mode==="learning"||hintLevel>0||showSolution,href:activeChallenge.lessonLinks[0]?.href||"/commands",retry:"/playground?tab=contest&exercise="+activeChallenge.id}]);
    const passedCount = results[0].checks
      .slice(0, instance.checks.length)
      .filter((c) => c.passed).length;
    saveProgressEntry(activeChallenge.id, {
      solved: allSeedsPassed,
      bestPassed: passedCount,
      totalChecks: instance.checks.length,
      hiddenPassed: allSeedsPassed,
    });
  }

  function handleDividerMouseDown(e: React.MouseEvent) {
    e.preventDefault();
    const container = splitRef.current;
    if (!container) return;

    function onMouseMove(ev: MouseEvent) {
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const rawPct = ((ev.clientX - rect.left) / rect.width) * 100;
      const clamped = Math.min(62, Math.max(28, Math.round(rawPct * 10) / 10));
      setLeftPct(clamped);
    }

    function onMouseUp() {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    }

    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
  }

  // ============================================================
  // 1. CHALLENGE SELECTION LIBRARY
  // ============================================================
  if (!activeChallenge || !instance || !liveState) {
    const groups: {
      tier: "Easy" | "Medium" | "Hard";
      levels: ContestChallenge["level"][];
      title: string;
      subtitle: string;
    }[] = [
      {
        tier: "Easy",
        levels: ["A"],
        title: "Easy — Core Terminal & File Operations",
        subtitle:
          "Build foundational confidence with directory inspection, text search, sorting, and permissions.",
      },
      {
        tier: "Medium",
        levels: ["B"],
        title: "Medium — Combining Commands & Pipelines",
        subtitle:
          "Chain pipes, filter logs, deduplicate records, and manage read-only files independently.",
      },
      {
        tier: "Hard",
        levels: ["C", "D"],
        title: "Hard — Investigation, Forensics & Contest Triage",
        subtitle:
          "Multi-step incident recovery, compression, permission locks, and unseen multi-seed validation.",
      },
    ];

    const recommended =
      challenges.find((c) => c.id === lastId && !progress[c.id]?.solved) ??
      challenges.find((c) => !progress[c.id]?.solved) ??
      challenges[0];
    const matches = challenges.filter(
      (c) =>
        (tierFilter === "All" || getStudentDifficulty(c) === tierFilter) &&
        [c.title, c.scenario, ...c.skills]
          .join(" ")
          .toLowerCase()
          .includes(filter.trim().toLowerCase()),
    );
    const solvedCount = Object.entries(progress).filter(
      ([id, p]) => validChallengeIds.has(id) && p.solved,
    ).length;

    return (
      <div className="space-y-8">
        {recommended && (
          <div className="lab-intro grid items-center gap-7 rounded-3xl p-6 sm:p-8 lg:grid-cols-[1fr_290px]">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-emerald-300">
                <span>
                  {solvedCount === challenges.length
                    ? "REVISIT"
                    : progress[recommended.id]
                      ? "CONTINUE PRACTISING"
                      : solvedCount
                        ? "UP NEXT"
                        : "START HERE"}
                </span>
                <span className="text-neutral-300">
                  / {recommended.estimatedMinutes} min
                </span>
              </div>
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                <button
                  type="button"
                  className="text-left hover:underline"
                  onClick={() => launch(recommended)}
                >
                  {recommended.title}
                </button>
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-neutral-300">
                <FormattedInlineText text={recommended.scenario} />
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2 text-sm">
                <button
                  type="button"
                  onClick={() => launch(recommended)}
                  className="rounded-full bg-emerald-300 px-5 py-3 font-semibold text-neutral-950 hover:bg-emerald-200"
                >
                  {mode === "contest"
                    ? "Start timed challenge"
                    : progress[recommended.id]
                      ? "Continue lab"
                      : "Open lab"}{" "}
                  →
                </button>
                <Link
                  className="underline underline-offset-4"
                  href="/notes/03-terminal-cli/reading-linux-manuals"
                >
                  New to the terminal?
                </Link>
              </div>
            </div>
            <div className="space-y-4 rounded-2xl border border-white/15 bg-black/25 p-5">
              <div className="flex items-center justify-between text-sm">
                <span>Lab progress</span>
                <span className="font-mono">
                  {solvedCount} / {challenges.length} Solved
                </span>
              </div>
              <div className="flex gap-1">
                {challenges.map((c) => (
                  <div
                    key={c.id}
                    className={cn(
                      "h-2 flex-1 rounded-sm",
                      progress[c.id]?.solved
                        ? "bg-emerald-300"
                        : progress[c.id]
                          ? "bg-amber-300"
                          : "bg-white/20",
                    )}
                  />
                ))}
              </div>
              <div className="grid grid-cols-3 gap-1 rounded-xl bg-white/10 p-1">
                {(["learning","practice", "contest"] as const).map((m) => (
                  <button
                    type="button"
                    key={m}
                    aria-pressed={mode === m}
                    onClick={() => setMode(m)}
                    className="rounded-lg py-2 text-xs font-semibold aria-pressed:bg-white aria-pressed:text-black"
                  >
                    {m==="learning"?"Learning":m==="practice"?"Practice":"Exam"}
                  </button>
                ))}
              </div>
              <p className="text-xs leading-relaxed text-neutral-300">
                {mode === "learning"
                  ? "Explore with hints, then submit your script on three datasets."
                  : mode==="practice"?"Run the sample, then submit on three datasets.":"One timed attempt. The script submits when time runs out."}
              </p>
            </div>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1">
            {["All", "Easy", "Medium", "Hard"].map((level) => (
              <button
                type="button"
                aria-pressed={tierFilter === level}
                key={level}
                className="rounded-full border border-border px-4 py-2 text-sm aria-pressed:bg-foreground aria-pressed:text-background"
                onClick={() => setTierFilter(level)}
              >
                {level}
              </button>
            ))}
          </div>
          <input
            aria-label="Find a lab"
            className="w-full rounded-xl border border-border bg-background px-4 py-2.5 text-sm sm:w-72"
            placeholder="Search labs or commands…"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>
        {!matches.length && (
          <p role="status">
            No matching labs.{" "}
            <button
              className="underline"
              onClick={() => {
                setFilter("");
                setTierFilter("All");
              }}
            >
              Reset filters
            </button>
          </p>
        )}
        {/* Collapsible Standalone Manual Trainer */}
        <details className="rounded-2xl border border-border bg-elevated p-5">
          <summary className="cursor-pointer text-sm font-medium text-foreground">
            Interactive Manual Navigation Trainer (practise{" "}
            <code className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-xs">
              man grep
            </code>
            ,{" "}
            <code className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-xs">
              man sort
            </code>
            ,{" "}
            <code className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-xs">
              man wc
            </code>
            )
          </summary>
          <div className="mt-4">
            <ManViewer initialCommand="grep" showExercises />
          </div>
        </details>

        {/* Curated Challenge Groups */}
        {groups.map((grp) => {
          const items = matches.filter((c) => grp.levels.includes(c.level));
          if (items.length === 0) return null;
          return (
            <section key={grp.tier} className="space-y-4">
              <div className="space-y-1 border-b border-border pb-3">
                <h2 className="text-lg font-semibold tracking-[-0.02em] text-foreground">
                  {grp.title} ({items.length})
                </h2>
                <p className="text-xs text-muted">{grp.subtitle}</p>
              </div>
              <div className="grid gap-3.5 md:grid-cols-2">
                {items.map((ch) => {
                  const st = progress[ch.id];
                  const tier = getStudentDifficulty(ch);
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => launch(ch)}
                      className="group flex flex-col justify-between rounded-2xl border border-border bg-elevated p-5 text-left transition-colors hover:border-border-strong hover:bg-surface"
                    >
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                "rounded border px-2 py-0.5 text-[11px] font-medium",
                                DIFFICULTY_STYLES[tier],
                              )}
                            >
                              {tier}
                            </span>
                            <span className="font-mono text-xs text-subtle">
                              ~{ch.estimatedMinutes} min
                            </span>
                          </div>
                          {st?.solved ? (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                              <CheckCircle2
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              Solved
                            </span>
                          ) : st ? (
                            <span className="font-mono text-xs text-amber-700 dark:text-amber-400">
                              {st.bestPassed === st.totalChecks
                                ? "Visible checks passed"
                                : `In progress · ${st.bestPassed}/${st.totalChecks}`}
                            </span>
                          ) : (
                            <span className="text-xs text-muted">
                              Not attempted
                            </span>
                          )}
                        </div>

                        <h3 className="text-base font-semibold text-foreground group-hover:underline">
                          {ch.title}
                        </h3>
                        <p className="line-clamp-2 text-xs leading-relaxed text-muted">
                          <FormattedInlineText text={ch.scenario} />
                        </p>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                        <div className="flex flex-wrap gap-1.5">
                          {ch.skills.slice(0, 4).map((sk) => (
                            <span
                              key={sk}
                              className="rounded border border-border bg-background px-2 py-0.5 font-mono text-[11px] text-muted"
                            >
                              {sk}
                            </span>
                          ))}
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-foreground">
                          <span>{st ? "Resume" : "Open"}</span>
                          <ChevronRight
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    );
  }

  // ============================================================
  // 2. CLEAN SPLIT-PANE CHALLENGE WORKSPACE
  // ============================================================
  const fsRows = renderFsTree(liveState.root);
  const activeFileNode = selectedFile
    ? fsRows.find((r) => r.path === selectedFile)?.node
    : null;
  const studentTier = getStudentDifficulty(activeChallenge);
  const currentEntry = progress[activeChallenge.id];
  const requirementsList =
    activeChallenge.requirements && activeChallenge.requirements.length > 0
      ? activeChallenge.requirements
      : activeChallenge.evaluationCriteria;

  return (
    <div className={cn("active-lab space-y-4", zen && "zen-lab")}>
      {/* Minimal Workspace Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-elevated px-4 py-3">
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setZen(false);
              setActiveId(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Challenges</span>
          </button>

          <div className="flex min-w-0 flex-wrap items-center gap-2.5">
            <h2 className="truncate text-base font-semibold tracking-[-0.015em] text-foreground">
              {activeChallenge.title}
            </h2>
            <span
              className={cn(
                "rounded border px-2 py-0.5 text-[11px] font-medium",
                DIFFICULTY_STYLES[studentTier],
              )}
            >
              {studentTier}
            </span>
            {currentEntry?.solved && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Solved
              </span>
            )}
          </div>
        </div>

        {/* Focused Primary & Secondary Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={zen}
            onClick={() => setZen(!zen)}
            className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium"
          >
            {zen ? "Exit Zen" : "Zen mode"}
          </button>
          {mode === "contest" && timerSec !== null && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5 font-mono text-xs text-foreground">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              {Math.floor(timerSec / 60)}:
              {String(timerSec % 60).padStart(2, "0")}
            </span>
          )}

          <button
            type="button"
            onClick={handleCheckVisibleWorkspace}
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-semibold text-accent-fg transition-colors hover:bg-accent-hover"
          >
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Run checks</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setRightTab((prev) =>
                prev === "script" ? "terminal" : "script",
              );
              setMobilePane("workspace");
            }}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
              rightTab === "script"
                ? "border-foreground bg-foreground text-background"
                : "border-border-strong bg-background text-foreground hover:bg-surface",
            )}
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Solution Script</span>
          </button>

          {/* Compact Workspace Settings Menu */}
          <div ref={settingsRef} className="relative">
            <button
              type="button"
              onClick={() => setSettingsOpen((o) => !o)}
              aria-expanded={settingsOpen}
              aria-label="Workspace settings"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-muted transition-colors hover:border-border-strong hover:text-foreground"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Settings</span>
            </button>

            {settingsOpen && (
              <div className="absolute right-0 z-30 mt-2 w-72 max-w-[80vw] space-y-3 rounded-xl border border-border bg-background p-4 shadow-xl">
                <div className="flex items-center justify-between border-b border-border pb-2">
                  <span className="text-xs font-semibold text-foreground">
                    Workspace Settings
                  </span>
                  <span className="font-mono text-[11px] text-subtle">
                    Seed #{seed}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <span className="text-[11px] font-medium text-muted">
                    Practice Mode
                  </span>
                  <div className="grid grid-cols-2 gap-1 rounded-lg border border-border bg-surface p-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setMode("learning");
                        setTimerSec(null);
                      }}
                      className={cn(
                        "rounded py-1 text-xs font-medium",
                        mode === "learning"
                          ? "bg-background text-foreground shadow-sm"
                          : "text-muted",
                      )}
                    >
                      Guided
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMode("contest");
                        setTimerSec(activeChallenge.estimatedMinutes * 60);
                      }}
                      className={cn(
                        "rounded py-1 text-xs font-medium",
                        mode === "contest"
                          ? "bg-background text-foreground shadow-sm"
                          : "text-muted",
                      )}
                    >
                      Contest
                    </button>
                  </div>
                </div>

                <div className="grid gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => resetWorkspace(seed)}
                    className="flex w-full items-center gap-2 rounded-lg border border-border bg-surface px-3 py-1.5 text-left text-xs font-medium text-foreground hover:border-border-strong"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset same dataset (#{seed})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => resetWorkspace(seed + 37)}
                    className="flex w-full items-center gap-2 rounded-lg border border-border bg-surface px-3 py-1.5 text-left text-xs font-medium text-foreground hover:border-border-strong"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Generate new dataset seed</span>
                  </button>
                </div>

                <div className="border-t border-border pt-2 text-[11px] leading-relaxed text-muted">
                  <p>
                    <FormattedInlineText
                      text={activeChallenge.inputVariability}
                    />
                  </p>
                  <p className="mt-1 text-subtle">
                    All commands run inside an isolated browser sandbox.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Pane Switcher */}
      <div className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-surface p-1 lg:hidden">
        <button
          type="button"
          onClick={() => setMobilePane("problem")}
          className={cn(
            "rounded-lg py-2 text-xs font-medium transition-colors",
            mobilePane === "problem"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted",
          )}
        >
          Problem Statement
        </button>
        <button
          type="button"
          onClick={() => setMobilePane("workspace")}
          className={cn(
            "rounded-lg py-2 text-xs font-medium transition-colors",
            mobilePane === "workspace"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted",
          )}
        >
          Terminal &amp; Tools
        </button>
      </div>

      {/* Split-Pane Container (40% Left / 60% Right on Desktop) */}
      <div
        ref={splitRef}
        className="flex flex-col gap-4 lg:h-[calc(100vh-14.5rem)] lg:min-h-[560px] lg:flex-row lg:gap-0"
      >
        {/* LEFT PANE: Student-Friendly Question Presentation */}
        <section
          aria-label="Challenge description"
          style={{ flexBasis: `${leftPct}%` }}
          className={cn(
            "min-w-0 space-y-6 rounded-2xl border border-border bg-elevated p-5 sm:p-6 lg:shrink-0 lg:overflow-y-auto",
            mobilePane === "workspace" ? "hidden lg:block" : "block",
          )}
        >
          {/* Concepts */}
          <div className="flex flex-wrap items-center gap-1.5">
            {activeChallenge.skills.map((sk) => (
              <span
                key={sk}
                className="rounded border border-border bg-background px-2 py-0.5 font-mono text-[11px] text-muted"
              >
                {sk}
              </span>
            ))}
          </div>

          {/* Problem */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-subtle">
              Problem
            </h3>
            <p className="text-sm leading-relaxed text-foreground sm:text-[15px]">
              <FormattedInlineText text={activeChallenge.scenario} />
            </p>
          </div>

          {/* Requirements */}
          <div className="space-y-2 border-t border-border pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-subtle">
              Requirements
            </h3>
            <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-foreground/90">
              {requirementsList.map((req, idx) => (
                <li key={idx}>
                  <FormattedInlineText text={req} />
                </li>
              ))}
            </ol>
          </div>

          {/* Starting Environment */}
          <div className="space-y-2.5 border-t border-border pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-subtle">
                Starting Environment
              </h3>
              <span className="font-mono text-xs text-muted">
                Directory:{" "}
                <code className="rounded border border-border bg-background px-1.5 py-0.5 text-foreground">
                  {activeChallenge.initialCwdLabel}
                </code>
              </span>
            </div>

            <details className="rounded-xl border border-border bg-background px-3.5 py-2.5">
              <summary className="cursor-pointer text-xs font-medium text-foreground">
                View starting directory structure
              </summary>
              <pre className="mt-2.5 overflow-x-auto border-t border-border pt-2.5 font-mono text-xs leading-relaxed text-muted">
                {instance.directoryTree}
              </pre>
            </details>
          </div>

          {/* Constraints */}
          {activeChallenge.restrictions.length > 0 && (
            <div className="space-y-2 border-t border-border pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-subtle">
                Constraints
              </h3>
              <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-muted">
                {activeChallenge.restrictions.map((r, idx) => (
                  <li key={idx}>
                    <FormattedInlineText text={r} />
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Expected Result */}
          <div className="space-y-1.5 border-t border-border pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-subtle">
              Expected Result
            </h3>
            <p className="text-sm leading-relaxed text-muted">
              <FormattedInlineText text={activeChallenge.expectedFinalState} />
            </p>
          </div>

          {/* Manual References */}
          <div className="space-y-2 border-t border-border pt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-subtle">
              Manual Documentation
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {activeChallenge.documentationSupport.map((doc) => {
                const cmdName = doc.replace(/^man\s+/, "").trim();
                return (
                  <button
                    key={doc}
                    type="button"
                    onClick={() => {
                      setManCmd(cmdName);
                      setRightTab("manual");
                      setMobilePane("workspace");
                    }}
                    className="rounded-md border border-border bg-background px-2.5 py-1 font-mono text-xs text-foreground transition-colors hover:border-border-strong hover:bg-surface"
                  >
                    {doc}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Collapsible Progressive Hints */}
          <details className="rounded-xl border border-border bg-background p-3.5">
            <summary className="flex cursor-pointer items-center justify-between text-xs font-medium text-foreground">
              <span className="inline-flex items-center gap-1.5">
                <HelpCircle
                  className="h-3.5 w-3.5 text-muted"
                  aria-hidden="true"
                />
                <span>Hints ({hintLevel}/3 unlocked)</span>
              </span>
              <span className="font-mono text-[11px] text-subtle">
                Optional
              </span>
            </summary>

            <div className="mt-3 space-y-2.5 border-t border-border pt-3">
              {hintLevel >= 1 && (
                <div className="rounded-lg border border-border bg-surface p-3 text-xs leading-relaxed text-muted">
                  <p className="mb-1 font-medium text-foreground">
                    Hint 1 — Conceptual direction
                  </p>
                  <FormattedInlineText text={activeChallenge.hints.level1} />
                </div>
              )}
              {hintLevel >= 2 && (
                <div className="rounded-lg border border-border bg-surface p-3 text-xs leading-relaxed text-muted">
                  <p className="mb-1 font-medium text-foreground">
                    Hint 2 — Documentation &amp; commands
                  </p>
                  <FormattedInlineText text={activeChallenge.hints.level2} />
                </div>
              )}
              {hintLevel >= 3 && (
                <div className="rounded-lg border border-border bg-surface p-3 text-xs leading-relaxed text-muted">
                  <p className="mb-1 font-medium text-foreground">
                    Hint 3 — Implementation guidance
                  </p>
                  <FormattedInlineText text={activeChallenge.hints.level3} />
                </div>
              )}

              {hintLevel < 3 && (
                <button
                  type="button"
                  onClick={() => setHintLevel((h) => (h + 1) as 1 | 2 | 3)}
                  className="rounded-md border border-border-strong bg-surface px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-elevated"
                >
                  Reveal Hint {hintLevel + 1}
                </button>
              )}
            </div>
          </details>

          {/* Worked Solution (Hidden in Contest Mode until submission) */}
          {(mode === "learning" || hiddenResults !== null) && (
            <div className="space-y-2.5 border-t border-border pt-4">
              <button
                type="button"
                onClick={() => setShowSolution((s) => !s)}
                className="rounded-lg border border-border-strong bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface"
              >
                {showSolution ? "Hide Worked Solution" : "View Worked Solution"}
              </button>

              {showSolution && (
                <div className="space-y-3 rounded-xl border border-border bg-background p-4 text-xs leading-relaxed">
                  <pre className="overflow-x-auto rounded-lg border border-code-border bg-code-bg p-3 font-mono text-code-fg">
                    {activeChallenge.workedSolution.commands}
                  </pre>
                  <p className="text-muted">
                    <strong className="text-foreground">Why it works: </strong>
                    <FormattedInlineText
                      text={activeChallenge.workedSolution.reasoning}
                    />
                  </p>
                  <p className="text-muted">
                    <strong className="text-foreground">
                      Alternative approaches:{" "}
                    </strong>
                    <FormattedInlineText
                      text={
                        activeChallenge.workedSolution.alternativeApproaches
                      }
                    />
                  </p>
                  <p className="text-amber-700 dark:text-amber-400">
                    <strong>Common mistakes: </strong>
                    <FormattedInlineText
                      text={activeChallenge.workedSolution.commonMistakes}
                    />
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Related Lessons */}
          {activeChallenge.lessonLinks.length > 0 && (
            <div className="space-y-2 border-t border-border pt-4 text-xs">
              <p className="text-xs font-medium text-subtle">Related lessons</p>
              <div className="flex flex-wrap gap-1.5">
                {activeChallenge.lessonLinks.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    className="rounded-md border border-border bg-background px-2.5 py-1 text-xs text-muted transition-colors hover:border-border-strong hover:text-foreground"
                  >
                    {l.title} →
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* DRAGGABLE RESIZE HANDLE (Desktop Only) */}
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize problem and workspace panels"
          aria-valuenow={Math.round(leftPct)}
          aria-valuemin={28}
          aria-valuemax={62}
          tabIndex={0}
          onMouseDown={handleDividerMouseDown}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              setLeftPct((p) => Math.max(28, p - 3));
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              setLeftPct((p) => Math.min(62, p + 3));
            }
          }}
          title="Drag to resize panels"
          className="hidden w-3 shrink-0 cursor-col-resize items-center justify-center lg:flex"
        >
          <span className="h-12 w-1 rounded-full bg-border-strong transition-colors hover:bg-foreground" />
        </div>

        {/* RIGHT PANE: Terminal, Files, Manual (+ Contextual Script & Results) */}
        <section
          aria-label="Interactive workspace"
          className={cn(
            "flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-surface",
            isFullscreen
              ? "fixed inset-3 z-50 h-[calc(100vh-1.5rem)] shadow-2xl"
              : "min-h-[520px] lg:h-full",
            mobilePane === "problem" && !isFullscreen
              ? "hidden lg:flex"
              : "flex",
          )}
        >
          {/* Primary Workspace Tab Bar */}
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-elevated px-3 py-2">
            <div className="flex flex-wrap items-center gap-1">
              {(
                [
                  ["terminal", "Terminal", TerminalIcon],
                  ["files", "Files", FolderTree],
                  ["manual", "Manual", BookOpen],
                ] as const
              ).map(([id, label, Icon]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setRightTab(id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                    rightTab === id
                      ? "bg-foreground text-background"
                      : "text-muted hover:bg-surface hover:text-foreground",
                  )}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{label}</span>
                </button>
              ))}

              {(visibleChecks || hiddenResults) && (
                <button
                  type="button"
                  onClick={() => setRightTab("results")}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                    rightTab === "results"
                      ? "bg-foreground text-background"
                      : "text-muted hover:bg-surface hover:text-foreground",
                  )}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Results</span>
                  {visibleChecks && (
                    <span className="font-mono text-[10px] opacity-80">
                      {visibleChecks.filter((c) => c.passed).length}/
                      {visibleChecks.length}
                    </span>
                  )}
                </button>
              )}

              {rightTab === "script" && (
                <button
                  type="button"
                  onClick={() => setRightTab("script")}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-foreground px-3 py-1.5 text-xs font-medium text-background"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Solution Script</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {isFullscreen && (
                <button
                  type="button"
                  onClick={handleCheckVisibleWorkspace}
                  className="inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-accent-fg"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Run checks</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsFullscreen((f) => !f)}
                aria-label={
                  isFullscreen
                    ? "Exit fullscreen workspace"
                    : "Fullscreen workspace"
                }
                title={isFullscreen ? "Exit fullscreen (Esc)" : "Fullscreen"}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted transition-colors hover:border-border-strong hover:text-foreground"
              >
                {isFullscreen ? (
                  <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* TAB 1: REALISTIC CONTINUOUS TERMINAL */}
          {rightTab === "terminal" && (
            <div className="terminal-surface flex min-h-0 flex-1 flex-col bg-[#111111] text-[#F5F5F5]">
              <div className="flex flex-wrap items-center gap-2 border-b border-white/10 px-3 py-2 text-xs">
                <span className="mr-auto text-emerald-300">
                  {resumed ? "Workspace restored" : "Simulated shell"}
                </span>
                <button
                  type="button"
                  className="rounded border border-white/20 px-2 py-1"
                  aria-expanded={historyOpen}
                  onClick={() => setHistoryOpen(!historyOpen)}
                >
                  History
                </button>
                <button
                  type="button"
                  aria-label="Decrease terminal text"
                  className="p-1"
                  onClick={() => {
                    const n = Math.max(12, fontSize - 1);
                    setFontSize(n);
                    try {
                      localStorage.setItem("snai_lab_font", String(n));
                    } catch {}
                  }}
                >
                  A−
                </button>
                <button
                  type="button"
                  aria-label="Increase terminal text"
                  className="p-1"
                  onClick={() => {
                    const n = Math.min(20, fontSize + 1);
                    setFontSize(n);
                    try {
                      localStorage.setItem("snai_lab_font", String(n));
                    } catch {}
                  }}
                >
                  A+
                </button>
              </div>
              {historyOpen && (
                <div className="max-h-48 space-y-2 overflow-auto border-b border-white/15 p-3 text-xs">
                  <input
                    autoFocus
                    aria-label="Search command history"
                    placeholder="Find a command · Esc to close"
                    value={historySearch}
                    onChange={(e) => setHistorySearch(e.target.value)}
                    className="w-full rounded-lg bg-neutral-800 p-2 text-white"
                  />
                  {cmdHistory.length === 0 && (
                    <p>Commands appear here after you run them.</p>
                  )}
                  {cmdHistory
                    .filter((c) =>
                      c.toLowerCase().includes(historySearch.toLowerCase()),
                    )
                    .map((cmd, i) => (
                      <button
                        type="button"
                        key={i}
                        className="block w-full break-all rounded p-1 text-left font-mono hover:bg-white/10"
                        onClick={() => {
                          setTermInput(cmd);
                          setHistoryOpen(false);
                          termInputRef.current?.focus();
                        }}
                      >
                        {cmd}
                      </button>
                    ))}
                  {cmdHistory.length > 0 && (
                    <button
                      type="button"
                      className="text-emerald-300 underline"
                      onClick={() => {
                        setScriptText((prev) =>
                          [prev, ...cmdHistory.slice().reverse()]
                            .filter(Boolean)
                            .join("\n"),
                        );
                        setVisibleChecks(null);
                        setHiddenResults(null);
                        setRightTab("script");
                        setHistoryOpen(false);
                      }}
                    >
                      Append history to script →
                    </button>
                  )}
                </div>
              )}
              {/* Minimal Terminal Utility Strip */}
              <div className="flex shrink-0 flex-wrap items-center justify-between border-b border-white/10 bg-[#171717] px-4 py-1.5 font-mono text-[11px] text-[#A3A3A3]">
                <span>bash — /{liveState.cwd.join("/")}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyTerminalOutput}
                    className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[#D4D4D4] transition-colors hover:bg-white/10 hover:text-white"
                  >
                    {copiedOutput ? (
                      <Check
                        className="h-3 w-3 text-emerald-400"
                        aria-hidden="true"
                      />
                    ) : (
                      <Copy className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span>{copiedOutput ? "Copied" : "Copy output"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTermLog([])}
                    className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[#D4D4D4] transition-colors hover:bg-white/10 hover:text-white"
                  >
                    <Eraser className="h-3 w-3" aria-hidden="true" />
                    <span>Clear</span>
                  </button>
                </div>
              </div>

              {multilineNotice && (
                <div className="flex items-center justify-between gap-2 border-b border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs text-amber-200">
                  <span>
                    Multi-line script pasted into Solution Script to prevent
                    accidental command execution.
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMultilineNotice(false);
                        setRightTab("script");
                      }}
                      className="rounded bg-amber-400/20 px-2 py-0.5 font-medium text-white hover:bg-amber-400/30"
                    >
                      Open Script
                    </button>
                    <button
                      type="button"
                      onClick={() => setMultilineNotice(false)}
                      aria-label="Dismiss notice"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Continuous History + Inline Prompt */}
              <div
                ref={termScrollRef}
                style={{ fontSize }}
                onClick={() => {
                  const sel = window.getSelection()?.toString();
                  if (!sel) termInputRef.current?.focus();
                }}
                className="min-h-0 flex-1 cursor-text select-text overflow-y-auto p-4 font-mono text-[13px] leading-[1.6]"
              >
                <div className="space-y-2">
                  {termLog.map((entry, idx) => (
                    <div key={idx} className="space-y-0.5">
                      {entry.cmd && (
                        <div className="flex items-baseline gap-2">
                          <span className="shrink-0 text-emerald-400">
                            {entry.cwd}$
                          </span>
                          <span className="break-all text-white">
                            {entry.cmd}
                          </span>
                        </div>
                      )}
                      {entry.out.map((line, i) => (
                        <pre
                          key={i}
                          className={cn(
                            "whitespace-pre-wrap break-words font-mono text-[13px] leading-[1.55]",
                            entry.info ? "text-[#A3A3A3]" : "text-[#E5E5E5]",
                          )}
                        >
                          {line}
                        </pre>
                      ))}
                      {entry.err.map((line, i) => (
                        <pre
                          key={i}
                          className="whitespace-pre-wrap break-words font-mono text-[13px] leading-[1.55] text-rose-400"
                        >
                          {line}
                        </pre>
                      ))}
                    </div>
                  ))}

                  {/* Active Prompt Directly Below Output */}
                  <form
                    onSubmit={handleRunTerminalCommand}
                    className="flex items-center gap-2 pt-0.5"
                  >
                    <span className="shrink-0 text-emerald-400">
                      /{liveState.cwd.join("/")}$
                    </span>
                    <input
                      ref={termInputRef}
                      type="text"
                      value={termInput}
                      onChange={(e) => setTermInput(e.target.value)}
                      onKeyDown={handleTerminalKeyDown}
                      onPaste={handleTerminalPaste}
                      autoCapitalize="none"
                      autoComplete="off"
                      autoCorrect="off"
                      spellCheck={false}
                      placeholder="Enter command..."
                      aria-label="Interactive terminal command input"
                      className="min-w-0 flex-1 bg-transparent font-mono text-[13px] text-white caret-white placeholder:text-[#737373] focus:outline-none"
                    />
                    <button
                      type="submit"
                      aria-label="Execute command"
                      className="shrink-0 rounded border border-white/15 px-2 py-0.5 text-[11px] text-[#D4D4D4] transition-colors hover:border-white/40 hover:text-white lg:hidden"
                    >
                      Run
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: VIRTUAL FILE EXPLORER */}
          {rightTab === "files" && (
            <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto p-4 sm:grid-cols-2">
              <div className="space-y-1 rounded-xl border border-border bg-background p-3.5">
                <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-subtle">
                  Virtual Filesystem
                </p>
                {fsRows.map((row) => (
                  <button
                    key={row.path}
                    type="button"
                    onClick={() => setSelectedFile(row.path)}
                    className={cn(
                      "flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left font-mono text-xs transition-colors",
                      selectedFile === row.path
                        ? "bg-elevated font-semibold text-foreground"
                        : "text-muted hover:bg-surface hover:text-foreground",
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      {row.node.type === "dir" ? (
                        <Folder
                          className="h-3.5 w-3.5 shrink-0 text-subtle"
                          aria-hidden="true"
                        />
                      ) : (
                        <FileText
                          className="h-3.5 w-3.5 shrink-0 text-subtle"
                          aria-hidden="true"
                        />
                      )}
                      <span className="truncate">{row.path}</span>
                    </span>
                    <span className="shrink-0 text-[10px] text-subtle">
                      {permToString(row.node)} ({row.node.perm})
                    </span>
                  </button>
                ))}
              </div>
              <div className="rounded-xl border border-border bg-background p-3.5">
                <p className="mb-2 font-mono text-[11px] uppercase tracking-wider text-subtle">
                  {selectedFile ? selectedFile : "Select a file to inspect"}
                </p>
                {activeFileNode?.type === "file" ? (
                  <pre className="whitespace-pre-wrap font-mono text-xs leading-relaxed text-foreground">
                    {activeFileNode.content || "(empty file)"}
                  </pre>
                ) : activeFileNode?.type === "dir" ? (
                  <p className="font-mono text-xs text-muted">
                    Directory (mode {activeFileNode.perm})
                  </p>
                ) : (
                  <p className="text-xs text-subtle">
                    Click any file in the tree to view its contents and
                    permission bits.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: INTERACTIVE MANUAL READER */}
          {rightTab === "manual" && (
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              <ManViewer
                initialCommand={manCmd}
                onExitToTerminal={() => setRightTab("terminal")}
                showExercises={false}
              />
            </div>
          )}

          {/* TAB 4: SOLUTION SCRIPT EDITOR */}
          {rightTab === "script" && (
            <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
              <p className="text-xs leading-relaxed text-muted">
                Compose a reproducible sequence of commands.{" "}
                <strong className="text-foreground">
                  Submit &amp; Validate (3 Seeds)
                </strong>{" "}
                tests a fresh workspace on three datasets. Drafts stay in this
                tab. Press ⌘/Ctrl + Enter to submit.
              </p>
              <textarea
                onKeyDown={(e) => {
                  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                    e.preventDefault();
                    handleSubmitScript();
                  }
                }}
                value={scriptText}
                onChange={(e) => {
                  setScriptText(e.target.value);
                  setHiddenResults(null);
                  setVisibleChecks(null);
                }}
                rows={12}
                placeholder={`# Write one command per line\n# Example:\n# mkdir output\n# wc -l inventory.txt > output/count.txt`}
                aria-label="Solution script editor"
                className="min-h-[240px] flex-1 resize-y rounded-xl border border-code-border bg-code-bg p-3.5 font-mono text-xs leading-relaxed text-code-fg focus:border-foreground focus:outline-none"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!activeChallenge) return;
                    const inst = generateChallengeInstance(
                      activeChallenge,
                      seed,
                    );
                    const fresh = createInitialState({
                      initialFs: inst.initialFs,
                      initialCwd: inst.initialCwd,
                    });
                    const lines = scriptText
                      .split(/\r?\n/)
                      .map((l) => l.trim())
                      .filter((l) => l && !l.startsWith("#"));
                    const logs: {
                      cmd?: string;
                      cwd?: string;
                      out: string[];
                      err: string[];
                    }[] = [];
                    for (const line of lines) {
                      const cwd = "/" + fresh.cwd.join("/");
                      const res = executeCommandOnState(fresh, line);
                      logs.push({
                        cmd: line,
                        cwd,
                        out: res.stdout,
                        err: res.stderr,
                      });
                    }
                    setLiveState(fresh);
                    setTermLog(logs);
                    setRightTab("terminal");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border-strong bg-background px-3.5 py-2 text-xs font-medium text-foreground hover:bg-elevated"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Run in Terminal</span>
                </button>
                <button
                  type="button"
                  onClick={handleSubmitScript}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-fg hover:bg-accent-hover"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Submit &amp; Validate (3 Seeds)</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 5: STUDENT-FRIENDLY TEST RESULTS */}
          {rightTab === "results" && (
            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-4">
              {hiddenResults?.every((x) => x.allPassed) && (
                <div
                  role="status"
                  className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm font-medium"
                >
                  Solved on all three datasets.{" "}
                  {challenges.some(
                    (c) => c.id !== activeId && !progress[c.id]?.solved,
                  ) && (
                    <button
                      className="underline"
                      onClick={() =>
                        startChallenge(
                          challenges.find(
                            (c) => c.id !== activeId && !progress[c.id]?.solved,
                          )!,
                        )
                      }
                    >
                      Next unsolved lab →
                    </button>
                  )}
                </div>
              )}
              {visibleChecks && (
                <LabCoach
                  checks={
                    hiddenResults?.find((r) => !r.allPassed)?.checks ??
                    visibleChecks
                  }
                  changed={
                    !!hiddenResults?.[0].allPassed &&
                    hiddenResults.some((r) => !r.allPassed)
                  }
                  retry={() =>
                    setRightTab(hiddenResults ? "script" : "terminal")
                  }
                />
              )}
              {!visibleChecks && !hiddenResults ? (
                <p className="text-xs text-muted">
                  Click <strong>Run checks</strong> in the header to test your
                  current workspace, or submit a reproducible script via{" "}
                  <strong>Solution Script</strong>.
                </p>
              ) : (
                <>
                  {visibleChecks && (
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
                        <h4 className="text-sm font-semibold text-foreground">
                          Workspace Verification (Dataset #{seed})
                        </h4>
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 font-mono text-xs font-medium",
                            visibleChecks.every((c) => c.passed)
                              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
                              : "bg-amber-500/15 text-amber-700 dark:text-amber-400",
                          )}
                        >
                          {visibleChecks.filter((c) => c.passed).length} /{" "}
                          {visibleChecks.length} satisfied
                        </span>
                      </div>

                      <div className="space-y-2">
                        {visibleChecks.map((chk, idx) => (
                          <div
                            key={idx}
                            className={cn(
                              "flex items-start gap-2.5 rounded-xl border p-3 text-xs",
                              chk.passed
                                ? "border-emerald-600/25 bg-emerald-500/5 text-foreground"
                                : "border-rose-600/25 bg-rose-500/5 text-foreground",
                            )}
                          >
                            {chk.passed ? (
                              <CheckCircle2
                                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400"
                                aria-hidden="true"
                              />
                            ) : (
                              <XCircle
                                className="mt-0.5 h-4 w-4 shrink-0 text-rose-700 dark:text-rose-400"
                                aria-hidden="true"
                              />
                            )}
                            <div className="space-y-1">
                              <p className="font-medium text-foreground">
                                {chk.label}
                              </p>
                              {!chk.passed && chk.detail && (
                                <p className="text-xs leading-relaxed text-rose-700 dark:text-rose-400">
                                  {mode === "learning"
                                    ? chk.detail
                                    : "Requirement not yet met — inspect your files and permissions in the Terminal or Files tab."}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {!hiddenResults && visibleChecks?.every((c) => c.passed) && (
                    <button
                      type="button"
                      className="rounded-xl border border-border bg-surface p-4 text-left text-sm font-medium"
                      onClick={() => setRightTab("script")}
                    >
                      Visible checks passed. Open the script editor and submit
                      across all three datasets to earn Solved →
                    </button>
                  )}
                  {hiddenResults && (
                    <div className="space-y-3 border-t border-border pt-4">
                      <div className="flex items-center gap-2">
                        <ShieldCheck
                          className="h-4 w-4 text-foreground"
                          aria-hidden="true"
                        />
                        <h4 className="text-sm font-semibold text-foreground">
                          Multi-Seed Submission (3 Datasets)
                        </h4>
                      </div>
                      <div className="grid gap-2.5 sm:grid-cols-3">
                        {hiddenResults.map((hr) => (
                          <div
                            key={hr.seed}
                            className={cn(
                              "rounded-xl border p-3.5 font-mono text-xs",
                              hr.allPassed
                                ? "border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:border-emerald-500/30 dark:text-emerald-400"
                                : "border-rose-600/30 bg-rose-500/10 text-rose-700 dark:border-rose-500/30 dark:text-rose-400",
                            )}
                          >
                            <p className="font-semibold">Dataset #{hr.seed}</p>
                            <p className="mt-1 text-[11px]">
                              {hr.allPassed
                                ? "All checks passed"
                                : `${hr.checks.filter((c) => c.passed).length}/${hr.checks.length} passed`}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
