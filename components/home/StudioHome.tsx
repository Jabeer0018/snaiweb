"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { getReadingProgress, type ReadingProgressItem } from "@/lib/storage";
import { historyMap } from "@/lib/learning";

const slides = [
  ["Playground", "Try a command. See what changes.", "/playground"],
  [
    "Model studio",
    "How does AI learn from examples? Change the training data and see why a model’s predictions change.",
    "/playground?tab=visualizers&lab=studio",
  ],
  [
    "Networks",
    "Follow a packet from one device to another.",
    "/playground?tab=visualizers&lab=network",
  ],
];
function Preview({ id }: { id: number }) {
  return (
    <div className="sWindow">
      <div className="sDots">
        <i />
        <i />
        <i />
      </div>
      {id === 0 ? (
        <pre>{"$ cat names.txt | sort\n\nAlice\nDev\nMaya"}</pre>
      ) : id === 1 ? (
        <div className="modelMap">
          <strong>How AI models work</strong>
          <div>
            <span>01</span>Learn patterns from data
          </div>
          <div>
            <span>02</span>Predict what comes next
          </div>
          <div>
            <span>03</span>Measure mistakes
          </div>
        </div>
      ) : (
        <svg
          viewBox="0 0 230 124"
          fill="none"
          stroke="currentColor"
          aria-label="Network diagram"
        >
          <path d="M25 60L90 19L190 60L100 106L25 60H190M90 19L100 106" />
          {[
            [25, 60],
            [90, 19],
            [190, 60],
            [100, 106],
            [88, 60],
          ].map(([x, y]) => (
            <circle
              key={x}
              cx={x}
              cy={y}
              r="9"
              fill="#292a30"
              strokeWidth="2"
            />
          ))}
        </svg>
      )}
    </div>
  );
}
function Carousel() {
  const [index, change] = useState(0);
  const touch = useRef<number | null>(null);
  const move = (dir: number) =>
    change((n) => (n + dir + slides.length) % slides.length);
  const [name, description, url] = slides[index];
  return (
    <div
      className="sCarousel"
      role="region"
      aria-label="Featured labs"
      aria-roledescription="carousel"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") move(1);
        if (e.key === "ArrowLeft") move(-1);
      }}
    >
      <div
        className="sCards"
        onTouchStart={(e) => {
          touch.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touch.current !== null) {
            const dx = e.changedTouches[0].clientX - touch.current;
            if (Math.abs(dx) > 55) move(dx < 0 ? 1 : -1);
          }
          touch.current = null;
        }}
      >
        <button aria-label="Previous lab" onClick={() => move(-1)}>
          <ChevronLeft />
        </button>
        <div className="sStage" aria-hidden="true">
          {slides.map(([title], i) => (
            <div key={title} data-pos={(i - index + 3) % 3}>
              <Preview id={i} />
            </div>
          ))}
        </div>
        <button aria-label="Next lab" onClick={() => move(1)}>
          <ChevronRight />
        </button>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <h2>{name}</h2>
        <p className={index === 1 ? "model-summary" : undefined}>
          {description}
        </p>
      </div>
      <Link className="sButton" href={url}>
        Open lab <ArrowUpRight />
      </Link>
    </div>
  );
}
type Props = {
  lessons: { title: string; module: string; href: string }[];
  topics: Record<string, string>;
};
export default function StudioHome({ lessons, topics }: Props) {
  const [reading, read] = useState<ReadingProgressItem[]>([]);
  const [review, group] = useState<Record<string, number>>({});
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function refresh() {
      read(getReadingProgress());
      const due: Record<string, number> = {};
      for (const row of Object.values(historyMap())) {
        if (row.missed && row.due <= Date.now()) {
          const label = topics[row.topic] || row.topic || "Review";
          due[label] = (due[label] || 0) + 1;
        }
      }
      group(due);
    }
    refresh();
    const events = [
      "focus",
      "pageshow",
      "snai-study",
      "snai-storage-change",
      "storage",
    ];
    events.forEach((x) => window.addEventListener(x, refresh));
    const timer = setInterval(refresh, 60000);
    const el = root.current!;
    const observer = new IntersectionObserver(
      (items) =>
        items.forEach((i) => {
          if (i.isIntersecting) i.target.classList.add("sIn");
        }),
      { threshold: 0.12 },
    );
    el.querySelectorAll("section").forEach((s) => observer.observe(s));
    return () => {
      observer.disconnect();
      clearInterval(timer);
      events.forEach((x) => window.removeEventListener(x, refresh));
    };
  }, [topics]);
  const done = new Set(reading.filter((r) => r.completed).map((r) => r.href));
  const latest = reading.find(
    (r) => !r.completed && lessons.some((l) => l.href === r.href),
  );
  const next =
    lessons.find((l) => l.href === latest?.href) ??
    lessons.find((l) => !done.has(l.href));
  const rows = Object.entries(review).sort((a, b) => b[1] - a[1]);
  const total = rows.reduce((sum, r) => sum + r[1], 0);
  return (
    <div
      className="snaiLanding"
      ref={root}
      onPointerMove={(e) => {
        if (
          e.pointerType !== "mouse" ||
          matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          return;
        root.current?.style.setProperty(
          "--sx",
          20 + (e.clientX / innerWidth) * 24 + "%",
        );
        root.current?.style.setProperty(
          "--sy",
          (e.clientY / innerHeight) * 28 + "%",
        );
      }}
    >
      <section id="intro">
        <div className="sHero">
          <p className="sLabel">Systems &amp; AI Essentials</p>
          <h1>SNAI.</h1>
          <div className="sCopy">
            <p>
              Explore how computers work.
              <br />
              Learn by running commands.
            </p>
            <Link className="sLink" href={latest?.href || "/notes"}>
              {latest ? "Resume lesson" : "Start learning"} <ArrowUpRight />
            </Link>
          </div>
        </div>
      </section>
      <section id="labs">
        <Carousel />
      </section>
      <section id="plan">
        <div className="sPlan">
          <div>
            <h2>Study plan</h2>
            <p>
              {latest
                ? "Pick up where you left off."
                : next
                  ? "Your next lesson."
                  : "All lessons complete."}
            </p>
            {next && (
              <>
                <p className="sModule">{next.module}</p>
                <p>{next.title}</p>
              </>
            )}
            <Link className="sLink" href={next?.href || "/practice"}>
              {latest
                ? "Resume lesson"
                : next
                  ? "Start lesson"
                  : "Build an exam"}{" "}
              <ArrowUpRight />
            </Link>
          </div>
          <div className="sPanel">
            <h2>Revision</h2>
            {rows.length ? (
              <>
                {rows.slice(0, 3).map(([title, n]) => (
                  <div className="sRow" key={title}>
                    {title}
                    <span>{String(n).padStart(2, "0")}</span>
                  </div>
                ))}
                {rows.length > 3 && <p>+ {rows.length - 3} more topics</p>}
                <Link className="sButton" href="/revision#notebook">
                  Review all ({total}) <ArrowUpRight />
                </Link>
              </>
            ) : (
              <>
                <p>
                  No questions due. Try a fresh challenge or revisit your study
                  history.
                </p>
                <a
                  className="sButton"
                  href="/lab?question=count&mode=Guided"
                  target="_blank"
                  rel="noopener"
                >
                  <span>Start Challenge</span>
                  <ArrowUpRight />
                </a>
                <Link className="sLink" href="/revision">
                  View progress <ArrowUpRight />
                </Link>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
