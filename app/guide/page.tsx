import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
export const metadata = { title: "Student guide" };
const steps = [
  [
    "01",
    "Learn one idea",
    "Learn",
    "/notes",
    "Give yourself 5 minutes. Pick one lesson and predict the answer to a question before reading. For a first CLI session, ask yourself how to count the lines in a file. Close the lesson and explain the idea aloud.",
  ],
  [
    "02",
    "Run your first script",
    "Playground",
    "/playground",
    "Spend 10 minutes in Command Discovery. Open The lab inventory in Learning mode. Type man wc or help wc in the editor and click Run. Linux runs Bash in an offline virtual machine. The first run needs a download. Select Course to preview the narrower set of commands supported by Submit. Search Output for the line-counting option. Press q to return to the editor. Replace the lookup with your command. Edit Input to try a new file, check Error for diagnostics and open Test Cases for feedback. Submit always checks the original data. If you see a filename beside the number, compare reading a file by name with reading from standard input.",
  ],
  [
    "03",
    "Test your understanding",
    "Quizzes",
    "/mcqs",
    "Spend 5 minutes answering without notes in Practice mode. When you miss one, explain why your choice was wrong. Return to Revision tomorrow and try again. Before an exam, use Exam prep to build a timed test.",
  ],
] as const;
export default function Guide() {
  return (
    <main className="mx-auto max-w-3xl space-y-7 px-4 py-10">
      <header className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted">
          Student guide · First session
        </p>
        <h1 className="text-4xl font-semibold tracking-tight">
          Make your first 20 minutes count
        </h1>
        <p className="text-muted">
          Read one lesson, run a command and check what you remember.
        </p>
      </header>
      <nav className="study-switch" aria-label="Choose a study path">
        <Link href="/notes">Start from zero</Link>
        <Link href="/playground?tab=discovery">Practise commands</Link>
        <Link href="/?plan=exam#session-plan">Exam tomorrow</Link>
      </nav>
      <ol className="divide-y divide-border">
        {steps.map(([n, title, label, url, body]) => (
          <li key={n} className="flex gap-4 py-6">
            <span aria-hidden className="font-mono text-sm text-muted pt-1">
              {n}
            </span>
            <div className="space-y-3">
              <h2 className="text-xl font-semibold">{title}</h2>
              <p className="leading-7 text-muted">{body}</p>
              <Link
                className="inline-flex items-center gap-1 font-semibold underline underline-offset-4"
                href={url}
              >
                {label}
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </li>
        ))}
      </ol>
      <details className="border-b border-border pb-5">
        <summary className="cursor-pointer font-semibold">
          Where is my progress saved?
        </summary>
        <p className="mt-3 text-muted">
          Progress and bookmarks stay in this browser. Use the same browser and
          address when you return. On a shared computer, use your own browser
          profile. You can download an encrypted backup from Settings.
        </p>
      </details>
      <Link href="/revision" className="block font-semibold underline">
        Review missed questions →
      </Link>
    </main>
  );
}
