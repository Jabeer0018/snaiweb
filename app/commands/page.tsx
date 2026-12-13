import { Folio } from "@/components/Folio";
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
      <header className="folio space-y-3 border-b border-border pb-8">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-subtle">
          Developer Reference · {commands.length} Verified Commands
        </p>
        <h1 className="text-3xl font-semibold tracking-[-0.035em] text-foreground sm:text-5xl">
          Command Library
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          Find a command or flag, check its syntax and try it in a temporary
          terminal.
        </p>
        <Folio index={2} />
      </header>

      <CommandExplorer commands={commands} />
    </div>
  );
}
