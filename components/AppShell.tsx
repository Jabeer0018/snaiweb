"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { ModuleMeta, SearchDocument } from "@/lib/types";
import { StudioNav } from "./home/StudioNav";
import { Navbar } from "./Navbar";
import { MobileNav } from "./MobileNav";
import { SearchModal } from "./SearchModal";
import { ContextualModuleSidebar } from "./ContextualModuleSidebar";

interface AppShellProps {
  modules: ModuleMeta[];
  searchDocuments: SearchDocument[];
  children: React.ReactNode;
}

export function AppShell({
  modules,
  searchDocuments,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const isHome = pathname === "/";
  const isInsideModule = modules.some((m) =>
    pathname.startsWith(`/notes/${m.slug}`)
  );

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (pathname === "/lab" || document.querySelector("dialog[open]")) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [pathname]);

  if (pathname === "/lab") return <main id="main-content">{children}</main>;
  return (
    <div data-room={isHome?undefined:pathname.split("/")[1]} className="flex min-h-screen flex-col bg-background text-foreground">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[200] focus:rounded-lg focus:bg-foreground focus:p-3 focus:text-background">Skip to content</a>
      {isHome ? <StudioNav search={()=>setSearchOpen(true)}/> : <Navbar
        onOpenMobileNav={() => setMobileOpen(true)}
        onOpenSearch={() => setSearchOpen(true)}
      />}

      <MobileNav
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        modules={modules}
      />

      {isHome ? (
        <main id="main-content" tabIndex={-1} className="flex-1">{children}</main>
      ) : (
        <div className="interior-wrap mx-auto flex w-full max-w-[1440px] flex-1 gap-8 px-5 py-8 sm:px-8 lg:px-10">
          {isInsideModule && <ContextualModuleSidebar modules={modules} />}
          <main id="main-content" tabIndex={-1} className="min-w-0 flex-1">{children}</main>
        </div>
      )}

      {/* Primero-inspired Editorial Footer */}
      {!isHome && <footer className="border-t border-border bg-[#171717] text-[#FAFAFA] dark:bg-[#050505]">
        <div className="mx-auto max-w-[1440px] px-5 pb-10 pt-16 sm:px-8 lg:px-10">
          <div className="grid gap-12 lg:grid-cols-12">
            {/* Left Statement & CTA */}
            <div className="space-y-6 lg:col-span-5">
              <div className="space-y-3">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#A3A3A3]">
                  SNAI. — Systems &amp; AI Essentials
                </p>
                <h2 className="max-w-md text-2xl font-medium leading-[1.15] tracking-[-0.03em] text-white sm:text-3xl">
                  Explore how computers work. Learn by running commands.
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/notes"
                  className="inline-flex items-center gap-2.5 rounded-full bg-white py-2 pl-5 pr-2 text-sm font-semibold text-[#171717] transition-opacity hover:opacity-90"
                >
                  <span>Start Learning</span>
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-[#171717] text-white">
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
                <Link
                  href="/playground?tab=mock-tests"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-white/50 hover:bg-white/5"
                >
                  <span>Take a Mock Test</span>
                </Link>
              </div>
            </div>

            {/* Right Directory Columns */}
            <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-7">
              <div className="space-y-3">
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#737373]">
                  Learning
                </p>
                <ul className="space-y-2.5 text-sm text-[#D4D4D4]">
                  <li>
                    <Link href="/notes" className="transition-colors hover:text-white">
                      Curriculum
                    </Link>
                  </li>
                  <li>
                    <Link href="/commands" className="transition-colors hover:text-white">
                      Commands
                    </Link>
                  </li>
                  <li>
                    <Link href="/resources#papers" className="transition-colors hover:text-white">
                      Research Papers
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#737373]">
                  Practice
                </p>
                <ul className="space-y-2.5 text-sm text-[#D4D4D4]">
                  <li>
                    <Link href="/playground" className="transition-colors hover:text-white">
                      Practical Challenges
                    </Link>
                  </li>
                  <li>
                    <Link href="/playground?tab=visualizers" className="transition-colors hover:text-white">
                      Interactive Labs
                    </Link>
                  </li>
                  <li>
                    <Link href="/playground?tab=quizzes" className="transition-colors hover:text-white">
                      Theory Quizzes
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#737373]">
                  Assessment
                </p>
                <ul className="space-y-2.5 text-sm text-[#D4D4D4]">
                  <li>
                    <Link href="/playground?tab=mock-tests" className="transition-colors hover:text-white">
                      Mock Tests
                    </Link>
                  </li>
                  <li>
                    <Link href="/revision" className="transition-colors hover:text-white">
                      Revision
                    </Link>
                  </li>
                  <li>
                    <Link href="/saved" className="transition-colors hover:text-white">
                      Saved Content
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#737373]">
                  Resources
                </p>
                <ul className="space-y-2.5 text-sm text-[#D4D4D4]">
                  <li>
                    <Link href="/resources" className="transition-colors hover:text-white">
                      Course Resources
                    </Link>
                  </li>
                  <li>
                    <Link href="/privacy" className="transition-colors hover:text-white">
                      Privacy
                    </Link>
                  </li>
                  <li>
                    <Link href="/terms" className="transition-colors hover:text-white">
                      Terms
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="mt-14 flex flex-col justify-between gap-4 border-t border-white/15 pt-6 font-mono text-[11px] uppercase tracking-[0.08em] text-[#A3A3A3] sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <span className="font-sans text-sm font-bold tracking-[-0.03em] text-white">
                SNAI.
              </span>
              <span>Student Learning Resource · Public Edition</span>
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <span>Unrestricted Academic Access</span>
              <Link href="/privacy" className="transition-colors hover:text-white">
                Privacy
              </Link>
              <Link href="/terms" className="transition-colors hover:text-white">
                Terms
              </Link>
            </div>
          </div>
        </div>
      </footer>}

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        documents={searchDocuments}
      />
    </div>
  );
}
