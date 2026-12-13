import modules from "@/content/module-links.json";
import series from "@/content/ai-lessons.json";
import type { TheoryMcq } from "./types";
export type Evidence = {
  id: string;
  topic: string;
  source: string;
  question: string;
  answer: string;
  expected: string;
  why: string;
  href: string;
  retry: string;
  correct: boolean;
  assisted?: boolean;
};
export type HistoryItem = Evidence & {
  first?: boolean;
  firstAnswer?: string;
  last: number;
  count: number;
  due: number;
  streak: number;
  missed: boolean;
  category?: string;
  lastIndependent?: boolean;
  wrongAnswer?: string;
};
export type HistoryMap = Record<string, HistoryItem>;
export const logKey = "snai_evidence_v1";
export function get<T>(key: string, def: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") ?? def;
  } catch {
    return def;
  }
}
export function put(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event("snai-study"));
    return true;
  } catch {
    window.dispatchEvent(new Event("snai-full"));
    return false;
  }
}
export function historyMap() {
  return get<HistoryMap>(logKey, {});
}
export function recordBatch(list: Evidence[]) {
  if (!list.length) return;
  const all = historyMap(),
    now = Date.now();
  for (const x of list) {
    const old = all[x.id],
      pass = x.correct && !x.assisted;
    const streak = !x.correct
      ? 0
      : !pass || old?.due > now
        ? old?.streak || 0
        : Math.min(5, (old?.streak || 0) + 1);
    const due = !x.correct
      ? now
      : !pass
        ? old?.due || now
        : old?.due > now
          ? old.due
          : now + [1, 3, 7, 14, 30][streak - 1] * 86400000;
    all[x.id] = {
      ...old,
      ...x,
      first: old?.first ?? (x.assisted ? undefined : x.correct),
      firstAnswer: old?.firstAnswer ?? (x.assisted ? undefined : x.answer),
      lastIndependent: x.assisted ? old?.lastIndependent : x.correct,
      wrongAnswer: x.correct ? old?.wrongAnswer : x.answer,
      last: now,
      count: (old?.count || 0) + 1,
      due,
      streak,
      missed: !x.correct || !!old?.missed,
    };
  }
  put(logKey, all);
}
export function moduleUrl(code: string) {
  return (modules as Record<string, string>)[code] || "/notes";
}
export function theory(q: TheoryMcq, n: number, assisted = false): Evidence {
  const quiz = q.id.split("-q").shift()!,
    l = series.find((x) => x.quiz === quiz);
  return {
    id: q.id,
    topic: q.module,
    source: assisted ? "Learning" : "Practice",
    question: q.question,
    answer: q.options[n],
    expected: q.options[q.correctIndex],
    why: q.explanation,
    href: l?.href || moduleUrl(q.module),
    retry: "/practice?item=" + encodeURIComponent(q.id),
    correct: q.correctIndex === n,
    assisted,
  };
}
