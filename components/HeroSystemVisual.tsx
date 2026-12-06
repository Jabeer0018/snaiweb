"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Cpu, Layers, Network, Terminal } from "lucide-react";
import { cn } from "@/lib/utils";

type NodeId = "cli" | "network" | "memory" | "ai";

interface SystemNode {
  id: NodeId;
  label: string;
  tag: string;
  items: string[];
  summary: string;
  href: string;
  cta: string;
  icon: typeof Terminal;
}

const NODES: SystemNode[] = [
  {
    id: "cli",
    label: "TERMINAL / CLI",
    tag: "01 · SHELL",
    items: ["grep", "sort", "chmod", "man"],
    summary: "Master UNIX pipelines, file permissions, text processing, and manual discovery.",
    href: "/commands",
    cta: "Command Library",
    icon: Terminal,
  },
  {
    id: "network",
    label: "NETWORK",
    tag: "02 · PROTOCOLS",
    items: ["TCP/IP", "DNS", "HTTP", "Routing"],
    summary: "Trace packets, resolution, and layered transport from sockets to web requests.",
    href: "/playground?tab=visualizers",
    cta: "Network Lab",
    icon: Network,
  },
  {
    id: "memory",
    label: "MEMORY",
    tag: "03 · ARCHITECTURE",
    items: ["RAM", "Cache", "Virtual Memory"],
    summary: "Understand binary addressing, paging, CPU caches, and process isolation.",
    href: "/notes",
    cta: "Systems Notes",
    icon: Layers,
  },
  {
    id: "ai",
    label: "AI MODEL",
    tag: "04 · INTELLIGENCE",
    items: ["LLM", "Training", "Inference", "Evaluation"],
    summary: "Explore transformers, attention mechanisms, tokenization, and modern AI papers.",
    href: "/resources#papers",
    cta: "Research Papers",
    icon: Cpu,
  },
];

export function HeroSystemVisual() {
  const [activeId, setActiveId] = useState<NodeId>("cli");
  const activeNode = NODES.find((n) => n.id === activeId) ?? NODES[0];

  return (
    <div className="relative overflow-hidden rounded-3xl border border-border bg-elevated p-5 sm:p-7">
      {/* Subtle architectural dot grid */}
      <div
        aria-hidden="true"
        className="bg-grid-subtle pointer-events-none absolute inset-0 opacity-60"
      />

      {/* Top Status Bar */}
      <div className="relative z-10 flex items-center justify-between border-b border-border pb-4">
        <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-subtle">
          <span className="h-2 w-2 rounded-full bg-emerald-accent" />
          <span>System Architecture Bus</span>
        </div>
        <span className="font-mono text-[11px] text-subtle">
          Interactive · Select Node
        </span>
      </div>

      {/* Isometric / Orthogonal Architecture Diagram */}
      <div className="relative z-10 my-6">
        {/* SVG Orthogonal Circuit Connections (Desktop & Tablet) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 300"
          className="pointer-events-none absolute inset-0 hidden h-full w-full sm:block"
          preserveAspectRatio="none"
        >
          {/* Top-Left (CLI) to Center */}
          <path
            d="M 155 68 L 235 68 L 235 150 L 265 150"
            fill="none"
            stroke="currentColor"
            strokeWidth={activeId === "cli" ? "2" : "1"}
            className={cn(
              "transition-colors duration-300",
              activeId === "cli"
                ? "text-foreground snai-flow-line"
                : "text-border-strong"
            )}
          />
          {/* Top-Right (Network) to Center */}
          <path
            d="M 445 68 L 365 68 L 365 150 L 335 150"
            fill="none"
            stroke="currentColor"
            strokeWidth={activeId === "network" ? "2" : "1"}
            className={cn(
              "transition-colors duration-300",
              activeId === "network"
                ? "text-foreground snai-flow-line"
                : "text-border-strong"
            )}
          />
          {/* Bottom-Left (Memory) to Center */}
          <path
            d="M 155 232 L 235 232 L 235 150 L 265 150"
            fill="none"
            stroke="currentColor"
            strokeWidth={activeId === "memory" ? "2" : "1"}
            className={cn(
              "transition-colors duration-300",
              activeId === "memory"
                ? "text-foreground snai-flow-line"
                : "text-border-strong"
            )}
          />
          {/* Bottom-Right (AI) to Center */}
          <path
            d="M 445 232 L 365 232 L 365 150 L 335 150"
            fill="none"
            stroke="currentColor"
            strokeWidth={activeId === "ai" ? "2" : "1"}
            className={cn(
              "transition-colors duration-300",
              activeId === "ai"
                ? "text-foreground snai-flow-line"
                : "text-border-strong"
            )}
          />
        </svg>

        {/* 3-Column Interactive Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:items-center sm:gap-5">
          {/* Left Column: CLI + Memory */}
          <div className="space-y-4">
            {[NODES[0], NODES[2]].map((node) => {
              const Icon = node.icon;
              const isActive = activeId === node.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setActiveId(node.id)}
                  onMouseEnter={() => setActiveId(node.id)}
                  aria-pressed={isActive}
                  className={cn(
                    "w-full rounded-2xl border p-4 text-left transition-all duration-200",
                    isActive
                      ? "border-foreground bg-background shadow-card-hover"
                      : "border-border bg-surface/90 hover:border-border-strong hover:bg-background"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-subtle">
                      {node.label}
                    </span>
                    <Icon
                      className={cn(
                        "h-4 w-4 transition-colors",
                        isActive ? "text-foreground" : "text-subtle"
                      )}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {node.items.map((item) => (
                      <span
                        key={item}
                        className="rounded-md border border-border bg-background px-2 py-0.5 font-mono text-[11px] text-foreground"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Center Column: SNAI. Core Processor */}
          <div className="flex justify-center py-2">
            <div className="relative flex h-36 w-36 flex-col items-center justify-center rounded-2xl border-2 border-foreground bg-[#171717] text-white shadow-lg dark:bg-[#FAFAFA] dark:text-[#171717]">
              {/* Processor Pins */}
              <div
                aria-hidden="true"
                className="absolute -left-2 inset-y-4 flex flex-col justify-between"
              >
                {[0, 1, 2, 3].map((p) => (
                  <span key={p} className="h-1.5 w-2 rounded-l-sm bg-border-strong" />
                ))}
              </div>
              <div
                aria-hidden="true"
                className="absolute -right-2 inset-y-4 flex flex-col justify-between"
              >
                {[0, 1, 2, 3].map((p) => (
                  <span key={p} className="h-1.5 w-2 rounded-r-sm bg-border-strong" />
                ))}
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] opacity-60">
                SYSTEM CORE
              </span>
              <span className="mt-1 text-2xl font-bold tracking-[-0.04em]">
                SNAI.
              </span>
              <span className="mt-2 rounded-full border border-current/20 px-2.5 py-0.5 font-mono text-[10px] opacity-80">
                {activeNode.tag}
              </span>
            </div>
          </div>

          {/* Right Column: Network + AI Model */}
          <div className="space-y-4">
            {[NODES[1], NODES[3]].map((node) => {
              const Icon = node.icon;
              const isActive = activeId === node.id;
              return (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setActiveId(node.id)}
                  onMouseEnter={() => setActiveId(node.id)}
                  aria-pressed={isActive}
                  className={cn(
                    "w-full rounded-2xl border p-4 text-left transition-all duration-200",
                    isActive
                      ? "border-foreground bg-background shadow-card-hover"
                      : "border-border bg-surface/90 hover:border-border-strong hover:bg-background"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-subtle">
                      {node.label}
                    </span>
                    <Icon
                      className={cn(
                        "h-4 w-4 transition-colors",
                        isActive ? "text-foreground" : "text-subtle"
                      )}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {node.items.map((item) => (
                      <span
                        key={item}
                        className="rounded-md border border-border bg-background px-2 py-0.5 font-mono text-[11px] text-foreground"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Bottom Active Node Inspector Bar */}
      <div className="relative z-10 flex flex-col justify-between gap-3 rounded-2xl border border-border bg-background p-4 sm:flex-row sm:items-center">
        <div className="space-y-0.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-subtle">
            {activeNode.tag} · {activeNode.label}
          </p>
          <p className="text-xs leading-relaxed text-muted sm:text-[13px]">
            {activeNode.summary}
          </p>
        </div>
        <Link
          href={activeNode.href}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border-strong bg-surface px-4 py-2 text-xs font-medium text-foreground transition-colors hover:bg-foreground hover:text-background"
        >
          <span>{activeNode.cta}</span>
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
