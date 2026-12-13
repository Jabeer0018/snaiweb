"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ChevronRight,
  BookOpen,
  SquareTerminal,
  BrainCircuit,
  ClipboardList,
  CalendarDays,
  RotateCcw,
  CheckCircle2,
  Circle,
  Network,
  Code2,
  Bookmark,
} from "lucide-react";
import { getReadingProgress, getBookmarks } from "@/lib/storage";
import { get, historyMap } from "@/lib/learning";
import { Machine } from "./Machine";
type Lesson = { title: string; href: string };
type Task = { id: string; title: string; minutes: number };
function snapshot() {
  const read = getReadingProgress();
  const evidence = Object.values(historyMap()).filter(Boolean);
  const independent = evidence.filter(
    (x) => typeof x.lastIndependent === "boolean",
  );
  return {
    read,
    complete: new Set(read.filter((x) => x.completed).map((x) => x.href)),
    due: evidence.filter((x) => x.missed && x.due <= Date.now()).length,
    accuracy: independent.length
      ? Math.round(
          (100 * independent.filter((x) => x.lastIndependent).length) /
            independent.length,
        ) + "%"
      : "—",
    prefs: get("snai-desk", { name: "", date: "" }),
    scores: get<Record<string, { score: number }>>("snai_discovery_1", {}),
    last: get("snai-last-lab", { id: "", mode: "Guided" }),
    saved: getBookmarks().length,
    now: new Date(),
  };
}
function useDesk() {
  const [data, set] = useState<ReturnType<typeof snapshot>>();
  useEffect(() => {
    const refresh = () => set(snapshot());
    const events = [
      "focus",
      "storage",
      "snai-storage-change",
      "snai-study",
      "pageshow",
    ];
    refresh();
    events.forEach((e) => window.addEventListener(e, refresh));
    const timer = setInterval(refresh, 60000);
    return () => {
      clearInterval(timer);
      events.forEach((e) => window.removeEventListener(e, refresh));
    };
  }, []);
  return data;
}
const quick = [
  [
    "Terminal labs",
    "Practise shell commands",
    "/playground?tab=contest",
    SquareTerminal,
    "mint",
  ],
  [
    "Quizzes",
    "Check your understanding",
    "/playground?tab=quizzes",
    BrainCircuit,
    "violet",
  ],
  [
    "Visualizers",
    "Explore interactive models",
    "/playground?tab=visualizers",
    Network,
    "amber",
  ],
  [
    "Mock tests",
    "Take a timed exam",
    "/playground?tab=mock-tests",
    ClipboardList,
    "rose",
  ],
] as const;
export function Desk({
  lessons,
  tasks,
}: {
  lessons: (Lesson & { module: string; description: string })[];
  tasks: Task[];
}) {
  const d = useDesk();
  if (!d)
    return (
      <p className="desk" role="status">
        Loading your study plan…
      </p>
    );
  const { read, complete, prefs, now, due, scores, last } = d;
  const open = read.find(
    (x) => !x.completed && lessons.some((t) => t.href === x.href),
  );
  const done = lessons.filter((t) => complete.has(t.href)).length;
  const next =
    lessons.find((t) => t.href === open?.href) ??
    lessons.find((t) => !complete.has(t.href)) ??
    lessons[0];
  const unsolved = tasks.filter((t) => scores[t.id]?.score !== 10);
  const recent = unsolved.find((t) => t.id === last.id);
  const task = recent ?? unsolved[0] ?? tasks[0];
  const mode = recent && last.mode === "Independent" ? "Independent" : "Guided";
  const percent = Math.round((100 * done) / lessons.length);
  const days = Math.round(
    (Date.parse(prefs.date) -
      Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) /
      86400000,
  );
  const hour = now.getHours();
  return (
    <div className="desk">
      <div className="welcome">
        <div>
          <h1>
            Good {hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"}
            {prefs.name.trim() ? ", " + prefs.name.trim() : ""}.
          </h1>
          <p>
            {read.length
              ? "Pick up where you left off."
              : "Welcome to Systems & AI Essentials. Here’s where to start."}
          </p>
        </div>
        <span>
          <CalendarDays size={17} />
          {now.toLocaleDateString("en-GB", {
            weekday: "short",
            day: "numeric",
            month: "long",
          })}
        </span>
      </div>
      <div className="deskGrid">
        <section className="heroStudy">
          <Machine />
          <div>
            <small>
              <BookOpen size={16} />
              {open
                ? "Continue learning"
                : done === lessons.length
                  ? "Review course"
                  : done
                    ? "Next lesson"
                    : "First lesson"}
            </small>
            <h2>{next.title}</h2>
            <p>{next.description || next.module}</p>
            <Link href={next.href} className="go">
              {open
                ? "Resume lesson"
                : done === lessons.length
                  ? "Review lesson"
                  : "Start lesson"}
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>
        <section className="paper stats">
          <div className="rowTitle">
            <h2>Course progress</h2>
            <Link aria-label="View progress" href="/progress">
              <ChevronRight size={19} />
            </Link>
          </div>
          <div className="ringRow">
            <div
              className="ring"
              style={{
                background:
                  "conic-gradient(var(--brand) " +
                  percent +
                  "%,var(--bg-surface) 0)",
              }}
            >
              <b>{percent}%</b>
            </div>
            <div>
              <strong>
                {done} / {lessons.length}
              </strong>
              <p>Lessons completed</p>
            </div>
          </div>
          <div className="stat">
            <span>Discovery tasks solved</span>
            <b>
              {tasks.length - unsolved.length} / {tasks.length}
            </b>
          </div>
          <div
            className="stat"
            title="Latest independent answer for each question"
          >
            <span>Practice accuracy</span>
            <b>{d.accuracy}</b>
          </div>
        </section>
        <section className="paper plan">
          <div className="rowTitle">
            <h2>Study plan</h2>
            <Link href="/revision">
              Revision <ArrowRight size={15} />
            </Link>
          </div>
          <Link
            className="task"
            target="_blank"
            rel="noopener"
            href={"/lab?question=" + task.id + "&mode=" + mode}
          >
            <i className="mint">
              <SquareTerminal />
            </i>
            <div>
              <b>
                {recent ? "Resume · " : ""}
                {task.title}
              </b>
              <p>
                Command Discovery · {mode} · {task.minutes} min
              </p>
            </div>
            <ChevronRight />
          </Link>
          <Link
            className="task"
            href={due ? "/revision#notebook" : "/playground?tab=quizzes"}
          >
            <i className="violet">{due ? <RotateCcw /> : <BrainCircuit />}</i>
            <div>
              <b>
                {due
                  ? "Review " + due + " past mistake" + (due === 1 ? "" : "s")
                  : "Test yourself"}
              </b>
              <p>
                {due
                  ? "Questions due for another attempt"
                  : "Choose a quiz by topic"}
              </p>
            </div>
            <ChevronRight />
          </Link>
          <Link className="task" href="/practice">
            <i className="amber">
              <ClipboardList />
            </i>
            <div>
              <b>Build a practice exam</b>
              <p>Pick topics, length and marking rules</p>
            </div>
            <ChevronRight />
          </Link>
        </section>
        <section className="paper shortcuts">
          <h2>Your workspace</h2>
          <Link className="task" href="/settings">
            <CalendarDays />
            <div>
              <b>
                {days >= 0
                  ? days === 0
                    ? "Exam today"
                    : days + " day" + (days === 1 ? "" : "s") + " until exam"
                  : "Set an exam date"}
              </b>
              <p>{days >= 0 ? prefs.date : "Add a countdown"}</p>
            </div>
            <ChevronRight />
          </Link>
          <Link className="task" href="/saved">
            <Bookmark />
            <div>
              <b>Bookmarks</b>
              <p>{d.saved} saved</p>
            </div>
            <ChevronRight />
          </Link>
          <Link className="task" href="/commands">
            <Code2 />
            <div>
              <b>Command library</b>
              <p>Look up syntax and options</p>
            </div>
            <ChevronRight />
          </Link>
        </section>
      </div>
      <div className="rowTitle quickTitle">
        <h2>Explore the Playground</h2>
        <Link href="/playground">
          View all <ArrowRight size={15} />
        </Link>
      </div>
      <div className="quick">
        {quick.map(([title, text, href, Icon, tint]) => (
          <Link key={href} className="paper" href={href}>
            <i className={tint}>
              <Icon />
            </i>
            <b>{title}</b>
            <p>{text}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
export function Roadmap({
  modules,
}: {
  modules: (Lesson & { lessons: Lesson[] })[];
}) {
  const d = useDesk();
  return (
    <section className="desk stack">
      <h1>Learning progress</h1>
      <p>
        Expand a module to open a lesson. Mark lessons complete as you finish
        them. Progress is stored in this browser.
      </p>
      <Link href="/revision#notebook" className="go">
        Review mistakes and topic scores <ArrowRight size={17} />
      </Link>
      {modules.map((m) => (
        <details className="paper" key={m.href}>
          <summary className="cursor-pointer font-semibold">
            {m.title} ·{" "}
            {m.lessons.filter((t) => d?.complete.has(t.href)).length}/
            {m.lessons.length}
          </summary>
          {m.lessons.map((t) => (
            <Link key={t.href} className="task" href={t.href}>
              {d?.complete.has(t.href) ? (
                <CheckCircle2 aria-label="Completed" />
              ) : (
                <Circle aria-label="Incomplete" />
              )}
              {t.title}
              <ChevronRight />
            </Link>
          ))}
        </details>
      ))}
    </section>
  );
}
