import type { MockQuestion } from "./types";
function normalizeTypedAnswer(val: string): string {
  return val.trim().replace(/\s+/g, " ").toLowerCase();
}

export function evaluateQuestion(
  q: MockQuestion,
  rawAnswer: string | undefined
): boolean {
  if (rawAnswer === undefined || rawAnswer.trim() === "") return false;
  if (q.type === "mcq" || q.type === "case-study-mcq") {
    return Number(rawAnswer) === Number(q.correctAnswer);
  }
  if (q.type === "numerical") {
    const norm = normalizeTypedAnswer(rawAnswer);
    const accepted = (q.acceptedAnswers || [String(q.correctAnswer)]).map(
      normalizeTypedAnswer
    );
    return accepted.includes(norm);
  }
  if (q.type === "matching") {
    return rawAnswer === String(q.correctAnswer);
  }
  return false;
}


export function gradeAttempt(questions: MockQuestion[], answers: Record<number,string>, subset?: number[]) {
  const items = subset ? questions.filter(q => subset.includes(q.number)) : questions;
  const maxPoints = items.reduce((n,q) => n + q.points, 0);
  let score = 0, correctCount = 0, incorrectCount = 0, unattemptedCount = 0;
  const outcomes = items.map(q => {
    const answer = answers[q.number];
    const correct = evaluateQuestion(q, answer);
    if (!answer?.trim()) unattemptedCount++;
    else if (correct) { correctCount++; score += q.points; }
    else incorrectCount++;
    return { id:q.id, title:q.noteRef.title, href:q.noteRef.href, correct, attempted:!!answer?.trim() };
  });
  return { score, maxPoints, correctCount, incorrectCount, unattemptedCount,
    percentage:maxPoints ? Math.round(score * 100 / maxPoints) : 0, outcomes };
}
