import { getAllCommands } from "@/lib/content";
import { CommandExplorer } from "@/components/CommandExplorer";

export const metadata = {
  title: "Command Library",
  description:
    "Searchable command reference with syntax, parameters, practical examples, expected output, and common mistakes.",
};

export default function CommandsPage() {
  const commands = getAllCommands();

  return (
    <div className="space-y-10">
      <header className="space-y-3 border-b border-border pb-8">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-subtle">
          Developer Reference · {commands.length} Verified Commands
        </p>
        <h1 className="text-3xl font-semibold tracking-[-0.035em] text-foreground sm:text-5xl">
          Command Library
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          Search by command name, flag, purpose, category, or module. Inspect
          syntax, before-and-after states, common mistakes, and manual references.
        </p>
      </header>

      <CommandExplorer commands={commands} />
    </div>
  );
}
