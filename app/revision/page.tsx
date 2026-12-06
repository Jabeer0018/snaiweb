import { getAllRevisionEntries } from "@/lib/content";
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
      <header className="space-y-3 border-b border-border pb-8">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-subtle">
          Exam Preparation · Cheat Sheets &amp; Summaries
        </p>
        <h1 className="text-3xl font-semibold tracking-[-0.035em] text-foreground sm:text-5xl">
          Quick Revision
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          Concise definitions, key concepts, command cheat sheets, concept
          comparisons, and topic summaries derived strictly from the supplied
          course materials.
        </p>
      </header>

      <RevisionExplorer entries={entries} />
    </div>
  );
}
