"use client";
import Drills from "./Drills";
import { BookmarkButton } from "../BookmarkButton";
import { Doubt } from "@/components/Doubt";
import { useState, useEffect, useRef, useCallback } from "react";
import { recordBatch, get, put } from "@/lib/learning";
import Link from "next/link";
import { Folio } from "@/components/Folio";
import { setStoredTheme } from "@/lib/storage";
import {
  ArrowUpRight,
  SunMoon,
  GripVertical,
  Clock3,
  Terminal,
  Check,
  BookOpen,
  Maximize2,
  Minimize2,
  Search,
  LockKeyhole,
  Play,
  Send,
  FileText,
  RotateCcw,
} from "lucide-react";
import data from "@/content/discovery.json";
import { Sandbox } from "./Sandbox";
import { Reader } from "./Reader";
import ScriptPad from "./ScriptPad";
import { extras, simulate } from "./legacy";
import { names, lookup, pageFor } from "./manual";

type Question = {
  meta?: Record<string, { dir: boolean; perm: number }>;
  git?: object;
  cwd?: string;
  tree?: string;
  id: string;
  title: string;
  brief: string;
  commands: string[];
  target: string;
  minutes: number;
  level: number;
  normal: string;
  hint: string;
  solution: string;
  why: string;
  cases: { files: Record<string, string>; expected: string }[];
};
const bank = data as unknown as Question[];
const all: Question[] = [...bank, ...extras];
const display = (mode: string) =>
  mode === "Guided" ? "Learning" : mode === "Independent" ? "Practice" : mode;
const levels = [
  "First commands",
  "Text processing",
  "Search and compare",
  "Files and archives",
  "Combined problems",
];
const modes = ["Guided", "Independent", "Exam"] as const;
type Mode = (typeof modes)[number];
const descriptions = [
  "Explore the manual with hints. Submit once to unlock the worked solution.",
  "Work alone or use one hint after a trial. Review the solution after submitting.",
  "One timed attempt with manuals and no hints. Your script submits when time runs out.",
];
type Report = {
  linux?: boolean;
  note?: string;
  score: number;
  parts: [number, boolean, string, string][];
  hidden: number;
  actual: string | null;
  stdout: string;
  error: string;
  used: string[];
};
type Progress = Record<string, { score: number; mode: Mode; time: number }>;
type Session = {
  id: string;
  mode: Mode;
  end: number;
  draft: string;
  report?: Report;
};
function read<T>(key: string, fallback: T, local = false): T {
  try {
    return (
      JSON.parse(
        (local ? localStorage : sessionStorage).getItem(key) || "null",
      ) ?? fallback
    );
  } catch {
    return fallback;
  }
}
function save(key: string, value: unknown, local = false) {
  try {
    (local ? localStorage : sessionStorage).setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
const key = "snai_discovery_1";
const draftKey = (id: string, m: Mode) => key + "_" + id + "_" + m;
const url = (q: Question, m: Mode) =>
  "/lab?question=" + encodeURIComponent(q.id) + "&mode=" + m;
export default function Discovery() {
  const [mode, setMode] = useState<Mode>("Guided"),
    [level, setLevel] = useState(0),
    [text, setText] = useState(""),
    [status, setStatus] = useState("All");
  const [difficulty, setDifficulty] = useState("All");
  const [progress, setProgress] = useState<Progress>({}),
    [last, setLast] = useState("");
  const [levelsById, setStages] = useState<Record<string, number>>({});
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setProgress(read(key, {}, true));
    setLast(read(key + "_last", ""));
    const refresh = () => {
      setStages(get("snai_levels_1", {}));
      setProgress(read(key, {}, true));
    };
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);
    setHydrated(true);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, []);
  const candidates = bank.filter(
    (q) =>
      (!level || q.level === level) &&
      (difficulty === "All" ||
        difficulty ===
          (q.level <= 2 ? "Easy" : q.level <= 4 ? "Medium" : "Hard")) &&
      [q.title, ...q.commands, q.brief]
        .join(" ")
        .toLowerCase()
        .includes(text.trim().toLowerCase()) &&
      (status === "All" ||
        (status === "Solved"
          ? progress[q.id]?.score === 10
          : progress[q.id]?.score !== 10)),
  );
  const next =
    bank.find((q) => q.id === last && progress[q.id]?.score !== 10) ??
    bank.find((q) => progress[q.id]?.score !== 10) ??
    bank[0];
  const solved = bank.filter((q) => progress[q.id]?.score === 10).length;
  function start(q: Question) {
    setLast(q.id);
    save(key + "_last", q.id);
  }
  if (!hydrated) return <p>Loading your practice…</p>;
  return (
    <div className="discovery space-y-6">
      <section className="dc-hero">
        <Folio index={3} />
        <div className="space-y-4">
          <div className="dc-kicker">
            <Terminal size={16} /> Command Discovery &nbsp; / &nbsp; {solved} of{" "}
            {bank.length} solved
          </div>
          <h2>{next.title}</h2>
          <p className="dc-description">{next.brief}</p>
          <div className="dc-facts">
            <span>Level {next.level}</span>
            <span>{next.minutes} min</span>
            <span>10 marks</span>
          </div>
          <a
            href={url(next, mode)}
            target="_blank"
            rel="noopener"
            className="dc-mint"
            onClick={() => start(next)}
          >
            {last === next.id && mode !== "Exam" ? "Continue" : "Start"}{" "}
            {mode === "Exam" ? "exam" : "question"} <ArrowUpRight size={16} />
          </a>{" "}
          <a className="jump-bank" href="#questions">
            Browse questions ↓
          </a>
        </div>
        <div className="dc-mode">
          <div className="flex items-center justify-between">
            <span className="dc-kicker">PRACTICE MODE</span>
            <Clock3 size={16} />
          </div>
          <div className="flex flex-wrap gap-1">
            {modes.map((m) => (
              <button
                key={m}
                aria-pressed={mode === m}
                onClick={() => setMode(m)}
              >
                {display(m)}
              </button>
            ))}
          </div>
          <p aria-live="polite">{descriptions[modes.indexOf(mode)]}</p>
          <div className="dc-progress" aria-label="Question progress">
            {bank.map((q) => (
              <span
                title={
                  q.title +
                  " · " +
                  (progress[q.id]?.score === 10
                    ? "Solved"
                    : progress[q.id]
                      ? "Attempted"
                      : "Unattempted")
                }
                key={q.id}
                className={
                  "h-2 flex-1 rounded-sm " +
                  (progress[q.id]?.score === 10
                    ? "bg-emerald-300"
                    : progress[q.id]
                      ? "bg-amber-300"
                      : "bg-white/20")
                }
              />
            ))}
          </div>
        </div>
      </section>
      <div className="study-switch">
        <Link href="/lab?tool=wc&engine=linux" target="_blank" rel="noopener">
          Linux scratch terminal ↗
        </Link>
        <Link href="/playground?tab=visualizers&lab=pipes">
          Explore pipes →
        </Link>
      </div>
      <Drills />
      <div
        id="questions"
        className="dc-bank flex flex-wrap items-center justify-between gap-3"
      >
        <div>
          <h2 className="text-xl font-semibold tracking-tight">
            Question bank
          </h2>
          <p className="text-sm text-muted">
            Five levels · 10 marks each · {candidates.length} shown
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="dc-search">
            <Search size={16} />
            <input
              aria-label="Search discovery questions"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Search tools or tasks"
            />
          </label>
          <select
            className="dc-select"
            value={difficulty}
            aria-label="Question difficulty"
            onChange={(e) => setDifficulty(e.target.value)}
          >
            <option value="All">All difficulties</option>
            <option>Easy</option>
            <option>Medium</option>
            <option>Hard</option>
          </select>
          <select
            className="dc-select"
            aria-label="Completion"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {["All", "Unsolved", "Solved"].map((x) => (
              <option key={x} value={x}>
                {x === "All" ? "All statuses" : x}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="dc-levels">
        {["All levels", ...levels].map((name, n) => (
          <button
            key={name}
            aria-pressed={level === n}
            onClick={() => setLevel(n)}
          >
            {n ? String(n).padStart(2, "0") + " · " : ""}
            {name}
          </button>
        ))}
      </div>
      {!!candidates.length &&
        (difficulty !== "All" ||
          level !== 0 ||
          status !== "All" ||
          text !== "") && (
          <button
            className="dc-clear"
            onClick={() => {
              setDifficulty("All");
              setLevel(0);
              setStatus("All");
              setText("");
            }}
          >
            Clear filters ×
          </button>
        )}
      {!candidates.length && (
        <button
          className="underline"
          onClick={() => {
            setDifficulty("All");
            setLevel(0);
            setText("");
            setStatus("All");
          }}
        >
          No matches. Clear filters
        </button>
      )}
      <details className="text-sm text-muted">
        <summary className="cursor-pointer">How skill levels work</summary>
        <p className="mt-2">
          Easy covers levels 1–2, Medium covers 3–4 and Hard covers 5. Solved
          counts all perfect scores. Learning mode and hints earn Assisted.
          Passing without hints in Practice earns Independent. Pass a timed exam
          for Exam passed. To earn Mastered, pass a different exam question on
          the same tool at least a day later. Some tools currently have only one
          exercise.
        </p>
      </details>
      {levels.map((name, n) => {
        const list = candidates.filter((q) => q.level === n + 1);
        return !list.length ? null : (
          <section key={name} className="space-y-3">
            <h3 className="dc-section">
              {String(n + 1).padStart(2, "0")} &nbsp; / &nbsp; {name} ·{" "}
              {list.length}
              <span className="ml-auto">
                {n < 2 ? "Easy" : n < 4 ? "Medium" : "Hard"}
              </span>
            </h3>
            <div className="dc-rows">
              {list.map((q) => (
                <a
                  href={url(q, mode)}
                  target="_blank"
                  rel="noopener"
                  className="dc-row"
                  title="Open question in a new tab"
                  key={q.id}
                  onClick={() => start(q)}
                >
                  <span className="font-mono text-xs text-muted">
                    {String(
                      (q.cwd
                        ? extras
                            .filter((x) => x.normal === q.normal)
                            .findIndex((x) => x.id === q.id)
                        : bank.indexOf(q)) + 1,
                    ).padStart(2, "0")}
                  </span>
                  <strong>
                    {q.title}
                    <small className="block text-muted font-normal">
                      {
                        [
                          "",
                          "Explored",
                          "Assisted",
                          "Independent",
                          "Exam passed",
                          "Mastered",
                        ][levelsById[q.id] || 0]
                      }
                    </small>
                  </strong>
                  <span>
                    {q.commands.map((c) => (
                      <code key={c}>{c}</code>
                    ))}
                  </span>
                  <span className="text-xs text-muted">{q.minutes} min</span>
                  <span className="flex items-center gap-1 text-xs">
                    {progress[q.id]?.score === 10 && (
                      <Check size={15} className="text-emerald-600" />
                    )}
                    {progress[q.id] ? progress[q.id].score + "/10" : "—"}
                  </span>
                  <ArrowUpRight size={16} />
                </a>
              ))}
            </div>
          </section>
        );
      })}
      <Link
        className="block rounded-xl border border-border p-4 text-sm hover:bg-surface"
        href="/playground?tab=contest"
      >
        More practice · Open the 15 original CLI labs →
      </Link>
    </div>
  );
}
export function LabPage() {
  const [tool, setTool] = useState("");
  const [session, setSession] = useState<Session | null>(null),
    [invalid, setInvalid] = useState(false);
  useEffect(() => {
    const params = new URLSearchParams(location.search),
      q = all.find((item) => item.id === params.get("question")),
      mode =
        modes.find(
          (m) => m === params.get("mode") || display(m) === params.get("mode"),
        ) || "Guided";
    const toolName = params.get("tool");
    if (toolName && names.includes(toolName)) {
      setTool(toolName);
      document.title = toolName + " · Sandbox";
      return;
    }
    if (!q) {
      setInvalid(true);
      return;
    }
    const viewed = get<Record<string, number>>("snai_levels_1", {});
    if (!viewed[q.id]) put("snai_levels_1", { ...viewed, [q.id]: 1 });
    if (!q.cwd && mode !== "Exam") put("snai-last-lab", { id: q.id, mode });
    document.title = q.title + " · " + display(mode) + " | SNAI";
    let migrated = "";
    try {
      if (q.normal === "coding")
        migrated = localStorage.getItem("snai_code_" + q.id) || "";
      if (q.normal === "contest")
        migrated = sessionStorage.getItem("snai_draft_" + q.id) || "";
    } catch {}
    const open = read<Session | null>(key + "_open", null),
      saved = read<{ draft: string } | null>(draftKey(q.id, mode), null, true);
    setSession(
      open?.id === q.id && open.mode === mode
        ? open
        : {
            id: q.id,
            mode,
            draft: mode === "Exam" ? "" : (saved?.draft ?? migrated),
            end: mode === "Exam" ? Date.now() + q.minutes * 60000 : 0,
          },
    );
  }, []);
  if (tool) return <Sandbox tool={tool} />;
  if (invalid)
    return (
      <Link href="/playground">
        Question unavailable. Open the question bank →
      </Link>
    );
  if (!session) return <p>Opening workspace…</p>;
  const q = all.find((item) => item.id === session.id)!;
  const group = q.cwd ? all.filter((item) => item.normal === q.normal) : bank;
  const next = group[(group.indexOf(q) + 1) % group.length];
  function record(id: string, score: number, mode: Mode) {
    const latest = read<Progress>(key, {}, true);
    if ((latest[id]?.score ?? -1) <= score)
      latest[id] = { score, mode, time: Date.now() };
    save(key, latest, true);
  }
  return (
    <Workspace
      q={q}
      initial={session}
      record={record}
      leave={() => {
        save(key + "_open", null);
        window.close();
        window.setTimeout(
          () =>
            location.replace(
              "/playground?tab=" + (q.cwd ? q.normal : "discovery"),
            ),
          150,
        );
      }}
      next={() => location.replace(url(next, session.mode))}
      nextTitle={next.title}
    />
  );
}
function Workspace({
  q,
  initial,
  record,
  leave,
  next,
  nextTitle,
}: {
  q: Question;
  initial: Session;
  record: (id: string, score: number, mode: Mode) => void;
  leave: () => void;
  next: () => void;
  nextTitle: string;
}) {
  const { mode, end } = initial;
  const exam = mode === "Exam",
    sample = q.cases[0];
  const [report, setReport] = useState(initial.report),
    [draft, setDraft] = useState(initial.draft);
  const [tab, setTab] = useState(report ? "Test Cases" : "Input"),
    [manual, setManual] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [ran, setRan] = useState(false);
  const [result, setResult] = useState<{
    stdout: string;
    error: string;
    actual: string | null;
    checks: string;
    engine: string;
  } | null>(null);
  const [files, setFiles] = useState(sample.files),
    [stdin, setStdin] = useState(""),
    [field, setField] = useState(Object.keys(sample.files)[0] || "stdin"),
    [height, setHeight] = useState(39),
    [focus, setFocus] = useState(false);
  const custom =
    !!stdin || Object.keys(files).some((k) => files[k] !== sample.files[k]);
  const [reviewed, setReviewed] = useState(false);
  const [hints, setHints] = useState(0),
    [confirm, setConfirm] = useState(""),
    [font, size] = useState(14),
    [full, setFull] = useState(false),
    [split, setSplit] = useState(32),
    [note, setNote] = useState(""),
    [pane, setPane] = useState("Task");
  const [left, setLeft] = useState(
    Math.max(0, Math.ceil((end - Date.now()) / 1000)),
  );

  const [stored, setStored] = useState(true);
  const worker = useRef<Worker | null>(null),
    timer = useRef<number>(0),
    lock = useRef(false),
    timedOut = useRef(false);
  const auto = useRef<() => void>(() => {});
  const vm = useRef<Worker | null>(null);
  const [runtime, chooseRuntime] = useState("linux"),
    [linuxStatus, setLinuxStatus] = useState("");
  function cancelLinux() {
    clearTimeout(timer.current);
    vm.current?.terminate();
    vm.current = null;
    setBusy(false);
    lock.current = false;
    setLinuxStatus("");
  }
  const frozen = exam && (!!report || left === 0);
  useEffect(() => {
    const state = { ...initial, draft, report };
    const tabSaved = save(key + "_open", state);
    const draftSaved =
      mode === "Exam" || save(draftKey(q.id, mode), { draft }, true);
    setStored(tabSaved && draftSaved);
  }, [draft, initial, mode, q.id, report]);
  useEffect(
    () => () => {
      worker.current?.terminate();
      vm.current?.terminate();
      clearTimeout(timer.current);
    },
    [],
  );
  useEffect(() => {
    const sync = () => setFull(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", sync);
    setSplit(read("labSplit", 32, true));
    size(read("labFont", 14, true));
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);
  function changeSize(n: number) {
    size(n);
    save("labFont", n, true);
  }
  function resize(n: number) {
    const width = Math.max(29, Math.min(65, n));
    setSplit(width);
    save("labSplit", width, true);
  }
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setError("Fullscreen unavailable. Use your browser’s View menu.");
    }
  }
  const perform = useCallback(
    <T,>(
      kind: "grade" | "preview" | "gnu",
      code: string,
      callback: (data: T) => void,
    ) => {
      if (lock.current) return;
      setError("");
      setBusy(true);
      lock.current = true;
      const finish = () => {
        clearTimeout(timer.current);
        setBusy(false);
        lock.current = false;
      };
      const fail = (msg: string) => {
        finish();
        worker.current?.terminate();
        worker.current = null;
        setTab("Error");
        setResult({
          stdout: "",
          actual: null,
          checks: "",
          engine: "",
          error: msg,
        });
        setError(msg + " The shell was reset. Your script is still available.");
      };
      try {
        worker.current?.terminate();
        const w = (worker.current =
          kind === "gnu"
            ? new Worker("/gnu/worker.js")
            : new Worker("/discovery/worker.js", { type: "module" }));
        timer.current = window.setTimeout(
          () => fail("Time limit reached."),
          12000,
        );
        w.onerror = (e) => {
          e.preventDefault();
          fail("Could not load the practice engine.");
        };
        w.onmessage = ({ data }) => {
          finish();
          if (data.failure) fail(data.failure);
          else callback(data);
        };
        w.postMessage({
          kind,
          q,
          code,
          stdin,
          files,
          args: code.trim().split(/\s+/),
          sample: { ...sample, files },
        });
      } catch {
        fail("Browser worker unavailable.");
      }
    },
    [q, stdin, files, sample],
  );
  const historyKey = "snai_submissions_" + q.id;
  const [past, setPast] = useState<
    { time: number; score: number; script: string }[]
  >([]);
  useEffect(() => setPast(read(historyKey, [], true)), [historyKey, report]);
  const [checking, checkStatus] = useState("");
  function verifyLinux(
    code: string,
    course: Report,
    finish: (r: Report) => void,
  ) {
    setBusy(true);
    lock.current = true;
    checkStatus("Checking in Linux…");
    setTab("Test Cases");
    const done = (answer?: Report, note?: string) => {
      clearTimeout(timer.current);
      setBusy(false);
      lock.current = false;
      checkStatus("");
      if (!answer && note) {
        vm.current?.terminate();
        vm.current = null;
      }
      finish(
        answer || {
          ...course,
          note:
            note ||
            "Linux could not confirm every requirement. The breakdown below uses the course checks.",
        },
      );
    };
    try {
      const runner = (vm.current ??= new Worker("/linux/worker.mjs", {
        type: "module",
      }));
      timer.current = window.setTimeout(
        () =>
          done(
            undefined,
            "Linux verification timed out. Showing course checks.",
          ),
        90000,
      );
      runner.onerror = () =>
        done(undefined, "Linux unavailable. Showing course checks.");
      runner.onmessage = ({ data }) => {
        if (data.status) checkStatus(data.status);
        else if (data.failure)
          done(undefined, "Linux verification failed. Showing course checks.");
        else done(data.report);
      };
      runner.postMessage({ verify: true, q, code });
    } catch {
      done(undefined, "Linux unavailable. Showing course checks.");
    }
  }
  function grade() {
    if ((report && exam) || busy || lock.current) return;
    setConfirm("");
    setPane("Workspace");
    setManual("");
    setError("");
    setResult(null);
    const code = script().code;
    const archive = (r: Report) => {
      if (!exam)
        save(
          historyKey,
          [
            { time: Date.now(), score: r.score, script: draft.slice(0, 12000) },
            ...past,
          ].slice(0, 5),
          true,
        );
      setReport(r);
    };
    if (q.cwd) {
      const r = simulate(q.id, code);
      archive(r);
      setTab("Test Cases");
      if (q.normal === "coding" && r.score === 10) {
        const k = "snai_playground_30_solved_v2";
        save(
          k,
          Array.from(new Set([...read<string[]>(k, [], true), q.id])),
          true,
        );
      } else if (q.normal === "contest") {
        const k = "snai_cli_contest_progress_v1",
          entries = read<
            Record<string, { solved: boolean; bestPassed: number }>
          >(k, {}, true);
        const parts = r.parts.slice(0, -2),
          solved = entries[q.id]?.solved || r.score === 10;
        save(
          k,
          {
            ...entries,
            [q.id]: {
              solved,
              hiddenPassed: solved,
              bestPassed: Math.max(
                entries[q.id]?.bestPassed || 0,
                parts.filter((x) => x[1]).length,
              ),
              totalChecks: parts.length,
            },
          },
          true,
        );
      }
      recordBatch([
        {
          id: (q.normal === "coding" ? "code-" : "classic-") + q.id,
          topic: "Shell scripting",
          source: display(mode),
          question: q.title,
          answer: r.score + "/10",
          expected: "Pass all checks",
          why: q.hint,
          correct: r.score === 10,
          assisted:
            hints > 0 ||
            mode === "Guided" ||
            read("snai_hint_" + q.id + "_" + mode, false),
          href: "/commands",
          retry: url(q, mode),
        },
      ]);
      return;
    }
    const finishGrade = (r: Report) => {
      archive(r);
      setTab("Test Cases");
      record(q.id, r.score, mode);
      const assisted =
        mode === "Guided" ||
        hints > 0 ||
        reviewed ||
        read<boolean>("snai_hint_" + q.id + "_" + mode, false);
      const stages = get<Record<string, number>>("snai_levels_1", {});
      const successes = get<Record<string, { time: number; tool: string }>>(
        "snai_exam_success",
        {},
      );
      const mastered = Object.entries(successes).some(
        ([id, x]) =>
          id !== q.id &&
          q.commands.includes(x.tool) &&
          Date.now() - x.time >= 86400000,
      );
      const stage =
        r.score !== 10
          ? 1
          : assisted
            ? 2
            : mode === "Exam"
              ? mastered
                ? 5
                : 4
              : 3;
      stages[q.id] = Math.max(stages[q.id] || 0, stage);
      if (stage >= 4) {
        successes[q.id] ??= { time: Date.now(), tool: q.commands[0] };
        put("snai_exam_success", successes);
      }
      put("snai_levels_1", stages);
      recordBatch([
        {
          id: "discovery-" + q.id,
          topic: "CLI · " + q.commands.join(" + "),
          question: q.title,
          source: mode,
          answer: r.score + "/10",
          expected: "10/10 · " + q.target,
          why: r.parts.find((row) => !row[1])?.[3] || q.why,
          href: "/lab?question=" + q.id + "&mode=Guided",
          retry: "/lab?question=" + q.id + "&mode=Exam",
          correct: r.score === 10,
          assisted,
        },
      ]);
    };
    perform("grade", code, (r: Report) => {
      if (
        runtime === "linux" &&
        r.score < 10 &&
        q.commands.every((tool) => code.includes(tool))
      )
        verifyLinux(code, r, finishGrade);
      else finishGrade(r);
    });
  }
  auto.current = grade;
  useEffect(() => {
    if (!exam || report) return;
    const tick = () => {
      const s = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(s);
      if (!s && !timedOut.current && !lock.current) {
        timedOut.current = true;
        auto.current();
      }
    };
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [end, exam, report]);
  function submit() {
    if (exam && left > 0) setConfirm("submit");
    else grade();
  }
  function script() {
    const docs: string[] = [],
      lines: string[] = [];
    let page = "",
      message = "",
      problem = "";
    for (const line of draft.split("\n")) {
      const cmd = line.trim(),
        help = lookup(cmd);
      if (!help || cmd.includes(";") || cmd.startsWith("#")) {
        lines.push(line);
        continue;
      }
      if (help.page) {
        docs.push(pageFor(help.page));
        page = help.page;
        message = help.note || "";
      } else if (
        help.output?.startsWith("No lab entry") ||
        help.output?.startsWith("Usage:")
      )
        problem += help.output + "\n";
      else docs.push(help.output || "");
    }
    return {
      code: lines.join("\n"),
      docs: docs.join("\n\n"),
      page,
      message,
      problem,
    };
  }
  function run() {
    if (busy || frozen || confirm) return;
    setPane("Workspace");
    setManual("");
    setError("");
    setReport(undefined);
    setResult(null);
    setFocus(false);
    const { code, docs, page, message, problem } = script();
    const executable = code
      .split("\n")
      .some((x) => x.trim() && !x.trim().startsWith("#"));
    if (!executable && page && !problem && docs === pageFor(page)) {
      openDoc(page, message);
      return;
    }
    function show(
      stdout: string,
      err: string,
      actual: string | null = null,
      checks = "",
      engine = "Practice shell",
    ) {
      const error = problem + err;
      setResult({
        stdout: [docs, stdout].filter(Boolean).join("\n"),
        error,
        actual,
        checks,
        engine,
      });
      setTab(error ? "Error" : "Output");
    }
    if (!executable) {
      show("", docs || problem ? "" : "Write a command first. Try man wc.");
      return;
    }
    setRan(true);
    if (runtime === "linux") {
      if (code.length > 16000) {
        show("", "Keep the script under 16,000 characters.");
        return;
      }
      lock.current = true;
      setBusy(true);
      setLinuxStatus("Starting Linux…");
      setTab("Output");
      const fail = (msg: string) => {
        cancelLinux();
        show("", msg, null, "", "Linux");
      };
      try {
        const runner = (vm.current ??= new Worker("/linux/worker.mjs", {
          type: "module",
        }));
        timer.current = window.setTimeout(
          () =>
            fail(
              "Linux timed out. Your draft is safe. Retry or select Course.",
            ),
          60000,
        );
        runner.onerror = (e) => {
          e.preventDefault();
          fail("Linux could not load. Check the server or select Course.");
        };
        runner.onmessage = ({ data }) => {
          if (data.status) {
            setLinuxStatus(data.status);
            return;
          }
          if (data.failure) {
            fail(data.failure);
            return;
          }
          clearTimeout(timer.current);
          setBusy(false);
          lock.current = false;
          setLinuxStatus("");
          const { stdout, stderr, exit, actual } = data.result;
          const normal = (s: string) =>
            ["space", "counts"].includes(q.normal)
              ? s.trim().replace(/\s+/g, " ")
              : s.trimEnd();
          const matched =
            actual !== null && normal(actual) === normal(sample.expected);
          const comment = custom
            ? "Custom input · Submit uses the original files."
            : q.cwd
              ? "Use Submit to check the course requirements."
              : (matched ? "✓ " : "× ") + q.target + " matches the sample.";
          show(
            stdout,
            stderr,
            actual,
            comment +
              "\nLinux exit status " +
              exit +
              (q.cwd
                ? " · Course checks on Submit."
                : " · Submit checks original data."),
            "Alpine Linux · Bash · exit " + exit,
          );
        };
        runner.postMessage({
          code,
          files,
          stdin,
          cwd: q.cwd,
          target: q.target,
          meta: q.meta,
          git: q.git,
          archive: Object.keys(sample.files).filter((k) =>
            sample.files[k].startsWith("@tar:"),
          ),
        });
      } catch {
        fail(
          "This browser could not start the Linux worker. Select Course to continue.",
        );
      }
      return;
    }
    if (q.cwd) {
      const r = simulate(q.id, code, files);
      show(
        r.stdout,
        r.error,
        null,
        custom
          ? "Custom input · Submit checks the original files."
          : r.parts.map((x) => (x[1] ? "✓ " : "× ") + x[2]).join("\n"),
        "Workspace simulator",
      );
      return;
    }
    if (
      /^(wc|cat|head|tail|sort|uniq|cut|nl|rev)( +[a-zA-Z0-9_.,=-]+)*$/.test(
        code.trim(),
      ) &&
      !code.trim().startsWith("rev") &&
      !Object.values(files).some((v) => v.startsWith("@tar:")) &&
      !code.includes("--")
    ) {
      perform("gnu", code, (r: { stdout: string; stderr: string }) =>
        show(
          r.stdout,
          r.stderr,
          null,
          "Run your solution with its output file to check the sample.",
          "GNU coreutils · WebAssembly",
        ),
      );
      return;
    }
    perform(
      "preview",
      code,
      (r: {
        result: { stdout: string; stderr: string };
        file: string | null;
        output: boolean;
        tool: boolean;
        unchanged: boolean;
        printed: boolean;
        clean: boolean;
      }) =>
        show(
          r.result.stdout,
          r.result.stderr,
          r.file,
          custom
            ? "Custom input · Submit checks the original files."
            : [
                [r.tool, "Required commands used"],
                [r.clean, "Command status"],
                [r.unchanged, "Input files preserved"],
                [r.output, "Expected file contents"],
                [r.printed, "Required console output"],
              ]
                .map(([ok, label]) => (ok ? "✓ " : "× ") + label)
                .join("\n"),
        ),
    );
  }
  function openDoc(name: string, msg = "") {
    setManual(name);
    setNote(msg);
    setTab("Output");
    setPane("Workspace");
    setFocus(false);
  }
  function edit(value: string) {
    if (frozen) return;
    setDraft(value);
    if (!exam) setReport(undefined);
    setReviewed(false);
    if (!manual) setResult(null);
    setError("");
  }
  function send() {
    if (busy || frozen || confirm || report) return;
    setPane("Workspace");
    if (!draft.trim()) {
      setError("Write a script before submitting.");
      return;
    }
    submit();
  }
  const err = report?.error || result?.error,
    shown = report || result;
  const tips = q.cwd
    ? [
        "Run ls to inspect the current directory before making changes.",
        q.hint,
        "Run your commands and open Test Cases to see which requirements still need work.",
      ]
    : [
        "Open the manual for " +
          (q.commands[0] || "help") +
          " and compare the synopsis with the available files.",
        q.hint,
        "Print a small trial first. Once it looks right, check that your script creates " +
          q.target +
          " from a clean workspace.",
      ];
  const output =
    q.normal === "gzip"
      ? "A valid .gz archive containing the original bytes."
      : sample.expected;
  return (
    <div className="discovery active-lab dc-work studio ide">
      <div className="dc-bar">
        <button
          aria-label="Back to questions"
          title="Back to questions"
          disabled={busy}
          onClick={() => (exam && !report ? setConfirm("leave") : leave())}
        >
          <span className="studio-return" aria-hidden="true">
            ‹
          </span>
          <span className="question-brand">
            SN
            <br />
            AI
          </span>
        </button>
        <div className="mr-auto studio-title">
          <span>
            Q
            {String(
              (q.cwd
                ? extras
                    .filter((x) => x.normal === q.normal)
                    .findIndex((x) => x.id === q.id)
                : bank.indexOf(q)) + 1,
            ).padStart(2, "0")}
          </span>
          <b>{q.title}</b>
        </div>
        <span className="studio-mode">{display(mode)}</span>
        {exam && !report && (
          <strong role="timer" className={left < 60 ? "text-rose-600" : ""}>
            {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
          </strong>
        )}
        <button
          aria-label="Toggle theme"
          title="Toggle theme"
          onClick={() => {
            setStoredTheme(
              document.documentElement.classList.contains("dark")
                ? "light"
                : "dark",
            );
          }}
        >
          <SunMoon size={17} />
        </button>
        <button
          aria-label="Toggle fullscreen"
          title="Fullscreen"
          onClick={fullscreen}
        >
          {full ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
        </button>
        <BookmarkButton
          compact
          id={"lab-" + q.id}
          type="question"
          title={q.title}
          subtitle={"Playground · " + display(mode)}
          href={url(q, mode)}
        />
        <button
          className="go-run"
          disabled={(!linuxStatus && busy) || frozen || !!confirm}
          onClick={
            linuxStatus
              ? () => {
                  cancelLinux();
                  setError("Run stopped. Your draft is safe.");
                }
              : run
          }
        >
          <Play size={15} />
          {linuxStatus ? "Stop" : "Run"}
        </button>
        <button
          className="dc-submit"
          disabled={busy || frozen || !!confirm || !!report}
          onClick={send}
        >
          <Send size={15} />
          {busy && !linuxStatus ? "Grading…" : report ? "Submitted" : "Submit"}
        </button>
      </div>
      {confirm && (
        <div className="dc-confirm" role="alert">
          <span>
            {confirm === "leave"
              ? "Leave this exam and discard this attempt?"
              : "Submit the current script and finish this exam?"}
          </span>
          <button onClick={() => setConfirm("")}>Cancel</button>
          <button onClick={() => (confirm === "leave" ? leave() : grade())}>
            {confirm === "leave" ? "Discard attempt" : "Finish exam"}
          </button>
        </div>
      )}
      {error && (
        <div role="alert" className="dc-confirm">
          {error}
          {exam && left === 0 && !report && (
            <button disabled={busy} onClick={grade}>
              Retry grading
            </button>
          )}
        </div>
      )}
      {!stored && (
        <p role="status">
          Browser storage is unavailable. Keep this page open to retain your
          script.
        </p>
      )}
      <div className="dc-panes">
        {["Task", "Workspace"].map((x) => (
          <button key={x} aria-pressed={x === pane} onClick={() => setPane(x)}>
            {x}
          </button>
        ))}
      </div>
      <div
        className="dc-split"
        style={{
          gridTemplateColumns: `minmax(0,${split}fr) 10px minmax(0,${100 - split}fr)`,
        }}
      >
        <article className={"dc-task " + (pane === "Task" ? "" : "dc-away")}>
          <div className="dc-kicker">
            <span>Level {q.level}</span> {levels[q.level - 1]} · {q.minutes} min
            · 10 marks
          </div>
          <h2>{q.title}</h2>
          <p style={{ whiteSpace: "pre-line" }}>{q.brief}</p>
          {q.cwd ? (
            <p>
              Start in{" "}
              <code>
                {q.cwd === "/" && runtime === "linux" ? "/work" : q.cwd}
              </code>
            </p>
          ) : (
            <>
              <p>
                Use{" "}
                {q.commands.map((x) => (
                  <button
                    className="manual-shortcut"
                    title={"Open man " + x}
                    key={x}
                    onClick={() => {
                      openDoc(x);
                      setNote("");
                      setPane("Workspace");
                    }}
                  >
                    <BookOpen size={13} />
                    {x}
                  </button>
                ))}{" "}
                to create <code>{q.target}</code>.
              </p>
            </>
          )}
          <h3>Input · {q.cwd === "/" ? "/work" : q.cwd || "/lab"}</h3>
          {q.tree && <pre className="dc-expected">{q.tree}</pre>}
          {Object.entries(sample.files).map(([name, body]) => (
            <div key={name} className="dc-file">
              <b>
                <FileText size={14} />
                {name}
              </b>
              <pre>
                {body.startsWith("@tar:")
                  ? "Binary archive · inspect with tar"
                  : body.length > 240
                    ? body.length + " ASCII bytes"
                    : body}
              </pre>
            </div>
          ))}
          <h3>Expected output · {q.target}</h3>
          <pre className="dc-expected">{output}</pre>
          {q.cwd ? (
            <p>
              Check the workspace state after running. Submit starts with the
              original files.
            </p>
          ) : (
            <>
              <h3>Constraints</h3>
              <ul className="list-disc space-y-1 pl-4">
                <li>
                  Preserve{" "}
                  {q.normal === "append"
                    ? "the original journal entry and update file"
                    : "the input files"}
                  . Avoid fixed answers.
                </li>
                <li>
                  Your script runs from scratch on this example and two other
                  datasets.
                </li>
              </ul>
            </>
          )}
          <details>
            <summary>Run and Submit</summary>
            <p>
              Linux runs Bash in a fresh offline machine. Git exercises use
              local remotes. Submit checks the original inputs. In Linux mode,
              Discovery scripts naming the required tools can receive a second
              check in Bash. CLI and coding tasks use course checks.
            </p>
          </details>
          {!exam && past.length > 0 && (
            <details>
              <summary>Recent submissions ({past.length})</summary>
              {past.map((x) => (
                <details key={x.time}>
                  <summary>
                    {x.score}/10 · {new Date(x.time).toLocaleString()}
                  </summary>
                  <pre>{x.script}</pre>
                  <button
                    className="dc-outline"
                    disabled={busy}
                    onClick={() => {
                      if (
                        !draft ||
                        window.confirm("Replace your current draft?")
                      )
                        edit(x.script);
                    }}
                  >
                    Restore script
                  </button>
                </details>
              ))}
            </details>
          )}
          {!exam && (
            <Doubt
              key={q.id}
              id={"lab-" + q.id}
              title={q.title + " — " + q.brief}
            />
          )}
          {mode === "Guided" && (
            <details>
              <summary>How to navigate the manual</summary>
              <p>
                Type man followed by a tool name and click Run. The manual opens
                in Output. Press / to search, Enter to read, n or N to navigate
                hits and q to return. Use Space or b to page and g or G for the
                ends.
              </p>
            </details>
          )}
          {!exam && !report && (
            <div className="space-y-2">
              {tips
                .slice(
                  mode === "Guided" ? 0 : 1,
                  (mode === "Guided" ? 0 : 1) + hints,
                )
                .map((t) => (
                  <p key={t}>{t}</p>
                ))}
              {hints < (mode === "Guided" ? 3 : 1) && (
                <button
                  className="dc-outline"
                  disabled={mode === "Independent" && !ran}
                  onClick={() => {
                    save("snai_hint_" + q.id + "_" + mode, true);
                    setHints(hints + 1);
                  }}
                >
                  {mode === "Independent" && !ran
                    ? "Try a command to unlock a hint"
                    : "Reveal a hint"}
                </button>
              )}
            </div>
          )}
          {!report && (
            <p className="flex items-center gap-2 text-xs text-muted">
              <LockKeyhole size={14} /> Solution available after submission
            </p>
          )}
          <button
            className="dc-mobile-open"
            onClick={() => setPane("Workspace")}
          >
            Open workspace →
          </button>
        </article>
        <div
          className="studio-grip"
          role="separator"
          aria-label="Resize panels"
          aria-orientation="vertical"
          aria-valuenow={Math.round(split)}
          aria-valuemin={29}
          aria-valuemax={65}
          tabIndex={0}
          onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
          onPointerMove={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              const r = e.currentTarget.parentElement!.getBoundingClientRect();
              resize((100 * (e.clientX - r.left)) / r.width);
            }
          }}
          onDoubleClick={() => resize(40)}
          onKeyDown={(e) => {
            if (["ArrowRight", "ArrowLeft", "Home"].includes(e.key)) {
              e.preventDefault();
              resize(
                e.key === "Home"
                  ? 40
                  : split + (e.key === "ArrowLeft" ? -2 : 2),
              );
            }
          }}
        >
          <GripVertical size={16} />
        </div>
        <section
          aria-label="Question workspace"
          className={"ide-area " + (pane === "Workspace" ? "" : "dc-away")}
        >
          <div className="pad-tools">
            <span>
              <Terminal size={16} />
              <select
                className="runtimeSelect"
                aria-label="Run environment"
                disabled={busy}
                value={runtime}
                onChange={(e) => {
                  chooseRuntime(e.target.value);
                  cancelLinux();
                  setResult(null);
                }}
              >
                <option value="linux">Linux · Bash</option>
                <option value="course">Course</option>
              </select>
              <b>solution.sh</b>
            </span>
            <div>
              <button
                aria-label="Smaller code"
                onClick={() => changeSize(Math.max(font - 1, 11))}
              >
                A−
              </button>
              <button
                aria-label="Larger code"
                onClick={() => changeSize(Math.min(font + 1, 23))}
              >
                A+
              </button>
              <button
                aria-label="Reset editor"
                disabled={busy || frozen}
                onClick={() => {
                  if (
                    window.confirm(
                      "Clear this script and restore the sample input?",
                    )
                  ) {
                    edit("");
                    setFiles(sample.files);
                    setStdin("");
                    setManual("");
                    setResult(null);
                    setTab("Input");
                  }
                }}
              >
                <RotateCcw size={15} />
              </button>
            </div>
          </div>
          <ScriptPad
            value={draft}
            font={font}
            edit={edit}
            locked={busy || frozen}
            run={run}
            submit={send}
          />
          <div
            className="ide-drag"
            role="separator"
            aria-label="Console height"
            aria-valuenow={height}
            aria-valuemin={22}
            aria-valuemax={75}
            tabIndex={0}
            onPointerDown={(e) =>
              e.currentTarget.setPointerCapture(e.pointerId)
            }
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                const r =
                  e.currentTarget.parentElement!.getBoundingClientRect();
                setFocus(false);
                setHeight(
                  Math.min(
                    75,
                    Math.max(
                      22,
                      Math.round((100 * (r.bottom - e.clientY)) / r.height),
                    ),
                  ),
                );
              }
            }}
            onKeyDown={(e) => {
              if (["ArrowDown", "ArrowUp"].includes(e.key)) {
                e.preventDefault();
                setFocus(false);
                setHeight(
                  Math.min(
                    75,
                    Math.max(22, height + (e.key === "ArrowDown" ? -5 : 5)),
                  ),
                );
              }
            }}
          />
          <div className="console-nav">
            {["Input", "Output", "Error", "Test Cases"].map((x) => (
              <button
                key={x}
                aria-pressed={tab === x}
                onClick={() => setTab(x)}
              >
                {x}
                {x === "Error" && err && <i />}
                {x === "Test Cases" && report && " " + report.score + "/10"}
              </button>
            ))}
            <button
              aria-label="Expand console"
              onClick={() => setFocus(!focus)}
            >
              {focus ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>
          </div>
          <div
            className="console-box"
            key={tab + (manual || "")}
            style={{ height: (focus ? 74 : height) + "%" }}
            aria-label={tab + " panel"}
            role="region"
          >
            {tab === "Input" && (
              <div className="input-stack">
                <div className="input-tools">
                  {Object.keys(files).length > 0 ? (
                    <select
                      value={field}
                      aria-label="Input source"
                      onChange={(e) => setField(e.target.value)}
                    >
                      {Object.keys(files).map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                      {!q.cwd && <option value="stdin">Standard input</option>}
                    </select>
                  ) : (
                    <span>Workspace · {q.cwd}</span>
                  )}
                  <span>
                    {custom
                      ? "Custom · Run only"
                      : q.cwd
                        ? "Starting files"
                        : "Sample · editable"}
                  </span>
                  {custom && (
                    <button
                      onClick={() => {
                        setFiles(sample.files);
                        setStdin("");
                      }}
                    >
                      Restore
                    </button>
                  )}
                </div>
                {field === "stdin" && q.cwd ? (
                  <p>
                    {q.tree || "No input files. Use Run to inspect your work."}
                  </p>
                ) : sample.files[field]?.startsWith("@tar:") ? (
                  <p>Archive members · {files[field].slice(5)}</p>
                ) : (
                  <textarea
                    aria-label="Custom input"
                    maxLength={12000}
                    spellCheck={false}
                    disabled={busy || frozen}
                    placeholder="Enter standard input for Run"
                    value={field === "stdin" ? stdin : files[field]}
                    onChange={(e) => {
                      setResult(null);
                      if (field === "stdin") setStdin(e.target.value);
                      else setFiles({ ...files, [field]: e.target.value });
                    }}
                  />
                )}
              </div>
            )}
            {linuxStatus && tab === "Output" && (
              <div className="console-text" role="status">
                {linuxStatus}
                <br />
                The first run loads a 22 MB virtual machine. Later runs reuse a
                clean snapshot.
              </div>
            )}
            {!linuxStatus &&
              tab === "Output" &&
              (manual ? (
                <Reader
                  key={manual}
                  name={manual}
                  note={note}
                  close={() => {
                    setManual("");
                    setFocus(false);
                    document
                      .querySelector<HTMLTextAreaElement>(".pad textarea")
                      ?.focus();
                  }}
                  font={font}
                />
              ) : (
                <div className="console-text">
                  <small>
                    {report
                      ? "Submission · original input"
                      : result?.engine || "Standard output"}
                  </small>
                  <pre>
                    {shown
                      ? shown.stdout || "No standard output."
                      : "Run your script to see the output."}
                  </pre>
                  {shown?.actual != null && (
                    <>
                      <small>{q.target}</small>
                      <pre>{shown.actual}</pre>
                    </>
                  )}
                </div>
              ))}
            {tab === "Error" && (
              <pre className={"console-text " + (err ? "bad" : "")}>
                {err ||
                  (shown
                    ? "No execution errors."
                    : "Diagnostics appear here after Run.")}
              </pre>
            )}
            {checking && (
              <p role="status" className="console-text">
                {checking}
              </p>
            )}
            {!checking && tab === "Test Cases" && !report && (
              <pre className="console-text">
                {result?.checks ||
                  "Run to preview the sample. Submit to check your solution."}
              </pre>
            )}
            {tab === "Test Cases" && report && (
              <div className="dc-review" aria-live="polite">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2>
                    {report.score === 10 ? "Solved" : "Submission review"}
                  </h2>
                  <strong>{report.score}/10</strong>
                </div>
                <p>
                  {q.normal !== "coding" &&
                    report.hidden + "/2 unseen datasets passed"}
                  {report.used.length ? " · " + report.used.join(", ") : ""}
                </p>
                {report.linux && (
                  <p>Verified in Linux on all three datasets.</p>
                )}
                {report.note && <p>{report.note}</p>}
                {!q.cwd && (
                  <div className="compare-files">
                    <div>
                      <b>Expected · {q.target}</b>
                      <pre>{sample.expected}</pre>
                    </div>
                    <div>
                      <b>Your file</b>
                      <pre>{report.actual ?? "File missing or unreadable"}</pre>
                    </div>
                  </div>
                )}
                {report.parts.map(([n, ok, title, detail]) => (
                  <div key={title} className="dc-part">
                    <b className={ok ? "dc-path" : "dc-error"}>
                      {ok ? "✓" : "×"} {title}
                    </b>
                    <span>
                      {q.cwd
                        ? ok
                          ? "Passed"
                          : "Failed"
                        : (ok ? n : 0) + "/" + n}
                    </span>
                    {!ok && <p>{detail}</p>}
                  </div>
                ))}
                {report.error && <pre className="dc-error">{report.error}</pre>}
                {report.stdout && (
                  <>
                    <h3>Standard output</h3>
                    <pre>{report.stdout}</pre>
                  </>
                )}
                <button
                  className="dc-outline"
                  onClick={() => {
                    if (!exam) save("snai_hint_" + q.id + "_" + mode, true);
                    setReviewed(!reviewed);
                  }}
                >
                  <BookOpen size={15} />
                  {reviewed ? "Hide solution" : "Explain solution"}
                </button>
                {reviewed && (
                  <div className="space-y-3">
                    <pre>{q.solution}</pre>
                    <p>{q.why}</p>
                  </div>
                )}
                <div className="flex flex-wrap gap-3">
                  {!exam && (
                    <button
                      className="dc-outline"
                      onClick={() => {
                        setReport(undefined);
                        setReviewed(false);
                        setTab("Input");
                      }}
                    >
                      Try again
                    </button>
                  )}
                  <button className="dc-mint" onClick={next}>
                    Next · {nextTitle} →
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
