"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, ClipboardCheck, Compass, Terminal } from "lucide-react";
import { cn } from "@/lib/utils";

type TabKey = "learn" | "practise" | "explore" | "test";

interface ExperienceTab {
  key: TabKey;
  label: string;
  headline: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  icon: typeof BookOpen;
}

const TABS: ExperienceTab[] = [
  {
    key: "learn",
    label: "Learn",
    headline: "Learn every concept.",
    description:
      "Build a strong foundation with beginner-to-advanced explanations, system architecture layers, worked examples, and active recall checks.",
    ctaLabel: "Continue learning",
    ctaHref: "/notes",
    icon: BookOpen,
  },
  {
    key: "practise",
    label: "Practise",
    headline: "Master the terminal.",
    description:
      "Explore verified commands, flags, before-and-after states, and solve 20 university-style CLI contest challenges with built-in manual pages.",
    ctaLabel: "Open command library",
    ctaHref: "/commands",
    icon: Terminal,
  },
  {
    key: "explore",
    label: "Explore",
    headline: "Inspect live systems.",
    description:
      "Experiment with interactive CPU scheduling, Linux permissions, Git DAGs, network packets, and foundational AI research papers.",
    ctaLabel: "Launch laboratories",
    ctaHref: "/playground?tab=visualizers",
    icon: Compass,
  },
  {
    key: "test",
    label: "Test",
    headline: "Prove your mastery.",
    description:
      "Sit 10 full-length mock examinations featuring mixed-concept questions, numerical problems, case studies, and detailed performance analytics.",
    ctaLabel: "Start mock exam",
    ctaHref: "/playground?tab=mock-tests",
    icon: ClipboardCheck,
  },
];

export function PlatformExplorer() {
  const [activeTab, setActiveTab] = useState<TabKey>("learn");
  const current = TABS.find((t) => t.key === activeTab) ?? TABS[0];

  return (
    <section
      aria-labelledby="learning-experience-heading"
      className="border-b border-border py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
        {/* Header Row + Interactive Tab Selector */}
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="space-y-3">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-subtle">
              01 / The Learning Experience
            </p>
            <h2
              id="learning-experience-heading"
              className="max-w-2xl text-3xl font-medium leading-[1.06] tracking-[-0.03em] text-foreground sm:text-4xl lg:text-[2.75rem]"
            >
              Connected concepts.
              <br />
              Practical understanding.
            </h2>
          </div>

          {/* Primero-style Tab Bar */}
          <div
            role="tablist"
            aria-label="Learning platform modes"
            className="flex flex-wrap items-center gap-1 border-b border-border lg:gap-2"
          >
            {TABS.map((tab) => {
              const isSelected = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  role="tab"
                  type="button"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(tab.key)}
                  className={cn(
                    "relative px-4 py-3 text-sm font-medium transition-colors duration-200",
                    isSelected
                      ? "text-foreground"
                      : "text-subtle hover:text-foreground"
                  )}
                >
                  {tab.label}
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-foreground"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dark Showcase Panel (Primero-inspired Window + Technical Stack) */}
        <div className="mt-10 overflow-hidden rounded-3xl border border-border bg-[#141414] p-6 text-[#FAFAFA] sm:p-10 lg:p-12">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left Copy & CTA */}
            <div className="space-y-6 lg:col-span-4">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.12em] text-white/70">
                  {current.label} Mode
                </span>
                <h3 className="text-2xl font-medium leading-[1.12] tracking-[-0.025em] text-white sm:text-3xl">
                  {current.headline}
                </h3>
                <p className="text-sm leading-relaxed text-[#A3A3A3] sm:text-[15px]">
                  {current.description}
                </p>
              </div>

              <Link
                href={current.ctaHref}
                className="inline-flex items-center gap-2.5 rounded-full bg-white py-2 pl-5 pr-2 text-xs font-semibold text-[#171717] transition-opacity hover:opacity-90 sm:text-sm"
              >
                <span>{current.ctaLabel}</span>
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-[#171717] text-white">
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            </div>

            {/* Middle & Right Dynamic Visuals */}
            <div className="grid gap-6 lg:col-span-8 lg:grid-cols-12">
              {/* Interactive Window Preview */}
              <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#0A0A0A] lg:col-span-7">
                <div className="flex items-center justify-between border-b border-white/10 bg-[#1A1A1A] px-4 py-2.5">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
                  </div>
                  <span className="font-mono text-[11px] text-[#A3A3A3]">
                    {activeTab === "learn" && "student@snai: ~/systems"}
                    {activeTab === "practise" && "cli-contest — challenge-04"}
                    {activeTab === "explore" && "snai-lab — architecture"}
                    {activeTab === "test" && "mock-exam-01 — assessment"}
                  </span>
                  <span className="w-8" />
                </div>

                <div className="p-5 font-mono text-xs leading-relaxed text-[#E5E5E5] sm:text-[13px]">
                  {activeTab === "learn" && (
                    <div className="space-y-1.5">
                      <p>
                        <span className="text-[#737373]">student@snai:~$</span> ls -la
                      </p>
                      <p className="text-[#A3A3A3]">total 24</p>
                      <p>drwxr-xr-x 5 student staff 4096 systems/</p>
                      <p>drwxr-xr-x 3 student staff 4096 operating-systems/</p>
                      <p>-rw-r--r-- 1 student staff 1240 notes.md</p>
                      <p className="pt-2">
                        <span className="text-[#737373]">student@snai:~$</span>{" "}
                        <span className="inline-block h-3.5 w-2 animate-pulse bg-white align-middle" />
                      </p>
                    </div>
                  )}

                  {activeTab === "practise" && (
                    <div className="space-y-1.5">
                      <p>
                        <span className="text-[#737373]">$</span> man find | grep -A 2 &quot;-perm&quot;
                      </p>
                      <p className="text-[#A3A3A3]">
                        -perm mode: File&apos;s permission bits are exactly mode.
                      </p>
                      <p className="pt-1">
                        <span className="text-[#737373]">$</span> find ./logs -type f -name &quot;*.err&quot; | sort
                      </p>
                      <p className="text-[#4ADE80]">[PASS] 2/2 assertions verified</p>
                    </div>
                  )}

                  {activeTab === "explore" && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[11px] text-[#A3A3A3]">
                        <span>PROCESS QUEUE (ROUND ROBIN · q=2)</span>
                        <span>TICK 06</span>
                      </div>
                      <div className="grid grid-cols-6 gap-1">
                        {["P1", "P1", "P2", "P2", "P3", "P1"].map((p, i) => (
                          <div
                            key={i}
                            className="rounded border border-white/15 bg-white/10 py-1.5 text-center text-[11px] text-white"
                          >
                            {p}
                          </div>
                        ))}
                      </div>
                      <p className="pt-1 text-[11px] text-[#A3A3A3]">
                        Avg Waiting Time: 3.33ms · Context Switches: 3
                      </p>
                    </div>
                  )}

                  {activeTab === "test" && (
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-[11px] text-[#A3A3A3]">
                        <span>QUESTION 14 / 40</span>
                        <span>00:42:18 REMAINING</span>
                      </div>
                      <p className="font-sans text-xs text-white">
                        Which system call transitions a process from user space to kernel mode to allocate virtual memory?
                      </p>
                      <div className="space-y-1 text-[11px]">
                        <div className="rounded border border-white/10 px-2.5 py-1 text-[#A3A3A3]">
                          A. fork()
                        </div>
                        <div className="rounded border border-white/40 bg-white/10 px-2.5 py-1 text-white">
                          B. mmap() / brk()
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Layered Architecture Stack Diagram */}
              <div className="flex flex-col justify-center space-y-2.5 lg:col-span-5">
                {[
                  { layer: "Applications", meta: "CLI · Web · AI Agents", active: activeTab === "practise" || activeTab === "test" },
                  { layer: "Operating System", meta: "Scheduler · VFS · Memory", active: activeTab === "learn" },
                  { layer: "System Calls", meta: "read() · write() · fork()", active: activeTab === "explore" },
                  { layer: "Hardware", meta: "CPU · RAM · Network I/O", active: false },
                ].map((item, idx) => (
                  <div
                    key={item.layer}
                    className={cn(
                      "flex items-center justify-between rounded-xl border px-4 py-3 transition-colors duration-200",
                      item.active
                        ? "border-white/40 bg-white/10"
                        : "border-white/10 bg-white/[0.03]"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-[10px] text-[#737373]">
                        0{idx + 1}
                      </span>
                      <span className="text-xs font-medium text-white">
                        {item.layer}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] text-[#A3A3A3]">
                      {item.meta}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
