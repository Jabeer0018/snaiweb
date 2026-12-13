import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  readFileSync,
  mkdtempSync,
  rmSync,
  readdirSync,
  existsSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRequire } from "node:module";
const load = createRequire(import.meta.url);
const json = (file) => JSON.parse(readFileSync(file, "utf8"));
const dir = mkdtempSync(join(tmpdir(), "snai-test-"));
try {
  execFileSync(
    process.execPath,
    [
      load.resolve("typescript/bin/tsc"),
      "lib/contest-datasets.ts",
      "lib/assessment.ts",
      "lib/recall.ts",
      "--module",
      "commonjs",
      "--target",
      "es2020",
      "--skipLibCheck",
      "--outDir",
      dir,
    ],
    { stdio: "inherit" },
  );
  const { executeScript } = load(join(dir, "sandbox-engine.js"));
  const { validateAgainstMultipleSeeds: validate } = load(
    join(dir, "contest-datasets.js"),
  );
  const { gradeAttempt } = load(join(dir, "assessment.js"));
  const problems = json("content/playground/challenges-100.json");
  const contests = json("content/playground/contest-challenges.json");
  const seeds = [101, 202, 303, 404, 505, 606];
  for (const p of problems) {
    const r = executeScript(p, p.solution);
    assert(
      r.allPassed,
      p.id + JSON.stringify(r.checks.filter((c) => !c.passed)),
    );
    assert(!executeScript(p, "").allPassed, p.id);
    if (p.solution.includes("git merge")) {
      for (const line of [
        "git checkout -b",
        "git merge",
        "git push",
        "git add",
        "git commit",
      ]) {
        const partial = p.solution
          .split("\n")
          .filter((s) => !s.startsWith(line))
          .join("\n");
        assert(!executeScript(p, partial).allPassed, p.id + " missing " + line);
      }
      assert(
        executeScript(p, p.solution.replace("checkout -b", "switch -c"))
          .allPassed,
      );
    }
  }
  for (const c of contests) {
    const results = validate(c, c.workedSolution.commands, seeds);
    assert(
      results.every((r) => r.allPassed),
      c.id + JSON.stringify(results.find((r) => !r.allPassed)),
    );
    assert(validate(c, "", seeds).every((r) => !r.allPassed));
  }
  for (const cmd of ["wc -l < inventory.txt", "wc -l inventory.txt"])
    assert(
      validate(
        contests[0],
        "mkdir output\n" + cmd + " > output/count.txt",
        seeds,
      ).every((r) => r.allPassed),
    );
  const fixed = (n) =>
    validate(
      contests[0],
      "mkdir output\necho " + n + " > output/count.txt",
      seeds,
    );
  assert(fixed(5)[0].allPassed && !fixed(5)[1].allPassed);
  assert(fixed(456).every((r) => !r.allPassed));
  console.log(
    problems.length,
    "coding tasks,",
    contests.length,
    "contests ×",
    seeds.length,
    "datasets, negatives and alternatives passed",
  );
  const { schedule } = load(join(dir, "recall.js"));
  const one = schedule(undefined, true, 100);
  assert.equal(one.due, 86400100);
  assert.equal(schedule(one, true, 200).streak, 1);
  assert.equal(schedule(one, true, one.due).due, one.due + 3 * 86400000);
  assert.equal(schedule(one, false, 200).due, 200);
  const run = (script) => executeScript({ initialFs: {}, checks: [] }, script);
  const sample =
    "git init\necho first > f\ngit add f\ngit commit -m base\ngit switch -c work\necho second > f\ngit add f\ngit commit -m update\ngit switch main";
  assert.deepEqual(
    run(sample + "\ncat f\ngit merge work\ncat f")
      .stdout.slice(-3)
      .filter((x) => !x.startsWith("Merge")),
    ["first", "second"],
  );
  assert(
    run(
      sample +
        "\necho changed > f\ngit add f\ngit commit -m other\ngit merge work",
    ).stderr.some((x) => x.includes("Conflicting")),
  );
  assert(
    run(
      sample + "\necho staged > f\ngit add f\necho revised > f\ngit status",
    ).stdout.some((x) => x.includes("not staged")),
  );
  assert.deepEqual(run("cat missing && echo skip; echo next").stdout, ["next"]);
  assert.deepEqual(run("echo 'a > b'").stdout, ["a > b"]);
  assert.deepEqual(run("echo 'é' | wc -c").stdout, ["3"]);
  assert(
    executeScript(problems[17], "gunzip backup.sql.gz\ncat backup.sql")
      .allPassed,
  );
  assert(!executeScript(problems[6], "echo 12").allPassed);
  assert(
    !executeScript(problems[3], "rm draft.txt\ntouch final_report.txt")
      .allPassed,
  );
  assert(
    !executeScript(
      problems[14],
      "grep TOKEN incident/events.log > incident/key_out.txt\nchmod 600 incident/key_out.txt",
    ).allPassed,
  );
  assert(
    !executeScript(problems[0], "badcmd\n" + problems[0].solution).allPassed,
  );
  const prompts = json("content/lesson-prompts.json");
  const modules = readdirSync("content/modules", { withFileTypes: true })
    .filter((f) => f.isDirectory())
    .map((f) => f.name);
  const lessonIds = modules.flatMap((m) =>
    readdirSync("content/modules/" + m)
      .filter((f) => f.endsWith(".md"))
      .map((f) => f.slice(0, -3)),
  );
  assert.deepEqual(Object.keys(prompts).sort(), lessonIds.sort());
  const recallIds = new Set();
  for (const file of readdirSync("content/knowledge-checks").filter((f) =>
    f.endsWith(".json"),
  )) {
    for (const q of json("content/knowledge-checks/" + file)) {
      assert(q.options[q.correctIndex] && !recallIds.has(q.id));
      recallIds.add(q.id);
    }
  }
  for (const ch of contests)
    for (const ref of [...ch.prerequisites, ...ch.lessonLinks]) {
      const path = ref.href.replace("/notes/", "content/modules/");
      assert(existsSync(path) || existsSync(path + ".md"), ref.href);
    }
  console.log(
    "Branch switching, conflicts, redirects, command errors, review intervals,",
    lessonIds.length,
    "lesson prompts and",
    recallIds.size,
    "knowledge checks passed.",
  );
  const keys = new Set(),
    templates = new Set(),
    ids = new Set();
  for (const file of readdirSync("content/quizzes").filter((f) =>
    f.endsWith(".json"),
  )) {
    const e = json("content/quizzes/" + file),
      answers = {};
    assert.equal(e.questions.length, 40);
    for(const mod of ["C18","C19","C20"]) assert(e.questions.some(q=>q.sourceRef.startsWith(mod)));
    for (const [i, q] of e.questions.entries()) {
      assert.equal(q.number, i + 1);
      assert(!ids.has(q.id));
      ids.add(q.id);
      if (q.options) {
        assert.equal(q.options.length, 4);
        assert(q.options[q.correctAnswer]);
      }
      if (q.passageId) assert(e.passages.some((p) => p.id === q.passageId));
      const path = q.noteRef.href.replace("/notes/", "content/modules/");
      if (path.startsWith("content/"))
        assert(existsSync(path) || existsSync(path + ".md"), path);
      templates.add(q.question.replace(/\d+/g, "N"));
      answers[q.number] = String(q.correctAnswer);
    }
    const key = e.questions
      .filter((q) => q.options)
      .map((q) => q.correctAnswer)
      .join("");
    assert(!keys.has(key));
    keys.add(key);
    const full = gradeAttempt(e.questions, answers);
    assert.equal(full.score, 144);
    assert.equal(full.percentage, 100);
    const retry = gradeAttempt(e.questions, answers, [1]);
    assert.equal(retry.maxPoints, e.questions[0].points);
    assert.equal(retry.unattemptedCount, 0);
    assert.equal(gradeAttempt(e.questions, {}).unattemptedCount, 40);
  }
  console.log(
    ids.size,
    "items,",
    keys.size,
    "unique keys,",
    templates.size,
    "templates. Full and retry grading passed.",
  );
  assert.equal(keys.size, 10);
  assert(templates.size >= 230);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
