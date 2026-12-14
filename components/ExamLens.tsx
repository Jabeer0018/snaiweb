import Link from "next/link";
const prompts = [
  [
    "Recall",
    "How can you tell whether you understand a command?",
    "Predict its effect on fresh input, run it and explain any difference. Recognising a worked answer can hide gaps.",
  ],
  [
    "Programmability",
    "Can two devices use the same inputs and still perform different tasks?",
    "Yes. Instructions determine how a programmable machine transforms input. Listing its ports alone misses the role of software.",
  ],
  [
    "Memory",
    "Why can more RAM improve performance without changing CPU speed?",
    "A larger working set can stay in memory. Fewer slow storage accesses can reduce waiting time. RAM capacity and clock rate measure different things.",
  ],
  [
    "Pipes",
    "Why can a command display an error even when you redirect its output?",
    "The > operator redirects standard output. Errors normally use a separate stream. Check both before concluding that a file is empty because a command found nothing.",
  ],
  [
    "Interfaces",
    "What stays the same when a GUI and a CLI both rename a file?",
    "The interface changes how you express the request. Both depend on operating system services and permissions.",
  ],
  [
    "Processes",
    "Two people run the same program. Must they share a process ID?",
    "Each running instance can be a separate process with its own ID and state. A program file is the stored set of instructions.",
  ],
  [
    "Directories",
    "Can someone read a file if a parent directory denies traversal?",
    "File read permission alone is insufficient. Check search permission on each parent directory as well.",
  ],
  [
    "Execution",
    "Why can a program start successfully and fail later?",
    "Some failures depend on runtime data. A divisor can become zero only after input arrives, even when the syntax is valid.",
  ],
  [
    "Encoding",
    "Why is the largest unsigned 8-bit number 255?",
    "Eight bits allow 256 patterns. One represents zero, so the largest value is 255. Count patterns separately from the maximum value.",
  ],
  [
    "Git",
    "You stage a file, edit it again and commit. Which version is recorded?",
    "A normal git commit records the staged snapshot. The later edit remains in the working tree unless you stage it too.",
  ],
  [
    "Collaboration",
    "Why can a teammate miss a commit you just created?",
    "Commits start in your local repository. Push the correct branch and have the teammate fetch it. Opening a pull request is a separate review step.",
  ],
  [
    "Networks",
    "A domain resolves but the page fails. What have you ruled out?",
    "Name resolution returned an address. That alone does not establish that the service is reachable or can respond.",
  ],
  [
    "Logs",
    "Does a failure immediately after a release prove the release caused it?",
    "Timing gives a lead. Compare versions, errors and successful requests before attributing the cause.",
  ],
  [
    "Manuals",
    "What do square brackets mean in a command synopsis?",
    "They usually mark an optional argument. Check the option description and try it on a small sample before using real data.",
  ],
  [
    "AI",
    "Does a high training score guarantee useful predictions?",
    "A model can memorise training examples. Evaluate on representative unseen data to test generalisation.",
  ],
  [
    "Reading research",
    "What makes a benchmark gain convincing?",
    "Check the baseline, evaluation split and metric. Scores across different tests cannot establish the size of an improvement.",
  ],
  [
    "Model comparisons",
    "What should you hold fixed when comparing two methods?",
    "Use the same task, data split and scoring rule. A change in preprocessing can otherwise explain a gain.",
  ],
  [
    "Decoding",
    "Does a higher temperature add knowledge?",
    "Temperature changes how concentrated the next-token probabilities are. It changes sampling behaviour without retraining the model.",
  ],
  [
    "Attention",
    "Why can the same word acquire different representations?",
    "Attention combines information from surrounding tokens. Compare the word bank beside river and beside savings.",
  ],
  [
    "Evaluation",
    "Can a fluent model with low perplexity still give a wrong answer?",
    "Yes. Predicting likely text and verifying facts are different tasks. Check factual claims against evidence.",
  ],
  [
    "Learning",
    "Why keep test examples out of training and tuning?",
    "Repeatedly choosing settings based on test results leaks information into the decision. Tune on validation data and evaluate once on a held-out test set.",
  ],
];
export function ExamLens({ slug }: { slug: string }) {
  const n = Number(slug.slice(0, 2)),
    p = prompts[n];
  if (!p) return null;
  return (
    <section className="study-card space-y-3">
      <p className="study-eyebrow">Exam checkpoint · {p[0]}</p>
      <h2 className="text-xl font-semibold">{p[1]}</h2>
      <p>
        Close your notes. Give a reason and an example before checking your
        answer.
      </p>
      <details>
        <summary className="cursor-pointer font-semibold">
          Check your reasoning
        </summary>
        <p className="mt-3 leading-7">{p[2]}</p>
      </details>
      {n > 0 && (
        <Link
          className="study-link"
          href={"/practice?topic=C" + slug.slice(0, 2) + "&count=5&minutes=5"}
        >
          Practise this module · 5 min →
        </Link>
      )}
    </section>
  );
}
