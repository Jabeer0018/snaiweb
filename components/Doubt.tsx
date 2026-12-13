"use client";
import { useState } from "react";
import { get, put } from "@/lib/learning";
export function Doubt({ id, title }: { id: string; title: string }) {
  const [value, set] = useState(
    () => get<Record<string, string>>("snai-doubts", {})[id] || "",
  );
  const [msg, say] = useState("");
  return (
    <details className="my-4 rounded-xl border border-border p-3 text-sm">
      <summary className="cursor-pointer font-semibold">
        Doubt or feedback
      </summary>
      <label className="mt-3 block">
        What did you try? Where did you get stuck?
        <textarea
          className="mt-2 block w-full rounded-lg border border-border bg-background p-3 text-foreground"
          rows={3}
          maxLength={2000}
          value={value}
          onChange={(e) => {
            const v = e.target.value;
            set(v);
            const all = get<Record<string, string>>("snai-doubts", {});
            if (v) all[id] = v;
            else delete all[id];
            say(
              put("snai-doubts", all)
                ? v
                  ? "Saved locally"
                  : "Cleared"
                : "Storage full",
            );
          }}
        />
      </label>
      <p className="my-2 text-xs">
        Private to this browser until you share it. Nothing is sent
        automatically.
      </p>
      <button
        type="button"
        className="rounded-lg border border-border px-3 py-2"
        disabled={!value.trim()}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText([title, id, value].join("\n"));
            say("Copied with question details");
          } catch {
            say("Select and copy your note manually");
          }
        }}
      >
        Copy with question
      </button>{" "}
      <span role="status">{msg}</span>
    </details>
  );
}
