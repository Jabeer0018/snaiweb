"use client";
import { useState, useEffect, useRef } from "react";
import lessons from "@/content/ai-lessons.json";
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
const guide = [
  {
    question: "How does a model use earlier words?",
    concept:
      "Attention lets a model combine information from several words. A larger weight means a word contributes more to this particular mix. Different parts of a model can use different mixes.",
    task: "Read “The cat licked its paw.” Which animal does “its” refer to? Select “its”, then “cat”, and watch which words are available.",
    check: "Why is the weight for “paw” zero when you select “its”?",
    options: [
      "The model has decided paws are irrelevant.",
      "The model cannot look ahead to that word.",
    ],
    answer: 1,
    reason:
      "This model reads left to right. Future words are hidden even when they would be useful.",
    lesson: 0,
  },
  {
    question: "How can a model learn from text?",
    concept:
      "A bigram is a pair of neighbouring words. A bigram model counts what follows each word. To predict the next word, it uses only the word immediately before it.",
    task: "Look at the word after “like” in each line. Add another line saying “we like coffee”. Will tea still be the most common choice?",
    check:
      "If “tea” and “coffee” each follow “like” twice, what chance does this model give coffee?",
    options: ["50%", "100%"],
    answer: 0,
    reason:
      "Two of the four pairs end in coffee. Its probability is 2 ÷ 4, or 50%.",
    lesson: 1,
  },
  {
    question: "Why can the same prompt get different replies?",
    concept:
      "A language model gives each possible next piece of text a score. Temperature controls how strongly those scores influence a random choice. A low setting favours the leader. A high setting gives other choices more of a chance.",
    task: "For “I ordered …”, compare 0.5 with 2. Watch the gap between tea and water. The four starting scores stay fixed.",
    check: "Does raising temperature teach the model new facts?",
    options: [
      "Yes, it changes the training data.",
      "No, it changes how a choice is made.",
    ],
    answer: 1,
    reason:
      "The model’s scores are unchanged. Only the probabilities used to draw the next word change.",
    lesson: 1,
  },
  {
    question: "How surprised was the model?",
    concept:
      "Perplexity measures how hard a text was for a model to predict. A lower value means the model gave more probability to the words that actually appeared. Compare scores on the same text split into the same units.",
    task: "Suppose the real words were “hot tea”. Keep the chance of “hot” at 0.5 and raise the chance of “tea” after “hot” from 0.125 to 0.5.",
    check:
      "Model A scores 2 and model B scores 4 on the same text. Which gave the observed words a higher geometric mean probability?",
    options: ["Model A", "Model B"],
    answer: 0,
    reason:
      "A score of 2 corresponds to a geometric mean probability of 1/2. A score of 4 corresponds to 1/4. This metric alone cannot tell you whether a claim is true.",
    lesson: 2,
  },
  {
    question: "How does a model correct a mistake?",
    concept:
      "A weight is a number a model can adjust. Loss measures how far its prediction is from the target. Gradient descent uses the slope of the loss curve to decide which way to move the weight.",
    task: "The target is 3. Take a step at 0.2, then reset the weight and try 1.1. Compare the distance to the bottom of the curve.",
    check: "What does the learning rate control?",
    options: ["The correct target value.", "The size of each adjustment."],
    answer: 1,
    reason:
      "The slope gives a direction and the learning rate scales the step. A step that is too large can carry the weight farther from the target.",
    lesson: 3,
  },
  {
    question: "Why would an agent take a longer route?",
    concept:
      "An agent is a system that chooses actions. A reward is a score for what happens next. When comparing whole routes, the agent can add up all rewards and costs before choosing.",
    task: "The short route earns 10 points in 4 moves. The long route earns 18 in 10 moves. Try a cost of 1 per move, then 2.",
    check: "At a cost of 2 per move, which route has the higher total?",
    options: ["Short route", "Long route"],
    answer: 0,
    reason:
      "Short earns 10 − 8 = 2 points. Long earns 18 − 20 = −2 points. The larger prize comes with six extra moves.",
    lesson: 4,
  },
  {
    question: "How can a picture emerge from noise?",
    concept:
      "Noise is random variation that hides a pattern. A diffusion model learns from noisy images. During generation, it uses what it learned to turn noise into a clearer image over many small steps.",
    task: "Start at step 0. Move slowly toward 20. When can you recognise the letter? Compare the patchy background with the straight edges.",
    check: "Where does a real diffusion model get its guidance?",
    options: [
      "It looks up a hidden copy of the finished picture.",
      "It uses patterns learned from training images.",
    ],
    answer: 1,
    reason:
      "The grid here uses a known letter to illustrate the change. A generative model estimates how to remove noise without seeing the finished picture.",
    lesson: 3,
  },
];
const path = [1, 0, 2, 3, 4, 5, 6];
const percent = (v: number) =>
  v > 0 && v < 0.0005
    ? "<0.1%"
    : v < 1 && v > 0.9995
      ? ">99.9%"
      : +(v * 100).toFixed(1) + "%";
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
            <span>{percent(v)}</span>
          </div>
          <div className="h-3 bg-surface rounded overflow-hidden">
            <div
              style={{ width: v * 100 + "%" }}
              className="h-full bg-foreground transition-all"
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
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (new URLSearchParams(location.search).get("lab") === "studio") {
      const id = requestAnimationFrame(() =>
        panel.current?.scrollIntoView({ block: "start", behavior: "instant" }),
      );
      return () => cancelAnimationFrame(id);
    }
  }, []);
  const [tab, T] = useState(1),
    [choice, pick] = useState<number | null>(null),
    [sample, sampled] = useState(""),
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
  for (const line of corpus
    .split(/\n/)
    .map((x) => x.trim())
    .filter(Boolean)) {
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
  const item = guide[tab],
    number = path.indexOf(tab) + 1;
  const lesson = lessons[item.lesson];
  const weights = distribution(attention[pos], 1);
  const leader = weights.indexOf(Math.max(...weights));
  const loss = (w - 3) ** 2;
  const previous = (steps[steps.length - 2] - 3) ** 2;
  function open(id: number) {
    T(id);
    pick(null);
  }
  function reset() {
    if (tab === 0) P(3);
    if (tab === 2) F(1);
    if (tab === 3) {
      A(0.5);
      B(0.125);
    }
    if (tab === 4) {
      L(0.2);
      U([0]);
    }
    if (tab === 5) C(1);
    if (tab === 6) D(4);
    if (tab === 1) {
      S("we like tea\nwe like coffee\nthey like tea");
      W("like");
      sampled("");
    }
    pick(null);
  }
  const chart = (x: number) => 160 - Math.min(145, 9 * (x - 3) ** 2);
  return (
    <div ref={panel} className="study-frame guided-ai">
      <header>
        <div className="study-eyebrow">Model studio · illustrative data</div>
        <h2>How do AI models work?</h2>
        <p>
          An AI model learns patterns from examples and uses them to make
          predictions or decisions. In these seven experiments, you can change
          one thing at a time and see what happens.
        </p>
      </header>
      <div className="study-switch" role="group" aria-label="Model experiments">
        {path.map((i) => (
          <button key={i} aria-pressed={tab === i} onClick={() => open(i)}>
            {tabs[i]}
          </button>
        ))}
      </div>
      <section className="ai-lesson" aria-label={tabs[tab]}>
        <div className="ai-story">
          <div className="study-eyebrow">
            0{number} / 07 · {tabs[tab]}
          </div>
          <h2>{item.question}</h2>
          <p>{item.concept}</p>
          <h3>Try it yourself</h3>
          <p>{item.task}</p>
          <Link className="study-link" href={lesson.href}>
            Read the lesson →
          </Link>
        </div>
        <div className="ai-demo">
          <div className="ai-controls">
            <h3>Experiment</h3>
            <button onClick={reset}>Reset experiment</button>
          </div>
          {tab === 0 && (
            <>
              <p>
                Choose the word the model is reading. Each word counts as one
                token, or unit of text, here.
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
              <p className="ai-result" aria-live="polite">
                At “{tokens[pos]}”, “{tokens[leader]}” receives the most weight
                ({percent(weights[leader])}).{" "}
                {pos === 3
                  ? "Here, “cat” helps connect “its” to the animal. "
                  : ""}
                {pos < 4
                  ? "Later words are hidden."
                  : "All five words are now visible."}
              </p>
              <details>
                <summary>Where do these weights come from?</summary>We chose the
                scores [{attention[pos].join(", ")}] for this demonstration.
                Softmax converts each score to a positive number by
                exponentiating it, then divides by the sum. The weights total
                100% before rounding. They describe one attention head, not the
                probability of the next word.
              </details>
            </>
          )}
          {tab === 1 && (
            <>
              <p>
                Each line is a training sentence. The model treats uppercase and
                lowercase letters differently.
              </p>
              <textarea
                aria-label="Training sentences"
                rows={4}
                maxLength={1200}
                value={corpus}
                onChange={(e) => {
                  S(e.target.value);
                  sampled("");
                }}
              />
              <label>
                Current word
                <select
                  value={active}
                  disabled={!pairs.size}
                  onChange={(e) => {
                    W(e.target.value);
                    sampled("");
                  }}
                >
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
              <p className="ai-result" aria-live="polite">
                {next.length ? (
                  <>
                    After “{active}”, “{labels[0]}” appears{" "}
                    {next.filter((y) => y === labels[0]).length} out of{" "}
                    {next.length} times. That gives it a{" "}
                    {percent(
                      next.filter((y) => y === labels[0]).length / next.length,
                    )}{" "}
                    chance of being picked next.
                  </>
                ) : (
                  "Enter a sentence above to count word pairs."
                )}
              </p>
              <button
                className="study-primary"
                disabled={!next.length}
                onClick={() =>
                  sampled(next[Math.floor(Math.random() * next.length)])
                }
              >
                Sample next word
              </button>
              {sample && (
                <p role="status">
                  One random draw → <b>{sample}</b>. A more likely word can
                  still lose a draw.
                </p>
              )}
              <p>
                START marks the beginning of each line. END means the sentence
                stops.
              </p>
            </>
          )}
          {tab === 2 && (
            <>
              <p>“I ordered …”</p>
              <p>
                Starting scores for this demonstration: tea 3, coffee 2, juice
                1, water 0.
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
              <p className="ai-result" aria-live="polite">
                Tea leads at {percent(p[0])}. At temperature 1 its chance is{" "}
                {percent(distribution([3, 2, 1, 0], 1)[0])}.{" "}
                {temp === 1
                  ? "Move the slider to compare."
                  : temp < 1
                    ? "Lower temperature concentrates the choices on tea."
                    : "Higher temperature spreads probability across the four drinks."}
              </p>
              <details>
                <summary>How are the bars calculated?</summary>Divide each
                starting score by temperature. Raise the number e to each
                result, then divide each value by their sum. This is called
                softmax. The scores are invented for this lesson.
              </details>
            </>
          )}
          {tab === 3 && (
            <>
              <p>First word “hot” · {percent(a)} chance</p>
              <p>Second word “tea” after “hot” · {percent(b)} chance</p>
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
                Perplexity = 1 ÷ √({a} × {b}) = {round(1 / Math.sqrt(a * b))}. A
                single low probability can raise the score sharply. The value in
                bits measures average surprise on a logarithmic scale.
              </p>
            </>
          )}
          {tab === 4 && (
            <>
              <p>
                The horizontal axis shows the weight. Height shows the loss, (w
                − 3)². The highlighted dot is your current weight.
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
              <p className="ai-result" aria-live="polite">
                {steps.length === 1
                  ? "Start at weight 0. The loss is 9."
                  : loss === 0
                    ? "You reached the target."
                    : loss < previous
                      ? "Loss fell. This step moved closer to 3."
                      : loss > previous
                        ? "Loss rose. The step overshot the target."
                        : "The loss stayed the same."}{" "}
                Next weight = current weight − learning rate × 2(w − 3).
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
                Short = 10 − 4 × {cost}. Long = 18 − 10 × {cost}. The longer
                route pays for six extra moves.
              </p>
            </>
          )}
          {tab === 6 && (
            <>
              <p>
                This grid blends a known letter with fixed noise so you can see
                each stage. It is a visual analogy, not a trained diffusion
                model.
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
                role="img"
                aria-label={
                  "Letter H with " +
                  (100 - progress * 5) +
                  "% noise in the blend"
                }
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
          {tab === 6 && (
            <p className="ai-result">
              Step {progress} of 20 · {100 - progress * 5}% noise and{" "}
              {progress * 5}% letter.{" "}
              {progress === 20
                ? "The horizontal bar and two vertical strokes form an H."
                : "Look for two vertical strokes and a connecting bar."}
            </p>
          )}
        </div>
        <div className="ai-check">
          <h3>Check your understanding</h3>
          <p>{item.check}</p>
          <div className="study-switch">
            {item.options.map((x, i) => (
              <button
                key={x}
                aria-pressed={choice === i}
                onClick={() => pick(i)}
              >
                {x}
              </button>
            ))}
          </div>
          {choice !== null && (
            <p role="status">
              <b>{choice === item.answer ? "Correct. " : "Try again. "}</b>
              {item.reason}
            </p>
          )}
        </div>
        <div className="ai-next">
          <button
            className="study-primary"
            onClick={(e) => {
              open(path[number % path.length]);
              e.currentTarget
                .closest(".guided-ai")
                ?.scrollIntoView({ block: "start" });
            }}
          >
            {number === 7 ? "Back to" : "Next ·"}{" "}
            {tabs[path[number % path.length]]} →
          </button>
          <Link
            className="study-link inline-block"
            href={"/practice?topic=C" + (tab === 0 ? 18 : tab < 4 ? 19 : 20)}
          >
            Test this module →
          </Link>
        </div>
      </section>
    </div>
  );
}
