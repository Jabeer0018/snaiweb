"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Bookmark, X } from "lucide-react";
import { ModuleMeta } from "@/lib/types";
import { GLOBAL_NAV_ITEMS } from "./Navbar";
import { ThemeToggle } from "./ThemeToggle";
import { cn } from "@/lib/utils";

interface MobileNavProps {
  open: boolean;
  onClose: () => void;
  modules: ModuleMeta[];
}

export function MobileNav({ open, onClose, modules }: MobileNavProps) {
  const pathname = usePathname();
  if (!open) return null;

  const activeModule = modules.find((m) =>
    pathname.startsWith(`/notes/${m.slug}`)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#171717] text-[#FAFAFA] lg:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
    >
      {/* Top Bar */}
      <div className="flex h-[62px] items-center justify-between border-b border-white/10 px-5">
        <Link
          href="/"
          onClick={onClose}
          className="text-xl font-bold tracking-[-0.04em] text-white"
        >
          SNAI.
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/20 px-3.5 text-xs font-medium text-white transition-colors hover:bg-white/10"
          >
            <span>Close</span>
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-5 py-8">
        <nav className="space-y-1">
          <Link
            href="/"
            onClick={onClose}
            className={cn(
              "flex items-center justify-between border-b border-white/10 py-3.5 text-2xl font-medium tracking-[-0.02em] transition-colors",
              pathname === "/" ? "text-white" : "text-white/65 hover:text-white"
            )}
          >
            <span>Overview</span>
            <ArrowUpRight className="h-5 w-5 opacity-50" aria-hidden="true" />
          </Link>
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
                onClick={onClose}
                className={cn(
                  "flex items-center justify-between border-b border-white/10 py-3.5 text-2xl font-medium tracking-[-0.02em] transition-colors",
                  active ? "text-white" : "text-white/65 hover:text-white"
                )}
              >
                <span>{item.label}</span>
                <ArrowUpRight className="h-5 w-5 opacity-50" aria-hidden="true" />
              </Link>
            );
          })}
          <Link
            href="/saved"
            onClick={onClose}
            className={cn(
              "flex items-center justify-between border-b border-white/10 py-3.5 text-2xl font-medium tracking-[-0.02em] transition-colors",
              pathname === "/saved" ? "text-white" : "text-white/65 hover:text-white"
            )}
          >
            <span className="flex items-center gap-2.5">
              <Bookmark className="h-5 w-5" aria-hidden="true" />
              Saved
            </span>
            <ArrowUpRight className="h-5 w-5 opacity-50" aria-hidden="true" />
          </Link>
        </nav>

        {activeModule && (
          <div className="mt-8 space-y-3 rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/50">
              Current Module Lessons
            </p>
            <p className="text-sm font-semibold text-white">
              {activeModule.title}
            </p>
            <div className="space-y-1">
              {activeModule.topics.map((t) => {
                const href = `/notes/${activeModule.slug}/${t.slug}`;
                const active = pathname === href;
                return (
                  <Link
                    key={t.slug}
                    href={href}
                    onClick={onClose}
                    className={cn(
                      "block rounded-lg px-3 py-2 text-xs leading-snug transition-colors",
                      active
                        ? "bg-white text-[#171717] font-medium"
                        : "text-white/70 hover:bg-white/10 hover:text-white"
                    )}
                  >
                    {t.title}
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Bottom CTA */}
      <div className="border-t border-white/10 p-5">
        <Link
          href="/notes"
          onClick={onClose}
          className="flex w-full items-center justify-between rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-[#171717]"
        >
          <span>Start Learning</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
