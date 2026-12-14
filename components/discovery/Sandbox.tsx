"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { lookup, names } from "./manual";
import { Reader } from "./Reader";
const files = {
  "names.txt": "Anu\nBo\nAnu\nRavi\n",
  "scores.csv": "name,marks\nAnu,80\nBo,92\nRavi,74\n",
  "notes.txt": "first line\nsecond line\n",
};
export function Sandbox({ tool }: { tool: string }) {
  const [linux, choose] = useState(
    () =>
      typeof location !== "undefined" &&
      new URLSearchParams(location.search).get("engine") === "linux",
  );
  const [status, show] = useState("");
  const [page, P] = useState(tool),
    [line, L] = useState(""),
    [log, S] = useState<string[]>([]),
    [busy, B] = useState(false),
    [cwd, C] = useState("/lab"),
    [note, N] = useState(""),
    [mobile, M] = useState(false);
  const worker = useRef<Worker | null>(null),
    timer = useRef(0),
    input = useRef<HTMLInputElement>(null),
    screen = useRef<HTMLDivElement>(null),
    history = useRef<string[]>([]),
    index = useRef(0);
  function reset() {
    worker.current?.terminate();
    worker.current = null;
    clearTimeout(timer.current);
    C("/lab");
    show("");
    B(false);
  }
  useEffect(
    () => () => {
      worker.current?.terminate();
      clearTimeout(timer.current);
    },
    [],
  );
  useEffect(() => {
    if (screen.current) screen.current.scrollTop = screen.current.scrollHeight;
  }, [log]);
  function run() {
    const command = line.trim();
    if (!command || busy) return;
    history.current.push(command);
    index.current = history.current.length;
    L("");
    const append = (s: string) =>
      S((old) => [...old.slice(-60), cwd + " $ " + command + "\n" + s]);
    if (command === "clear") {
      S([]);
      return;
    }
    const h = lookup(command);
    if (h) {
      append(h.output || "Opened reference");
      if (h.page) {
        P(h.page);
        N(h.note || "");
        M(true);
      }
      return;
    }
    B(true);
    try {
      if (linux) {
        const vm = (worker.current ??= new Worker("/linux/worker.mjs", {
          type: "module",
        }));
        const fail = () => {
          reset();
          append(
            "Linux session ended. Try a shorter command or select Course.",
          );
        };
        show("Starting Linux…");
        timer.current = window.setTimeout(fail, 60000);
        vm.onerror = fail;
        vm.onmessage = ({ data }) => {
          if (data.status) {
            show(data.status);
            return;
          }
          if (data.failure) return fail();
          clearTimeout(timer.current);
          B(false);
          show("");
          const { stdout, stderr, exit } = data.result;
          append(
            stdout + (stderr ? "\n" + stderr : "") + "\n[exit " + exit + "]",
          );
          requestAnimationFrame(() => input.current?.focus());
        };
        vm.postMessage({ code: command, files });
        return;
      }
      const w = (worker.current ??= new Worker("/discovery/worker.js", {
        type: "module",
      }));
      const fail = () => {
        reset();
        append("Shell reset. Check the command and try again.");
      };
      w.onmessage = ({ data }) => {
        if (data.failure) return fail();
        clearTimeout(timer.current);
        C(data.cwd);
        B(false);
        append(data.stdout + data.stderr);
        requestAnimationFrame(() => input.current?.focus());
      };
      w.onerror = fail;
      timer.current = window.setTimeout(fail, 10000);
      w.postMessage({ kind: "run", code: command, q: { cases: [{ files }] } });
    } catch {
      reset();
      append("Shell unavailable.");
    }
  }
  function close() {
    M(false);
    P("");
    requestAnimationFrame(() => input.current?.focus());
  }
  return (
    <div className="discovery studio dc-work">
      <div className="dc-bar">
        <Link href="/commands" className="font-semibold">
          ‹ Commands
        </Link>
        <strong className="mr-auto">Sandbox · {tool}</strong>
        <button
          onClick={() => {
            reset();
            S([]);
            L("");
          }}
        >
          Reset
        </button>
      </div>
      <div className="dc-panes">
        <button aria-pressed={mobile} onClick={() => M(true)}>
          Reference
        </button>
        <button aria-pressed={!mobile} onClick={() => M(false)}>
          Terminal
        </button>
      </div>
      <div className="dc-split" style={{ gap: 10 }}>
        <div className={"dc-terminal " + (mobile ? "" : "dc-away")}>
          {page ? (
            <Reader
              name={page}
              key={page}
              note={note}
              font={14}
              close={close}
            />
          ) : (
            <button
              className="p-5"
              onClick={() => {
                N("");
                P(tool);
              }}
            >
              Reopen man {tool}
            </button>
          )}
        </div>
        <section className={"dc-terminal " + (mobile ? "dc-away" : "")}>
          <div className="dc-strip">
            <select
              className="runtimeSelect"
              aria-label="Sandbox environment"
              disabled={busy}
              value={linux ? "linux" : "course"}
              onChange={(e) => {
                reset();
                choose(e.target.value === "linux");
                S([]);
              }}
            >
              <option value="course">Course · temporary files</option>
              <option value="linux">Linux · Bash</option>
            </select>
          </div>
          <div
            ref={screen}
            className="dc-screen"
            onClick={() => {
              if (!window.getSelection()?.toString()) input.current?.focus();
            }}
          >
            <p className="dc-path">Try {tool} in /lab</p>
            <p className="dc-muted mb-4">
              Start with ls or cat scores.csv. Type help for references.{" "}
              {linux
                ? "Each Linux run starts fresh. Chain commands with && to share files within a run."
                : "Course supports a subset of Linux and retains files until reset."}
            </p>
            {log.map((text, i) => (
              <pre key={i}>{text}</pre>
            ))}
            {status && <p role="status">{status}</p>}
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                run();
              }}
            >
              <label className="dc-path" htmlFor="tool-line">
                {cwd} $
              </label>
              <input
                id="tool-line"
                aria-label="Sandbox command"
                autoCapitalize="none"
                autoComplete="off"
                maxLength={3000}
                ref={input}
                value={line}
                readOnly={busy}
                onChange={(e) => L(e.target.value)}
                onKeyDown={(e) => {
                  if (["ArrowDown", "ArrowUp"].includes(e.key)) {
                    e.preventDefault();
                    index.current = Math.max(
                      0,
                      Math.min(
                        history.current.length,
                        index.current + (e.key === "ArrowDown" ? 1 : -1),
                      ),
                    );
                    L(history.current[index.current] || "");
                  }
                  if (e.key === "Tab" && !e.shiftKey) {
                    const tail = line.split(/\s+/).at(-1)!,
                      matches = [...names, ...Object.keys(files)].filter((x) =>
                        x.startsWith(tail),
                      );
                    if (matches.length === 1) {
                      e.preventDefault();
                      L(line.slice(0, -tail.length) + matches[0] + " ");
                    }
                  }
                }}
              />
              <button disabled={busy}>Run</button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
