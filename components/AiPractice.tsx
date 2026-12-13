"use client";
import { useState } from "react";
import Link from "next/link";
import series from "@/content/ai-lessons.json";
const labs = [
  ["Mix two attention values", "Weight on the first value (%)", 75, 0, 100, 5],
  ["Change the bigram table", "Count of canteen → jaa", 1, 0, 9, 1],
  ["Change the marking scheme", "Penalty for each wrong answer", 1, 0, 4, 0.25],
  ["Fit the delivery estimate", "Minutes per kilometre", 3, 1, 7, 0.2],
  ["Plan a library delivery", "Moves before delivery", 6, 1, 12, 1],
] as const;
export function AiPractice({ slug }: { slug: string }) {
  const i = series.findIndex((x) => x.slug === slug);
  const [title, label, start, min, max, step] = labs[i] || labs[0];
  const [v, set] = useState<number>(start);
  if (i < 0) return null;
  const n = (x: number) => Number(x.toFixed(2));
  const a = 88 - 26 * v,
    b = 96 - 75 * v;
  const result = [
    [
      `8 × ${v / 100} + 2 × ${n(1 - v / 100)} = ${n(2 + (6 * v) / 100)}`,
      `The second weight is ${100 - v}%. The mixture stays between 2 and 8. This is one feature, not a prediction probability.`,
    ],
    [
      `P(jaa given canteen) = ${v}/${v + 1} = ${n((100 * v) / (v + 1))}%`,
      `Keep one transition to mein. The outgoing total is ${v + 1}. The remaining ${n(100 / (v + 1))}% goes to mein.`,
    ],
    [
      `A earns ${n(a)} · B earns ${n(b)}`,
      `A scores 88 − 26 × ${v}. B scores 96 − 75 × ${v}. ${a > b ? "A wins because mistakes cost marks." : "B wins with more correct answers."}`,
    ],
    [
      `Estimate ${n(10 + 4 * v)} min · squared loss ${n((4 * v - 16) ** 2)}`,
      `10 + 4 × ${v} gives the estimate. The target is 26 minutes. ${v === 4 ? "This order fits exactly. Try other orders before choosing a model." : v < 4 ? "Try increasing the weight." : "Try decreasing the weight."}`,
    ],
    [
      `10 − ${v} = ${10 - v} points`,
      `The robot gets 10 for delivery and pays one per move. ${v > 10 ? "This route costs more than the delivery earns." : "A shorter valid route saves one point per move."} What if delivery were optional?`,
    ],
  ][i];
  return (
    <section
      className="rounded-2xl border border-border bg-surface p-5 space-y-4"
      aria-label="Interactive example"
    >
      <p className="text-xs uppercase tracking-wider text-muted font-mono">
        Try it yourself
      </p>
      <h2 className="text-xl font-semibold">{title}</h2>
      <label className="block text-sm">
        <span className="flex justify-between gap-3">
          {label}
          <b>{v}</b>
        </span>
        <input
          className="mt-3 w-full accent-emerald-600"
          aria-label={label}
          type="range"
          value={v}
          min={min}
          max={max}
          step={step}
          onChange={(e) => set(Number(e.target.value))}
        />
      </label>
      <div
        aria-live="polite"
        className="rounded-xl bg-background p-4 space-y-2"
      >
        <p className="font-mono font-semibold">{result[0]}</p>
        <p className="text-sm text-muted">{result[1]}</p>
      </div>
      <Link className="study-link inline-block" href="/playground?tab=visualizers&lab=studio">Explore the Model Studio →</Link>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button className="underline text-sm" onClick={() => set(start)}>
          Reset example
        </button>
        <Link
          href={"/playground?tab=quizzes&quiz=" + series[i].quiz}
          className="bg-foreground text-background rounded-lg px-4 py-3 text-sm font-semibold"
        >
          Take the 10-question quiz →
        </Link>
      </div>
    </section>
  );
}
