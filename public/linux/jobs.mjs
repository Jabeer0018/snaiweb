// Only the guest consumes these commands. No host shell, network bridge or shared directory.
const quote = (s) => "'" + s.replaceAll("'", "'\\''") + "'";
const encode = (s) => {
  let t = "";
  for (const x of new TextEncoder().encode(s)) t += String.fromCharCode(x);
  return btoa(t);
};
const decode = (s) =>
  new TextDecoder().decode(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)));
export function prepare({
  code,
  files,
  stdin,
  cwd,
  target,
  meta,
  archive,
  verify,
  omit,
  git,
}) {
  const base = cwd && cwd !== "/" ? "/" : cwd ? "/work/" : "/lab/";
  const dir = cwd && cwd !== "/" ? cwd : base;
  const paths = new Set([dir]);
  const commands = [];
  function check(k) {
    if (
      !/^[\w./ -]+$/.test(k) ||
      k.startsWith("/") ||
      k.split("/").includes("..")
    )
      throw Error("Unexpected fixture path");
    return base + k;
  }
  for (const [key, m] of Object.entries(meta || {}))
    if (m.dir) paths.add(check(key));
  for (const [k, value] of Object.entries(files)) {
    const file = check(k);
    paths.add(file.slice(0, file.lastIndexOf("/")));
    if (archive?.includes(k)) {
      const items = value.slice(5).split(",");
      commands.push(
        "mkdir -p /tmp/pack; (cd /tmp/pack; " +
          items
            .map(
              (n) =>
                "mkdir -p " +
                quote(n.includes("/") ? n.slice(0, n.lastIndexOf("/")) : ".") +
                "; touch " +
                quote(n),
            )
            .join("; ") +
          "; tar cf " +
          quote(file) +
          " " +
          items.map(quote).join(" ") +
          ")",
      );
    } else
      commands.push(
        "printf %s " +
          quote(value) +
          (k.endsWith(".gz") ? " | gzip -c > " : " > ") +
          quote(file),
      );
  }
  const roots = [
    ...new Set([...paths].map((x) => x.split("/")[1]).filter(Boolean)),
  ];
  if (
    roots.some(
      (x) =>
        ![
          "logs",
          "ci",
          "vault",
          "roster",
          "event",
          "library",
          "canteen",
          "server",
          "hardware_lab",
          "breach_response",
          "release",
          "lab",
          "work",
          "workspace",
          "home",
          "project",
          "sandbox",
          "exam",
          "data",
          "srv",
          "course",
          "challenge",
          "tmp",
          "opt",
        ].includes(x),
    )
  )
    throw Error("Unsupported fixture root " + roots.join(","));
  const perms = Object.entries(meta || {}).map(
    ([k, m]) => "chmod " + Number(m.perm) + " " + quote(check(k)),
  );
  const initial = git?.initialized
    ? "git init -q;git add .;git commit --allow-empty -qm Baseline;"
    : "";
  const remote = git?.remotes?.origin
    ? "git remote add origin " +
      quote(git.remotes.origin) +
      ";git push -qu origin main;"
    : "";
  const setup = "git init --bare -q /tmp/class.git; " + initial + remote;
  const protectedFiles = Object.keys(files)
    .filter((k) => k !== target)
    .map((k) => quote(check(k)));
  if (omit && !/^[a-z]+$/.test(omit)) throw Error("Invalid command");
  const start = [
    "set -e",
    "mkdir -p " + [...paths].map(quote).join(" "),
    ...commands,
    "chown -R student:student " + roots.map((r) => quote("/" + r)).join(" "),
    ...perms,
    "cd " + quote(dir),
    "printf %s " + quote(encode(code)) + " | base64 -d >/tmp/solution.sh",
    "printf %s " + quote(encode(stdin || "")) + " | base64 -d >/tmp/input",
    ...(git?.initialized || code.includes("git ")
      ? ["su -s /bin/bash student -c " + quote(setup) + " >/dev/null 2>&1"]
      : []),
    ...(verify && protectedFiles.length
      ? ["sha256sum " + protectedFiles.join(" ") + " > /root/inputs"]
      : []),
    ...(omit
      ? [
          "mkdir /blocked",
          "printf '#!/bin/sh\nexit 127\n' >/blocked/" + omit,
          "chmod 755 /blocked/" + omit,
          "export PATH=/blocked:$PATH",
        ]
      : []),
    "set +e",
    "ulimit -f 512; ulimit -u 48",
    "timeout -k 1 9 su -s /bin/bash student -c 'export LC_ALL=C HOME=/home GIT_TERMINAL_PROMPT=0; exec bash /tmp/solution.sh' </tmp/input >/root/out 2>/root/err",
    "echo EXIT:$?",
    ...(verify
      ? [
          protectedFiles.length
            ? "sha256sum -c /root/inputs >/dev/null 2>&1 && echo PRESERVED"
            : "echo PRESERVED",
        ]
      : []),
    "send(){ printf '%s:' \"$1\"; head -c 24576 | base64 -w0; echo; }",
    "send OUT </root/out",
    "send ERR </root/err",
    "if [ $(wc -c </root/out) -gt 24576 ] || [ $(wc -c </root/err) -gt 24576 ]; then echo LIMIT; fi",
  ];
  if (target && target !== "Workspace") {
    const t = quote(target);
    start.push(
      "if test -f " +
        t +
        "; then " +
        (target.endsWith(".gz")
          ? "gzip -dc " + t + " 2>/dev/null | send FILE"
          : "send FILE < " + t) +
        "; fi",
    );
  }
  return start.join("\n") + "\n";
}
export function parse(lines) {
  const field = (k) =>
    lines.find((s) => s.startsWith(k + ":"))?.slice(k.length + 1);
  if (field("EXIT") == null || field("ERR") == null || field("OUT") == null)
    throw Error(
      "Linux could not prepare this workspace. Try again or select Course mode.",
    );
  const exit = Number(field("EXIT"));
  const stderr = decode(field("ERR"));
  return {
    exit,
    unchanged: lines.includes("PRESERVED"),
    stdout:
      decode(field("OUT")) +
      (lines.includes("LIMIT") ? "\n[Output clipped at 24 KiB]" : ""),
    stderr:
      stderr ||
      ([124, 137, 143].includes(exit)
        ? "Execution stopped at the time limit."
        : ""),
    actual: field("FILE") == null ? null : decode(field("FILE")),
  };
}
