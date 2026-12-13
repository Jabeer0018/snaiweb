"use client";
import { useState } from "react";
import Link from "next/link";
const tabs = [
  "Attention",
  "Bigrams",
  "Temperature",
  "Perplexity",
  "Gradient descent",
  "Rewards",
  "Denoising",
];
const round = (x: number) => +x.toFixed(3);
function distribution(values: number[], t: number) {
  const w = values.map((x) => Math.exp((x - Math.max(...values)) / t));
  return w.map((x) => x / w.reduce((a, b) => a + b, 0));
}
function Bars({ values, labels }: { values: number[]; labels: string[] }) {
  return (
    <div className="space-y-3">
      {values.map((v, i) => (
        <div key={i}>
          <div className="flex justify-between text-sm gap-4">
            <b>{labels[i]}</b>
            <span>{round(v * 100)}%</span>
          </div>
          <div className="h-3 bg-surface rounded overflow-hidden">
            <div
              style={{ width: v * 100 + "%" }}
              className="h-full bg-emerald-600 transition-all"
            />
          </div>
        </div>
      ))}
    </div>
  );
}
function Range({
  title,
  v,
  set,
  min,
  max,
  step,
}: {
  title: string;
  v: number;
  set: (n: number) => void;
  min: number;
  max: number;
  step: number;
}) {
  return (
    <label className="block">
      {title} · {v}
      <input
        aria-label={title}
        type="range"
        min={min}
        max={max}
        step={step}
        value={v}
        onChange={(e) => set(+e.target.value)}
      />
    </label>
  );
}
export default function ModelStudio() {
  const [tab, T] = useState(0),
    [pos, P] = useState(3),
    [temp, F] = useState(1),
    [a, A] = useState(0.5),
    [b, B] = useState(0.125),
    [rate, L] = useState(0.2),
    [steps, U] = useState([0]),
    [cost, C] = useState(1),
    [progress, D] = useState(4),
    [corpus, S] = useState("we like tea\nwe like coffee\nthey like tea"),
    [word, W] = useState("like");
  const tokens = ["The", "cat", "licked", "its", "paw"];
  const attention = [[0], [1, 2], [0, 3, 1], [0, 4, 1, 2], [0, 3, 2, 4, 1]];
  const pairs = new Map<string, string[]>();
  for (const line of corpus.trim().split(/\n/)) {
    const words = ["START", ...line.split(/\s+/).filter(Boolean), "END"];
    words
      .slice(1)
      .forEach((w, i) =>
        pairs.set(words[i], [...(pairs.get(words[i]) || []), w]),
      );
  }
  const active = pairs.has(word) ? word : "START",
    next = pairs.get(active) || [],
    labels = Array.from(new Set(next));
  const w = steps[steps.length - 1],
    p = distribution([3, 2, 1, 0], temp);
  const chart = (x: number) => 160 - Math.min(145, 9 * (x - 3) ** 2);
  return (
    <div className="study-frame">
      <div className="study-switch">
        {tabs.map((x, i) => (
          <button key={x} aria-pressed={tab === i} onClick={() => T(i)}>
            {x}
          </button>
        ))}
      </div>
      <section className="study-card">
        <p className="study-eyebrow">Model studio · illustrative data</p>
        <h2>{tabs[tab]}</h2>
        {tab === 0 && (
          <>
            <p>
              Select a query token. A causal head can use only the prefix ending
              at that token. The sample scores are hand chosen.
            </p>
            <div className="study-switch">
              {tokens.map((x, i) => (
                <button key={x} aria-pressed={pos === i} onClick={() => P(i)}>
                  {x}
                </button>
              ))}
            </div>
            <Bars
              labels={tokens}
              values={[
                ...distribution(attention[pos], 1),
                ...Array(4 - pos).fill(0),
              ]}
            />
            <p>
              Softmax normalizes the visible scores [{attention[pos].join(", ")}
              ]. {4 - pos} later positions are masked. These weights mix value
              vectors within one head.
            </p>
          </>
        )}
        {tab === 1 && (
          <>
            <p>
              Enter a short sentence on each line. The table counts exact,
              case-sensitive word pairs.
            </p>
            <textarea
              aria-label="Training sentences"
              rows={4}
              maxLength={1200}
              value={corpus}
              onChange={(e) => S(e.target.value)}
            />
            <label>
              Current word
              <select value={active} onChange={(e) => W(e.target.value)}>
                {Array.from(pairs.keys()).map((k) => (
                  <option key={k}>{k}</option>
                ))}
              </select>
            </label>
            <Bars
              labels={labels.map(
                (x) =>
                  x +
                  " · " +
                  next.filter((y) => y === x).length +
                  "/" +
                  next.length,
              )}
              values={labels.map(
                (x) => next.filter((y) => y === x).length / next.length,
              )}
            />
            <button
              className="study-primary"
              onClick={() => W(next[Math.floor(Math.random() * next.length)])}
            >
              Sample next word
            </button>
            <p>
              END returns to START. A bigram forgets everything before the
              current word.
            </p>
          </>
        )}
        {tab === 2 && (
          <>
            <p>
              After “I ordered”, keep logits fixed at 3, 2, 1 and 0. Divide each
              score by temperature before applying softmax.
            </p>
            <Range
              title="Temperature"
              v={temp}
              set={F}
              min={0.1}
              max={3}
              step={0.1}
            />
            <Bars labels={["tea", "coffee", "juice", "water"]} values={p} />
            <p>
              The highest-scoring token stays the same. Lower temperature makes
              its selection more likely.
            </p>
          </>
        )}
        {tab === 3 && (
          <>
            <p>
              Change the probabilities assigned to two observed tokens in
              sequence.
            </p>
            <Range
              title="First probability"
              v={a}
              set={A}
              min={0.025}
              max={1}
              step={0.025}
            />
            <Range
              title="Second probability"
              v={b}
              set={B}
              min={0.025}
              max={1}
              step={0.025}
            />
            <div className="study-band">
              <b>Perplexity {round(1 / Math.sqrt(a * b))}</b>
              <span>Mean surprise {round(-Math.log2(a * b) / 2)} bits</span>
            </div>
            <p>
              Take the reciprocal of the geometric mean. A single low
              probability can raise perplexity sharply.
            </p>
          </>
        )}
        {tab === 4 && (
          <>
            <p>
              Fit a single weight to 3. Loss is (w − 3)². Each step subtracts
              the learning rate times 2(w − 3).
            </p>
            <Range
              title="Learning rate"
              v={rate}
              set={L}
              min={0.05}
              max={1.2}
              step={0.05}
            />
            <svg
              viewBox="0 0 380 182"
              role="img"
              aria-label="Loss curve with successive parameter values"
              className="w-full max-w-xl mx-auto"
            >
              <path
                d="M10 16 Q190 304 370 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              />
              {steps.map((x, i) => (
                <circle
                  key={i}
                  cx={Math.max(10, Math.min(370, 190 + (x - 3) * 45))}
                  cy={chart(x)}
                  r={i === steps.length - 1 ? 7 : 4}
                  fill={i === steps.length - 1 ? "#059669" : "#94a3b8"}
                />
              ))}
              <text x="167" y="181" fontSize="12" fill="currentColor">
                w = 3
              </text>
            </svg>
            <p>
              Step {steps.length - 1} · w = {round(w)} · loss ={" "}
              {round((w - 3) ** 2)}{" "}
              {Math.abs(w - 3) > 4 ? "· Outside chart range" : ""}
            </p>
            <div className="study-switch">
              <button
                disabled={steps.length >= 31}
                onClick={() => U([...steps, w - rate * 2 * (w - 3)])}
              >
                Take a step
              </button>
              <button onClick={() => U([0])}>Reset weight</button>
            </div>
          </>
        )}
        {tab === 5 && (
          <>
            <p>
              Compare a short route worth 10 after four moves with a longer
              route worth 18 after ten moves.
            </p>
            <Range
              title="Cost per move"
              v={cost}
              set={C}
              min={0}
              max={3}
              step={0.25}
            />
            <div className="study-band">
              <b>Short · {10 - 4 * cost}</b>
              <b>Long · {18 - 10 * cost}</b>
            </div>
            <p>
              {10 - 4 * cost > 18 - 10 * cost
                ? "The short route wins."
                : "The long route wins."}{" "}
              Reward design changes which policy looks best.
            </p>
          </>
        )}
        {tab === 6 && (
          <>
            <p>
              Move from a noisy grid to a simple letter. This demonstration
              blends a known target with fixed noise. A real diffusion model
              learns to estimate the noise.
            </p>
            <Range
              title="Denoising step"
              v={progress}
              set={D}
              min={0}
              max={20}
              step={1}
            />
            <div
              className="grid mx-auto max-w-xs"
              style={{ gridTemplateColumns: "repeat(15,1fr)" }}
            >
              {Array.from({ length: 225 }, (_, i) => {
                const x = i % 15,
                  y = Math.floor(i / 15),
                  target =
                    ((x === 3 || x === 11) && y > 1 && y < 13) ||
                    (x > 3 && x < 11 && y === 7)
                      ? 1
                      : 0;
                return (
                  <span
                    key={i}
                    className="aspect-square"
                    style={{
                      background: `hsl(160 55% ${10 + 74 * ((1 - progress / 20) * ((Math.sin(i * 1702) + 1) / 2) + (progress / 20) * target)}%)`,
                    }}
                  />
                );
              })}
            </div>
          </>
        )}
        <Link
          className="study-link inline-block"
          href={"/practice?topic=C" + (tab === 0 ? 18 : tab < 4 ? 19 : 20)}
        >
          Test this module →
        </Link>
      </section>
    </div>
  );
}
