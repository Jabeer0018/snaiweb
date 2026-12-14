"use client";
import { useState } from "react";
import Link from "next/link";
export default function Pipeline() {
  const [input, setInput] = useState("pear\napple\npear\nplum\napple");
  const [sorted, sort] = useState(true);
  const rows = input ? input.replace(/\n$/, "").split("\n") : [];
  const stage = sorted ? [...rows].sort() : rows;
  const groups: { label: string; n: number }[] = [];
  for (const label of stage) {
    const last = groups.at(-1);
    if (last?.label === label) last.n++;
    else groups.push({ label, n: 1 });
  }
  return (
    <section className="study-card space-y-4">
      <h2 className="text-xl font-semibold">Follow the data through a pipe</h2>
      <p>
        A pipe sends one command’s output into the next command. Predict how
        many rows the final command will print, then switch sorting off.
      </p>
      <div className="study-switch">
        <button aria-pressed={sorted} onClick={() => sort(!sorted)}>
          {sorted ? "Remove sort" : "Add sort"}
        </button>
        <code>{sorted ? "sort fruit.txt | uniq -c" : "uniq -c fruit.txt"}</code>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <label className="min-w-0">
          1 · Edit fruit.txt
          <textarea
            className="mt-2 block w-full rounded-lg border border-border bg-background p-3 font-mono text-sm"
            rows={6}
            maxLength={1200}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
          />
        </label>
        <div className="min-w-0">
          2 · {sorted ? "Sorted lines" : "Original order"}
          <pre
            className="mt-2 overflow-auto rounded-lg bg-surface p-3 text-sm"
            style={{ maxHeight: 180 }}
          >
            {stage.join("\n")}
          </pre>
        </div>
        <div className="min-w-0" aria-live="polite">
          3 · {groups.length} groups
          <pre
            className="mt-2 overflow-auto rounded-lg bg-surface p-3 text-sm"
            style={{ maxHeight: 180 }}
          >
            {groups.map((x) => x.n + "  " + x.label).join("\n")}
          </pre>
        </div>
      </div>
      <p>
        <strong>Why the count changes</strong> · <code>uniq</code> groups
        adjacent repeats. Sorting brings identical lines together. This
        illustration uses simple text ordering and shows counts without shell
        padding.
      </p>
      <Link
        className="study-link"
        href="/lab?question=attendance&mode=Practice"
        target="_blank"
        rel="noopener"
      >
        Try the attendance challenge ↗
      </Link>
    </section>
  );
}
