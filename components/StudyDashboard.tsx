"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { historyMap, logKey, put, get, type HistoryMap } from "@/lib/learning";
import { Profile } from "./StudyProfile";
import { BookOpen, Clock3, Target } from "lucide-react";
const categories = [
  "Unclassified",
  "Concept",
  "Calculation",
  "Syntax",
  "Misread",
  "Time pressure",
  "Guess",
];
const levels = ["All mistakes", "Due now", "Revisited"];
export default function StudyDashboard({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [map, set] = useState<HistoryMap>({}),
    [minutes, M] = useState(30),
    [query, Q] = useState(""),
    [level, L] = useState(levels[0]),
    [kind, K] = useState(categories[0]),
    [error, E] = useState(false),
    [now, T] = useState(0);
  useEffect(() => {
    const refresh = () => {
        set(historyMap());
        T(Date.now());
      },
      fail = () => E(true);
    refresh();
    const timer = setInterval(refresh, 60000);
    window.addEventListener("snai-study", refresh);
    window.addEventListener("storage", refresh);
    window.addEventListener("snai-full", fail);
    return () => {
      clearInterval(timer);
      window.removeEventListener("snai-study", refresh);
      window.removeEventListener("storage", refresh);
      window.removeEventListener("snai-full", fail);
    };
  }, []);
  const all = Object.values(map),
    scored = all.filter((x) => x.first !== undefined);
  const missed = all.filter((x) => x.missed).sort((a, b) => a.due - b.due);
  const due = missed.filter((x) => x.due <= now);
  const groups = Array.from(new Set(scored.map((x) => x.topic)))
    .map((topic) => {
      const items = scored.filter((x) => x.topic === topic),
        first = items.filter((x) => x.first).length,
        latest = items.filter((x) => x.lastIndependent).length;
      return {
        topic,
        first,
        latest,
        total: items.length,
        rate: latest / items.length,
        href: items[0].href,
      };
    })
    .sort((a, b) => a.rate - b.rate || b.total - a.total);
  const filtered = missed.filter(
    (x) =>
      (!query ||
        [x.topic, x.question, x.why, x.source]
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase())) &&
      (level === levels[0] ||
        (level === levels[1] ? x.due <= now : x.streak > 0)) &&
      (kind === categories[0] || x.category === kind),
  );
  const first = due[0];
  const legacy = get<{ completed?: Record<string, unknown[]> }>(
    "snai_mock_exams_v2",
    {},
  );
  const old = Object.values(legacy.completed || {}).flat().length;
  return (
    <section className="study-frame mb-6" id="notebook">
      <div className="study-hero">
        <p className="study-eyebrow">My study desk · this browser</p>
        <h2>
          {first
            ? "Revisit " + first.topic
            : scored.length
              ? "Keep practising independently"
              : "Start with a short assessment"}
        </h2>
        <p>
          {first
            ? first.question
            : scored.length
              ? "No missed questions are due right now. Try an unattempted set."
              : "Try a quiz in Practice mode or build a short exam. Reading lessons and using hints won’t change your first-try score."}
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 my-5">
          {[
            [
              Target,
              "First try",
              scored.length
                ? scored.filter((x) => x.first).length + " / " + scored.length
                : "No attempts",
            ],
            [
              BookOpen,
              "Corrected",
              scored.filter(
                (x) => x.first === false && x.lastIndependent === true,
              ).length,
            ],
            [Clock3, "Due now", due.length],
          ].map(([Icon, title, num]) => {
            const Symbol = Icon as typeof Target;
            return (
              <div className="study-metric" key={String(title)}>
                <span>
                  <Symbol size={15} />
                  {String(title)}
                </span>
                <b
                  className={
                    num === "No attempts" ? "pending-score" : undefined
                  }
                >
                  {String(num)}
                </b>
              </div>
            );
          })}
        </div>
        <div className="study-switch">
          <Link href={first?.retry || "/practice"}>
            {first ? "Try again" : "Build an exam"} →
          </Link>
          <Link
            href={compact ? "/revision#notebook" : "/playground?tab=quizzes"}
          >
            {compact ? "Mistake Notebook" : "Topic quizzes"}
          </Link>
        </div>
      </div>
      {error && (
        <p role="alert">
          Storage is full or unavailable. Recent progress may be lost.
        </p>
      )}
      {!compact && (
        <>
          <section className="study-card">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2>Your next {minutes} minutes</h2>
              <div className="study-switch">
                {[15, 30, 60, 180].map((n) => (
                  <button
                    key={n}
                    aria-pressed={minutes === n}
                    onClick={() => M(n)}
                  >
                    {n} min
                  </button>
                ))}
              </div>
            </div>
            {[
              [
                first?.href || groups[0]?.href || "/notes",
                first
                  ? "Review " + first.topic
                  : groups[0]
                    ? "Read " + groups[0].topic
                    : "Choose a lesson",
              ],
              [
                first?.retry || "/practice",
                first ? "Retry the oldest due item" : "Take a mixed test",
              ],
              ["/playground?tab=quizzes", "Apply the idea in a second quiz"],
            ].map(([href, title]) => (
              <Link className="study-row" key={title} href={href}>
                <b>{minutes / 3} min</b>
                <span>{title} ↗</span>
              </Link>
            ))}
            <p className="text-sm text-muted">
              Suggested time budget. First try counts one independent answer per
              question. Corrected counts first misses whose latest independent
              answer is correct. These figures describe the items you tried.
            </p>
          </section>
          {groups.length > 0 && (
            <section className="study-card">
              <h2>Independent results</h2>
              <p className="text-muted text-sm">
                Lowest latest accuracy first · each bar shows correct answers
                among attempted items.
              </p>
              {groups.map((g) => (
                <Link key={g.topic} href={g.href} className="block space-y-2">
                  <div className="flex flex-wrap justify-between gap-2 text-sm">
                    <b>{g.topic} ↗</b>
                    <span>
                      First {g.first}/{g.total} · Latest {g.latest}/{g.total}
                    </span>
                  </div>
                  <div className="h-2 rounded bg-surface overflow-hidden">
                    <div
                      className="bg-emerald-600 h-full"
                      style={{ width: g.rate * 100 + "%" }}
                    />
                  </div>
                </Link>
              ))}
            </section>
          )}
          <h2>Mistake Notebook · {missed.length}</h2>
          <p>
            Tag the reason for a mistake. A correct independent retry schedules
            a check in one day, then three, seven, fourteen and thirty days.
          </p>
          <div className="study-form">
            <label>
              Find a question
              <input
                placeholder="Search by keyword"
                value={query}
                onChange={(e) => Q(e.target.value)}
              />
            </label>
            <label>
              Status
              <select value={level} onChange={(e) => L(e.target.value)}>
                {levels.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <label>
              Reason
              <select value={kind} onChange={(e) => K(e.target.value)}>
                {categories.map((x, i) => (
                  <option key={x} value={x}>
                    {i ? x : "All reasons"}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {filtered.length === 0 && (
            <p className="study-card">
              {missed.length
                ? "No matching mistakes."
                : "Incorrect answers will appear here with an explanation and a retry link."}
            </p>
          )}
          {filtered.map((x) => (
            <details key={x.id} className="study-card">
              <summary className="cursor-pointer">
                <span className="study-eyebrow">
                  {x.topic} · {x.source} ·{" "}
                  {x.due <= now
                    ? "Due now"
                    : "Review " + new Date(x.due).toLocaleDateString()}
                </span>
                <b className="block mt-2">{x.question}</b>
              </summary>
              <p>Last miss — {x.wrongAnswer}</p>
              <p>
                <b>Target</b> · {x.expected}
              </p>
              <p>{x.why}</p>
              <label className="block">
                Why did I miss it?
                <select
                  value={x.category || categories[0]}
                  onChange={(e) => {
                    const data = historyMap();
                    data[x.id] = { ...data[x.id], category: e.target.value };
                    put(logKey, data);
                  }}
                >
                  {categories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <div className="study-switch">
                <Link href={x.href}>Review concept</Link>
                <Link href={x.retry}>Retry →</Link>
              </div>
            </details>
          ))}
          <Profile />
          {old > 0 && (
            <p>
              {old} previous 35-question attempts remain archived on this
              browser. The expanded papers start a separate history.
            </p>
          )}
        </>
      )}
    </section>
  );
}
