import { useEffect, useRef, useState } from "react";
import { pageFor } from "./manual";
export function Reader({
  name,
  close,
  note,
  font,
}: {
  note: string;
  font: number;
  name: string;
  close: () => void;
}) {
  const body = useRef<HTMLDivElement>(null),
    query = useRef<HTMLInputElement>(null);
  const [word, setWord] = useState(""),
    [index, setIndex] = useState(0);
  const text = pageFor(name);
  const parts = word
    ? text.split(
        new RegExp(
          "(" + word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")",
          "ig",
        ),
      )
    : [text];
  const count = Math.floor(parts.length / 2);
  useEffect(() => {
    body.current?.focus();
  }, []);
  useEffect(() => {
    body.current
      ?.querySelector('[data-current="true"]')
      ?.scrollIntoView({ block: "center" });
  }, [index, word]);
  function move(delta: number) {
    if (count) setIndex((i) => (i + delta + count) % count);
    body.current?.focus();
  }
  return (
    <section
      className="dc-reader"
      aria-label={"Manual for " + name}
      onKeyDown={(e) => {
        const el = body.current;
        if (!el || e.metaKey || e.ctrlKey || e.altKey) return;
        if (e.target === query.current) {
          if (["Escape", "Enter"].includes(e.key)) {
            e.preventDefault();
            el.focus();
          }
          return;
        }
        if (e.target !== el && e.key !== "Escape") return;
        switch (e.key) {
          case "Escape":
          case "q":
            close();
            break;
          case "/":
            query.current?.focus();
            query.current?.select();
            break;
          case "n":
            move(1);
            break;
          case "N":
            move(-1);
            break;
          case "g":
            el.scrollTop = 0;
            break;
          case "G":
            el.scrollTop = el.scrollHeight;
            break;
          case "ArrowDown":
            el.scrollBy(0, 28);
            break;
          case "ArrowUp":
            el.scrollBy(0, -28);
            break;
          case " ":
            el.scrollBy(0, el.clientHeight * 0.85);
            break;
          case "b":
            el.scrollBy(0, -el.clientHeight * 0.85);
            break;
          default:
            return;
        }
        e.preventDefault();
      }}
    >
      <div className="dc-strip">
        <strong>man {name}</strong>
        <input
          aria-label="Search manual"
          ref={query}
          placeholder="/ Find in page"
          value={word}
          onChange={(e) => {
            setWord(e.target.value);
            setIndex(0);
          }}
        />
        {word && (
          <span aria-live="polite">
            {count ? index + 1 : 0}/{count}
          </span>
        )}
        <button aria-label="Previous match" onClick={() => move(-1)}>
          ↑
        </button>
        <button aria-label="Next match" onClick={() => move(1)}>
          ↓
        </button>
        <button onClick={close}>Back · q</button>
      </div>
      {note && <p className="studio-note">{note}</p>}
      <div
        className="dc-doc"
        style={{ fontSize: font }}
        tabIndex={0}
        ref={body}
      >
        {parts.map((p, i) =>
          i % 2 ? (
            <mark key={i} data-current={(i - 1) / 2 === index}>
              {p}
            </mark>
          ) : (
            <span key={i}>
              {p
                .split(
                  /^(NAME|SYNOPSIS|DESCRIPTION|OPTIONS & USAGE|EXAMPLES|ENVIRONMENT|INPUT AND OUTPUT|BASH BUILTIN|EXIT STATUS|LAB SUPPORT|SEE ALSO)$/gm,
                )
                .map((t, j) =>
                  j % 2 ? (
                    <strong className="dc-path" key={j}>
                      {t}
                    </strong>
                  ) : (
                    t
                  ),
                )}
            </span>
          ),
        )}
      </div>
      <div className="dc-strip">
        ↑ ↓ scroll · Space / b page · g / G ends · n / N matches · q quit
      </div>
    </section>
  );
}
