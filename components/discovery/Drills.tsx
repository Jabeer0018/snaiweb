"use client";
import { useState } from "react";
import Link from "next/link";
import { recordBatch } from "@/lib/learning";
const cards = [
  [
    "Concept",
    "Easy",
    "Which stream does a plain | forward?",
    "Standard output",
    "Standard error",
    "Both streams",
    0,
    "A plain pipe passes stdout. Diagnostics still go to stderr.",
    "mirror",
  ],
  [
    "Predict output",
    "Easy",
    "What does printf 'a\\nb' | wc -l print?",
    "2",
    "1",
    "0",
    1,
    "Only the first row ends with a newline. wc -l counts newline characters.",
    "count",
  ],
  [
    "Complete the command",
    "Easy",
    "Print the last three lines of events.txt. Fill in ___ -n 3 events.txt.",
    "head",
    "cut",
    "tail",
    2,
    "tail starts from the end of the file. head starts from the beginning.",
    "back",
  ],
  [
    "Debug",
    "Medium",
    "Why does wc -l inventory.txt > count.txt fail a number-only check?",
    "It counts characters",
    "It also writes the filename",
    "It writes to stderr",
    1,
    "A file operand adds the filename. Redirect stdin to provide just the data.",
    "count",
  ],
  [
    "Manual discovery",
    "Medium",
    "Look up grep in the manual. Which option selects lines that do not match?",
    "-v",
    "-i",
    "-n",
    0,
    "Invert the match with -v. The other two options ignore case or add line numbers.",
    "exclude",
  ],
  [
    "Scenario",
    "Medium",
    "A log has repeated labels in different places. Count every occurrence per label.",
    "uniq -c log",
    "sort -u log | uniq -c",
    "sort log | uniq -c",
    2,
    "Group equal rows before counting. Removing duplicates first discards the frequencies.",
    "attendance",
  ],
  [
    "Predict output",
    "Medium",
    "Input rows are B, A, B in that order. How many rows does uniq print?",
    "2",
    "3",
    "1",
    1,
    "The two Bs are separated. Only adjacent duplicates are collapsed.",
    "unique",
  ],
  [
    "Complete the command",
    "Medium",
    "Keep the first and third fields in simple comma-separated rows. Choose the missing options for cut.",
    "-d, -f1,3",
    "-c1,3",
    "-d, -f1-3",
    0,
    "The delimiter tells cut where fields end. A range would also include field two.",
    "placements",
  ],
  [
    "Debug",
    "Hard",
    "A file comparison prints the expected differences but exits with status 1. What happened?",
    "The files match",
    "The input is unreadable",
    "diff detected differences",
    2,
    "diff uses 0 for identical inputs, 1 for differences and a higher status for errors.",
    "changes",
  ],
  [
    "Scenario",
    "Hard",
    "A and B are sorted ID lists. Keep only IDs present in A and absent from B.",
    "comm -12 A B",
    "comm -23 A B",
    "comm -13 A B",
    1,
    "Suppress column two (B only) and column three (shared). The first column contains IDs unique to A.",
    "missing",
  ],
] as const;
export default function Drills() {
  const [i, set] = useState(0),
    [answers, save] = useState<Record<number, number>>({});
  const [kind, level, question, a, b, c, key, why, id] = cards[i],
    picked = answers[i];
  return (
    <details className="study-card" id="drills">
      <summary className="cursor-pointer font-semibold">
        CLI warm-up · 10 questions across six exam formats
      </summary>
      <div className="mt-4 space-y-4">
        <p className="study-eyebrow">
          {i + 1} / 10 · {kind} · {level}
        </p>
        <h3 className="font-semibold">{question}</h3>
        {i === 4 && (
          <Link
            className="study-link"
            href="/lab?question=exclude&mode=Learning"
            target="_blank"
            rel="noopener"
          >
            Open the lab and run man grep ↗
          </Link>
        )}
        {[a, b, c].map((x, j) => (
          <button
            key={j}
            disabled={picked !== undefined}
            aria-pressed={picked === j}
            className="study-answer block w-full text-left"
            onClick={() => {
              save({ ...answers, [i]: j });
              recordBatch([
                {
                  id: "warmup-" + i,
                  topic: "C03",
                  source: "CLI warm-up",
                  question,
                  answer: x,
                  expected: [a, b, c][key],
                  why,
                  href: "/notes/03-terminal-cli",
                  retry: "/lab?question=" + id + "&mode=Practice",
                  correct: j === key,
                },
              ]);
            }}
          >
            {x}
          </button>
        ))}
        {picked !== undefined && (
          <div role="status">
            <strong>
              {picked === key ? "Correct" : "Answer · " + [a, b, c][key]}
            </strong>
            <p>{why}</p>
            <Link
              href={"/lab?question=" + id + "&mode=Practice"}
              target="_blank"
              rel="noopener"
              className="study-link"
            >
              Apply it in Linux ↗
            </Link>
          </div>
        )}
        <div className="study-switch">
          <button disabled={!i} onClick={() => set(i - 1)}>
            Previous
          </button>
          <button disabled={i === 9} onClick={() => set(i + 1)}>
            Next question
          </button>
          <span>
            {Object.keys(answers).length} answered ·{" "}
            {cards.filter((x, j) => answers[j] === x[6]).length} correct
          </span>
          {Object.keys(answers).length === 10 && (
            <button
              onClick={() => {
                set(0);
                save({});
              }}
            >
              Try again
            </button>
          )}
        </div>
      </div>
    </details>
  );
}
