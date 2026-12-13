"use client";
import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import {
  Search,
  Bookmark,
  Sun,
  Moon,
  Menu,
  X,
  ArrowUpRight,
} from "lucide-react";
import { ThemeToggle } from "../ThemeToggle";
import {
  setStoredTheme,
  applyThemePreference,
  getStoredTheme,
} from "@/lib/storage";
const links = [
  ["Learn", "/notes"],
  ["Playground", "/playground"],
  ["Revision", "/revision"],
  ["Commands", "/commands"],
  ["Resources", "/resources"],
  ["Study plan", "#plan"],
  ["Quizzes", "/playground?tab=quizzes"],
  ["Mock exams", "/playground?tab=mock-tests"],
  ["Exam builder", "/practice"],
  ["Visualizers", "/playground?tab=visualizers"],
  ["Saved", "/saved"],
  ["Papers", "/resources#papers"],
];
export function StudioNav({ search }: { search: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [stage, set] = useState(0);
  useEffect(() => {
    function update() {
      const at = (id: string) =>
        (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <
        innerHeight * 0.5;
      set(at("plan") ? 2 : at("labs") ? 1 : 0);
    }
    function theme() {
      applyThemePreference(getStoredTheme());
    }
    update();
    theme();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("storage", theme);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("storage", theme);
    };
  }, []);
  return (
    <>
      <header className="sNav">
        <a href="#intro" className="sLogo" aria-label="SNAI home">
          SN
          <br />
          AI
        </a>
        <nav aria-label="Global navigation">
          {links.slice(0, 3).map(([name, url]) => (
            <Link href={url} key={name}>
              {name}
            </Link>
          ))}
          <button
            onClick={() => dialog.current?.showModal()}
            aria-haspopup="dialog"
          >
            Menu <Menu size={17} />
          </button>
        </nav>
      </header>
      <div className="sDock">
        <button
          aria-label="Search course content"
          title="Search (⌘ K)"
          onClick={search}
        >
          <Search />
        </button>
        <Link href="/saved" aria-label="Saved content" title="Saved">
          <Bookmark />
        </Link>
        <button
          className="dark:hidden"
          aria-label="Dark theme"
          title="Dark theme"
          onClick={() => setStoredTheme("dark")}
        >
          <Moon />
        </button>
        <button
          className="hidden dark:block"
          aria-label="Light theme"
          title="Light theme"
          onClick={() => setStoredTheme("light")}
        >
          <Sun />
        </button>
      </div>
      <a className="sScroll" href={["#labs", "#plan", "#intro"][stage]}>
        {stage === 2 ? "Top" : "Scroll"}
      </a>
      <dialog ref={dialog} aria-label="Site menu" className="sMenu">
        <div>
          <div className="sMenuBar">
            <ThemeToggle />
            <button
              aria-label="Close menu"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
          </div>
          <nav>
            {links.map(([name, url], i) => (
              <Link
                key={name}
                href={url}
                onClick={() => dialog.current?.close()}
              >
                <small>{String(i + 1).padStart(2, "0")}</small>
                {name}
                <ArrowUpRight />
              </Link>
            ))}
          </nav>
          <div className="sMenuBar">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </div>
        </div>
      </dialog>
    </>
  );
}
