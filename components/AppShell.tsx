"use client";

import Link from "next/link";
import { getStoredTheme, applyThemePreference } from "@/lib/storage";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ModuleMeta, SearchDocument } from "@/lib/types";
import { WorkspaceNav } from "./WorkspaceNav";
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
  const [compact, collapse] = useState(false);
  const [failed, warn] = useState(false);
  useEffect(() => {
    try {
      collapse(localStorage.getItem("snai-compact") === "1");
    } catch {}
    const full = () => warn(true);
    window.addEventListener("snai-full", full);
    function reconcile(e: StorageEvent) {
      if (
        e.key === null ||
        e.key === "snai_progress_v1" ||
        e.key === "snai_bookmarks_v1"
      )
        window.dispatchEvent(new Event("snai-storage-change"));
      if (e.key === null || e.key === "snai-theme") {
        applyThemePreference(getStoredTheme());
        window.dispatchEvent(new Event("snai-theme-change"));
      }
    }
    window.addEventListener("storage", reconcile);
    return () => {
      window.removeEventListener("snai-full", full);
      window.removeEventListener("storage", reconcile);
    };
  }, []);
  const [searchOpen, setSearchOpen] = useState(false);

  const isHome = pathname === "/";
  const isInsideModule = modules.some((m) =>
    pathname.startsWith(`/notes/${m.slug}`),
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

  if (pathname === "/lab")
    return (
      <main id="main-content">
        {children}
      </main>
    );
  return (
    <div
      data-room={isHome ? undefined : pathname.split("/")[1]}
      className={
        "workspace flex min-h-screen flex-col bg-background text-foreground" +
        (compact ? " compact" : "")
      }
    >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[200] focus:rounded-lg focus:bg-foreground focus:p-3 focus:text-background"
      >
        Skip to content
      </a>
      <WorkspaceNav
        path={pathname}
        compact={compact}
        toggle={() => {
          collapse(!compact);
          try {
            localStorage.setItem("snai-compact", compact ? "0" : "1");
          } catch {}
        }}
        search={() => setSearchOpen(true)}
      />
      {failed && (
        <p role="alert" className="p-4">
          Browser storage unavailable. Recent changes may be lost.{" "}
          <button onClick={() => warn(false)}>Dismiss</button>
        </p>
      )}
      {isHome ? (
        <main id="main-content" tabIndex={-1} className="flex-1">
          {children}
        </main>
      ) : (
        <div className="interior-wrap mx-auto flex w-full max-w-[1440px] flex-1 gap-8 px-5 py-8 sm:px-8 lg:px-10">
          {isInsideModule && <ContextualModuleSidebar modules={modules} />}
          <main id="main-content" tabIndex={-1} className="min-w-0 flex-1">
            {children}
          </main>
        </div>
      )}

      <div className="endlinks">
        <Link href="/privacy">Privacy</Link>
        <Link href="/terms">Terms</Link>
      </div>
      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        documents={searchDocuments}
      />
    </div>
  );
}
