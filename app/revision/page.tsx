import { Folio } from "@/components/Folio";
import StudyDashboard from "@/components/StudyDashboard";
import { RecallQueue } from "@/components/RecallQueue";
import { StudyPlan } from "@/components/StudyPlan";
import {
  getAllRevisionEntries,
  getAllModules,
  getModuleKnowledgeChecks,
} from "@/lib/content";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { RevisionExplorer } from "@/components/RevisionExplorer";

export const metadata = {
  title: "Quick Revision",
  description:
    "Exam-oriented revision summaries, definitions, cheat sheets, and concept comparisons derived from course material.",
};

export default function RevisionPage() {
  const entries = getAllRevisionEntries().map((entry) => ({
    ...entry,
    renderedContent: <MarkdownRenderer content={entry.content} />,
  }));

  return (
    <div className="space-y-10">
      <header className="folio space-y-3 border-b border-border pb-8">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-subtle">
          Exam Preparation · Cheat Sheets &amp; Summaries
        </p>
        <h1 className="text-3xl font-semibold tracking-[-0.035em] text-foreground sm:text-5xl">
          Quick Revision
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          Start with the questions you missed, then plan your next study
          session.
        </p>
        <Folio index={4} />
      </header>

      <StudyDashboard />
      <RecallQueue
        bank={Object.fromEntries(
          getAllModules().flatMap((m) =>
            getModuleKnowledgeChecks(m.slug).map((q) => [q.id, m.slug]),
          ),
        )}
      />
      <StudyPlan
        titles={Object.fromEntries(
          getAllModules().map((m) => [m.slug, m.title]),
        )}
      />
      <RevisionExplorer entries={entries} />
    </div>
  );
}
