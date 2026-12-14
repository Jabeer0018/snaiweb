"use client";
import Link from "next/link";
import { useRef } from "react";
import {
  LayoutDashboard,
  BookOpen,
  TerminalSquare,
  Library,
  ClipboardList,
  RotateCcw,
  FolderOpen,
  Bookmark,
  ChartNoAxesColumn,
  Settings,
  PanelLeft,
  Menu,
  Search,
  X,
  Layers,
  Compass,
} from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
const links = [
  ["/", "Dashboard", LayoutDashboard],
  ["/notes", "Learn", BookOpen],
  ["/playground", "Playground", TerminalSquare],
  ["/commands", "Commands", Library],
  ["/practice", "Exam prep", ClipboardList],
  ["/revision", "Revision", RotateCcw],
  ["/resources", "Resources", FolderOpen],
  ["/saved", "Bookmarks", Bookmark],
  ["/progress", "Progress", ChartNoAxesColumn],
  ["/settings", "Settings", Settings],
  ["/guide", "Student guide", Compass],
] as const;
export function WorkspaceNav({
  path,
  compact,
  toggle,
  search,
}: {
  path: string;
  compact: boolean;
  toggle: () => void;
  search: () => void;
}) {
  const drawer = useRef<HTMLDialogElement>(null);
  const current =
    links.find(([url]) => url === path || path.startsWith(url + "/")) ??
    (path.startsWith("/mock-tests")
      ? links[4]
      : path.startsWith("/papers")
        ? links[6]
        : undefined);
  const nav = (
    <>
      <Link className="word" href="/" aria-label="SNAI home">
        <Layers size={31} strokeWidth={2.6} />
        <span>SNAI</span>
      </Link>
      <nav aria-label="Study navigation">
        {links.map(([href, label, Icon], i) => (
          <div key={href}>
            {[0, 4, 7].includes(i) && (
              <small>
                {i === 0 ? "Workspace" : i === 4 ? "Study tools" : "Personal"}
              </small>
            )}
            <Link
              href={href}
              aria-label={label}
              title={label}
              aria-current={current?.[0] === href ? "page" : undefined}
            >
              <Icon size={19} />
              <span>{label}</span>
            </Link>
          </div>
        ))}
      </nav>
    </>
  );
  return (
    <>
      <div className="rail">
        {nav}
        <button
          className="collapseBtn"
          aria-label="Toggle sidebar"
          aria-expanded={!compact}
          onClick={toggle}
        >
          <PanelLeft size={18} />
          <span>Collapse sidebar</span>
        </button>
      </div>
      <dialog
        ref={drawer}
        className="drawer"
        onClick={(e) => {
          if (
            (e.target as Element).closest("a,button") ||
            e.target === drawer.current
          )
            drawer.current?.close();
        }}
      >
        <button aria-label="Close navigation">
          <X />
        </button>
        {nav}
      </dialog>
      <header className="topline interior-nav">
        <button
          className="hamb"
          aria-label="Open navigation"
          onClick={() => drawer.current?.showModal()}
        >
          <Menu />
        </button>
        <b>{current?.[1] ?? "SNAI"}</b>
        <button
          className="lookup"
          onClick={search}
          aria-label="Search course content"
        >
          <Search size={17} />
          <span>Search lessons, commands…</span>
          <kbd>⌘ K</kbd>
        </button>
        <ThemeToggle />
      </header>
    </>
  );
}
