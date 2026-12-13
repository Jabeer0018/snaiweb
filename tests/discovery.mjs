import { grade, workspace } from "../public/discovery/engine.js";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
const bank = JSON.parse(readFileSync("content/discovery.json", "utf8"));
assert.deepEqual(
  [1, 2, 3, 4, 5].map((level) => bank.filter((q) => q.level === level).length),
  [6, 8, 7, 5, 4],
);
assert.equal(new Set(bank.map((q) => q.id)).size, 30);
const get = (id) => bank.find((q) => q.id === id);
for (const q of bank) {
  assert.equal(q.cases.length, 3);
  assert.equal(new Set(q.cases.map((c) => JSON.stringify(c.files))).size, 3);
  const g = await grade(q, q.solution);
  assert.equal(g.score, 10, q.id + JSON.stringify(g));
  assert.equal(g.hidden, 2);
  assert((await grade(q, "")).score === 0);
  const fake = "printf '%s' '" + q.cases[0].expected + "' > " + q.target;
  assert((await grade(q, fake)).score < 10);
}
for (const script of [
  "cut --delimiter=',' --fields=2,4 placements.txt > report.txt",
  "cat placements.txt | cut -d, -f2,4 > report.txt",
])
  assert.equal((await grade(get("placements"), script)).score, 10);
const q = get("placements");
const noise = await grade(
  q,
  "cut -c 1 placements.txt > ignored\nawk -F, '{print $2 \",\" $4}' placements.txt > report.txt",
);
assert.equal(noise.parts[0][1], false);
assert((await grade(q, q.solution + "\nrm placements.txt")).score < 10);
assert((await grade(q, "cut -d, -f2 placements.txt > report.txt")).score < 10);
const lab = workspace(q.cases[0]);
await lab.run("echo scratch > test");
assert.equal((await lab.run("cat test")).stdout, "scratch\n");
console.log(
  "Discovery passed: 30 tasks, 90 dataset checks, blank and fixed answers rejected for full marks, required tools, alternative cut syntax and original input preservation.",
);

assert.equal(
  (await grade(q, "cut -d, -f1,4 placements.txt > report.txt")).score,
  4,
);
const counts = workspace({ files: { a:"á bc\ndef\n",list:"a\0" } })
for (const [line,expected] of [
 ["wc --chars a","9 a"], ["wc -c a","10 a"], ["wc -L a","4 a"],
 ["wc --lines --total=only a a","4"],["wc -l --files0-from=list","2 a"],
 ["cat a | wc -l","2"],["wc -w < a","3"],["which wc","/usr/bin/wc"],
 ["type wc","wc is /usr/bin/wc"]
])assert.equal((await counts.run(line)).stdout.trim(),expected,line)
assert.match((await counts.run("wc --help")).stdout,/--max-line-length/)
assert.notEqual((await counts.run("wc missing")).exit,0)
console.log("wc options, standard input, executable lookups, missing files and usage passed.")
