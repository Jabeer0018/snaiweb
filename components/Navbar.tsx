"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Bookmark, Menu, Search } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { cn } from "@/lib/utils";

interface NavbarProps {
  onOpenMobileNav: () => void;
  onOpenSearch: () => void;
}

export const GLOBAL_NAV_ITEMS = [
  { href: "/notes", label: "Learn" },
  { href: "/commands", label: "Commands" },
  { href: "/playground", label: "Playground" },
  { href: "/revision", label: "Revision" },
  { href: "/resources", label: "Resources" },
];

export function Navbar({ onOpenMobileNav, onOpenSearch }: NavbarProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "interior-nav sticky top-0 z-30 h-[62px] border-b transition-[background-color,border-color,backdrop-filter] duration-300",
        scrolled
          ? "border-border bg-background/95 backdrop-blur-md"
          : "border-border/70 bg-background/95 backdrop-blur-sm"
      )}
    >
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-1 px-2 min-[360px]:gap-3 min-[360px]:px-4 sm:px-8 lg:px-10">
        {/* Left: Brand + Subtitle */}
        <div className="flex items-center gap-2 sm:gap-4">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-surface text-foreground transition-colors hover:border-border-strong lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <Link aria-label="SNAI home"
            href="/"
            className="flex shrink-0 items-center gap-3 text-foreground transition-opacity hover:opacity-80"
          >
            <span aria-label="SNAI" className="text-lg leading-[0.86] font-bold tracking-[-0.04em]">SN<br/>AI</span>
            <span className="hidden whitespace-nowrap border-l border-border pl-3 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-subtle xl:inline-block">
              Systems &amp; AI Essentials
            </span>
          </Link>
        </div>

        {/* Center: Primary Navigation */}
        <nav
          aria-label="Global navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {GLOBAL_NAV_ITEMS.map((item) => {
            const active =
              item.href === "/playground"
                ? pathname.startsWith("/playground") ||
                  pathname.startsWith("/mock-tests") ||
                  pathname.startsWith("/mcqs")
                : item.href === "/resources"
                  ? pathname.startsWith("/resources") ||
                    pathname.startsWith("/papers")
                  : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative px-3 py-2 text-[13.5px] font-medium transition-colors duration-150",
                  active
                    ? "text-foreground"
                    : "text-muted hover:text-foreground"
                )}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3 -bottom-[1px] h-[1.5px] bg-foreground"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: Search, Saved, Theme */}
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search course content"
            className="flex h-9 items-center gap-2 rounded-full border border-border bg-surface px-2.5 sm:px-3.5 text-xs text-muted transition-colors hover:border-border-strong hover:text-foreground sm:w-48 sm:justify-between"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Search anything...</span>
            </span>
            <kbd className="hidden rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] text-subtle sm:inline">
              ⌘K
            </kbd>
          </button>

          <Link
            href="/saved"
            aria-label="Saved content"
            title="Saved content"
            className={cn(
              "inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface transition-colors hover:border-border-strong hover:text-foreground",
              pathname === "/saved"
                ? "border-border-strong bg-elevated text-foreground"
                : "text-muted"
            )}
          >
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
