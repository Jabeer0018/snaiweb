"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import raw from "@/content/practice-bank.json";
import {
  historyMap,
  recordBatch,
  get,
  put,
  type HistoryMap,
} from "@/lib/learning";
import { gradePaper } from "@/lib/check-paper.mjs";
type Q = {
  id: string;
  topic: string;
  question: string;
  why: string;
  level: string;
  options: string[];
  answer: string;
  href: string;
  kind?: string;
};
const bank = raw as Q[];
const format = (q: Q) =>
  q.kind === "order"
    ? "Ordering"
    : q.kind === "multi"
      ? "Select all"
      : q.options.length
        ? "Single choice"
        : "Typed answer";
const show = (q: Q, v: string) =>
  !v
    ? "Skipped"
    : !q.options.length
      ? v
      : v
          .split(",")
          .map((n) => q.options[Number(n)])
          .join(q.kind === "order" ? " → " : " · ");
type Attempt = {
  ids: string[];
  flagged?: string[];
  answers: Record<string, string>;
  end: number;
  penalty: number;
};
const activeKey = "snai_paper_active_1";
function choices(
  label: string,
  value: string,
  list: string[],
  change: (v: string) => void,
) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => change(e.target.value)}>
        {list.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </label>
  );
}
export default function Paper() {
  const [topic, T] = useState("All"),
    [pool, P] = useState("All"),
    [level, L] = useState("All"),
    [kind, K] = useState("All"),
    [limit, N] = useState(10),
    [time, M] = useState(15),
    [penalty, F] = useState("0"),
    [focus, S] = useState(""),
    [history, H] = useState<HistoryMap>({});
  const [attempt, A] = useState<Attempt | null>(null),
    [i, I] = useState(0),
    [remaining, R] = useState(0),
    [result, G] = useState<ReturnType<typeof gradePaper> | null>(null),
    [grading, B] = useState(false),
    [via, V] = useState(""),
    [ready, D] = useState(false);
  const lock = useRef(false);
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const minutes = Number(params.get("minutes")),
      count = Number(params.get("count"));
    if ([1, 5, 10, 15, 30, 45, 60, 75, 90].includes(minutes)) M(minutes);
    if ([1, 5, 10, 15, 20, 30, 40, 50].includes(count)) N(count);
    if (params.get("topic")) T(params.get("topic")!);
    S(params.get("item") || params.get("quiz") || "");
    if (params.get("pool") === "missed") P("Missed");
    H(historyMap());
    const saved = get<Attempt | null>(activeKey, null);
    if (saved && saved.ids.every((id) => bank.some((q) => q.id === id))) {
      A(saved);
      R(Math.max(0, Math.ceil((saved.end - Date.now()) / 1000)));
    }
    D(true);
  }, []);
  const submit = useRef(() => {});
  submit.current = async () => {
    if (!attempt || lock.current) return;
    lock.current = true;
    B(true);
    let data = gradePaper(bank, attempt);
    try {
      const r = await fetch("/api/paper", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(attempt),
        signal: AbortSignal.timeout(4500),
      });
      if (!r.ok) throw Error();
      const server = await r.json();
      if (JSON.stringify(server) !== JSON.stringify(data)) throw Error();
      data = server;
      V("Local server verified");
    } catch {
      V("Graded in this browser");
    }
    recordBatch(
      data.items.flatMap(({ id, correct }) => {
        const q = bank.find((x) => x.id === id)!,
          answer = attempt.answers[id];
        return answer?.trim()
          ? [
              {
                id,
                topic: q.topic,
                source: "Custom exam",
                question: q.question,
                href: q.href,
                why: q.why,
                expected: show(q, q.answer),
                answer: show(q, answer),
                correct,
                retry: "/practice?item=" + q.id,
              },
            ]
          : [];
      }),
    );
    put(activeKey, null);
    G(data);
    B(false);
    window.scrollTo(0, 0);
  };
  useEffect(() => {
    if (!attempt || result) return;
    const tick = () => {
      const s = Math.max(0, Math.ceil((attempt.end - Date.now()) / 1000));
      R(s);
      if (!s) submit.current();
    };
    tick();
    const t = setInterval(tick, 500);
    return () => clearInterval(t);
  }, [attempt, result]);
  const eligible = bank.filter(
    (q) =>
      (!focus || q.id === focus || q.id.startsWith(focus + "-q")) &&
      (topic === "All" || topic === q.topic) &&
      (level === "All" || level === q.level) &&
      (kind === "All" || kind === format(q)) &&
      (pool === "All" ||
        (pool === "Missed"
          ? history[q.id]?.missed && !history[q.id]?.streak
          : !history[q.id])),
  );
  function selectPaper(list: Q[]) {
    if (level !== "All") return list.slice(0, limit);
    const pattern = [
      "Medium",
      "Easy",
      "Hard",
      "Medium",
      "Easy",
      "Medium",
      "Hard",
      "Medium",
      "Easy",
      "Medium",
    ];
    const chosen: Q[] = [];
    for (let n = 0; n < limit && list.length; n++) {
      const index = list.findIndex((q) => q.level === pattern[n % 10]);
      chosen.push(list.splice(index < 0 ? 0 : index, 1)[0]);
    }
    return chosen;
  }
  const preview = selectPaper([...eligible]);
  function start() {
    const list = [...eligible];
    for (let k = list.length - 1; k > 0; k--) {
      const j = Math.floor(Math.random() * (k + 1));
      [list[j], list[k]] = [list[k], list[j]];
    }
    const next = {
      ids: selectPaper(list).map((q) => q.id),
      end: Date.now() + time * 60000,
      answers: {},
      penalty: Number(penalty),
    };
    A(next);
    put(activeKey, next);
    R(time * 60);
    window.scrollTo(0, 0);
  }
  if (!ready) return <p>Loading your question bank…</p>;
  if (!attempt)
    return (
      <div className="study-frame">
        <p className="study-eyebrow">Playground / Assessment</p>
        <h1>Build a custom exam</h1>
        <p>
          Choose from {bank.length} items across 20 modules. Answer feedback
          appears after submission. Only one custom exam can run in this browser
          at a time.
        </p>
        {focus && (
          <button className="study-link" onClick={() => S("")}>
            {focus} selected · Clear selection
          </button>
        )}
        <div className="study-form">
          {choices(
            "Module",
            topic,
            ["All", ...Array.from(new Set(bank.map((q) => q.topic))).sort()],
            T,
          )}
          {choices("Difficulty", level, ["All", "Easy", "Medium", "Hard"], L)}
          {choices(
            "Question type",
            kind,
            ["All", "Single choice", "Select all", "Ordering", "Typed answer"],
            K,
          )}
          {choices("Question pool", pool, ["All", "Missed", "Unattempted"], P)}
          {choices(
            "Maximum questions",
            String(limit),
            ["1", "5", "10", "15", "20", "30", "40", "50"],
            (v) => N(+v),
          )}
          {choices(
            "Minutes",
            String(time),
            ["1", "5", "10", "15", "30", "45", "60", "75", "90"],
            (v) => M(+v),
          )}
          {choices(
            "Deduction per error",
            penalty,
            ["0", "0.25", "0.5", "1"],
            F,
          )}
        </div>
        {preview.length > 0 && (
          <div className="mix-card">
            <div className="mix-strip">
              {["Easy", "Medium", "Hard"].map((l) => (
                <span
                  key={l}
                  style={{ flex: preview.filter((x) => x.level === l).length }}
                />
              ))}
            </div>
            <div>
              {["Easy", "Medium", "Hard"].map((l, i) => (
                <b key={l}>
                  {preview.filter((x) => x.level === l).length}{" "}
                  {["fundamentals", "exam level", "advanced"][i]}
                </b>
              ))}
            </div>
            <p>
              Mixed papers aim for 30% fundamentals, 50% exam level and 20%
              advanced. Short papers and narrow filters use the available
              questions.
            </p>
          </div>
        )}
        <div className="study-band">
          <div>
            <b>{eligible.length} matching questions</b>
            <p>
              {eligible.length
                ? "One point per correct answer. Skips earn zero."
                : "Try a wider filter or a different question pool."}
            </p>
          </div>
          <button disabled={!eligible.length} onClick={start}>
            Start exam · {Math.min(eligible.length, limit)}
          </button>
        </div>
        <Link href="/revision#notebook" className="study-link">
          Open Mistake Notebook →
        </Link>
      </div>
    );
  const qs = attempt.ids.map((id) => bank.find((q) => q.id === id)!),
    q = qs[i],
    v = attempt.answers[q.id] || "";
  function answer(value: string) {
    if (lock.current || !attempt || Date.now() >= attempt.end) return;
    const next = { ...attempt, answers: { ...attempt.answers, [q.id]: value } };
    A(next);
    put(activeKey, next);
  }
  if (result)
    return (
      <div className="study-frame">
        <p className="study-eyebrow">Submitted · {via}</p>
        <h1>
          {result.score} / {qs.length} marks
        </h1>
        <p>
          {result.items.filter((x) => x.correct).length} correct ·{" "}
          {qs.filter((x) => !attempt.answers[x.id]?.trim()).length} skipped · −
          {attempt.penalty} per error
        </p>
        <section className="study-card">
          <h2>Review by topic</h2>
          {Array.from(new Set(qs.map((q) => q.topic))).map((t) => {
            const group = qs.filter((q) => q.topic === t),
              right = group.filter((q) =>
                result.items.some((x) => x.id === q.id && x.correct),
              ).length;
            return (
              <div key={t} className="sp-topic">
                <span>
                  {t} ·{" "}
                  {group[0].href.split("/")[2]?.slice(3).replaceAll("-", " ")}
                </span>
                <b>
                  {right}/{group.length}
                </b>
                <Link
                  className="study-link"
                  href={"/practice?topic=" + encodeURIComponent(t)}
                >
                  Practise →
                </Link>
              </div>
            );
          })}
        </section>
        <div className="study-switch">
          <Link href="/revision#notebook">Review mistakes →</Link>
          <a href="/practice">Build another exam</a>
        </div>
        {qs.map((x, j) => (
          <div className="study-card" key={x.id}>
            <b>
              {j + 1}. {x.question}
            </b>
            <p>
              {result.items[j].points} marks · Your answer —{" "}
              {show(x, attempt.answers[x.id])}
            </p>
            <p>Answer — {show(x, x.answer)}</p>
            <p>{x.why}</p>
            <Link className="study-link" href={x.href}>
              Read lesson →
            </Link>
          </div>
        ))}
      </div>
    );
  const selected = v ? v.split(",") : [];
  return (
    <div className="study-frame">
      <div className="study-band">
        <b>
          Question {i + 1} of {qs.length} · {q.topic}
        </b>
        <strong role="timer">
          {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")}
        </strong>
      </div>
      <div className="study-switch">
        <button
          aria-pressed={!!attempt.flagged?.includes(q.id)}
          disabled={grading}
          onClick={() => {
            const flags = new Set(attempt.flagged || []);
            if (flags.has(q.id)) flags.delete(q.id);
            else flags.add(q.id);
            const next = { ...attempt, flagged: [...flags] };
            A(next);
            put(activeKey, next);
          }}
        >
          {attempt.flagged?.includes(q.id) ? "Remove flag" : "Mark for review"}
        </button>
        <span>
          {qs.filter((x) => attempt.answers[x.id]?.trim()).length} answered ·{" "}
          {attempt.flagged?.length || 0} flagged
        </span>
      </div>
      <div className="study-switch">
        {qs.map((x, j) => (
          <button key={x.id} onClick={() => I(j)} aria-pressed={i === j}>
            {j + 1}
            {attempt.flagged?.includes(x.id) ? " ⚑" : ""}
            {attempt.answers[x.id]?.trim() ? " ✓" : ""}
          </button>
        ))}
      </div>
      <div className="study-card">
        <p className="study-eyebrow">
          {format(q)} · {q.level}
        </p>
        <h2>{q.question}</h2>
        {q.kind === "order" && (
          <p>Select each step in order. Select again to remove it.</p>
        )}
        {!q.options.length ? (
          <input
            aria-label="Typed answer"
            maxLength={120}
            placeholder="Enter your answer"
            value={v}
            onChange={(e) => answer(e.target.value)}
          />
        ) : (
          q.options.map((x, j) => (
            <button
              className="study-answer"
              aria-pressed={selected.includes(String(j))}
              key={j}
              onClick={() => {
                const n = String(j),
                  items = selected.includes(n)
                    ? selected.filter((k) => k !== n)
                    : [...selected, n];
                answer(
                  q.kind === "order"
                    ? items.join(",")
                    : q.kind === "multi"
                      ? items.sort().join(",")
                      : n,
                );
              }}
            >
              {q.kind === "order" && selected.includes(String(j))
                ? selected.indexOf(String(j)) + 1 + ". "
                : ""}
              {x}
            </button>
          ))
        )}
        <button className="study-link" onClick={() => answer("")}>
          Clear answer
        </button>
      </div>
      <div className="study-switch">
        <button disabled={!i} onClick={() => I(i - 1)}>
          Previous
        </button>
        <button disabled={i === qs.length - 1} onClick={() => I(i + 1)}>
          Next
        </button>
        <button
          disabled={grading}
          onClick={() => {
            if (
              confirm(
                "Submit now? " +
                  qs.filter((x) => !attempt.answers[x.id]?.trim()).length +
                  " unanswered, " +
                  (attempt.flagged?.length || 0) +
                  " marked for review. Skips earn zero.",
              )
            )
              submit.current();
          }}
        >
          {grading ? "Checking…" : "Submit exam"}
        </button>
      </div>
    </div>
  );
}
