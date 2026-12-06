import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Binary,
  BookOpen,
  ClipboardCheck,
  Cpu,
  FileText,
  FolderTree,
  GitBranch,
  Network,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import {
  getAllContestChallenges,
  getAllMockExams,
  getAllModules,
  getAllPapers,
  getCourseStats,
} from "@/lib/content";
import { HeroSystemVisual } from "@/components/HeroSystemVisual";
import { ContinueReading } from "@/components/ContinueReading";
import { PlatformExplorer } from "@/components/home/PlatformExplorer";
import { CurriculumShowcase } from "@/components/home/CurriculumShowcase";
import { Reveal } from "@/components/Reveal";

const METHODOLOGY_STEPS = [
  {
    num: "01.",
    title: "Learn",
    subtitle: "Understand the fundamentals.",
    desc: "Start with zero-assumption explanations, clear definitions, and structured mental models before touching syntax.",
    surface: "bg-[#171717] text-[#FAFAFA] border-[#171717] dark:bg-[#FAFAFA] dark:text-[#171717] dark:border-[#FAFAFA]",
    mutedText: "text-[#A3A3A3] dark:text-[#525252]",
    svg: (
      <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none" stroke="currentColor" strokeWidth="1.25">
        <circle cx="32" cy="32" r="22" strokeDasharray="3 3" opacity="0.5" />
        <circle cx="32" cy="32" r="14" />
        <circle cx="32" cy="32" r="5" />
        <line x1="32" y1="6" x2="32" y2="14" />
        <line x1="32" y1="50" x2="32" y2="58" />
      </svg>
    ),
  },
  {
    num: "02.",
    title: "Understand",
    subtitle: "Explore mechanisms & internals.",
    desc: "Trace how processes, memory, packets, and neural layers actually operate under the hood with interactive diagrams.",
    surface: "bg-[#262626] text-[#FAFAFA] border-[#262626] dark:bg-[#171717] dark:text-[#FAFAFA] dark:border-[#303030]",
    mutedText: "text-[#A3A3A3]",
    svg: (
      <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none" stroke="currentColor" strokeWidth="1.25">
        <polygon points="32,10 54,21 32,32 10,21" />
        <polyline points="10,32 32,43 54,32" />
        <polyline points="10,43 32,54 54,43" />
      </svg>
    ),
  },
  {
    num: "03.",
    title: "Apply",
    subtitle: "Practise commands & CLI challenges.",
    desc: "Read manual pages independently, compose pipelines in the sandbox, and solve realistic practical problems.",
    surface: "bg-surface text-foreground border-border",
    mutedText: "text-muted",
    svg: (
      <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none" stroke="currentColor" strokeWidth="1.25">
        <rect x="10" y="14" width="44" height="36" rx="4" />
        <polyline points="20,26 27,32 20,38" />
        <line x1="32" y1="38" x2="44" y2="38" />
      </svg>
    ),
  },
  {
    num: "04.",
    title: "Master",
    subtitle: "Test on unfamiliar exam problems.",
    desc: "Verify readiness across 10 full-length mock examinations with mixed-concept questions, numericals, and case studies.",
    surface: "bg-background text-foreground border-border-strong",
    mutedText: "text-muted",
    svg: (
      <svg viewBox="0 0 64 64" className="h-12 w-12" fill="none" stroke="currentColor" strokeWidth="1.25">
        <rect x="14" y="12" width="36" height="40" rx="3" />
        <line x1="22" y1="24" x2="42" y2="24" />
        <line x1="22" y1="32" x2="38" y2="32" />
        <polyline points="22,42 26,45 34,37" />
      </svg>
    ),
  },
];

const LABS_PREVIEW = [
  {
    id: "cpu",
    title: "CPU & Process Scheduling",
    desc: "Simulate FCFS, SJF, and Round Robin queues with live Gantt timelines.",
    icon: Cpu,
    tag: "SYSTEMS",
  },
  {
    id: "numbers",
    title: "Binary & Number Systems",
    desc: "Convert binary, octal, decimal, and hexadecimal with bit-level inspection.",
    icon: Binary,
    tag: "REPRESENTATION",
  },
  {
    id: "permissions",
    title: "Linux Permissions",
    desc: "Compute rwx octal masks, symbolic chmod flags, and ownership bits.",
    icon: ShieldCheck,
    tag: "SECURITY",
  },
  {
    id: "filesystem",
    title: "Filesystem Explorer",
    desc: "Inspect UNIX directory trees, inodes, paths, and working directories.",
    icon: FolderTree,
    tag: "STORAGE",
  },
  {
    id: "memory",
    title: "Memory & Storage",
    desc: "Calculate addressing space, page sizes, and cache hierarchy capacities.",
    icon: Terminal,
    tag: "ARCHITECTURE",
  },
  {
    id: "git",
    title: "Git Workflows & DAG",
    desc: "Visualize commits, branches, merges, and HEAD pointer transitions.",
    icon: GitBranch,
    tag: "VERSIONING",
  },
  {
    id: "network",
    title: "Networking & Packets",
    desc: "Trace TCP/IP encapsulation, DNS resolution, and HTTP request flows.",
    icon: Network,
    tag: "PROTOCOLS",
  },
  {
    id: "ai",
    title: "AI & LLM Foundations",
    desc: "Inspect tokenization, attention weights, and transformer inference flow.",
    icon: BookOpen,
    tag: "INTELLIGENCE",
  },
];

export default function HomePage() {
  const stats = getCourseStats();
  const modules = getAllModules();
  const papers = getAllPapers();
  const contestChallenges = getAllContestChallenges();
  const mockExams = getAllMockExams();
  const featuredChallenge = contestChallenges[0];

  const dynamicMetrics = [
    { label: "Modules", value: stats.totalModules, href: "/notes" },
    { label: "Concepts & Lessons", value: stats.totalTopics, href: "/notes" },
    { label: "Verified Commands", value: stats.totalCommands, href: "/commands" },
    { label: "Research Papers", value: papers.length, href: "/resources#papers" },
    { label: "CLI Challenges", value: contestChallenges.length, href: "/playground" },
    { label: "Mock Examinations", value: mockExams.length, href: "/playground?tab=mock-tests" },
  ];

  return (
    <div className="bg-background text-foreground">
      {/* SECTION 02 — HERO */}
      <section className="border-b border-border py-14 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
          <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
            {/* Left Editorial Statement */}
            <div className="space-y-8 lg:col-span-5">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-border bg-surface px-3.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-accent" />
                <span>Systems &amp; AI Essentials</span>
              </div>

              <div className="space-y-5">
                <h1 className="text-[2.5rem] font-semibold leading-[1.03] tracking-[-0.035em] text-foreground sm:text-5xl lg:text-[3.75rem]">
                  Understand computing.
                  <br />
                  Master intelligence.
                </h1>
                <p className="max-w-lg text-base leading-relaxed text-muted sm:text-[17px]">
                  Explore computer systems, master essential commands and understand
                  the foundations of artificial intelligence — from your first lesson
                  to advanced university-level problem-solving.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <Link
                  href="/notes"
                  className="inline-flex items-center gap-3 rounded-full bg-accent py-2 pl-6 pr-2 text-sm font-semibold text-accent-fg transition-colors hover:bg-accent-hover"
                >
                  <span>Start learning</span>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-background text-foreground">
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Link>

                <a
                  href="#curriculum"
                  className="inline-flex items-center gap-2 px-2 py-2.5 text-sm font-medium text-muted transition-colors hover:text-foreground"
                >
                  <span>Explore curriculum</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Right Interactive Technical Architecture Diagram */}
            <div className="lg:col-span-7">
              <HeroSystemVisual />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 03 — COURSE OVERVIEW & DYNAMIC METRICS */}
      <section className="border-b border-border py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
          <Reveal>
            <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
              <div className="space-y-3 lg:col-span-7">
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-subtle">
                  SNAI. — Course Scope
                </p>
                <h2 className="text-3xl font-medium leading-[1.08] tracking-[-0.03em] text-foreground sm:text-4xl">
                  Understand the systems. Build the knowledge.
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-muted sm:text-base lg:col-span-5">
                A complete learning experience for computer systems, operating
                systems, command-line tools, networking and artificial intelligence
                — structured around verified course materials.
              </p>
            </div>
          </Reveal>

          {/* Dynamic Hairline Metrics Strip */}
          <div className="mt-12 grid grid-cols-2 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-elevated sm:grid-cols-3 lg:grid-cols-6 lg:divide-x lg:divide-y-0">
            {dynamicMetrics.map((metric) => (
              <Link
                key={metric.label}
                href={metric.href}
                className="group flex flex-col justify-between p-5 transition-colors hover:bg-surface"
              >
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-subtle transition-colors group-hover:text-foreground">
                  {metric.label}
                </span>
                <span className="mt-4 text-3xl font-semibold tabular-nums tracking-[-0.03em] text-foreground sm:text-4xl">
                  {metric.value}
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-8">
            <ContinueReading />
          </div>
        </div>
      </section>

      {/* SECTION 04 — INTERACTIVE LEARNING PLATFORM (01 / THE LEARNING EXPERIENCE) */}
      <PlatformExplorer />

      {/* SECTION 05 — LEARNING METHODOLOGY (02 / FOUR-STAGE SEQUENCE) */}
      <section className="border-b border-border py-20 lg:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
          <Reveal>
            <div className="space-y-3">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-subtle">
                02 / Learning Methodology
              </p>
              <h2 className="max-w-3xl text-3xl font-medium leading-[1.06] tracking-[-0.03em] text-foreground sm:text-4xl lg:text-[2.75rem]">
                A structured progression from first principles to exam mastery.
              </h2>
            </div>
          </Reveal>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {METHODOLOGY_STEPS.map((step, idx) => (
              <Reveal key={step.num} delayMs={idx * 75}>
                <div
                  className={`flex h-full flex-col justify-between rounded-3xl border p-7 transition-transform duration-200 hover:-translate-y-0.5 ${step.surface}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="opacity-90">{step.svg}</div>
                    <span className={`font-mono text-sm font-medium tabular-nums ${step.mutedText}`}>
                      {step.num}
                    </span>
                  </div>

                  <div className="mt-12 space-y-2">
                    <h3 className="text-2xl font-medium tracking-[-0.025em]">
                      {step.title}
                    </h3>
                    <p className={`text-xs font-medium ${step.mutedText}`}>
                      {step.subtitle}
                    </p>
                    <p className={`pt-2 text-sm leading-relaxed ${step.mutedText}`}>
                      {step.desc}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 06 — CURRICULUM EXPLORER (03 / EXPLORE THE CURRICULUM) */}
      <CurriculumShowcase modules={modules} />

      {/* SECTION 07 — PRACTICAL CLI CHALLENGES (PRIMERO CASE-STUDY SPLIT) */}
      <section className="border-b border-border py-20 lg:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
          <Reveal>
            <div className="overflow-hidden rounded-3xl border border-border bg-elevated p-6 sm:p-10 lg:p-12">
              <div className="grid items-center gap-10 lg:grid-cols-12">
                {/* Left Terminal & Directory Preview */}
                <div className="space-y-4 lg:col-span-6">
                  <div className="overflow-hidden rounded-2xl border border-border bg-[#111111] text-[#FAFAFA]">
                    <div className="flex items-center justify-between border-b border-white/10 bg-[#1B1B1B] px-4 py-2.5">
                      <span className="font-mono text-[11px] text-[#A3A3A3]">
                        {featuredChallenge?.id ?? "cli-contest"} · sandbox
                      </span>
                      <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] text-white/80">
                        man-page required
                      </span>
                    </div>
                    <div className="space-y-2 p-5 font-mono text-xs leading-relaxed">
                      <p className="text-[#737373]"># Initial directory tree</p>
                      <p className="text-[#D4D4D4]">
                        workspace/ ├── logs/ ├── data/ └── reports/
                      </p>
                      <p className="pt-2 text-[#737373]"># Discover flags independently</p>
                      <p>
                        <span className="text-[#A3A3A3]">$</span> man sort | grep -E &quot;(-k|-n|-r)&quot;
                      </p>
                      <p className="text-[#4ADE80]">
                        ✓ Dynamic dataset validator ready ({contestChallenges.length} challenges)
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right Editorial Explanation */}
                <div className="space-y-6 lg:col-span-6">
                  <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-subtle">
                    04 / Practical CLI Challenges
                  </p>
                  <div className="space-y-3">
                    <h2 className="text-3xl font-medium leading-[1.1] tracking-[-0.03em] text-foreground sm:text-4xl">
                      {featuredChallenge?.title ?? "University-style CLI contest problems."}
                    </h2>
                    <p className="text-sm leading-relaxed text-muted sm:text-base">
                      {featuredChallenge?.scenario ??
                        "Solve realistic command-line problems inside an isolated virtual filesystem. Learn to inspect man pages, discover unfamiliar flags, and validate outputs against dynamic datasets."}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-y border-border py-4 font-mono text-xs">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-subtle">
                        Challenge Suite
                      </p>
                      <p className="mt-1 font-medium text-foreground">
                        {contestChallenges.length} curated problems
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-subtle">
                        Core Skill
                      </p>
                      <p className="mt-1 font-medium text-foreground">
                        man-page discovery &amp; pipes
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/playground"
                    className="inline-flex items-center gap-3 rounded-full bg-accent py-2 pl-6 pr-2 text-sm font-semibold text-accent-fg transition-colors hover:bg-accent-hover"
                  >
                    <span>Start Challenge</span>
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-background text-foreground">
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* SECTION 08 — INTERACTIVE LABORATORIES */}
      <section className="border-b border-border py-20 lg:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="space-y-3">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-subtle">
                05 / Interactive Laboratories
              </p>
              <h2 className="max-w-2xl text-3xl font-medium leading-[1.06] tracking-[-0.03em] text-foreground sm:text-4xl">
                Eight live simulators for systems &amp; AI mechanics.
              </h2>
            </div>
            <Link
              href="/playground?tab=visualizers"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-foreground"
            >
              <span>Open all laboratories</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {LABS_PREVIEW.map((lab) => {
              const Icon = lab.icon;
              return (
                <Link
                  key={lab.id}
                  href={`/playground?tab=visualizers&lab=${lab.id}`}
                  className="group flex flex-col justify-between rounded-2xl border border-border bg-elevated p-6 transition-colors hover:border-border-strong hover:bg-surface"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-subtle">
                      {lab.tag}
                    </span>
                    <Icon
                      className="h-4 w-4 text-subtle transition-colors group-hover:text-foreground"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-8 space-y-2">
                    <h3 className="text-lg font-medium tracking-[-0.02em] text-foreground">
                      {lab.title}
                    </h3>
                    <p className="text-xs leading-relaxed text-muted">
                      {lab.desc}
                    </p>
                  </div>
                  <div className="mt-5 flex items-center gap-1 font-mono text-[11px] text-foreground opacity-75 transition-opacity group-hover:opacity-100">
                    <span>Launch lab</span>
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 09 — RESEARCH PAPER LIBRARY */}
      <section className="border-b border-border py-20 lg:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="space-y-3">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-subtle">
                06 / Research Paper Library
              </p>
              <h2 className="max-w-2xl text-3xl font-medium leading-[1.06] tracking-[-0.03em] text-foreground sm:text-4xl">
                Foundational papers behind modern computing &amp; AI.
              </h2>
            </div>
            <Link
              href="/resources#papers"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-foreground"
            >
              <span>Browse all {papers.length} papers</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-12 divide-y divide-border border-y border-border">
            {papers.slice(0, 6).map((paper) => (
              <Link
                key={paper.slug}
                href={`/papers/${paper.slug}`}
                className="group grid items-baseline gap-4 py-5 transition-colors hover:bg-elevated/60 sm:px-3 lg:grid-cols-12"
              >
                <span className="font-mono text-xs tabular-nums text-subtle lg:col-span-1">
                  {paper.year}
                </span>
                <div className="space-y-1 lg:col-span-5">
                  <h3 className="text-base font-medium tracking-[-0.015em] text-foreground group-hover:underline sm:text-lg">
                    {paper.title}
                  </h3>
                  <p className="font-mono text-[11px] text-subtle">
                    {paper.authors}
                  </p>
                </div>
                <p className="text-sm leading-relaxed text-muted lg:col-span-4">
                  {paper.oneLineTakeaway}
                </p>
                <div className="flex items-center justify-end gap-1.5 font-mono text-xs text-foreground lg:col-span-2">
                  <span>Read explanation</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 10 — EXAMINATION CENTRE (PRIMERO DARK INK PANEL) */}
      <section className="border-b border-border py-20 lg:py-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
          <div className="bg-dot-matrix-dark overflow-hidden rounded-3xl border border-border bg-[#141414] p-7 text-[#FAFAFA] sm:p-12 lg:p-16">
            <div className="grid gap-12 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-6">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#A3A3A3]">
                  07 / Examination Centre
                </p>
                <h2 className="text-3xl font-medium leading-[1.08] tracking-[-0.03em] text-white sm:text-4xl lg:text-[2.75rem]">
                  {mockExams.length} full-length mock examinations built for real assessment.
                </h2>
                <p className="max-w-lg text-sm leading-relaxed text-[#A3A3A3] sm:text-base">
                  Practise mixed-concept questions, numerical architecture problems,
                  case studies, and matching exercises with instant grading and
                  detailed explanations.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    href="/playground?tab=mock-tests"
                    className="inline-flex items-center gap-3 rounded-full bg-white py-2 pl-6 pr-2 text-sm font-semibold text-[#171717] transition-opacity hover:opacity-90"
                  >
                    <span>Open Examination Centre</span>
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#171717] text-white">
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </Link>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:col-span-6">
                {mockExams.slice(0, 4).map((exam, i) => (
                  <Link
                    key={exam.id}
                    href={`/mock-tests/${exam.id}`}
                    className="group flex flex-col justify-between rounded-2xl border border-white/15 bg-white/[0.04] p-5 transition-colors hover:border-white/35 hover:bg-white/[0.08]"
                  >
                    <div className="flex items-center justify-between font-mono text-[11px] text-[#A3A3A3]">
                      <span>EXAM {String(i + 1).padStart(2, "0")}</span>
                      <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    </div>
                    <div className="mt-6 space-y-1">
                      <p className="text-base font-medium text-white group-hover:underline">
                        {exam.title}
                      </p>
                      <p className="font-mono text-[11px] text-[#A3A3A3]">
                        {exam.questions.length} questions · {exam.recommendedMinutes} min
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 11 — FINAL LEARNING CALL TO ACTION */}
      <section className="py-20 lg:py-28">
        <div className="mx-auto max-w-[1440px] px-5 text-center sm:px-8 lg:px-10">
          <div className="mx-auto max-w-2xl space-y-7">
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-subtle">
              SNAI. — Systems &amp; AI Essentials
            </p>
            <h2 className="text-3xl font-medium leading-[1.08] tracking-[-0.03em] text-foreground sm:text-5xl">
              Everything you need to understand SNAI. One connected learning experience.
            </h2>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
              <Link
                href="/notes"
                className="inline-flex items-center gap-3 rounded-full bg-accent py-2 pl-6 pr-2 text-sm font-semibold text-accent-fg transition-colors hover:bg-accent-hover"
              >
                <span>Start Learning</span>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-background text-foreground">
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
              <Link
                href="/playground?tab=mock-tests"
                className="inline-flex items-center gap-2 rounded-full border border-border-strong px-6 py-3 text-sm font-medium text-foreground transition-colors hover:bg-surface"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span>Take a Mock Test</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
