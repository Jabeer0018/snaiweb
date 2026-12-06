import { Suspense } from "react";
import {
  getAllContestChallenges,
  getAllMockExams,
  getAllPlaygroundProblems,
  getAllTheoryQuizzes,
} from "@/lib/content";
import { PlaygroundClient } from "@/components/PlaygroundClient";

export const metadata = {
  title: "Playground — CLI Contests, Coding Challenges & Mock Tests",
  description:
    "Curated CLI & Git contest challenges with interactive manual reader, 30 quality-focused coding challenges, theory quizzes, 8 interactive visualizers, and 10 full-length mock examinations.",
};

export default function PlaygroundPage() {
  const contestChallenges = getAllContestChallenges();
  const problems = getAllPlaygroundProblems();
  const quizzes = getAllTheoryQuizzes();
  const mockExams = getAllMockExams();

  return (
    <div className="space-y-8">
      <header className="space-y-3 border-b border-border pb-7">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-subtle">
          Practice &amp; Assessment Hub · {contestChallenges.length} CLI Contests ·{" "}
          {problems.length} Coding Challenges · {mockExams.length} Mock Tests
        </p>
        <h1 className="text-3xl font-semibold tracking-[-0.035em] text-foreground sm:text-5xl">
          Practice &amp; Assessment Playground
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-muted sm:text-base">
          Train independent CLI problem-solving with Linux manuals (<code>man</code>),
          solve curated Bash &amp; Git challenges, inspect live system visualizers,
          and sit full-length mock examinations inside an isolated sandbox.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="rounded-2xl border border-border bg-elevated p-8 text-sm text-muted">
            Loading playground workspace...
          </div>
        }
      >
        <PlaygroundClient
          contestChallenges={contestChallenges}
          problems={problems}
          quizzes={quizzes}
          mockExams={mockExams}
        />
      </Suspense>
    </div>
  );
}
