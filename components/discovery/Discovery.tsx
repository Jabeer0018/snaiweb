"use client";
import { Doubt } from "@/components/Doubt";
import { useState, useEffect, useRef, useCallback } from "react";
import { recordBatch, get, put } from "@/lib/learning";
import Link from "next/link";
import { Folio } from "@/components/Folio";
import { setStoredTheme } from "@/lib/storage";
import {
  ArrowRight,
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
import { names, lookup } from "./manual";

type Question = {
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
  score: number;
  parts: [number, boolean, string, string][];
  hidden: number;
  actual: string | null;
  stdout: string;
  error: string;
  used: string[];
};
type Entry = {
  suggestion?: boolean;
  command: string;
  output: string;
  error?: string;
  cwd: string;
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
                {m}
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
          counts all perfect scores. Guided work and hints earn Assisted.
          Passing without hints in Independent earns Independent. Pass a timed
          exam for Exam passed. To earn Mastered, pass a different exam question
          on the same tool at least a day later. Some tools currently have only
          one exercise.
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
                    {String(bank.indexOf(q) + 1).padStart(2, "0")}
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
      q = bank.find((item) => item.id === params.get("question")),
      mode = modes.find((m) => m === params.get("mode")) || "Guided";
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
    if (mode !== "Exam") put("snai-last-lab", { id: q.id, mode });
    document.title = q.title + " · " + mode + " | SNAI";
    const open = read<Session | null>(key + "_open", null),
      saved = read<{ draft: string } | null>(draftKey(q.id, mode), null, true);
    setSession(
      open?.id === q.id && open.mode === mode
        ? open
        : {
            id: q.id,
            mode,
            draft: mode === "Exam" ? "" : saved?.draft || "",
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
  const index = bank.findIndex((q) => q.id === session.id),
    q = bank[index];
  const next = bank[(index + 1) % bank.length];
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
        window.setTimeout(() => location.replace("/playground"), 150);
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
  const [tab, setTab] = useState<"Terminal" | "Script" | "Review">(
    report ? "Review" : "Terminal",
  );
  const [manual, setManual] = useState(""),
    [cmd, setCmd] = useState(""),
    [cwd, setCwd] = useState("/lab");
  const [log, setLog] = useState<Entry[]>([]),
    [hist, setHist] = useState(-1),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const [hints, setHints] = useState(0),
    [confirm, setConfirm] = useState(""),
    [font, size] = useState(14),
    [full, setFull] = useState(false),
    [split, setSplit] = useState(40),
    [note, setNote] = useState(""),
    [lastPage, setLastPage] = useState(q.commands[0]),
    [pane, setPane] = useState("Task");
  const [left, setLeft] = useState(
    Math.max(0, Math.ceil((end - Date.now()) / 1000)),
  );
  const [stored, setStored] = useState(true);
  const input = useRef<HTMLInputElement>(null),
    scroll = useRef<HTMLDivElement>(null);
  const worker = useRef<Worker | null>(null),
    timer = useRef<number>(0),
    lock = useRef(false),
    timedOut = useRef(false);
  const auto = useRef<() => void>(() => {});
  const frozen = exam && (!!report || left === 0);
  const history = log.filter((x) => !x.suggestion).map((x) => x.command);
  const showPrompt = () => {
    setManual("");
    setTab("Terminal");
    requestAnimationFrame(() => input.current?.focus());
  };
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
      clearTimeout(timer.current);
    },
    [],
  );
  useEffect(() => {
    if (scroll.current) scroll.current.scrollTop = scroll.current.scrollHeight;
  }, [log, tab, manual]);
  useEffect(() => {
    const sync = () => setFull(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", sync);
    setSplit(read("labSplit", 40, true));
    size(read("labFont", 14, true));
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);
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
    <T,>(kind: "grade" | "run", code: string, callback: (data: T) => void) => {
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
        setError(msg + " The shell was reset. Your script is still available.");
      };
      try {
        const w = (worker.current ??= new Worker("/discovery/worker.js", {
          type: "module",
        }));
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
        w.postMessage({ kind, q, code });
      } catch {
        fail("Browser worker unavailable.");
      }
    },
    [q],
  );
  function grade() {
    if (report && exam) return;
    setConfirm("");
    setPane("Workspace");
    setManual("");
    perform("grade", draft, (r: Report) => {
      setReport(r);
      setTab("Review");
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
  function run() {
    const line = cmd.trim();
    if (!line || busy || frozen) return;
    setCmd("");
    setHist(-1);
    const help = lookup(line);
    if (help) {
      if (help.page) {
        setLastPage(help.page);
        setManual(help.page);
        setNote(help.note || "");
        return;
      }
      setLog((old) => [
        ...old.slice(-79),
        { command: line, cwd, output: help.output || "" },
      ]);
      return;
    }
    if (line === "clear") {
      setLog([]);
      return;
    }
    perform(
      "run",
      line,
      (r: { stdout: string; stderr: string; cwd: string }) => {
        setLog((old) => [
          ...old.slice(-79),
          { cwd, command: line, output: r.stdout, error: r.stderr },
        ]);
        setCwd(r.cwd);
        requestAnimationFrame(() => input.current?.focus());
      },
    );
  }
  const [reviewed, setReviewed] = useState(false);
  function edit(value: string) {
    setDraft(value);
    if (!exam) setReport(undefined);
    setReviewed(false);
  }
  function copyHistory() {
    const values = history.filter((c) => !lookup(c) && !c.endsWith("--help"));
    edit([draft, ...values].filter(Boolean).join("\n"));
    setTab("Script");
  }
  const tips = [
    "Open the manual for " +
      q.commands[0] +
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
    <div className="discovery active-lab dc-work studio">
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
          <span>Q{String(bank.indexOf(q) + 1).padStart(2, "0")}</span>
          <b>{q.title}</b>
        </div>
        <span className="studio-mode">{mode}</span>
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
        {!report && (
          <button
            className="dc-submit"
            disabled={busy || !!confirm}
            onClick={() => {
              if (tab !== "Script" && !draft.trim()) {
                setManual("");
                setTab("Script");
                setPane("Workspace");
              } else if (!draft.trim() && (!exam || left > 0)) {
                setManual("");
                setTab("Script");
                setPane("Workspace");
                setError(
                  "Write your solution in Script or copy your terminal history first.",
                );
              } else submit();
            }}
          >
            <Send size={15} /> {busy ? "Working…" : "Submit"}
          </button>
        )}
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
          <p>{q.brief}</p>
          <p>
            Use{" "}
            {q.commands.map((x) => (
              <button
                className="manual-shortcut"
                title={"Open man " + x}
                key={x}
                onClick={() => {
                  setManual(x);
                  setLastPage(x);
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
          <h3>Input · /lab</h3>
          {Object.entries(sample.files).map(([name, body]) => (
            <div key={name} className="dc-file">
              <b>
                <FileText size={14} />
                {name}
              </b>
              <pre>
                {body.startsWith("@tar:")
                  ? "Binary archive · inspect in the terminal"
                  : body.length > 240
                    ? body.length + " ASCII bytes"
                    : body}
              </pre>
            </div>
          ))}
          <h3>Expected output · {q.target}</h3>
          <pre className="dc-expected">{output}</pre>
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
                Type man followed by a tool name. Press / to search, Enter to
                read, n or N to navigate hits and q to return. Use Space or b to
                page and g or G for the ends.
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
                  disabled={
                    mode === "Independent" &&
                    !history.some(
                      (line) => !lookup(line) && !line.endsWith("--help"),
                    )
                  }
                  onClick={() => {
                    save("snai_hint_" + q.id + "_" + mode, true);
                    setHints(hints + 1);
                  }}
                >
                  {mode === "Independent" &&
                  !history.some(
                    (line) => !lookup(line) && !line.endsWith("--help"),
                  )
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
          className={"dc-terminal " + (pane === "Workspace" ? "" : "dc-away")}
          aria-label="Discovery workspace"
        >
          <div className="dc-strip studio-tabs">
            {(["Terminal", "Script", "Manual", "Review"] as const).map(
              (name) => (
                <button
                  key={name}
                  disabled={name === "Review" && !report}
                  aria-pressed={manual ? name === "Manual" : tab === name}
                  onClick={() => {
                    if (name === "Manual") {
                      setManual(lastPage);
                      setNote("");
                    } else if (name === "Terminal") showPrompt();
                    else {
                      setManual("");
                      setTab(name);
                    }
                  }}
                >
                  {name === "Terminal" ? (
                    <Terminal size={15} />
                  ) : name === "Manual" ? (
                    <BookOpen size={14} />
                  ) : null}
                  {name}
                </button>
              ),
            )}
            <div className="ml-auto flex">
              <button
                aria-label="Reduce text"
                onClick={() => {
                  size(Math.max(12, font - 1));
                  save("labFont", Math.max(12, font - 1), true);
                }}
              >
                A−
              </button>
              <button
                aria-label="Enlarge text"
                onClick={() => {
                  size(Math.min(21, font + 1));
                  save("labFont", Math.min(21, font + 1), true);
                }}
              >
                A+
              </button>
            </div>
          </div>
          {manual ? (
            <Reader
              key={manual}
              name={manual}
              note={note}
              font={font}
              close={showPrompt}
            />
          ) : (
            <>
              {tab === "Terminal" && (
                <>
                  <div
                    className="dc-screen"
                    style={{ fontSize: font }}
                    ref={scroll}
                    onClick={() => {
                      if (!window.getSelection()?.toString())
                        input.current?.focus();
                    }}
                  >
                    {!log.length && (
                      <div className="shell-intro">
                        <p className="studio-ready">
                          <span /> Practice shell ready
                        </p>
                        <p className="dc-muted">
                          Explore with <b>man {q.commands[0]}</b> or{" "}
                          <b>help {q.commands[0]}</b>.<br />
                          Use Script for your final submission.
                        </p>
                        <div className="shell-shortcuts">
                          {q.commands.map((x) => (
                            <button
                              key={x}
                              onClick={(e) => {
                                e.stopPropagation();
                                setManual(x);
                                setLastPage(x);
                                setNote("");
                              }}
                            >
                              <BookOpen size={14} />
                              man {x}
                            </button>
                          ))}
                          <button
                            onClick={() => {
                              setCmd("ls");
                              input.current?.focus();
                            }}
                            title="Insert ls at the prompt"
                          >
                            ls <ArrowRight size={13} />
                          </button>
                        </div>
                      </div>
                    )}
                    {log.map((l, i) => (
                      <div key={i}>
                        <div>
                          <span className="dc-path">{l.cwd} $ </span>
                          {l.command}
                        </div>
                        <pre>{l.output}</pre>
                        {l.error && <pre className="dc-error">{l.error}</pre>}
                      </div>
                    ))}
                    <form
                      className="flex gap-2"
                      onSubmit={(e) => {
                        e.preventDefault();
                        run();
                      }}
                    >
                      <label htmlFor="dc-line" className="dc-path">
                        {cwd} $
                      </label>
                      <input
                        id="dc-line"
                        ref={input}
                        aria-label="Discovery terminal"
                        disabled={busy || frozen}
                        value={cmd}
                        maxLength={3000}
                        autoComplete="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        onChange={(e) => setCmd(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.ctrlKey && e.key === "l") {
                            e.preventDefault();
                            setLog([]);
                            return;
                          }
                          if (
                            e.key === "Tab" &&
                            !e.shiftKey &&
                            cmd &&
                            !/\s$/.test(cmd)
                          ) {
                            const tokens = cmd.split(/\s+/),
                              tail = tokens.at(-1)!;
                            const list =
                              tokens.length === 1
                                ? [
                                    ...names,
                                    "clear",
                                    "apropos",
                                    "whatis",
                                    "info",
                                  ]
                                : [
                                      "man",
                                      "help",
                                      "info",
                                      "whatis",
                                      "which",
                                      "type",
                                    ].includes(tokens[0])
                                  ? names
                                  : [...Object.keys(sample.files), q.target];
                            const matches = list.filter((x) =>
                              x.startsWith(tail),
                            );
                            if (
                              matches.length &&
                              (matches.length === 1 ||
                                log.at(-1)?.output !== matches.join("  "))
                            ) {
                              e.preventDefault();
                              if (matches.length === 1)
                                setCmd(
                                  cmd.slice(0, -tail.length) + matches[0] + " ",
                                );
                              else
                                setLog((old) => [
                                  ...old.slice(-79),
                                  {
                                    cwd,
                                    command: cmd,
                                    output: matches.join("  "),
                                    suggestion: true,
                                  },
                                ]);
                              return;
                            }
                          }
                          if (["ArrowUp", "ArrowDown"].includes(e.key)) {
                            e.preventDefault();
                            const n = Math.max(
                              -1,
                              Math.min(
                                history.length - 1,
                                hist + (e.key === "ArrowUp" ? 1 : -1),
                              ),
                            );
                            setHist(n);
                            setCmd(history[history.length - 1 - n] ?? "");
                          }
                        }}
                      />
                      <button
                        aria-label="Run command"
                        disabled={busy || frozen}
                      >
                        <Play size={16} />
                      </button>
                    </form>
                  </div>
                  <div className="dc-strip">
                    <button
                      onClick={copyHistory}
                      disabled={!log.length || frozen || busy}
                    >
                      Append history to script
                    </button>
                    <button
                      className="ml-auto"
                      disabled={busy || frozen}
                      onClick={() => {
                        worker.current?.terminate();
                        worker.current = null;
                        setCwd("/lab");
                        setLog([]);
                        setCmd("");
                        setHist(-1);
                      }}
                    >
                      <RotateCcw size={13} /> Reset shell
                    </button>
                  </div>
                </>
              )}
              {tab === "Script" && (
                <>
                  <div className="dc-strip">
                    <span>solution.sh · starts in /lab</span>
                    {!frozen && (
                      <button
                        className="ml-auto"
                        disabled={busy || !log.length}
                        onClick={copyHistory}
                      >
                        Append history
                      </button>
                    )}
                  </div>
                  <textarea
                    style={{ fontSize: font }}
                    maxLength={10000}
                    aria-label="Discovery script"
                    autoCapitalize="none"
                    autoComplete="off"
                    onKeyDown={(e) => {
                      if (
                        (e.metaKey || e.ctrlKey) &&
                        e.key === "Enter" &&
                        draft.trim() &&
                        !frozen &&
                        !busy &&
                        !confirm
                      ) {
                        e.preventDefault();
                        submit();
                      }
                    }}
                    readOnly={frozen || busy}
                    spellCheck={false}
                    value={draft}
                    onChange={(e) => {
                      edit(e.target.value);
                      setError("");
                    }}
                    placeholder="Write a complete script here, one command per line."
                  />
                  <div className="dc-strip">
                    {frozen
                      ? "Submission locked"
                      : "Save the result in " + q.target}
                    {!frozen && (
                      <button
                        className="ml-auto"
                        disabled={busy || !draft.trim()}
                        onClick={submit}
                      >
                        <Send size={14} /> Submit script
                      </button>
                    )}
                  </div>
                </>
              )}
              {tab === "Review" && report && (
                <div className="dc-review" aria-live="polite">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2>
                      {report.score === 10 ? "Solved" : "Submission review"}
                    </h2>
                    <strong>{report.score}/10</strong>
                  </div>
                  <p>
                    {report.hidden}/2 unseen datasets passed
                    {report.used.length ? " · " + report.used.join(", ") : ""}
                  </p>
                  {report.parts.map(([n, ok, title, detail]) => (
                    <div key={title} className="dc-part">
                      <b className={ok ? "dc-path" : "dc-error"}>
                        {ok ? "✓" : "×"} {title}
                      </b>
                      <span>
                        {ok ? n : 0}/{n}
                      </span>
                      {!ok && <p>{detail}</p>}
                    </div>
                  ))}
                  {report.error && (
                    <pre className="dc-error">{report.error}</pre>
                  )}
                  <h3>Submitted file · {q.target}</h3>
                  <pre>{report.actual ?? "Missing or unreadable file"}</pre>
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
                          setTab("Script");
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
            </>
          )}
        </section>
      </div>
    </div>
  );
}
