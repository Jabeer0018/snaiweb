import {Folio} from "@/components/Folio";
import { Suspense } from "react";
import { getAllTheoryQuizzes } from "@/lib/content";
import { QuizExplorer } from "@/components/QuizExplorer";

export const metadata = {
  title: "Theory Quizzes",
  description:
    "15 interactive theory quizzes with 210 questions covering all SNAI Course modules.",
};

export default function McqsPage() {
  const quizzes = getAllTheoryQuizzes();

  return (
    <div className="space-y-6">
      <header className="folio space-y-2 border-b border-border pb-5">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Theory Quizzes
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          {quizzes.length} topic quizzes from Easy to Hard with instant explanations and score tracking.
        </p>
      <Folio index={3}/></header>

      <Suspense fallback={<p>Loading quizzes…</p>}><QuizExplorer quizzes={quizzes} /></Suspense>
    </div>
  );
}
