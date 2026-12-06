"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, BookOpen, ChevronDown, ChevronUp, Search } from "lucide-react";
import { MAN_PAGES, MANUAL_EXERCISES } from "@/lib/man-pages";
import { cn } from "@/lib/utils";

interface ManViewerProps {
  initialCommand?: string;
  onExitToTerminal?: () => void;
  showExercises?: boolean;
}

function highlightText(text: string, query: string) {
  const q = query.trim();
  if (!q) return text;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(${escaped})`, "ig");
  const parts = text.split(re);
  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <mark
        key={idx}
        className="rounded-sm bg-amber-500/30 px-0.5 font-semibold text-foreground"
      >
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export function ManViewer({
  initialCommand = "grep",
  onExitToTerminal,
  showExercises = true,
}: ManViewerProps) {
  const commands = useMemo(() => Object.keys(MAN_PAGES).sort(), []);
  const [selectedCmd, setSelectedCmd] = useState<string>(
    MAN_PAGES[initialCommand] ? initialCommand : "grep"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [activeMatchIdx, setActiveMatchIdx] = useState(0);
  const [pickedOpt, setPickedOpt] = useState<Record<string, number>>({});
  const [checkedEx, setCheckedEx] = useState<Record<string, boolean>>({});
  const scrollRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialCommand && MAN_PAGES[initialCommand]) {
      setSelectedCmd(initialCommand);
    }
  }, [initialCommand]);

  const page = MAN_PAGES[selectedCmd] || MAN_PAGES.grep;

  const matchCount = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return 0;
    const full = page.sections.map((s) => `${s.heading}\n${s.body}`).join("\n");
    let count = 0;
    let pos = 0;
    const low = full.toLowerCase();
    while ((pos = low.indexOf(q, pos)) !== -1) {
      count++;
      pos += q.length;
    }
    return count;
  }, [page, searchQuery]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (document.activeElement === searchRef.current) {
      if (e.key === "Escape" || e.key === "Enter") {
        searchRef.current?.blur();
      }
      return;
    }
    const el = scrollRef.current;
    if (e.key === "q") {
      e.preventDefault();
      onExitToTerminal?.();
    } else if (e.key === "/") {
      e.preventDefault();
      searchRef.current?.focus();
    } else if (e.key === " ") {
      e.preventDefault();
      el?.scrollBy({ top: 240, behavior: "smooth" });
    } else if (e.key === "b") {
      e.preventDefault();
      el?.scrollBy({ top: -240, behavior: "smooth" });
    } else if (e.key === "g") {
      e.preventDefault();
      el?.scrollTo({ top: 0, behavior: "smooth" });
    } else if (e.key === "G") {
      e.preventDefault();
      el?.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    } else if (e.key === "n" && matchCount > 0) {
      e.preventDefault();
      setActiveMatchIdx((i) => (i + 1) % matchCount);
    } else if (e.key === "N" && matchCount > 0) {
      e.preventDefault();
      setActiveMatchIdx((i) => (i - 1 + matchCount) % matchCount);
    }
  }

  return (
    <div
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="flex h-full flex-col gap-3 focus:outline-none"
    >
      {/* Clean Documentation Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-elevated px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <BookOpen className="h-4 w-4 text-foreground" aria-hidden="true" />
          <select
            aria-label="Select manual command"
            value={selectedCmd}
            onChange={(e) => {
              setSelectedCmd(e.target.value);
              setSearchQuery("");
              setActiveMatchIdx(0);
            }}
            className="h-8 rounded-md border border-border bg-background px-2.5 font-mono text-xs font-medium text-foreground focus:border-accent focus:outline-none"
          >
            {commands.map((c) => (
              <option key={c} value={c}>
                man {c}
              </option>
            ))}
          </select>

          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-subtle"
              aria-hidden="true"
            />
            <input
              ref={searchRef}
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setActiveMatchIdx(0);
              }}
              placeholder="Search flags & docs (/)"
              aria-label="Search manual documentation"
              className="h-8 w-44 rounded-md border border-border bg-background pl-8 pr-2.5 font-mono text-xs text-foreground placeholder:text-subtle focus:border-accent focus:outline-none sm:w-52"
            />
          </div>

          {searchQuery.trim() && (
            <div className="flex items-center gap-1 font-mono text-[11px] text-muted">
              <span>
                {matchCount > 0
                  ? `${activeMatchIdx + 1}/${matchCount}`
                  : "0 matches"}
              </span>
              <button
                type="button"
                aria-label="Previous match"
                onClick={() =>
                  matchCount > 0 &&
                  setActiveMatchIdx((i) => (i - 1 + matchCount) % matchCount)
                }
                className="rounded border border-border bg-background p-1 hover:text-foreground"
              >
                <ChevronUp className="h-3 w-3" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next match"
                onClick={() =>
                  matchCount > 0 &&
                  setActiveMatchIdx((i) => (i + 1) % matchCount)
                }
                className="rounded border border-border bg-background p-1 hover:text-foreground"
              >
                <ChevronDown className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {onExitToTerminal && (
          <button
            type="button"
            onClick={onExitToTerminal}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border-strong bg-background px-3 text-xs font-medium text-foreground transition-colors hover:bg-surface"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Terminal (q)</span>
          </button>
        )}
      </div>

      {/* Section Navigation Pills */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap gap-1.5">
          {page.sections.map((sec) => (
            <button
              key={sec.heading}
              type="button"
              onClick={() => {
                const target = document.getElementById(`man-sec-${sec.heading}`);
                target?.scrollIntoView({ behavior: "smooth", block: "nearest" });
              }}
              className="rounded-md border border-border bg-surface px-2.5 py-1 font-mono text-[11px] text-muted transition-colors hover:border-border-strong hover:text-foreground"
            >
              {sec.heading}
            </button>
          ))}
        </div>
        <span className="hidden font-mono text-[11px] text-subtle sm:inline">
          / search · Space/b scroll · q exit
        </span>
      </div>

      {/* Readable Documentation Body */}
      <div
        ref={scrollRef}
        className="min-h-[320px] flex-1 space-y-5 overflow-y-auto rounded-xl border border-code-border bg-code-bg p-5 text-code-fg"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
          <div>
            <h3 className="font-mono text-base font-semibold text-foreground">
              {page.name}({page.section}) — {page.summary}
            </h3>
            <p className="mt-1 font-mono text-xs text-muted">
              Synopsis: <span className="text-foreground">{page.synopsis}</span>
            </p>
          </div>
          <span className="rounded border border-border bg-background px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-subtle">
            User Commands
          </span>
        </div>

        <div className="space-y-5">
          {page.sections.map((sec) => (
            <section
              key={sec.heading}
              id={`man-sec-${sec.heading}`}
              className="space-y-1.5"
            >
              <h4 className="font-mono text-xs font-semibold uppercase tracking-wider text-foreground">
                {sec.heading}
              </h4>
              <pre className="whitespace-pre-wrap rounded-lg border border-border/60 bg-background/70 p-3.5 font-mono text-xs leading-relaxed text-muted">
                {highlightText(sec.body, searchQuery)}
              </pre>
            </section>
          ))}
        </div>

        <div className="rounded-lg border border-border bg-elevated px-3.5 py-2.5 text-xs text-muted">
          <strong className="font-medium text-foreground">
            Sandbox Support:{" "}
          </strong>
          {page.environmentNotes}
        </div>
      </div>

      {/* Optional Manual Discovery Practice Exercises */}
      {showExercises && (
        <div className="space-y-3 rounded-xl border border-border bg-surface p-4">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-foreground">
            Manual Discovery Practice
          </p>
          <div className="space-y-3">
            {MANUAL_EXERCISES.map((ex) => {
              const choice = pickedOpt[ex.id];
              const isChecked = Boolean(checkedEx[ex.id]);
              return (
                <div
                  key={ex.id}
                  className="space-y-2 rounded-lg border border-border bg-background p-3.5 text-xs"
                >
                  <p className="font-medium text-foreground">{ex.prompt}</p>
                  <div className="flex flex-wrap gap-2">
                    {ex.options.map((opt, idx) => (
                      <button
                        key={opt}
                        type="button"
                        disabled={isChecked}
                        onClick={() =>
                          setPickedOpt((prev) => ({ ...prev, [ex.id]: idx }))
                        }
                        className={cn(
                          "rounded-md border px-2.5 py-1 font-mono transition-colors",
                          isChecked && idx === ex.correctIndex
                            ? "border-emerald-600/40 bg-emerald-500/15 text-emerald-700 dark:border-emerald-500 dark:text-emerald-400"
                            : isChecked && choice === idx && idx !== ex.correctIndex
                              ? "border-rose-600/40 bg-rose-500/15 text-rose-700 dark:border-rose-500 dark:text-rose-400"
                              : choice === idx
                                ? "border-foreground bg-elevated text-foreground"
                                : "border-border bg-surface text-muted hover:text-foreground"
                        )}
                      >
                        {opt}
                      </button>
                    ))}
                    {!isChecked && (
                      <button
                        type="button"
                        disabled={choice === undefined}
                        onClick={() =>
                          setCheckedEx((prev) => ({ ...prev, [ex.id]: true }))
                        }
                        className="ml-auto rounded-md bg-accent px-3 py-1 font-medium text-accent-fg disabled:opacity-40"
                      >
                        Verify
                      </button>
                    )}
                  </div>
                  {isChecked && (
                    <p className="text-xs leading-relaxed text-muted">
                      {ex.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
