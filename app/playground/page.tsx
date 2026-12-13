import { ArrowUpRight } from "lucide-react";
import "@/styles/discovery.css";
import { Suspense } from "react";
import {
  getAllContestChallenges,
  getExamSummaries,
  getAllPlaygroundProblems,
  getAllTheoryQuizzes,
} from "@/lib/content";
import { PlaygroundClient } from "@/components/PlaygroundClient";

export const metadata = {
  title: "Playground — Command Discovery, Challenges & Mock Tests",
  description:
    "30 command discovery exercises and 15 classic CLI labs with interactive manuals, 30 quality-focused coding challenges, theory quizzes, 9 interactive visualizers, and 10 full-length mock examinations.",
};

export default function PlaygroundPage() {
  const contestChallenges = getAllContestChallenges();
  const problems = getAllPlaygroundProblems();
  const quizzes = getAllTheoryQuizzes();
  const mockExams = getExamSummaries();

  return (
    <div className="lab-shell space-y-5">
      <header className="play-head">
        <div>
          <p className="folio-label">03 &nbsp; / &nbsp; Practice studio</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Playground
          </h1>
        </div>
        <div className="play-links">
          <a href="/practice">
            Build an exam <ArrowUpRight size={15} />
          </a>
          <a
            href="/revision"
            className="rounded-full border border-border px-4 py-2 text-sm font-medium hover:bg-surface"
          >
            Revision plan <ArrowUpRight size={15} />
          </a>
        </div>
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
