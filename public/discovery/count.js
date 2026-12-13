// Count the lab's UTF-8 text files. Display columns use an approximation for wide characters.
export async function count(args, ctx) {
  const bad = (msg) => ({
    stdout: "",
    stderr: "wc: " + msg + "\n",
    exitCode: 1,
  });
  const long = {
    "--bytes": "c",
    "--chars": "m",
    "--lines": "l",
    "--words": "w",
    "--max-line-length": "L",
  };
  const flags = new Set(),
    names = [];
  let end = false,
    total = "auto",
    source = null;
  for (const arg of args) {
    if (end || arg === "-" || !arg.startsWith("-")) names.push(arg);
    else if (arg === "--") end = true;
    else if (arg.startsWith("--total=")) total = arg.slice(8);
    else if (arg.startsWith("--files0-from=")) source = arg.slice(14);
    else if (arg === "--version")
      return {
        stdout: "wc (SNAI text simulator) 1.0\n",
        stderr: "",
        exitCode: 0,
      };
    else
      for (const ch of long[arg] || arg.slice(1)) {
        if (!"lwmcL".includes(ch))
          return bad("invalid option " + arg + ". Try wc --help.");
        flags.add(ch);
      }
  }
  if (!["auto", "always", "only", "never"].includes(total))
    return bad("invalid total mode");
  const input = async (name) =>
    name === "-"
      ? String(ctx.stdin ?? "")
      : await ctx.fs.readFile(ctx.fs.resolvePath(ctx.cwd, name), "utf8");
  if (source !== null) {
    if (names.length) return bad("extra operand with --files0-from");
    const list = (await input(source)).split("\0");
    if (list.at(-1) === "") list.pop();
    if (list.includes("") || (source === "-" && list.includes("-")))
      return bad("invalid file list");
    names.push(...list);
  } else if (!names.length) names.push(null);
  const keys = [...(flags.size ? "lwmcL" : "lwc")].filter(
    (k) => !flags.size || flags.has(k),
  );
  const rows = [],
    sum = { l: 0, w: 0, m: 0, c: 0, L: 0 };
  for (const name of names) {
    const s = await input(name ?? "-");
    const row = {
      l: (s.match(/\n/g) || []).length,
      w: (s.match(/\S+/gu) || []).length,
      m: Array.from(s).length,
      c: new TextEncoder().encode(s).length,
      L: 0,
    };
    if (flags.has("L")) {
      let width = 0;
      for (const c of s) {
        if (/[\r\n\f]/.test(c)) width = 0;
        else if (c === "\t") width += 8 - (width % 8);
        else if (!/[\p{Cc}\p{Mark}]/u.test(c))
          width +=
            /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Extended_Pictographic}]/u.test(
              c,
            )
              ? 2
              : 1;
        row.L = Math.max(row.L, width);
      }
    }
    for (const k of keys)
      sum[k] = k === "L" ? Math.max(sum[k], row[k]) : sum[k] + row[k];
    if (total !== "only") rows.push([name, row]);
  }
  if (
    total === "always" ||
    total === "only" ||
    (total === "auto" && names.length > 1)
  )
    rows.push([total === "only" ? null : "total", sum]);
  const width =
    total === "only"
      ? 0
      : Math.max(0, ...keys.map((k) => String(sum[k]).length));
  return {
    exitCode: 0,
    stderr: "",
    stdout: rows
      .map(
        ([name, row]) =>
          keys.map((k) => String(row[k]).padStart(width)).join(" ") +
          (name ? " " + name : "") +
          "\n",
      )
      .join(""),
  };
}
