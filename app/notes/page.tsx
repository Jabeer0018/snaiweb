import { BookOpen } from "lucide-react";
import { getAllModules } from "@/lib/content";
import { CurriculumExplorer } from "@/components/CurriculumExplorer";
import { EmptyState } from "@/components/EmptyState";

export const metadata = {
  title: "Learn — Curriculum Explorer",
  description: "Explore all SNAI Course modules, learning paths, and detailed lessons.",
};

export default function NotesIndexPage() {
  const modules = getAllModules();

  return (
    <div className="space-y-10">
      <header className="space-y-3 border-b border-border pb-8">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-subtle">
          Curriculum Explorer
        </p>
        <h1 className="text-3xl font-semibold tracking-[-0.035em] text-foreground sm:text-5xl">
          Explore the course.
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          Understand computing, one concept at a time. Select any module below to
          view its overview, contextual lessons, and interactive checks.
        </p>
      </header>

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
