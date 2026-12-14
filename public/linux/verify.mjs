// Replay only official fixtures. Keep hidden outputs inside this worker.
import { prepare, parse } from "./jobs.mjs";
function normalize(s, format) {
  return s
    .replace(/\r\n/g, "\n")
    .replace(/\n$/, "")
    .split("\n")
    .map((line) =>
      ["counts", "space"].includes(format)
        ? line.trim().replace(/\s+/g, " ")
        : format === "trim"
          ? line.trim()
          : line,
    )
    .join("\n");
}
export async function verify(run, q, code, notify) {
  async function check(data, omit) {
    const args = {
      code,
      files: data.files,
      target: q.target,
      archive: Object.keys(data.files).filter((k) =>
        data.files[k].startsWith("@tar:"),
      ),
      verify: true,
      omit,
    };
    const r = parse(await run(prepare(args)));
    const same = (s) =>
      s != null &&
      normalize(s, q.normal) === normalize(data.expected, q.normal);
    const output =
      same(r.actual) &&
      (q.normal === "tee"
        ? same(r.stdout)
        : q.normal === "append"
          ? r.stdout === data.files["update.txt"]
          : true);
    return {
      r,
      output,
      pass:
        output &&
        r.unchanged &&
        !r.stderr &&
        (r.exit === 0 || (q.id === "changes" && r.exit === 1)),
    };
  }
  notify("Checking the sample in Linux…");
  const sample = await check(q.cases[0]);
  if (!sample.pass) return null;
  for (const tool of q.commands) {
    notify("Checking the use of " + tool + "…");
    if ((await check(q.cases[0], tool)).output) return null;
  }
  for (const [i, data] of q.cases.slice(1).entries()) {
    notify("Checking unseen input " + (i + 1) + " of 2…");
    if (!(await check(data)).pass) return null;
  }
  return {
    score: 10,
    hidden: 2,
    used: q.commands,
    actual: sample.r.actual,
    stdout: sample.r.stdout,
    error: "",
    parts: [
      [2, true, "Required tools contribute", ""],
      [3, true, "Correct records and order", ""],
      [2, true, "Output destination", ""],
      [1, true, "Original inputs preserved", ""],
      [1, true, "Unseen input A", ""],
      [1, true, "Unseen input B", ""],
    ],
    linux: true,
  };
}
