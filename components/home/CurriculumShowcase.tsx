"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen } from "lucide-react";
import { ModuleMeta } from "@/lib/types";
import { cn } from "@/lib/utils";

interface CurriculumShowcaseProps {
  modules: ModuleMeta[];
}

export function CurriculumShowcase({ modules }: CurriculumShowcaseProps) {
  const [selectedSlug, setSelectedSlug] = useState<string>(
    modules[0]?.slug ?? ""
  );
  const activeModule =
    modules.find((m) => m.slug === selectedSlug) ?? modules[0];

  if (!activeModule) return null;

  return (
    <section
      id="curriculum"
      aria-labelledby="curriculum-explorer-heading"
      className="border-b border-border py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="space-y-3">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-subtle">
              03 / Explore The Curriculum
            </p>
            <h2
              id="curriculum-explorer-heading"
              className="max-w-2xl text-3xl font-medium leading-[1.06] tracking-[-0.03em] text-foreground sm:text-4xl lg:text-[2.75rem]"
            >
              Every module in the SNAI syllabus.
            </h2>
          </div>

          <Link
            href="/notes"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-foreground"
          >
            <span>Open full syllabus</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Primero-inspired Interactive Category Selector + Detail Panel */}
        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left: Interactive Module List (Click, Hover, Keyboard Focus) */}
          <div
            role="listbox"
            aria-label="Course modules"
            className="min-w-0 divide-y divide-border border-y border-border lg:col-span-6"
          >
            {modules.map((mod, idx) => {
              const isSelected = mod.slug === activeModule.slug;
              const num = String(idx + 1).padStart(2, "0");
              const lessonCount = mod.topics.length;
              return (
                <button
                  key={mod.slug}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => setSelectedSlug(mod.slug)}
                  onMouseEnter={() => setSelectedSlug(mod.slug)}
                  onFocus={() => setSelectedSlug(mod.slug)}
                  className={cn(
                    "group flex w-full min-w-0 items-center justify-between gap-3 px-2 py-4 text-left transition-colors duration-150",
                    isSelected ? "text-foreground" : "text-subtle hover:text-foreground"
                  )}
                >
                  <div className="flex min-w-0 flex-1 items-baseline gap-3 sm:gap-4">
                    <span className="shrink-0 font-mono text-xs tabular-nums text-subtle">
                      {num}
                    </span>
                    <span
                      className={cn(
                        "truncate text-base font-medium tracking-[-0.02em] transition-colors sm:text-xl",
                        isSelected ? "text-foreground" : "text-muted group-hover:text-foreground"
                      )}
                    >
                      {mod.title}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                    <span className="font-mono text-[11px] text-subtle">
                      {lessonCount} {lessonCount === 1 ? "lesson" : "lessons"}
                    </span>
                    <ArrowRight
                      className={cn(
                        "h-4 w-4 transition-transform duration-150",
                        isSelected
                          ? "translate-x-0 text-foreground"
                          : "-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                      )}
                      aria-hidden="true"
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Sticky Module Inspector Card */}
          <div className="min-w-0 rounded-3xl border border-border bg-elevated p-6 sm:p-8 lg:sticky lg:top-24 lg:col-span-6">
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-subtle">
                  Module {String(modules.findIndex((m) => m.slug === activeModule.slug) + 1).padStart(2, "0")}
                </span>
                <span className="rounded-full border border-border bg-background px-3 py-1 font-mono text-[11px] text-muted">
                  {activeModule.topics.length} lessons
                </span>
              </div>

              <div className="space-y-3">
                <h3 className="text-2xl font-medium tracking-[-0.025em] text-foreground sm:text-3xl">
                  {activeModule.title}
                </h3>
                {activeModule.description && (
                  <p className="text-sm leading-relaxed text-muted sm:text-[15px]">
                    {activeModule.description}
                  </p>
                )}
              </div>

              {/* Topics Covered */}
              <div className="space-y-2.5">
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-subtle">
                  Lessons Included
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {activeModule.topics.slice(0, 6).map((topic, tIdx) => (
                    <Link
                      key={topic.slug}
                      href={`/notes/${activeModule.slug}/${topic.slug}`}
                      className="flex items-center justify-between gap-2 rounded-xl border border-border bg-background px-3.5 py-2.5 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface"
                    >
                      <span className="truncate">
                        {tIdx + 1}. {topic.title}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-subtle" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
                {activeModule.topics.length > 6 && (
                  <p className="font-mono text-[11px] text-subtle">
                    + {activeModule.topics.length - 6} additional lessons inside module
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href={`/notes/${activeModule.slug}`}
                  className="inline-flex items-center gap-2.5 rounded-full bg-accent py-2 pl-5 pr-2 text-xs font-semibold text-accent-fg transition-colors hover:bg-accent-hover sm:text-sm"
                >
                  <span>Start learning</span>
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-background text-foreground">
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
                <Link
                  href="/commands"
                  className="inline-flex items-center gap-1.5 rounded-full border border-border-strong px-4 py-2 text-xs font-medium text-foreground transition-colors hover:bg-surface sm:text-sm"
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Related commands</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
