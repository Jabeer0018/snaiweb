import coding from "@/content/playground/challenges-100.json";
import classic from "@/content/playground/contest-challenges.json";
import {
  executeScript,
  type FsNode,
  type PlaygroundProblem,
  type ContestChallenge,
} from "@/lib/sandbox-engine";
import { generateChallengeInstance } from "@/lib/contest-datasets";
import { names } from "./manual";
const challenges = coding as unknown as PlaygroundProblem[],
  contests = classic as unknown as ContestChallenge[];
function files(
  tree: Record<string, FsNode>,
  prefix = "",
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(tree)) {
    if (v.type === "file") out[prefix + k] = v.content || "";
    else Object.assign(out, files(v.children || {}, prefix + k + "/"));
  }
  return out;
}
export const extras = [...challenges, ...contests].map((p) => {
  const c = "scenario" in p;
  const base = c ? generateChallengeInstance(p, 101) : p;
  const meta: Record<string, { dir: boolean; perm: number }> = {};
  function walk(tree: Record<string, FsNode>, pre = "") {
    for (const [k, v] of Object.entries(tree)) {
      meta[pre + k] = { dir: v.type === "dir", perm: v.perm };
      if (v.children) walk(v.children, pre + k + "/");
    }
  }
  walk(base.initialFs);
  const level = c
    ? "ABCD".indexOf(p.level) + 1
    : ["Easy", "Medium", "Hard"].indexOf(p.difficulty) + 1;
  return {
    meta,
    git: c ? undefined : p.initialGit,
    id: p.id,
    title: p.title,
    level,
    minutes: c ? p.estimatedMinutes : level * 8,
    brief: c
      ? [p.scenario, ...(p.requirements || []), ...p.restrictions].join("\n")
      : [p.description, ...p.preExistingNotes, ...p.actions].join("\n"),
    hint: c ? p.hints.level1 : p.hint,
    solution: c ? p.workedSolution.commands : p.solution,
    why: c ? p.workedSolution.reasoning : p.hint,
    normal: c ? "contest" : "coding",
    target: "Workspace",
    commands: c
      ? p.documentationSupport
          .map((x) => x.split(" ")[1])
          .filter((x) => names.includes(x))
      : [],
    cases: [
      {
        files: files(base.initialFs),
        expected: c
          ? p.expectedFinalState
          : p.checks.map((x) => x.label).join("\n"),
      },
    ],
    tree: c ? "" : p.directoryTree,
    cwd: "/" + (base.initialCwd || []).join("/"),
  };
});
export function simulate(
  id: string,
  code: string,
  custom?: Record<string, string>,
) {
  const c = contests.find((x) => x.id === id),
    p = challenges.find((x) => x.id === id);
  const results = (c && !custom ? [101, 202, 303] : [101]).map((seed) => {
    const base = structuredClone(c ? generateChallengeInstance(c, seed) : p!);
    if (custom)
      for (const [name, text] of Object.entries(custom)) {
        const path = name.split("/");
        let tree = base.initialFs;
        for (const part of path.slice(0, -1)) tree = tree[part].children!;
        tree[path[path.length - 1]].content = text;
      }
    return executeScript(base, code);
  });
  const r = results[0],
    legacyPassed = results.every((x) => x.allPassed);
  const parts: [number, boolean, string, string][] = r.checks.map((x) => [
    0,
    x.passed,
    x.label,
    x.detail || "Review the required state.",
  ]);
  results
    .slice(1)
    .forEach((x, i) =>
      parts.push([
        0,
        x.allPassed,
        "Unseen input " + (i ? "B" : "A"),
        "Check the script with different file contents.",
      ]),
    );
  const passed = parts.filter((a) => a[1]).length;
  return {
    parts,
    score: legacyPassed
      ? 10
      : Math.min(9, Math.floor((10 * passed) / Math.max(parts.length, 1))),
    hidden: results.slice(1).filter((x) => x.allPassed).length,
    actual: null,
    stdout: r.stdout.join("\n"),
    error: r.stderr.join("\n"),
    used: [],
  };
}
