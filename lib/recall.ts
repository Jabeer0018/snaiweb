export type Recall = { due: number; streak: number };
const key = "snai_recall_v1";
const intervals = [1, 3, 7, 14, 30];
export function schedule(
  previous: Recall | undefined,
  correct: boolean,
  now: number,
): Recall {
  if (!correct) return { due: now, streak: 0 };
  if (previous && previous.due > now) return previous;
  const streak = Math.min(intervals.length, (previous?.streak ?? 0) + 1);
  return { streak, due: now + intervals[streak - 1] * 86400000 };
}
export function readRecall(): Record<string, Recall> {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "{}") ?? {};
  } catch {
    return {};
  }
}
export function recordRecall(id: string, correct: boolean) {
  try {
    const all = readRecall();
    all[id] = schedule(all[id], correct, Date.now());
    localStorage.setItem(key, JSON.stringify(all));
    window.dispatchEvent(new Event("snai-recall"));
  } catch {
    /* Checking answers still works without storage. */
  }
}
