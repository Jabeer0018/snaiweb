import { MAN_PAGES } from "./man-pages";

export interface FsNode {
  type: "file" | "dir";
  perm: number; // e.g. 755, 644, 555, 444, 600, 000
  content?: string;
  children?: Record<string, FsNode>;
  owner?: string;
}

export interface GitCommit {
  id: string;
  message: string;
  branch: string;
  files: string[];
  snapshot?: Record<string, string>;
  mergedFrom?: string;
}

export interface GitState {
  initialized: boolean;
  branch: string;
  branches: string[];
  staged: string[];
  index?: Record<string, string>;
  trees?: Record<string, Record<string, string>>;
  forkPoints?: Record<string, Record<string, string>>;
  pushedHeads?: Record<string, string>;
  pulled?: boolean;
  commits: GitCommit[];
  remotes: Record<string, string>;
  pushedBranches: string[];
}

export interface SandboxState {
  root: FsNode;
  cwd: string[];
  git: GitState;
}

export type ChallengeCheck =
  | { type: "fileExists"; path: string; label: string }
  | { type: "dirExists"; path: string; label: string }
  | { type: "notExists"; path: string; label: string }
  | { type: "fileEquals"; path: string; expected: string; label: string }
  | {
      type: "countOutput";
      path: string;
      count: number;
      source: string;
      label: string;
    }
  | { type: "fileContains"; path: string; expected: string; label: string }
  | { type: "fileNotContains"; path: string; forbidden: string; label: string }
  | {
      type: "fileLineCount";
      path: string;
      expectedCount: number;
      label: string;
    }
  | {
      type: "fileSorted";
      path: string;
      reverse?: boolean;
      numeric?: boolean;
      label: string;
    }
  | { type: "permEquals"; path: string; perm: number; label: string }
  | { type: "gitPulled"; label: string }
  | {
      type: "gitWork";
      branch: string;
      expected: Record<string, string>;
      baseline?: Record<string, string>;
      label: string;
    }
  | { type: "gitInitialized"; label: string }
  | { type: "gitBranch"; branch: string; label: string }
  | { type: "gitMinCommits"; count: number; label: string }
  | { type: "gitHasCommit"; messageSubstr: string; label: string }
  | { type: "gitRemote"; name: string; url: string; label: string }
  | { type: "gitPushed"; branch: string; label: string }
  | { type: "stdoutEquals"; expected: string; label: string }
  | { type: "stdoutContains"; expected: string; label: string };

export interface PlaygroundProblem {
  id: string;
  number: number;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  tags: string[];
  description: string;
  directoryTree: string;
  preExistingNotes: string[];
  actions: string[];
  hint: string;
  solution: string;
  initialFs: Record<string, FsNode>;
  initialCwd?: string[];
  initialGit?: Partial<GitState>;
  checks: ChallengeCheck[];
}

export interface CheckResult {
  label: string;
  passed: boolean;
  detail?: string;
}

export interface ExecutionResult {
  stdout: string[];
  stderr: string[];
  state: SandboxState;
  checks: CheckResult[];
  allPassed: boolean;
}

export type ContestLevel = "A" | "B" | "C" | "D";

export interface ContestChallenge {
  id: string;
  number: number;
  level: ContestLevel;
  levelLabel: string;
  title: string;
  difficulty: "Foundational" | "Intermediate" | "Advanced" | "Mock Contest";
  estimatedMinutes: number;
  skills: string[];
  prerequisites: { title: string; href: string }[];
  scenario: string;
  requirements?: string[];
  initialCwdLabel: string;
  initialCwd: string[];
  inputVariability: string;
  restrictions: string[];
  expectedFinalState: string;
  documentationSupport: string[];
  evaluationCriteria: string[];
  datasetTemplate: string;
  hints: {
    level1: string;
    level2: string;
    level3: string;
  };
  workedSolution: {
    commands: string;
    reasoning: string;
    alternativeApproaches: string;
    commonMistakes: string;
  };
  lessonLinks: { title: string; href: string }[];
}

export interface HiddenSeedResult {
  seed: number;
  allPassed: boolean;
  checks: CheckResult[];
  stderr: string[];
}

export function permToString(node: FsNode): string {
  const prefix = node.type === "dir" ? "d" : "-";
  const digits = String(node.perm).padStart(3, "0");
  const mapDigit = (d: string) => {
    const n = Number(d);
    return `${n & 4 ? "r" : "-"}${n & 2 ? "w" : "-"}${n & 1 ? "x" : "-"}`;
  };
  return `${prefix}${mapDigit(digits[0])}${mapDigit(digits[1])}${mapDigit(digits[2])}`;
}

function canRead(node: FsNode): boolean {
  return Boolean(Math.floor(node.perm / 100) & 4);
}

function canWrite(node: FsNode): boolean {
  return Boolean(Math.floor(node.perm / 100) & 2);
}

function canExec(node: FsNode): boolean {
  return Boolean(Math.floor(node.perm / 100) & 1);
}

export function resolveParts(cwd: string[], rawPath: string): string[] {
  const clean = rawPath.replace(/\/+$/, "");
  if (clean === "" || clean === "/") return [];
  const base = clean.startsWith("/") ? [] : [...cwd];
  for (const part of clean.split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") {
      if (base.length > 0) base.pop();
    } else {
      base.push(part);
    }
  }
  return base;
}

export function getNode(root: FsNode, parts: string[]): FsNode | null {
  let curr: FsNode = root;
  for (const p of parts) {
    if (curr.type !== "dir" || !curr.children || !curr.children[p]) return null;
    curr = curr.children[p];
  }
  return curr;
}

function getParentAndName(
  root: FsNode,
  parts: string[],
): { parent: FsNode | null; name: string } {
  if (parts.length === 0) return { parent: null, name: "" };
  const name = parts[parts.length - 1];
  const parent = getNode(root, parts.slice(0, -1));
  return { parent, name };
}

function expandBraces(arg: string): string[] {
  const m = /^(.*)\{(\d+)\.\.(\d+)\}(.*)$/.exec(arg);
  if (!m) return [arg];
  const [, pre, startStr, endStr, post] = m;
  const start = Number(startStr);
  const end = Number(endStr);
  if (Math.abs(end - start) > 2000) return [arg];
  const out: string[] = [];
  const step = start <= end ? 1 : -1;
  for (let i = start; step > 0 ? i <= end : i >= end; i += step) {
    out.push(`${pre}${i}${post}`);
  }
  return out;
}

function splitOutsideQuotes(input: string, sepRegex: RegExp): string[] {
  const out: string[] = [];
  let current = "";
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quote) {
      if (ch === quote) quote = null;
      current += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      current += ch;
    } else {
      const rest = input.slice(i);
      const m = sepRegex.exec(rest);
      if (m && m.index === 0) {
        if (current.trim()) out.push(current.trim());
        current = "";
        i += m[0].length - 1;
      } else {
        current += ch;
      }
    }
  }
  if (current.trim()) out.push(current.trim());
  return out;
}

function tokenize(line: string): string[] {
  const tokens: string[] = [];
  let current = "";
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quote) {
      if (ch === quote) quote = null;
      else current += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (/\s/.test(ch)) {
      if (current) {
        tokens.push(current);
        current = "";
      }
    } else {
      current += ch;
    }
  }
  if (current) tokens.push(current);
  return tokens;
}

function wildcardToRegex(pattern: string): RegExp {
  const escaped = pattern
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*/g, ".*")
    .replace(/\?/g, ".");
  return new RegExp(`^${escaped}$`);
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// The teaching model tracks file contents for simple branch switches and clean merges.
function branchTree(
  git: GitState,
  branch = git.branch,
): Record<string, string> {
  return git.trees?.[branch] ?? {};
}
function applyTrackedTree(
  state: SandboxState,
  target: Record<string, string>,
  errors: string[],
) {
  const previous = branchTree(state.git);
  const paths = new Set([...Object.keys(previous), ...Object.keys(target)]);
  for (const path of paths) {
    if (previous[path] === target[path]) continue;
    const node = getNode(state.root, path.split("/"));
    if (
      state.git.staged.includes(path) ||
      (node &&
        (node.type !== "file" || (node.content ?? "") !== previous[path]))
    ) {
      errors.push(
        "Local edits would be overwritten in " + path + ". Commit them first.",
      );
      return false;
    }
  }
  for (const path of paths) {
    if (previous[path] === target[path]) continue;
    const parts = path.split("/");
    const name = parts.pop()!;
    let dir = state.root;
    for (const part of parts) {
      const children: Record<string, FsNode> = (dir.children ??= {});
      dir = children[part] ??= { type: "dir", perm: 755, children: {} };
    }
    const children = (dir.children ??= {});
    if (target[path] === undefined) delete children[name];
    else
      children[name] = {
        type: "file",
        perm: children[name]?.perm ?? 644,
        content: target[path],
      };
  }
  return true;
}

function runSingleSegment(
  state: SandboxState,
  cmdPart: string,
  stdinLines: string[] | null,
  stderr: string[],
): { out: string[]; openMan?: string; clearScreen?: boolean } {
  const tokens = tokenize(cmdPart);
  if (tokens.length === 0) return { out: [] };
  const cmd = tokens[0];
  const args = tokens.slice(1);
  const localOut: string[] = [];

  if (cmd === "clear") {
    return { out: [], clearScreen: true };
  }

  if (cmd === "pwd") {
    localOut.push("/" + state.cwd.join("/"));
  } else if (cmd === "man") {
    if (args[0] === "-k" && args[1]) {
      const kw = args[1].toLowerCase();
      const hits = Object.values(MAN_PAGES).filter(
        (m) =>
          m.name.includes(kw) ||
          m.summary.toLowerCase().includes(kw) ||
          m.sections.some((s) => s.body.toLowerCase().includes(kw)),
      );
      if (hits.length === 0) stderr.push(`${kw}: nothing appropriate.`);
      else
        hits.forEach((h) =>
          localOut.push(`${h.name}(${h.section}) - ${h.summary}`),
        );
    } else {
      const target = args.find((a) => !/^[0-9]+$/.test(a));
      if (!target) {
        stderr.push("What manual page do you want?");
      } else if (!MAN_PAGES[target]) {
        stderr.push(`No manual entry for ${target}`);
      } else {
        return {
          out: [`Opened manual for ${target}(1)`],
          openMan: target,
        };
      }
    }
  } else if (cmd === "whatis") {
    const target = args[0];
    if (!target || !MAN_PAGES[target]) {
      stderr.push(`${target || ""}: nothing appropriate.`);
    } else {
      localOut.push(
        `${MAN_PAGES[target].name}(${MAN_PAGES[target].section}) - ${MAN_PAGES[target].summary}`,
      );
    }
  } else if (cmd === "apropos") {
    const kw = (args[0] || "").toLowerCase();
    const hits = Object.values(MAN_PAGES).filter(
      (m) =>
        m.name.includes(kw) ||
        m.summary.toLowerCase().includes(kw) ||
        m.sections.some((s) => s.body.toLowerCase().includes(kw)),
    );
    if (!kw || hits.length === 0)
      stderr.push(`${kw || ""}: nothing appropriate.`);
    else
      hits.forEach((h) =>
        localOut.push(`${h.name}(${h.section}) - ${h.summary}`),
      );
  } else if (cmd === "cd") {
    const target = args[0] || "/";
    if (target === "~") {
      state.cwd = [];
    } else {
      const parts = resolveParts(state.cwd, target);
      const node = getNode(state.root, parts);
      if (!node) {
        stderr.push(`cd: ${target}: No such file or directory`);
      } else if (node.type !== "dir") {
        stderr.push(`cd: ${target}: Not a directory`);
      } else if (!canExec(node)) {
        stderr.push(`cd: ${target}: Permission denied`);
      } else {
        state.cwd = parts;
      }
    }
  } else if (cmd === "ls") {
    const flags = args.filter((a) => a.startsWith("-")).join("");
    const pathArg = args.find((a) => !a.startsWith("-"));
    const parts = pathArg ? resolveParts(state.cwd, pathArg) : state.cwd;
    const node = getNode(state.root, parts);
    if (!node) {
      stderr.push(`ls: ${pathArg}: No such file or directory`);
    } else if (!canRead(node)) {
      stderr.push(`ls: ${pathArg || "."}: Permission denied`);
    } else if (node.type === "file") {
      localOut.push(
        flags.includes("l")
          ? `${permToString(node)}  student  ${parts[parts.length - 1]}`
          : parts[parts.length - 1],
      );
    } else {
      const entries = Object.entries(node.children || {})
        .filter(([name]) => flags.includes("a") || !name.startsWith("."))
        .sort(([a], [b]) => a.localeCompare(b));
      if (flags.includes("l")) {
        for (const [name, child] of entries) {
          localOut.push(`${permToString(child)}  student  ${name}`);
        }
      } else {
        localOut.push(entries.map(([name]) => name).join("  "));
      }
    }
  } else if (cmd === "mkdir") {
    const recursive = args.includes("-p");
    const targets = args
      .filter((a) => !a.startsWith("-"))
      .flatMap(expandBraces);
    for (const t of targets) {
      const parts = resolveParts(state.cwd, t);
      if (recursive) {
        let curr = state.root;
        for (const p of parts) {
          curr.children = curr.children || {};
          if (!curr.children[p]) {
            curr.children[p] = { type: "dir", perm: 755, children: {} };
          }
          curr = curr.children[p];
        }
      } else {
        const { parent, name } = getParentAndName(state.root, parts);
        if (!parent || parent.type !== "dir") {
          stderr.push(
            `mkdir: cannot create directory '${t}': No such file or directory`,
          );
        } else if (!canWrite(parent)) {
          stderr.push(
            `mkdir: cannot create directory '${t}': Permission denied`,
          );
        } else if (parent.children?.[name]) {
          stderr.push(`mkdir: cannot create directory '${t}': File exists`);
        } else {
          parent.children = parent.children || {};
          parent.children[name] = { type: "dir", perm: 755, children: {} };
        }
      }
    }
  } else if (cmd === "rmdir") {
    const targets = args.filter((a) => !a.startsWith("-"));
    for (const t of targets) {
      const parts = resolveParts(state.cwd, t);
      const { parent, name } = getParentAndName(state.root, parts);
      const node = getNode(state.root, parts);
      if (!node || !parent) {
        stderr.push(
          `rmdir: failed to remove '${t}': No such file or directory`,
        );
      } else if (node.type !== "dir") {
        stderr.push(`rmdir: failed to remove '${t}': Not a directory`);
      } else if (Object.keys(node.children || {}).length > 0) {
        stderr.push(`rmdir: failed to remove '${t}': Directory not empty`);
      } else if (!canWrite(parent)) {
        stderr.push(`rmdir: failed to remove '${t}': Permission denied`);
      } else {
        delete parent.children![name];
      }
    }
  } else if (cmd === "touch") {
    const targets = args
      .filter((a) => !a.startsWith("-"))
      .flatMap(expandBraces);
    for (const t of targets) {
      const parts = resolveParts(state.cwd, t);
      const { parent, name } = getParentAndName(state.root, parts);
      if (!parent || parent.type !== "dir") {
        stderr.push(`touch: cannot touch '${t}': No such file or directory`);
      } else if (!canWrite(parent)) {
        stderr.push(`touch: cannot touch '${t}': Permission denied`);
      } else {
        parent.children = parent.children || {};
        if (!parent.children[name]) {
          parent.children[name] = { type: "file", perm: 644, content: "" };
        }
      }
    }
  } else if (cmd === "echo") {
    localOut.push(args.join(" "));
  } else if (cmd === "cat") {
    const numberLines = args.some((a) => a.startsWith("-") && a.includes("n"));
    const targets = args.filter((a) => !a.startsWith("-"));
    if (targets.length === 0 && stdinLines !== null) {
      stdinLines.forEach((l, i) =>
        localOut.push(numberLines ? `${i + 1}\t${l}` : l),
      );
    } else {
      for (const t of targets) {
        const parts = resolveParts(state.cwd, t);
        const node = getNode(state.root, parts);
        if (!node) {
          stderr.push(`cat: ${t}: No such file or directory`);
        } else if (node.type === "dir") {
          stderr.push(`cat: ${t}: Is a directory`);
        } else if (!canRead(node)) {
          stderr.push(`cat: ${t}: Permission denied`);
        } else if (node.content !== undefined && node.content !== "") {
          const lines = node.content.split("\n");
          if (numberLines) {
            lines.forEach((l, i) => localOut.push(`${i + 1}\t${l}`));
          } else {
            localOut.push(...lines);
          }
        }
      }
    }
  } else if (cmd === "head" || cmd === "tail") {
    let count = 10;
    const files: string[] = [];
    for (let i = 0; i < args.length; i++) {
      if (args[i] === "-n" && args[i + 1]) {
        count = Math.max(0, Number(args[i + 1]) || 10);
        i++;
      } else if (/^-\d+$/.test(args[i])) {
        count = Math.max(0, Number(args[i].slice(1)) || 10);
      } else if (!args[i].startsWith("-")) {
        files.push(args[i]);
      }
    }
    let lines: string[] = [];
    if (files.length === 0 && stdinLines !== null) {
      lines = stdinLines;
    } else if (files[0]) {
      const node = getNode(state.root, resolveParts(state.cwd, files[0]));
      if (!node || node.type !== "file") {
        stderr.push(`${cmd}: ${files[0]}: No such file`);
        return { out: [] };
      }
      if (!canRead(node)) {
        stderr.push(`${cmd}: ${files[0]}: Permission denied`);
        return { out: [] };
      }
      lines = node.content ? node.content.split("\n") : [];
    }
    const sliced =
      cmd === "head"
        ? lines.slice(0, count)
        : count === 0
          ? []
          : lines.slice(-count);
    localOut.push(...sliced);
  } else if (cmd === "sort") {
    const flags = args.filter((a) => a.startsWith("-")).join("");
    const fileArg = args.find((a) => !a.startsWith("-"));
    let lines: string[] = [];
    if (!fileArg && stdinLines !== null) {
      lines = [...stdinLines];
    } else if (fileArg) {
      const node = getNode(state.root, resolveParts(state.cwd, fileArg));
      if (!node || node.type !== "file") {
        stderr.push(`sort: cannot read: ${fileArg}: No such file`);
        return { out: [] };
      }
      if (!canRead(node)) {
        stderr.push(`sort: cannot open: ${fileArg}: Permission denied`);
        return { out: [] };
      }
      lines = node.content ? node.content.split("\n") : [];
    }
    let sorted = [...lines];
    if (flags.includes("u")) {
      sorted = Array.from(new Set(sorted));
    }
    sorted.sort((a, b) => {
      if (flags.includes("n")) {
        const na = parseFloat(a) || 0;
        const nb = parseFloat(b) || 0;
        return na - nb;
      }
      return a.localeCompare(b);
    });
    if (flags.includes("r")) sorted.reverse();
    localOut.push(...sorted);
  } else if (cmd === "uniq") {
    const fileArg = args.find((a) => !a.startsWith("-"));
    let lines: string[] = [];
    if (!fileArg && stdinLines !== null) {
      lines = stdinLines;
    } else if (fileArg) {
      const node = getNode(state.root, resolveParts(state.cwd, fileArg));
      if (!node || node.type !== "file") {
        stderr.push(`uniq: ${fileArg}: No such file`);
        return { out: [] };
      }
      lines = node.content ? node.content.split("\n") : [];
    }
    const out: string[] = [];
    for (const l of lines) {
      if (out.length === 0 || out[out.length - 1] !== l) out.push(l);
    }
    localOut.push(...out);
  } else if (cmd === "wc") {
    const flags = args.filter((a) => a.startsWith("-")).join("");
    const fileArg = args.find((a) => !a.startsWith("-"));
    let lines: string[] = [];
    let text = "";
    if (!fileArg && stdinLines !== null) {
      lines = stdinLines;
      text = lines.join("\n");
    } else if (fileArg) {
      const node = getNode(state.root, resolveParts(state.cwd, fileArg));
      if (!node || node.type !== "file") {
        stderr.push(`wc: ${fileArg}: No such file`);
        return { out: [] };
      }
      if (!canRead(node)) {
        stderr.push(`wc: ${fileArg}: Permission denied`);
        return { out: [] };
      }
      text = node.content || "";
      lines = text === "" ? [] : text.split("\n");
    }
    const lineCount = lines.length;
    const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
    const byteCount = new TextEncoder().encode(
      text + (lines.length ? "\n" : ""),
    ).length;
    const suffix = fileArg ? ` ${fileArg}` : "";
    if (flags.includes("l")) {
      localOut.push(`${lineCount}${suffix}`);
    } else if (flags.includes("w")) {
      localOut.push(`${wordCount}${suffix}`);
    } else if (flags.includes("c")) {
      localOut.push(`${byteCount}${suffix}`);
    } else {
      localOut.push(`${lineCount} ${wordCount} ${byteCount}${suffix}`);
    }
  } else if (cmd === "grep") {
    const flags = args.filter((a) => a.startsWith("-")).join("");
    const rest = args.filter((a) => !a.startsWith("-"));
    const pattern = rest[0] || "";
    const fileArg = rest[1];

    const matchLine = (line: string): boolean => {
      if (flags.includes("w")) {
        const re = new RegExp(
          `\\b${escapeRegex(pattern)}\\b`,
          flags.includes("i") ? "i" : "",
        );
        return re.test(line);
      }
      return flags.includes("i")
        ? line.toLowerCase().includes(pattern.toLowerCase())
        : line.includes(pattern);
    };

    if (!fileArg && stdinLines !== null) {
      const matched: string[] = [];
      stdinLines.forEach((l, idx) => {
        const hit = matchLine(l);
        const keep = flags.includes("v") ? !hit : hit;
        if (keep) matched.push(flags.includes("n") ? `${idx + 1}:${l}` : l);
      });
      if (flags.includes("c")) localOut.push(String(matched.length));
      else localOut.push(...matched);
    } else if (fileArg) {
      const parts = resolveParts(state.cwd, fileArg);
      const node = getNode(state.root, parts);
      if (!node || node.type !== "file") {
        stderr.push(`grep: ${fileArg}: No such file`);
      } else if (!canRead(node)) {
        stderr.push(`grep: ${fileArg}: Permission denied`);
      } else {
        const lines = node.content ? node.content.split("\n") : [];
        const matched: string[] = [];
        lines.forEach((l, idx) => {
          const hit = matchLine(l);
          const keep = flags.includes("v") ? !hit : hit;
          if (keep) matched.push(flags.includes("n") ? `${idx + 1}:${l}` : l);
        });
        if (flags.includes("c")) localOut.push(String(matched.length));
        else localOut.push(...matched);
      }
    }
  } else if (cmd === "find") {
    const startArg = args[0] && !args[0].startsWith("-") ? args[0] : ".";
    let typeFilter: "f" | "d" | null = null;
    let namePattern: RegExp | null = null;
    for (let i = 0; i < args.length; i++) {
      if (args[i] === "-type" && args[i + 1]) {
        if (args[i + 1] === "f" || args[i + 1] === "d")
          typeFilter = args[i + 1] as "f" | "d";
        i++;
      } else if (args[i] === "-name" && args[i + 1]) {
        namePattern = wildcardToRegex(args[i + 1]);
        i++;
      }
    }
    const baseParts = resolveParts(state.cwd, startArg);
    const startNode = getNode(state.root, baseParts);
    if (!startNode) {
      stderr.push(`find: '${startArg}': No such file or directory`);
    } else {
      const prefix = startArg.replace(/\/+$/, "") || ".";
      const walk = (node: FsNode, relPath: string, name: string) => {
        const typeOk =
          !typeFilter ||
          (typeFilter === "f" && node.type === "file") ||
          (typeFilter === "d" && node.type === "dir");
        const nameOk = !namePattern || (name !== "" && namePattern.test(name));
        if (typeOk && nameOk) localOut.push(relPath);
        if (node.type === "dir" && node.children) {
          for (const [childName, childNode] of Object.entries(
            node.children,
          ).sort(([a], [b]) => a.localeCompare(b))) {
            walk(childNode, `${relPath}/${childName}`, childName);
          }
        }
      };
      walk(startNode, prefix, baseParts[baseParts.length - 1] || "");
    }
  } else if (cmd === "chmod") {
    const modeArg = args[0];
    const targets = args.slice(1);
    for (const t of targets) {
      const parts = resolveParts(state.cwd, t);
      const node = getNode(state.root, parts);
      if (!node) {
        stderr.push(`chmod: ${t}: No such file or directory`);
      } else if (/^[0-7]{3}$/.test(modeArg)) {
        node.perm = Number(modeArg);
      } else if (modeArg === "+x" || modeArg === "u+x" || modeArg === "a+x") {
        const o = Math.floor(node.perm / 100) | 1;
        const g = Math.floor((node.perm % 100) / 10);
        const ot = node.perm % 10;
        node.perm = o * 100 + g * 10 + ot;
      } else if (modeArg === "-x" || modeArg === "u-x") {
        const o = Math.floor(node.perm / 100) & ~1;
        const g = Math.floor((node.perm % 100) / 10);
        const ot = node.perm % 10;
        node.perm = o * 100 + g * 10 + ot;
      } else if (modeArg === "+w" || modeArg === "u+w") {
        const o = Math.floor(node.perm / 100) | 2;
        const g = Math.floor((node.perm % 100) / 10);
        const ot = node.perm % 10;
        node.perm = o * 100 + g * 10 + ot;
      } else if (modeArg === "-w" || modeArg === "u-w") {
        const o = Math.floor(node.perm / 100) & ~2;
        const g = Math.floor((node.perm % 100) / 10) & ~2;
        const ot = (node.perm % 10) & ~2;
        node.perm = o * 100 + g * 10 + ot;
      }
    }
  } else if (cmd === "cp") {
    const recursive = args.includes("-r") || args.includes("-R");
    const paths = args.filter((a) => !a.startsWith("-"));
    if (paths.length >= 2) {
      const src = paths[0];
      const dest = paths[1];
      const srcParts = resolveParts(state.cwd, src);
      const srcNode = getNode(state.root, srcParts);
      if (!srcNode) {
        stderr.push(`cp: ${src}: No such file or directory`);
      } else if (srcNode.type === "dir" && !recursive) {
        stderr.push(`cp: -r not specified; omitting directory '${src}'`);
      } else if (!canRead(srcNode)) {
        stderr.push(`cp: cannot open '${src}': Permission denied`);
      } else {
        const destParts = resolveParts(state.cwd, dest);
        const destNode = getNode(state.root, destParts);
        const clone = structuredClone(srcNode) as FsNode;
        if (destNode && destNode.type === "dir") {
          if (!canWrite(destNode)) {
            stderr.push(`cp: cannot create '${dest}': Permission denied`);
          } else {
            destNode.children = destNode.children || {};
            destNode.children[srcParts[srcParts.length - 1]] = clone;
          }
        } else {
          const { parent, name } = getParentAndName(state.root, destParts);
          if (!parent || parent.type !== "dir") {
            stderr.push(
              `cp: cannot create '${dest}': No such file or directory`,
            );
          } else if (!canWrite(parent)) {
            stderr.push(`cp: cannot create '${dest}': Permission denied`);
          } else {
            parent.children = parent.children || {};
            parent.children[name] = clone;
          }
        }
      }
    }
  } else if (cmd === "mv") {
    const paths = args.filter((a) => !a.startsWith("-"));
    if (paths.length >= 2) {
      const src = paths[0];
      const dest = paths[1];
      const srcParts = resolveParts(state.cwd, src);
      const { parent: srcParent, name: srcName } = getParentAndName(
        state.root,
        srcParts,
      );
      const srcNode = getNode(state.root, srcParts);
      if (!srcNode || !srcParent) {
        stderr.push(`mv: cannot stat '${src}': No such file or directory`);
      } else if (srcNode.type === "dir" && !canWrite(srcNode)) {
        stderr.push(
          `mv: cannot move '${src}': Permission denied (directory is read-only)`,
        );
      } else if (!canWrite(srcParent)) {
        stderr.push(`mv: cannot move '${src}': Permission denied`);
      } else {
        const destParts = resolveParts(state.cwd, dest);
        const destNode = getNode(state.root, destParts);
        if (destNode && destNode.type === "dir") {
          if (!canWrite(destNode)) {
            stderr.push(`mv: cannot move to '${dest}': Permission denied`);
          } else {
            destNode.children = destNode.children || {};
            destNode.children[srcName] = srcNode;
            delete srcParent.children![srcName];
          }
        } else {
          const { parent: destParent, name: destName } = getParentAndName(
            state.root,
            destParts,
          );
          if (!destParent || destParent.type !== "dir") {
            stderr.push(
              `mv: cannot move to '${dest}': No such file or directory`,
            );
          } else if (!canWrite(destParent)) {
            stderr.push(`mv: cannot move to '${dest}': Permission denied`);
          } else {
            destParent.children = destParent.children || {};
            destParent.children[destName] = srcNode;
            delete srcParent.children![srcName];
          }
        }
      }
    }
  } else if (cmd === "rm") {
    const recursive = args.some((a) => a.startsWith("-") && a.includes("r"));
    const force = args.some((a) => a.startsWith("-") && a.includes("f"));
    const targets = args.filter((a) => !a.startsWith("-"));
    for (const t of targets) {
      const parts = resolveParts(state.cwd, t);
      const { parent, name } = getParentAndName(state.root, parts);
      const node = getNode(state.root, parts);
      if (!node || !parent) {
        if (!force)
          stderr.push(`rm: cannot remove '${t}': No such file or directory`);
      } else if (node.type === "dir" && !recursive) {
        stderr.push(`rm: cannot remove '${t}': Is a directory`);
      } else if (!canWrite(parent)) {
        stderr.push(`rm: cannot remove '${t}': Permission denied`);
      } else {
        delete parent.children![name];
      }
    }
  } else if (cmd === "gzip" || cmd === "gunzip") {
    const flags = args.filter((a) => a.startsWith("-")).join("");
    const keep = flags.includes("k");
    const fileArg = args.find((a) => !a.startsWith("-"));
    if (fileArg) {
      const parts = resolveParts(state.cwd, fileArg);
      const { parent, name } = getParentAndName(state.root, parts);
      const node = getNode(state.root, parts);
      if (!node || !parent) {
        stderr.push(`gzip: ${fileArg}: No such file or directory`);
      } else if (!canWrite(parent) || !canRead(node)) {
        stderr.push("gzip: Permission denied");
      } else if (
        (cmd === "gunzip" || flags.includes("d")) &&
        !name.endsWith(".gz")
      ) {
        stderr.push("gzip: Expected a .gz file");
      } else if (cmd === "gunzip" || flags.includes("d")) {
        const newName = name.slice(0, -3);
        parent.children![newName] = { ...node, content: node.content };
        if (!keep) delete parent.children![name];
      } else {
        parent.children![`${name}.gz`] = { ...node, content: node.content };
        if (!keep) delete parent.children![name];
      }
    }
  } else if (cmd === "git") {
    const sub = args[0];
    const git = state.git;
    const trees = (git.trees ??= {});
    const bases = (git.forkPoints ??= {});
    function fork(name: string) {
      if (
        git.branches.includes(name) ||
        Object.prototype.hasOwnProperty.call(Object.prototype, name)
      ) {
        stderr.push("That branch name is already used or unavailable.");
        return false;
      }
      git.branches.push(name);
      bases[name] = { ...branchTree(git) };
      trees[name] = { ...branchTree(git) };
      return true;
    }
    if (!state.git.initialized && sub !== "init" && sub !== "clone") {
      stderr.push("fatal: not a git repository");
    } else if (sub === "init") {
      state.git.initialized = true;
      localOut.push("Initialized empty Git repository in .git/");
    } else if (sub === "status") {
      if (!state.git.initialized) {
        stderr.push(
          "fatal: not a git repository (or any of the parent directories): .git",
        );
      } else {
        localOut.push(`On branch ${state.git.branch}`);
        if (state.git.staged.length > 0) {
          localOut.push(
            `Changes to be committed: ${state.git.staged.join(", ")}`,
          );
        }
        const edited = Object.entries({
          ...branchTree(git),
          ...git.index,
        }).filter(
          ([path, value]) =>
            getNode(state.root, path.split("/"))?.content !== value,
        );
        if (edited.length)
          localOut.push(
            "Changes not staged: " + edited.map(([p]) => p).join(", "),
          );
        else if (!git.staged.length) localOut.push("No staged changes.");
      }
    } else if (sub === "add") {
      if (!state.git.initialized) {
        stderr.push("fatal: not a git repository");
      } else {
        const index = (state.git.index ??= {});
        function stage(node: FsNode, path: string[]) {
          if (node.type === "dir") {
            for (const [name, child] of Object.entries(node.children ?? {}))
              stage(child, [...path, name]);
          } else {
            const key = path.join("/");
            if (branchTree(git)[key] === (node.content ?? "")) {
              delete index[key];
              git.staged = git.staged.filter((file) => file !== key);
              return;
            }
            index[key] = node.content ?? "";
            if (!state.git.staged.includes(key)) state.git.staged.push(key);
          }
        }
        for (const target of args.slice(1)) {
          const path = target === "-A" ? [] : resolveParts(state.cwd, target);
          const node = getNode(state.root, path);
          if (node) stage(node, path);
          else stderr.push("No file matches " + target);
        }
      }
    } else if (sub === "commit") {
      if (!state.git.initialized) {
        stderr.push("fatal: not a git repository");
      } else {
        const mIdx = args.indexOf("-m");
        const msg = mIdx !== -1 ? args[mIdx + 1] : "";
        if (!state.git.staged.length) {
          stderr.push("Nothing staged. Use git add before committing.");
        } else if (!msg) {
          stderr.push("error: switch `m` requires a value");
        } else {
          const id = Math.random().toString(16).slice(2, 9);
          state.git.commits.unshift({
            id,
            message: msg,
            branch: state.git.branch,
            files: [...state.git.staged],
            snapshot: { ...state.git.index },
          });
          trees[git.branch] = { ...branchTree(git), ...git.index };
          state.git.staged = [];
          state.git.index = {};
          localOut.push(`[${state.git.branch} ${id}] ${msg}`);
        }
      }
    } else if (sub === "log") {
      if (!state.git.initialized) {
        stderr.push("fatal: not a git repository");
      } else {
        for (const c of state.git.commits) {
          localOut.push(`${c.id} ${c.message}`);
        }
      }
    } else if (sub === "branch") {
      const name = args[1];
      if (!name) localOut.push(state.git.branches.join("\n"));
      else fork(name);
    } else if (sub === "checkout" || sub === "switch") {
      const create = args.includes("-b") || args.includes("-c");
      const name = args.slice(1).find((a) => !a.startsWith("-"));
      if (name) {
        if (create && !fork(name)) return { out: [] };
        if (state.git.branches.includes(name)) {
          if (!applyTrackedTree(state, branchTree(git, name), stderr))
            return { out: [] };
          state.git.branch = name;
          localOut.push(`Switched to branch '${name}'`);
        } else {
          stderr.push(`error: pathspec '${name}' did not match any branch`);
        }
      }
    } else if (sub === "merge") {
      const srcBranch = args.slice(1).find((arg) => !arg.startsWith("-"));
      if (!srcBranch || !state.git.branches.includes(srcBranch)) {
        stderr.push("Unknown merge source. Check git branch first.");
      } else if (srcBranch === state.git.branch) {
        localOut.push("Already up to date.");
      } else {
        const target = { ...branchTree(git) };
        const base = bases[srcBranch] ?? {};
        for (const [path, value] of Object.entries(
          branchTree(git, srcBranch),
        )) {
          if (base[path] === value) continue;
          if (target[path] !== base[path] && target[path] !== value) {
            stderr.push(
              "Conflicting changes in " +
                path +
                ". This lab supports clean merges only.",
            );
            return { out: [] };
          }
          target[path] = value;
        }
        if (!applyTrackedTree(state, target, stderr)) return { out: [] };
        trees[git.branch] = target;
        const id = Math.random().toString(16).slice(2, 9);
        state.git.commits.unshift({
          id,
          mergedFrom: srcBranch,
          message: `Merge branch '${srcBranch}' into ${state.git.branch}`,
          branch: state.git.branch,
          files: [],
        });
        localOut.push(`Merge made by the 'ort' strategy.`);
      }
    } else if (sub === "remote") {
      if (args[1] === "add" && args[2] && args[3]) {
        state.git.remotes[args[2]] = args[3];
      } else if (args[1] === "-v") {
        for (const [k, v] of Object.entries(state.git.remotes)) {
          localOut.push(`${k}\t${v} (fetch)\n${k}\t${v} (push)`);
        }
      }
    } else if (sub === "push") {
      const positional = args.slice(1).filter((a) => !a.startsWith("-"));
      const branchArg = positional[1] || state.git.branch;
      if (
        !state.git.remotes[positional[0] || "origin"] ||
        !state.git.branches.includes(branchArg)
      ) {
        stderr.push("fatal: No configured push destination.");
      } else {
        const head = state.git.commits.find((c) => c.branch === branchArg);
        if (!head) {
          stderr.push("Commit changes before pushing this branch.");
          return { out: [] };
        }
        if (head && (positional[0] || "origin") === "origin")
          (state.git.pushedHeads ??= {})[branchArg] = head.id;
        if (!state.git.pushedBranches.includes(branchArg)) {
          state.git.pushedBranches.push(branchArg);
        }
        localOut.push(
          `To ${Object.values(state.git.remotes)[0]}\n * [new branch] ${branchArg} -> ${branchArg}`,
        );
      }
    } else if (sub === "clone") {
      const url = args[1] || "";
      const repoName =
        url
          .split("/")
          .pop()
          ?.replace(/\.git$/, "") || "repo";
      const dir = getNode(state.root, state.cwd);
      if (dir && dir.type === "dir") {
        dir.children = dir.children || {};
        dir.children[repoName] = { type: "dir", perm: 755, children: {} };
      }
      state.git.initialized = true;
      state.git.remotes["origin"] = url;
      localOut.push(`Cloning into '${repoName}'...`);
    } else if (sub === "pull") {
      if (
        (args[1] ?? "origin") === "origin" &&
        (args[2] ?? "main") === "main" &&
        state.git.remotes.origin
      ) {
        state.git.pulled = true;
        localOut.push("Already up to date.");
      } else stderr.push("Unknown remote or branch");
    } else {
      stderr.push("Unsupported Git subcommand. Try man git.");
    }
  } else if (cmd === "which") {
    localOut.push(`/usr/bin/${args[0] || ""}`);
  } else {
    stderr.push(`bash: ${cmd}: command not found`);
  }

  return { out: localOut };
}

export function executeCommandOnState(
  state: SandboxState,
  rawCommand: string,
): {
  stdout: string[];
  stderr: string[];
  openMan?: string;
  clearScreen?: boolean;
} {
  const stdout: string[] = [];
  const stderr: string[] = [];
  let openMan: string | undefined;
  let clearScreen = false;

  const statements = splitOutsideQuotes(rawCommand, /;/);
  for (const stmt of statements) {
    if (!stmt || stmt.startsWith("#")) continue;

    const chain = splitOutsideQuotes(stmt, /&&/);
    if (chain.length > 1) {
      for (const part of chain) {
        const step = executeCommandOnState(state, part);
        stdout.push(...step.stdout);
        stderr.push(...step.stderr);
        if (step.openMan) openMan = step.openMan;
        if (step.clearScreen) clearScreen = true;
        if (step.stderr.length) break;
      }
      continue;
    }
    // Handle output redirection on final segment
    const redirMatch = /^((?:[^"'>]|"[^"]*"|'[^']*')*?)\s*(>>?)\s*(\S+)$/.exec(
      stmt,
    );
    let pipelineStr = stmt;
    let redirOp: ">" | ">>" | null = null;
    let redirTarget: string | null = null;

    if (redirMatch && !stmt.startsWith("git ")) {
      pipelineStr = redirMatch[1].trim();
      redirOp = redirMatch[2] as ">" | ">>";
      redirTarget = redirMatch[3].trim().replace(/^["']|["']$/g, "");
    }

    const pipeSegments = splitOutsideQuotes(pipelineStr, /\s*\|\s*/);
    let pipeLines: string[] | null = null;

    for (let i = 0; i < pipeSegments.length; i++) {
      let segment = pipeSegments[i];
      const input = /^([^"'<>]+?)\s*<\s*([^<>\s]+)$/.exec(segment);
      if (input) {
        const file = getNode(state.root, resolveParts(state.cwd, input[2]));
        if (!file || file.type !== "file" || !canRead(file)) {
          stderr.push("Cannot read " + input[2]);
          pipeLines = [];
          break;
        }
        pipeLines = file.content ? file.content.split("\n") : [];
        segment = input[1].trim();
      }
      const segRes = runSingleSegment(state, segment, pipeLines, stderr);
      if (segRes.openMan) openMan = segRes.openMan;
      if (segRes.clearScreen) clearScreen = true;
      pipeLines = segRes.out;
    }

    const finalOut = pipeLines || [];
    if (redirOp && redirTarget) {
      const parts = resolveParts(state.cwd, redirTarget);
      const { parent, name } = getParentAndName(state.root, parts);
      const existing = getNode(state.root, parts);
      const text = finalOut.join("\n");
      if (!parent || parent.type !== "dir") {
        stderr.push(`bash: ${redirTarget}: No such file or directory`);
      } else if (existing?.type === "dir") {
        stderr.push("Cannot redirect output into a directory");
      } else if (existing && !canWrite(existing)) {
        stderr.push(`bash: ${redirTarget}: Permission denied`);
      } else if (!existing && !canWrite(parent)) {
        stderr.push(`bash: ${redirTarget}: Permission denied`);
      } else {
        parent.children = parent.children || {};
        if (redirOp === ">>" && existing) {
          existing.content = existing.content
            ? `${existing.content}\n${text}`
            : text;
        } else {
          parent.children[name] = {
            type: "file",
            perm: existing?.perm ?? 644,
            content: text,
          };
        }
      }
    } else if (finalOut.length > 0) {
      stdout.push(...finalOut);
    }
  }

  return { stdout, stderr, openMan, clearScreen };
}

export function createInitialState(problem: {
  initialFs: Record<string, FsNode>;
  initialCwd?: string[];
  initialGit?: Partial<GitState>;
}): SandboxState {
  const root: FsNode = {
    type: "dir",
    perm: 755,
    children: structuredClone(problem.initialFs),
  };
  return {
    root,
    cwd: problem.initialCwd ? [...problem.initialCwd] : [],
    git: {
      initialized: problem.initialGit?.initialized ?? false,
      branch: problem.initialGit?.branch ?? "main",
      branches: problem.initialGit?.branches
        ? [...problem.initialGit.branches]
        : ["main"],
      staged: problem.initialGit?.staged ? [...problem.initialGit.staged] : [],
      commits: problem.initialGit?.commits
        ? structuredClone(problem.initialGit.commits)
        : [],
      remotes: problem.initialGit?.remotes
        ? { ...problem.initialGit.remotes }
        : {},
      pushedBranches: problem.initialGit?.pushedBranches
        ? [...problem.initialGit.pushedBranches]
        : [],
    },
  };
}

export function evaluateChecks(
  state: SandboxState,
  stdout: string[],
  checks: ChallengeCheck[],
): CheckResult[] {
  return checks.map((chk) => {
    switch (chk.type) {
      case "fileExists": {
        const n = getNode(state.root, resolveParts([], chk.path));
        const passed = Boolean(n && n.type === "file");
        return {
          label: chk.label,
          passed,
          detail: passed
            ? undefined
            : `Required output file '${chk.path}' is missing.`,
        };
      }
      case "dirExists": {
        const n = getNode(state.root, resolveParts([], chk.path));
        const passed = Boolean(n && n.type === "dir");
        return {
          label: chk.label,
          passed,
          detail: passed
            ? undefined
            : `Required directory '${chk.path}' is missing.`,
        };
      }
      case "notExists": {
        const n = getNode(state.root, resolveParts([], chk.path));
        const passed = n === null;
        return {
          label: chk.label,
          passed,
          detail: passed ? undefined : `'${chk.path}' should not exist.`,
        };
      }
      case "fileEquals": {
        const n = getNode(state.root, resolveParts([], chk.path));
        const actual = n && n.type === "file" ? (n.content || "").trim() : "";
        const passed = Boolean(
          n && n.type === "file" && actual === chk.expected.trim(),
        );
        return {
          label: chk.label,
          passed,
          detail: passed
            ? undefined
            : !n
              ? `File '${chk.path}' does not exist.`
              : `Contents of '${chk.path}' do not match expected output.`,
        };
      }
      case "countOutput": {
        const node = getNode(state.root, resolveParts([], chk.path));
        const [number, path, ...extra] = (node?.content ?? "")
          .trim()
          .split(/\s+/);
        const passed =
          number === String(chk.count) &&
          !extra.length &&
          (!path ||
            resolveParts(chk.path.split("/").slice(0, -2), path).join("/") ===
              chk.source);
        return {
          label: chk.label,
          passed,
          detail: passed
            ? undefined
            : "Use wc -l on the requested input. Save the exact count, optionally followed by the source filename.",
        };
      }
      case "fileContains": {
        const n = getNode(state.root, resolveParts([], chk.path));
        const passed = Boolean(
          n && n.type === "file" && (n.content || "").includes(chk.expected),
        );
        return {
          label: chk.label,
          passed,
          detail: passed
            ? undefined
            : `'${chk.path}' is missing expected text: "${chk.expected}".`,
        };
      }
      case "fileNotContains": {
        const n = getNode(state.root, resolveParts([], chk.path));
        const passed = Boolean(
          n && n.type === "file" && !(n.content || "").includes(chk.forbidden),
        );
        return {
          label: chk.label,
          passed,
          detail: passed
            ? undefined
            : `'${chk.path}' contains forbidden entry "${chk.forbidden}".`,
        };
      }
      case "fileLineCount": {
        const n = getNode(state.root, resolveParts([], chk.path));
        const lines =
          n && n.type === "file" && n.content ? n.content.split("\n") : [];
        const passed = Boolean(
          n && n.type === "file" && lines.length === chk.expectedCount,
        );
        return {
          label: chk.label,
          passed,
          detail: passed
            ? undefined
            : `Expected ${chk.expectedCount} lines in '${chk.path}', found ${lines.length}.`,
        };
      }
      case "fileSorted": {
        const n = getNode(state.root, resolveParts([], chk.path));
        if (!n || n.type !== "file") {
          return {
            label: chk.label,
            passed: false,
            detail: `File '${chk.path}' missing.`,
          };
        }
        const lines = n.content ? n.content.split("\n") : [];
        const expected = [...lines].sort((a, b) =>
          chk.numeric
            ? (parseFloat(a) || 0) - (parseFloat(b) || 0)
            : a.localeCompare(b),
        );
        if (chk.reverse) expected.reverse();
        const passed = lines.every((v, i) => v === expected[i]);
        return {
          label: chk.label,
          passed,
          detail: passed
            ? undefined
            : `Lines in '${chk.path}' are not sorted as required.`,
        };
      }
      case "permEquals": {
        const n = getNode(state.root, resolveParts([], chk.path));
        const passed = Boolean(n && n.perm === chk.perm);
        return {
          label: chk.label,
          passed,
          detail: passed
            ? undefined
            : `Expected permission ${chk.perm} on '${chk.path}', found ${n?.perm ?? "missing"}.`,
        };
      }
      case "gitPulled":
        return { label: chk.label, passed: !!state.git.pulled };
      case "gitWork": {
        const history = [...state.git.commits].reverse();
        const matches = (c: GitCommit, files: Record<string, string>) =>
          Object.entries(files).every(
            ([path, value]) => c.snapshot?.[path] === value,
          );
        const baseline = chk.baseline;
        const base = baseline
          ? history.findIndex(
              (c) => c.branch === "main" && matches(c, baseline),
            )
          : -1;
        const work = history.findIndex(
          (c, i) =>
            i > base && c.branch === chk.branch && matches(c, chk.expected),
        );
        const merged =
          chk.branch === "main" ||
          history.some(
            (c, i) =>
              i > work && c.branch === "main" && c.mergedFrom === chk.branch,
          );
        return {
          label: chk.label,
          passed:
            (!baseline || base >= 0) &&
            work >= 0 &&
            merged &&
            Object.entries(chk.expected).every(
              ([path, value]) => branchTree(state.git, "main")[path] === value,
            ),
          detail:
            baseline && base < 0
              ? "Commit the original files on main first."
              : work < 0
                ? "Stage and commit the required content on " + chk.branch + "."
                : !merged
                  ? "Merge " + chk.branch + " into main after committing."
                  : undefined,
        };
      }
      case "gitInitialized":
        return { label: chk.label, passed: state.git.initialized };
      case "gitBranch":
        return { label: chk.label, passed: state.git.branch === chk.branch };
      case "gitMinCommits":
        return {
          label: chk.label,
          passed:
            state.git.commits.filter((c) => !c.mergedFrom).length >= chk.count,
        };
      case "gitHasCommit":
        return {
          label: chk.label,
          passed: state.git.commits.some((c) =>
            c.message.toLowerCase().includes(chk.messageSubstr.toLowerCase()),
          ),
        };
      case "gitRemote":
        return {
          label: chk.label,
          passed: state.git.remotes[chk.name] === chk.url,
        };
      case "gitPushed":
        return {
          label: chk.label,
          passed:
            !!state.git.pushedHeads?.[chk.branch] &&
            state.git.pushedHeads[chk.branch] ===
              state.git.commits.find((c) => c.branch === chk.branch)?.id,
        };
      case "stdoutEquals":
        return {
          label: chk.label,
          passed: stdout.join("\n").trim() === chk.expected.trim(),
          detail:
            "Compare the exact lines and their order. Remove unrelated output before submitting.",
        };
      case "stdoutContains":
        return {
          label: chk.label,
          passed: stdout.join("\n").includes(chk.expected),
        };
    }
  });
}

export function executeScript(
  problem: {
    initialFs: Record<string, FsNode>;
    initialCwd?: string[];
    initialGit?: Partial<GitState>;
    checks: ChallengeCheck[];
  },
  script: string,
): ExecutionResult {
  const state = createInitialState(problem);
  const stdout: string[] = [];
  const stderr: string[] = [];

  const rawLines = script
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"));

  for (const line of rawLines) {
    const res = executeCommandOnState(state, line);
    stdout.push(...res.stdout);
    stderr.push(...res.stderr);
  }

  const checks = evaluateChecks(state, stdout, problem.checks);
  if (stderr.length)
    checks.push({
      label: "Run without command errors",
      passed: false,
      detail: stderr[0],
    });
  const allPassed = checks.length > 0 && checks.every((c) => c.passed);

  if (stdout.length === 0 && stderr.length === 0 && rawLines.length > 0) {
    stdout.push(`Executed ${rawLines.length} command(s) in isolated sandbox.`);
  }

  return { stdout, stderr, state, checks, allPassed };
}
