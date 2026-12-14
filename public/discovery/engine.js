import { reference } from "./reference.js";
import { count } from "./count.js";
import { Bash } from "./shell.js";
const utf = new TextEncoder();
const decoder = new TextDecoder();
const active =
  "which chmod rmdir echo printf cat ls pwd mkdir cp mv rm touch head tail wc rev nl cut tr sort uniq paste grep find diff comm du tee awk sed xargs".split(
    " ",
  );
const opts = {
  maxFileSystemBytes: 2000000,
  maxLiveBytes: 8000000,
  maxWorkUnits: 160000,
  maxCommandCount: 180,
  maxLoopIterations: 500,
  maxOutputSize: 65536,
  maxSourceBytes: 12000,
  maxAwkIterations: 5000,
};
const res = (stdout = "", stderr = "") => ({
  stdout,
  stderr,
  exitCode: stderr ? 1 : 0,
});
function archive(names) {
  const bytes = new Uint8Array(1024 + 512 * names.length);
  names.forEach((name, i) => {
    const set = (at, s) => bytes.set(utf.encode(s), i * 512 + at);
    set(0, name);
    set(100, "0000644\0");
    set(108, "0000000\0");
    set(116, "0000000\0");
    set(124, "00000000000\0");
    set(136, "00000000000\0");
    set(148, "        0");
    set(257, "ustar\0" + "00");
    const checksum = bytes
      .slice(i * 512, (i + 1) * 512)
      .reduce((a, b) => a + b, 0);
    set(148, checksum.toString(8).padStart(6, "0") + "\0 ");
  });
  return bytes;
}
function tarList(bytes) {
  let output = "";
  for (let i = 0; i < bytes.length && bytes[i];) {
    const header = decoder.decode(bytes.slice(i, i + 512));
    if (header.slice(257, 262) !== "ustar")
      throw Error("Expected a tar archive");
    output += header.split("\0")[0] + "\n";
    i += 512 + Math.ceil(parseInt(header.slice(124, 135), 8) / 512) * 512;
  }
  return output;
}
async function zip(bytes, unpack = false) {
  const src = new Blob([bytes]).stream();
  const stream = src.pipeThrough(
    unpack ? new DecompressionStream("gzip") : new CompressionStream("gzip"),
  );
  const chunks = [];
  let size = 0;
  for await (const chunk of stream) {
    size += chunk.length;
    if (size > 100000) throw Error("Archive is too large");
    chunks.push(chunk);
  }
  return new Uint8Array(await new Blob(chunks).arrayBuffer());
}
function inputData(data) {
  return Object.fromEntries(
    Object.entries(data.files).map(([name, value]) => [
      "/lab/" + name,
      value.startsWith("@tar:") ? archive(value.slice(5).split(",")) : value,
    ]),
  );
}
const aliases = {
  "--delimiter": "-d",
  "--fields": "-f",
  "--characters": "-c",
  "--bytes": "-b",
};
export function workspace(data, omit) {
  const files = inputData(data),
    used = new Set();
  const shell = new Bash({
    cwd: "/lab",
    files,
    commands: active,
    executionLimits: opts,
  });
  const commands = [...active, "gzip", "tar"];
  for (const name of commands) {
    const original = shell.commands.get(name);
    const execute = async (args, ctx) => {
      if (name === omit) return res();
      const path = (x) => ctx.fs.resolvePath(ctx.cwd, x);
      if (args.includes("--help")) return res(reference[name] + "\n");
      if (name === "du") args = args.filter(a => a !== "--apparent-size");
      try {
        let result;
        if (name === "wc") result = await count(args, ctx);
        else if (name === "which") {
          const paths = args
            .filter((x) => commands.includes(x))
            .map((x) => "/usr/bin/" + x + "\n");
          result = {
            ...res(paths.join("")),
            exitCode: paths.length === args.length ? 0 : 1,
          };
        } else if (name === "gzip") {
          const file = args.find((x) => !x.startsWith("-"));
          if (
            !file ||
            args.some((x) => x.startsWith("-") && !["-k", "--keep"].includes(x))
          )
            return res("", "gzip: use a file and optional keep flag\n");
          const src = path(file);
          await ctx.fs.writeFile(
            src + ".gz",
            await zip(await ctx.fs.readFileBuffer(src)),
          );
          if (!args.includes("-k") && !args.includes("--keep"))
            await ctx.fs.rm(src);
          result = res();
        } else if (name === "tar") {
          const short = args
            .join(" ")
            .match(/^(?:-?tf|-t -f|--list --file)[ =](\S+)$/);
          if (!short)
            return res(
              "",
              "tar: this lab supports listing a named archive only\n",
            );
          result = res(tarList(await ctx.fs.readFileBuffer(path(short[1]))));
        } else {
          if (name === "cut")
            args = args.flatMap((a) => {
              const [k] = a.split("=");
              return Object.hasOwn(aliases, k)
                ? [
                    aliases[k],
                    ...(a.includes("=") ? [a.slice(k.length + 1)] : []),
                  ]
                : [a];
            });
          if (
            name === "sort" &&
            args.join(" ").match(/-k\s*1,1nr/) &&
            ctx.stdin
          ) {
            const rows = String(ctx.stdin).trimEnd().split("\n");
            rows.sort(
              (a, b) =>
                parseInt(b) - parseInt(a) ||
                a
                  .trim()
                  .replace(/^\d+\s+/, "")
                  .localeCompare(b.trim().replace(/^\d+\s+/, "")),
            );
            result = res(rows.join("\n") + "\n");
          } else result = await original.execute(args, ctx);
        }
        if (
          !result.stderr &&
          (result.exitCode === 0 || (name === "diff" && result.exitCode === 1))
        )
          used.add(name);
        return result;
      } catch (e) {
        return res("", name + ": " + e.message + "\n");
      }
    };
    if (original) shell.commands.set(name, { ...original, execute });
    else shell.registerCommand({ name, execute });
  }
  let cwd = "/lab";
  return {
    shell,
    used,
    files,
    async run(code, stdin = "") {
      const r = await shell.exec(code, { cwd, stdin });
      cwd = r.env.PWD || cwd;
      return {
        cwd,
        stdout: r.stdout.slice(0, 30000),
        stderr: r.stderr.slice(0, 3000),
        exit: r.exitCode,
      };
    },
  };
}
function normalize(s, format) {
  const lines = s.replace(/\r\n/g, "\n").replace(/\n$/, "").split("\n");
  return lines
    .map((line) =>
      format === "counts" || format === "space"
        ? line.trim().replace(/\s+/g, " ")
        : format === "trim"
          ? line.trim()
          : line,
    )
    .join("\n");
}
export async function attempt(q, data, script, omit, stdin) {
  const lab = workspace(data, omit);
  const result = await lab.run(script, stdin);
  const fs = lab.shell.fs;
  let unchanged = true;
  for (const [path, value] of Object.entries(lab.files)) {
    if (path === "/lab/" + q.target) continue;
    try {
      const actual = await fs.readFileBuffer(path),
        expected = typeof value === "string" ? utf.encode(value) : value;
      if (
        actual.length !== expected.length ||
        actual.some((x, i) => expected[i] !== x)
      )
        unchanged = false;
    } catch {
      unchanged = false;
    }
  }
  let file = null;
  try {
    const buf = await fs.readFileBuffer("/lab/" + q.target);
    file = decoder.decode(q.normal === "gzip" ? await zip(buf, true) : buf);
  } catch {}
  const same = (x) =>
    normalize(x, q.normal) === normalize(data.expected, q.normal);
  const output = file !== null && same(file);
  const printed =
    q.normal === "tee"
      ? same(result.stdout)
      : q.normal === "append"
        ? result.stdout === data.files["update.txt"]
        : true;
  const clean =
    !result.stderr &&
    (result.exit === 0 || (q.id === "changes" && result.exit === 1));
  const tool = q.commands.every((x) => lab.used.has(x));
  const passes = clean && output && printed && tool && unchanged;
  return {
    result,
    output,
    printed,
    clean,
    tool,
    unchanged,
    passes,
    file,
    used: [...lab.used],
    calculated: output || same(result.stdout),
  };
}
export async function grade(q, code) {
  const results = [];
  for (const data of q.cases) results.push(await attempt(q, data, code));
  const r = results[0];
  let relevant = r.tool;
  // Replay without each required tool. A solution that still produces the same correct
  // result is independent of that tool, even if it was invoked elsewhere.
  if (r.tool && r.output && r.printed) {
    for (const command of q.commands) {
      const control = await attempt(q, q.cases[0], code, command);
      if (control.output && control.printed) relevant = false;
    }
  }
  const hidden = relevant ? results.slice(1).filter((x) => x.passes).length : 0;
  const rows = (r.file ?? r.result.stdout).trimEnd().split("\n");
  const records =
    q.id === "placements"
      ? [
          [
            1,
            r.calculated ||
              (rows.length ===
                q.cases[0].expected.trimEnd().split("\n").length &&
                rows.every((row) => /^[^,]+,[^,]+$/.test(row))),
            "Two comma-separated fields per record",
            "Check the separator and the number of columns on every line.",
          ],
          [
            2,
            r.calculated,
            "Name and package in source order",
            "Check the field positions against the first placement record.",
          ],
        ]
      : [
          [
            3,
            r.calculated,
            "Correct records and order",
            "Check the shown input against your output, including separators and ordering.",
          ],
        ];
  const parts = [
    [
      2,
      relevant && r.clean,
      "Required tools contribute",
      !r.clean
        ? r.result.stderr || "Check the exit status."
        : !r.tool
          ? "Use " + q.commands.join(" and ") + " in the submitted script."
          : "The result was unchanged without a required tool.",
    ],
    ...records,
    [
      2,
      r.output && r.printed,
      "Output destination",
      !r.printed
        ? "Check the required terminal output."
        : "Write the correct result to " + q.target + ".",
    ],
    [
      1,
      r.unchanged && (r.tool || r.calculated),
      "Attempt with original inputs preserved",
      "Start from the supplied files and leave the source intact.",
    ],
    [
      1,
      results[1].passes && relevant,
      "Unseen input A",
      "Use the input data rather than fixed values.",
    ],
    [
      1,
      results[2].passes && relevant,
      "Unseen input B",
      "Check changes in length and ordering.",
    ],
  ];
  return {
    score: parts.reduce((n, [points, pass]) => n + (pass ? points : 0), 0),
    parts,
    hidden,
    actual: r.file,
    stdout: r.result.stdout,
    error: r.result.stderr,
    used: r.used,
  };
}
