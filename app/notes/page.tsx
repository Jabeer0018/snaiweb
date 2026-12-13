import { Folio } from "@/components/Folio";
import Link from "next/link";
import series from "@/content/ai-lessons.json";
import { BookOpen } from "lucide-react";
import { getAllModules } from "@/lib/content";
import { CurriculumExplorer } from "@/components/CurriculumExplorer";
import { EmptyState } from "@/components/EmptyState";

export const metadata = {
  title: "Learn — Curriculum Explorer",
  description:
    "Explore all SNAI Course modules, learning paths, and detailed lessons.",
};

export default function NotesIndexPage() {
  const modules = getAllModules();

  return (
    <div className="space-y-10">
      <header className="folio space-y-3 border-b border-border pb-8">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-subtle">
          Curriculum Explorer
        </p>
        <h1 className="text-3xl font-semibold tracking-[-0.035em] text-foreground sm:text-5xl">
          Explore the course.
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          Choose a module, read a lesson and test yourself with a short quiz.
        </p>
        <Folio index={1} />
      </header>

      <section className="lesson-series rounded-2xl border border-border overflow-hidden">
        <div className="bg-surface p-5">
          <p className="font-mono text-xs text-muted">
            C18 – C20 · NEW LESSONS
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">
            How AI learns and predicts
          </h2>
          <p className="mt-2 text-sm text-muted">
            Five worked lessons · 50 quiz questions · 15 recall checks
          </p>
        </div>
        {series.map((x, i) => (
          <div
            key={x.slug}
            className="flex items-center gap-3 border-t border-border p-4 sm:px-6"
          >
            <span className="text-muted font-mono text-xs">0{i + 1}</span>
            <Link
              href={x.href}
              className="flex-1 text-sm font-semibold hover:underline sm:text-base"
            >
              {x.title}
            </Link>
            <Link
              href={"/playground?tab=quizzes&quiz=" + x.quiz}
              aria-label={"Quiz on " + x.title}
              className="text-sm rounded-lg border border-border px-3 py-2 hover:bg-surface"
            >
              Quiz →
            </Link>
          </div>
        ))}
      </section>
      {modules.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No course notes available yet"
          description="Course modules and lecture topics will appear here."
        />
      ) : (
        <CurriculumExplorer modules={modules} />
      )}
    </div>
  );
}
