"use client";
import { useState, useEffect, useRef } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
export function ReadingMode() {
  const [active, set] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!active) return;
    function escape(e: KeyboardEvent) {
      if (
        e.key === "Escape" &&
        !document.querySelector('[role="dialog"],dialog[open]')
      ) {
        set(false);
        toggle.current?.focus({ preventScroll: true });
      }
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [active]);
  return (
    <button
      className="read-mode"
      ref={toggle}
      aria-pressed={active}
      onClick={() => set(!active)}
    >
      {active ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
      {active ? "Exit focus" : "Focus mode"}
    </button>
  );
}
