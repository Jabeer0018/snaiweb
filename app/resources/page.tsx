import { Folio } from "@/components/Folio";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Clock,
  ExternalLink,
  FileText,
  Layers,
  Terminal,
} from "lucide-react";
import { getAllPapers, getAllResources } from "@/lib/content";
import { formatDate } from "@/lib/utils";

export const metadata = {
  title: "Resources & Research Papers",
  description:
    "Foundational computing and AI research papers, study guides, official documentation references, and supplementary course resources.",
};

const OFFICIAL_DOCS = [
  {
    title: "POSIX & GNU Coreutils Manual",
    category: "Operating Systems & CLI",
    description:
      "Authoritative reference for standard UNIX utilities (`ls`, `cp`, `mv`, `grep`, `sort`, `wc`, `chmod`, `find`) and shell conventions.",
    href: "https://www.gnu.org/software/coreutils/manual/",
    internalHref: "/commands",
    internalLabel: "Open SNAI Command Library",
  },
  {
    title: "Pro Git & Official Git Reference",
    category: "Version Control",
    description:
      "Complete reference for commits, branching, merging, rebasing, and remote GitHub workflows.",
    href: "https://git-scm.com/doc",
    internalHref: "/notes/09-git-github",
    internalLabel: "Open Git Module Notes",
  },
  {
    title: "Linux Programmer's Manual (man7.org)",
    category: "System Calls & Manuals",
    description:
      "Upstream Linux manual pages covering commands, flags, exit codes, and filesystem semantics.",
    href: "https://man7.org/linux/man-pages/",
    internalHref: "/playground",
    internalLabel: "Practise Reading Manuals",
  },
  {
    title: "IETF RFC Standards & MDN HTTP Guide",
    category: "Networking & Protocols",
    description:
      "Protocol specifications for TCP/IP, DNS resolution, HTTP methods, status codes, and TLS.",
    href: "https://developer.mozilla.org/en-US/docs/Web/HTTP",
    internalHref: "/notes/11-the-network",
    internalLabel: "Open Networking Notes",
  },
];

export default function ResourcesPage() {
  const papers = getAllPapers();
  const resources = getAllResources();
  const act1 = papers.filter((p) => p.act.startsWith("Foundations"));
  const act2 = papers.filter((p) => p.act.startsWith("Training"));

  return (
    <div className="space-y-14">
      {/* Header */}
      <header className="folio space-y-4 border-b border-border pb-8">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-subtle">
          Academic Archive · Papers, Documentation &amp; Materials
        </p>
        <h1 className="text-3xl font-semibold tracking-[-0.035em] text-foreground sm:text-5xl">
          Resources &amp; Research Papers
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-muted sm:text-base">
          Foundational computer science and AI papers from Turing (1936) to
          GPT-3 (2020), structured study guides, official documentation
          references, and supplementary learning materials.
        </p>

        {/* Quick Category Anchors */}
        <nav
          aria-label="Resource categories"
          className="flex flex-wrap gap-2 pt-2"
        >
          <a
            href="#papers"
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-elevated px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Research Papers ({papers.length})</span>
          </a>
          <a
            href="#documentation"
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-elevated px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface"
          >
            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Official Documentation ({OFFICIAL_DOCS.length})</span>
          </a>
          <a
            href="#materials"
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-elevated px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Supplementary Study Materials</span>
          </a>
        </nav>
        <Folio index={5} />
      </header>

      {/* SECTION 1: FOUNDATIONAL RESEARCH PAPERS */}
      <section id="papers" className="scroll-mt-24 space-y-10">
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-4 sm:flex-row sm:items-end">
          <div className="space-y-1.5">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle">
              Modules C15 &amp; C16 — Research Paper Library
            </p>
            <h2 className="text-2xl font-semibold tracking-[-0.025em] text-foreground sm:text-3xl">
              The Ten Papers That Made Computing &amp; AI
            </h2>
          </div>
          <Link
            href="/papers"
            className="inline-flex items-center gap-1 text-xs font-medium text-muted transition-colors hover:text-foreground"
          >
            <span>Standalone Papers View</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Chronological Timeline Strip */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-subtle">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Chronological Timeline (1936–2020)</span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 lg:grid-cols-10">
            {papers.map((paper) => (
              <Link
                key={paper.slug}
                href={`/papers/${paper.slug}`}
                className="group rounded-xl border border-border bg-elevated p-3 transition-colors hover:border-border-strong hover:bg-surface"
              >
                <span className="block font-mono text-xs font-semibold text-foreground">
                  {paper.year}
                </span>
                <span className="mt-1 block text-[11px] leading-snug text-muted group-hover:text-foreground">
                  #{paper.order}{" "}
                  {paper.authors.split(",")[0].split(" ").slice(-1)[0]}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Act I & Act II Paper Study Guides */}
        {[
          {
            title: "Act I — Foundations (1936–1978)",
            subtitle:
              "Module C15 · Computability, Information, Networks & Logic",
            items: act1,
          },
          {
            title: "Act II — From Training to Scale (1986–2020)",
            subtitle:
              "Module C16 · Neural Networks, Attention & Large Language Models",
            items: act2,
          },
        ].map((group) => (
          <div key={group.title} className="space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-3">
              <h3 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-foreground sm:text-xl">
                <Layers className="h-4 w-4 text-subtle" aria-hidden="true" />
                {group.title}
              </h3>
              <span className="font-mono text-xs text-subtle">
                {group.subtitle}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {group.items.map((paper) => (
                <div
                  key={paper.slug}
                  className="flex min-w-0 flex-col justify-between rounded-2xl border border-border bg-elevated p-6 transition-colors hover:border-border-strong hover:bg-surface"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 font-mono text-xs text-subtle">
                      <span>
                        PAPER {String(paper.order).padStart(2, "0")} ·{" "}
                        {paper.year}
                      </span>
                      <span className="min-w-0 text-right text-[11px] leading-snug">
                        {paper.venue}
                      </span>
                    </div>

                    <h4 className="text-lg font-semibold leading-snug tracking-[-0.015em] text-foreground">
                      <Link
                        href={`/papers/${paper.slug}`}
                        className="hover:underline"
                      >
                        {paper.title}
                      </Link>
                    </h4>

                    <p className="font-mono text-[11px] text-subtle">
                      {paper.authors}
                    </p>

                    <p className="text-sm leading-relaxed text-muted">
                      {paper.oneLineTakeaway}
                    </p>

                    <div className="rounded-xl border border-border bg-background/70 p-3 text-xs leading-relaxed text-muted">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-subtle">
                        Historical Context:{" "}
                      </span>
                      {paper.historicalContext}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-xs">
                    <Link
                      href={`/papers/${paper.slug}`}
                      className="inline-flex items-center gap-1.5 font-medium text-foreground hover:underline"
                    >
                      <span>Read full study guide</span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                    </Link>
                    <Link
                      href={paper.moduleHref}
                      className="font-mono text-[11px] text-muted hover:text-foreground hover:underline"
                    >
                      Module Lesson →
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* SECTION 2: OFFICIAL DOCUMENTATION */}
      <section
        id="documentation"
        className="scroll-mt-24 space-y-6 border-t border-border pt-12"
      >
        <div className="space-y-1.5">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle">
            Technical Standards
          </p>
          <h2 className="text-2xl font-semibold tracking-[-0.025em] text-foreground">
            Official Documentation &amp; References
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {OFFICIAL_DOCS.map((doc) => (
            <div
              key={doc.title}
              className="flex min-w-0 flex-col justify-between rounded-2xl border border-border bg-elevated p-5 transition-colors hover:border-border-strong"
            >
              <div className="space-y-2">
                <span className="inline-block rounded border border-border bg-background px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-subtle">
                  {doc.category}
                </span>
                <h3 className="text-base font-semibold text-foreground">
                  {doc.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted">
                  {doc.description}
                </p>
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 text-xs">
                <a
                  href={doc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-medium text-foreground hover:underline"
                >
                  <span>External Docs</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <Link
                  href={doc.internalHref}
                  className="font-mono text-[11px] text-muted hover:text-foreground hover:underline"
                >
                  {doc.internalLabel} →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3: COURSE ARCHIVE & STUDY MATERIALS */}
      <section
        id="materials"
        className="scroll-mt-24 space-y-6 border-t border-border pt-12"
      >
        <div className="space-y-1.5">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle">
            Supplementary Study Materials
          </p>
          <h2 className="text-2xl font-semibold tracking-[-0.025em] text-foreground">
            Course Documents &amp; Revision Companions
          </h2>
        </div>

        {resources.length > 0 && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {resources.map((res) => (
              <a
                key={res.id}
                href={res.url}
                target={res.url.startsWith("http") ? "_blank" : undefined}
                rel={
                  res.url.startsWith("http") ? "noopener noreferrer" : undefined
                }
                className="group flex flex-col justify-between rounded-2xl border border-border bg-elevated p-5 transition-colors hover:border-border-strong hover:bg-surface"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded border border-border bg-background px-2 py-0.5 font-mono text-[11px] uppercase text-muted">
                      <FileText
                        className="h-3 w-3 text-foreground"
                        aria-hidden="true"
                      />
                      {res.type}
                    </span>
                    <ExternalLink
                      className="h-3.5 w-3.5 text-subtle group-hover:text-foreground"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-foreground group-hover:underline">
                    {res.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {res.description}
                  </p>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-subtle">
                  <span>
                    {res.moduleTitle || res.source || "Course resource"}
                  </span>
                  {res.addedAt && <span>{formatDate(res.addedAt)}</span>}
                </div>
              </a>
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Link
            href="/revision"
            className="group rounded-2xl border border-border bg-elevated p-5 transition-colors hover:border-border-strong hover:bg-surface"
          >
            <p className="font-mono text-[10px] uppercase tracking-wider text-subtle">
              Quick Revision
            </p>
            <p className="mt-2 text-base font-semibold text-foreground group-hover:underline">
              Cheat Sheets &amp; Concept Comparisons
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              High-yield exam summaries, definitions, and side-by-side technical
              comparisons.
            </p>
          </Link>

          <Link
            href="/notes/15-five-foundational-papers/five-papers-1936-1978"
            className="group rounded-2xl border border-border bg-elevated p-5 transition-colors hover:border-border-strong hover:bg-surface"
          >
            <p className="font-mono text-[10px] uppercase tracking-wider text-subtle">
              Module C15 Notes
            </p>
            <p className="mt-2 text-base font-semibold text-foreground group-hover:underline">
              Five Foundational Papers (1936–1978)
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Complete lecture notes with expandable comparison tables and
              active recall checks.
            </p>
          </Link>

          <Link
            href="/notes/16-next-five-papers/next-five-papers-1986-2020"
            className="group rounded-2xl border border-border bg-elevated p-5 transition-colors hover:border-border-strong hover:bg-surface"
          >
            <p className="font-mono text-[10px] uppercase tracking-wider text-subtle">
              Module C16 Notes
            </p>
            <p className="mt-2 text-base font-semibold text-foreground group-hover:underline">
              Next Five Papers (1986–2020)
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              From backpropagation and PageRank to AlexNet, Transformers, and
              GPT-3.
            </p>
          </Link>
        </div>
      </section>
    </div>
  );
}
