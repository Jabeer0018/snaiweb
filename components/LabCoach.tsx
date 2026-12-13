import Link from "next/link";
import type { CheckResult } from "@/lib/sandbox-engine";

const concepts = {
  git: [
    "Git workflow",
    "09-git-github",
    "git",
    "Check the current branch and the staged files before each commit. Switch back to the target branch before merging.",
  ],
  access: [
    "File permissions",
    "06-os-filesystem",
    "permissions",
    "Read the three permission digits as owner, group and others. Each digit combines read (4), write (2) and execute (1). Removing an entry requires write access to its parent directory.",
  ],
  filter: [
    "Filtering and counts",
    "03-terminal-cli",
    "files",
    "Inspect the source first. Print your pipeline before redirecting it. Preserve original line numbers by numbering the first filter. Compute counts from the filtered file.",
  ],
  paths: [
    "Files and paths",
    "03-terminal-cli",
    "files",
    "Use pwd to check where you are, then ls -la to inspect the parent folder. A relative path starts in your current folder. Create missing directories before writing.",
  ],
  output: [
    "Output and redirection",
    "03-terminal-cli",
    "files",
    "Inspect the output with cat. A single > replaces the contents, while >> appends a line. Check spelling, case, line order and extra output.",
  ],
  archive: [
    "Working with archives",
    "03-terminal-cli",
    "files",
    "Check which files must remain. gzip normally replaces its input. Use the keep option when both files are required, then list the directory again.",
  ],
};
export function LabCoach({
  checks,
  retry,
  changed = false,
}: {
  checks: CheckResult[];
  retry: () => void;
  changed?: boolean;
}) {
  const fail = checks.find((c) => !c.passed);
  if (!fail) return null;
  const why = fail.label + " " + (fail.detail ?? "");
  const [topic, slug, lab, tip] =
    concepts[
      /git|branch|commit|push|merge|origin/i.test(why)
        ? "git"
        : /permission|chmod|mode|[4567][0-7]{2}\b|read.only/i.test(why)
          ? "access"
          : /gzip|compress|\.gz/i.test(why)
            ? "archive"
            : /filter|grep|count|sort|match|line number/i.test(why) || changed
              ? "filter"
              : /missing|directory|folder|does not exist|no such file/i.test(
                    why,
                  )
                ? "paths"
                : "output"
    ];
  return (
    <section
      role="status"
      className="mb-4 space-y-2 rounded-xl border border-border bg-surface p-4 font-sans text-sm leading-relaxed"
    >
      <p className="font-mono text-xs font-semibold text-muted">
        {changed ? "Dataset changed" : "Next step"} · {topic}
      </p>
      <h3 className="font-semibold">{fail.label}</h3>
      {fail.detail && <p className="break-words">{fail.detail}</p>}
      <p className="text-muted">
        {changed
          ? "Your first example works. Check for fixed answers or assumptions about the number and order of rows. "
          : ""}
        {tip}
      </p>
      <div className="flex flex-wrap items-center gap-4 pt-1 font-medium">
        <button
          type="button"
          onClick={retry}
          className="rounded-lg bg-foreground px-3 py-2 text-background"
        >
          Try again
        </button>
        <Link href={"/notes/" + slug} target="_blank" className="underline">
          Review notes ↗
        </Link>
        <Link
          href={"/playground?tab=visualizers&lab=" + lab}
          target="_blank"
          className="underline"
        >
          Explore concept ↗
        </Link>
      </div>
    </section>
  );
}
