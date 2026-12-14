"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, TerminalSquare, Timer } from "lucide-react";
import { get, put, type HistoryItem } from "@/lib/learning";
import modules from "@/content/module-links.json";
const paths = ["Learn", "Practise", "Exam tomorrow"];
const durations = [1, 5, 10, 15, 30, 45, 60, 75, 90];
export function SessionPlan({
  items,
  next,
  lab,
  urgent,
}: {
  items: HistoryItem[];
  next: { title: string; href: string };
  lab: { title: string; href: string };
  urgent: boolean;
}) {
  const [path, setPath] = useState(() =>
    new URLSearchParams(location.search).get("plan") === "exam"
      ? 2
      : get<number>("snai-path", urgent ? 2 : 0),
  );
  const [minutes, setMinutes] = useState(() =>
    get<number>("snai-budget", urgent ? 120 : 30),
  );
  const byTopic = new Map<
    string,
    {
      label: string;
      right: number;
      total: number;
      href: string;
      due: number;
      retry: string;
    }
  >();
  for (const [key, href] of Object.entries(modules))
    if (key !== "C00")
      byTopic.set(key, {
        label: href.slice(10).replaceAll("-", " "),
        right: 0,
        total: 0,
        href,
        due: 0,
        retry: "/practice?topic=" + key,
      });
  for (const x of items) {
    if (typeof x.lastIndependent !== "boolean") continue;
    const key = x.topic.startsWith("CLI ·") ? "Shell scripting" : x.topic;
    const row = byTopic.get(key) ?? {
      label: key,
      right: 0,
      total: 0,
      href: "/commands",
      due: 0,
      retry: "/playground",
    };
    row.total++;
    if (x.lastIndependent) row.right++;
    if (x.missed && x.due <= Date.now()) {
      row.due++;
      if (/^\/(practice|lab|playground)[?]/.test(x.retry)) row.retry = x.retry;
    }
    byTopic.set(key, row);
  }
  const rows = Array.from(byTopic.values())
    .filter((x) => x.total)
    .sort((a, b) => b.due - a.due || a.right / a.total - b.right / b.total);
  const weak = rows.find((r) => r.due || r.right < r.total);
  const examTime = durations.filter((t) => t <= minutes * 0.5).at(-1) ?? 5;
  const first =
    path === 2
      ? Math.floor((minutes - examTime) * 0.55)
      : Math.round(minutes * 0.3);
  const mid = path === 2 ? examTime : Math.round(minutes * 0.45);
  const learn = [
    weak ? "Review " + weak.label : next.title,
    weak?.href || next.href,
  ];
  const test = [
    "Take a timed paper",
    "/practice?minutes=" +
      examTime +
      "&count=" +
      (examTime < 10 ? 5 : examTime < 30 ? 10 : examTime < 60 ? 20 : 40),
  ];
  const retry = weak
    ? ["Retry " + weak.label, weak.retry]
    : ["Check your understanding", "/mcqs"];
  const steps =
    path === 2
      ? [
          weak ? learn : ["Review key concepts", "/revision"],
          test,
          ["Analyse missed answers", "/revision#notebook"],
        ]
      : path === 1
        ? [
            retry,
            [lab.title, lab.href],
            ["Explain one mistake", "/revision#notebook"],
          ]
        : [learn, [lab.title, lab.href], retry];
  return (
    <section className="session-plan paper" id="session-plan">
      <div className="sp-head">
        <h2>Plan your session</h2>
        <label>
          <Timer size={16} />
          Time available
          <select
            aria-label="Time available"
            value={minutes}
            onChange={(e) => {
              setMinutes(+e.target.value);
              put("snai-budget", +e.target.value);
            }}
          >
            {[15, 30, 45, 60, 90, 120, 180, 240, 300, 360, 480].map((n) => (
              <option key={n} value={n}>
                {n % 60 ? n + " min" : n / 60 + " hr"}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="sp-tabs">
        {paths.map((x, i) => {
          const Icon = [BookOpen, TerminalSquare, Timer][i];
          return (
            <button
              key={x}
              aria-pressed={i === path}
              onClick={() => {
                setPath(i);
                put("snai-path", i);
              }}
            >
              <Icon size={16} />
              {x}
            </button>
          );
        })}
      </div>
      <p>
        {weak
          ? "Focus on " +
            weak.label +
            " · " +
            weak.right +
            " of " +
            weak.total +
            " independent answers correct" +
            (weak.due ? " · " + weak.due + " due for review" : "")
          : rows.length
            ? "You’re up to date. Try a fresh challenge."
            : path === 2
              ? "Review key concepts, sit a timed paper and revisit your mistakes."
              : "Start with a lesson or a short test. Independent answers shape your next plan."}
      </p>
      {minutes >= 120 && (
        <p>
          Split long blocks into 40-minute rounds with short breaks. Rotate
          through topics in the readiness list.
        </p>
      )}
      <ol>
        {steps.map(([title, href], i) => (
          <li key={i}>
            <Link
              href={href}
              target={href.startsWith("/lab?") ? "_blank" : undefined}
              rel="noopener"
            >
              <small>{[first, mid, minutes - first - mid][i]} min</small>
              <span>{title}</span>
              <ArrowRight size={16} />
            </Link>
          </li>
        ))}
      </ol>
      <details>
        <summary>Topic readiness · {rows.length} assessed</summary>
        <p>
          Each question counts once, using your latest independent attempt. Due
          reviews come first. A small sample is only a starting point.
        </p>
        {rows.map((r) => (
          <Link className="sp-topic" key={r.label} href={r.retry}>
            <span>{r.label}</span>
            <progress max={r.total} value={r.right} aria-label={r.label} />
            <b>
              {r.right}/{r.total}
            </b>
            <small>
              {r.total < 3
                ? "Early signal"
                : r.right / r.total >= 0.8
                  ? "Strong"
                  : r.right / r.total >= 0.6
                    ? "Practise"
                    : "Review"}
            </small>
          </Link>
        ))}
        <p>
          Unassessed ·{" "}
          {Array.from(byTopic.values())
            .filter((x) => !x.total)
            .map((x) => x.label)
            .join(", ") || "None"}
        </p>
      </details>
    </section>
  );
}
