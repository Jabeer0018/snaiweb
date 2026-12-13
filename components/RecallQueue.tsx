"use client";
import { useState, useEffect } from "react";
import { readRecall, type Recall } from "@/lib/recall";
import {
  LessonKnowledgeChecks,
  type KnowledgeCheckQuestion,
} from "./LessonKnowledgeChecks";

export function RecallQueue({ bank }: { bank: Record<string, string> }) {
  const [records, setRecords] = useState<Record<string, Recall>>({});
  const [question, setQuestion] = useState<KnowledgeCheckQuestion | null>(null);
  const [status, setStatus] = useState("");
  const [now, setNow] = useState(0);
  useEffect(() => {
    const refresh = () => {
      setNow(Date.now());
      setRecords(readRecall());
    };
    refresh();
    const tick = setInterval(refresh, 60000);
    window.addEventListener("snai-recall", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      clearInterval(tick);
      window.removeEventListener("snai-recall", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  const tracked = Object.keys(records)
    .filter((id) => bank[id] && Number.isFinite(records[id]?.due))
    .sort((a, b) => records[a].due - records[b].due);
  if (!tracked.length) return null;
  const due = tracked.filter((id) => records[id].due <= now);
  async function review() {
    const next = due.find((id) => id !== question?.id) ?? due[0];
    if (!next) return;
    setStatus("Loading…");
    setQuestion(null);
    try {
      const response = await fetch("/api/practice/" + bank[next]);
      const q = (await response.json()).questions.find(
        (item: KnowledgeCheckQuestion) => item.id === next,
      );
      if (!q) throw Error();
      setQuestion(q);
      setStatus("");
    } catch {
      setStatus("Could not load the exercise. Try again.");
    }
  }
  return (
    <section className="space-y-4 rounded-2xl border border-border p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">
            {due.length ? due.length + " due for review" : "Review complete"}
          </h2>
          <p className="text-sm text-muted">
            {tracked.length} lesson checks tracked ·{" "}
            {due.length
              ? "Missed questions return first."
              : "Next review " +
                new Date(records[tracked[0]].due).toLocaleDateString()}
          </p>
        </div>
        {due.length > 0 && (
          <button
            disabled={status === "Loading…"}
            type="button"
            onClick={review}
            className="rounded-full bg-foreground px-4 py-2 text-sm text-background"
          >
            {question ? "Continue review" : "Start review"}
          </button>
        )}
      </div>
      {status && <p role="status">{status}</p>}
      {question && (
        <LessonKnowledgeChecks
          questions={[question]}
          title="Recall from memory"
        />
      )}
    </section>
  );
}
