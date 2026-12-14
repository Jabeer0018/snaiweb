"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  Code2,
  ClipboardList,
  PanelsTopLeft,
  SquareTerminal,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Flame,
  HelpCircle,
  Layers,
  Play,
  RotateCcw,
  Search,
  Send,
  SlidersHorizontal,
  Terminal,
  XCircle,
} from "lucide-react";
import {
  ContestChallenge,
  executeScript,
  ExecutionResult,
  PlaygroundProblem,
} from "@/lib/sandbox-engine";
import { MockExam, TheoryQuiz } from "@/lib/types";
import { cn } from "@/lib/utils";
import { LabCoach } from "./LabCoach";
import { CliContestWorkspace } from "./CliContestWorkspace";
import { recordBatch } from "@/lib/learning";
import { QuizExplorer } from "./QuizExplorer";
import { VisualizersHub } from "./visualizers/VisualizersHub";
import { MockTestsHub } from "./MockTestsHub";

const Discovery = dynamic(() => import("./discovery/Discovery"), {
  loading: () => <p>Loading Command Discovery…</p>,
});

type PlaygroundSection =
  "discovery" | "contest" | "coding" | "quizzes" | "visualizers" | "mock-tests";

type DifficultyFilter = "All" | "Easy" | "Medium" | "Hard";

interface PlaygroundClientProps {
  contestChallenges?: ContestChallenge[];
  problems: PlaygroundProblem[];
  quizzes?: TheoryQuiz[];
  mockExams?: Omit<MockExam, "questions" | "passages">[];
}

const SOLVED_KEY = "snai_playground_30_solved_v2";

const difficultyBadge: Record<PlaygroundProblem["difficulty"], string> = {
  Easy: "border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:border-emerald-500/30 dark:text-emerald-400",
  Medium:
    "border-amber-600/30 bg-amber-500/10 text-amber-700 dark:border-amber-500/30 dark:text-amber-400",
  Hard: "border-rose-600/30 bg-rose-500/10 text-rose-700 dark:border-rose-500/30 dark:text-rose-400",
};

function isValidSection(val: string | null): val is PlaygroundSection {
  return (
    val === "discovery" ||
    val === "contest" ||
    val === "coding" ||
    val === "quizzes" ||
    val === "visualizers" ||
    val === "mock-tests"
  );
}

function isValidDifficulty(val: string | null): val is DifficultyFilter {
  return val === "All" || val === "Easy" || val === "Medium" || val === "Hard";
}

export function PlaygroundClient({
  contestChallenges = [],
  problems,
  quizzes = [],
  mockExams = [],
}: PlaygroundClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const initialTabParam = searchParams.get("tab");
  const initialDiffParam = searchParams.get("difficulty");

  const [section, setSection] = useState<PlaygroundSection>(() =>
    isValidSection(initialTabParam) ? initialTabParam : "discovery",
  );
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  // Filters
  const [search, setSearch] = useState("");
  const [diffFilter, setDiffFilter] = useState<DifficultyFilter>(() =>
    isValidDifficulty(initialDiffParam) ? initialDiffParam : "All",
  );
  const [statusFilter, setStatusFilter] = useState<
    "All" | "Solved" | "Unsolved"
  >("All");
  const [tagFilter, setTagFilter] = useState<string>("All");

  // Solver state
  const [code, setCode] = useState("");
  const [result, setResult] = useState<ExecutionResult | null>(null);
  const [outputTab, setOutputTab] = useState<"OUTPUT" | "CHECKS" | "ERROR">(
    "OUTPUT",
  );
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  const [focus, setFocus] = useState(false);
  const [lastCode, setLastCode] = useState("");
  useEffect(() => {
    try {
      setLastCode(sessionStorage.getItem("snai_last_code") || "");
    } catch {}
  }, []);
  useEffect(() => {
    if (!activeId) return;
    try {
      localStorage.setItem("snai_code_" + activeId, code);
    } catch {
      window.dispatchEvent(new Event("snai-full"));
    }
  }, [activeId, code]);
  useEffect(() => {
    if (!activeId) return;
    window.scrollTo(0, 0);
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setFocus(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeId]);
  // Sync URL query params and #labs hash
  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (isValidSection(tabParam)) {
      setSection(tabParam);
    } else if (
      typeof window !== "undefined" &&
      window.location.hash === "#labs"
    ) {
      setSection("visualizers");
    } else {
      setSection("discovery");
    }

    const diffParam = searchParams.get("difficulty");
    if (isValidDifficulty(diffParam)) {
      setDiffFilter(diffParam);
    } else {
      setDiffFilter("All");
    }
  }, [searchParams]);

  const updateUrlParams = useCallback(
    (nextSection: PlaygroundSection, nextDiff: DifficultyFilter) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("tab", nextSection);
      params.delete("problem");
      params.delete("exercise");
      if (nextSection !== "visualizers") params.delete("lab");
      if (nextSection !== "quizzes") params.delete("quiz");
      if (nextSection === "coding" && nextDiff !== "All") {
        params.set("difficulty", nextDiff);
      } else {
        params.delete("difficulty");
      }
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  function selectSection(next: PlaygroundSection) {
    setSection(next);
    setActiveId(null);
    updateUrlParams(next, diffFilter);
  }

  function selectDifficulty(next: DifficultyFilter) {
    setDiffFilter(next);
    updateUrlParams(section, next);
  }

  function resetFilters() {
    setSearch("");
    setStatusFilter("All");
    setTagFilter("All");
    selectDifficulty("All");
  }

  useEffect(() => {
 const reloadProgress=()=>{
    try {
      const raw = window.localStorage.getItem(SOLVED_KEY);
      if (raw) setSolvedIds(JSON.parse(raw) as string[]);
      else {
        const previous = JSON.parse(
          window.localStorage.getItem("snai_playground_100_solved_v1") || "[]",
        );
        const revised = new Set([
          "easy-git-36",
          "easy-git-32",
          "med-git-flow-62",
          "hard-git-cli-91",
          "hard-git-hotfix-release",
        ]);
        if (Array.isArray(previous))
          setSolvedIds(previous.filter((id) => !revised.has(id)));
      }
    } catch {
      // ignore
    }

 };
 reloadProgress();
 const changed=(e:StorageEvent)=>{if(e.key===SOLVED_KEY)reloadProgress()};
 window.addEventListener("storage",changed);
 return ()=>window.removeEventListener("storage",changed);
  }, []);

  const validProblemIds = useMemo(
    () => new Set(problems.map((p) => p.id)),
    [problems],
  );

  const validSolvedSet = useMemo(
    () => new Set(solvedIds.filter((id) => validProblemIds.has(id))),
    [solvedIds, validProblemIds],
  );

  const allTags = useMemo(() => {
    const s = new Set<string>();
    for (const p of problems) {
      for (const t of p.tags) s.add(t);
    }
    return ["All", ...Array.from(s).sort()];
  }, [problems]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return problems.filter((p) => {
      if (diffFilter !== "All" && p.difficulty !== diffFilter) return false;
      const isSolved = validSolvedSet.has(p.id);
      if (statusFilter === "Solved" && !isSolved) return false;
      if (statusFilter === "Unsolved" && isSolved) return false;
      if (tagFilter !== "All" && !p.tags.includes(tagFilter)) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)) ||
        String(p.number) === q
      );
    });
  }, [problems, search, diffFilter, statusFilter, tagFilter, validSolvedSet]);

  const activeProblem = useMemo(
    () => problems.find((p) => p.id === activeId) || null,
    [problems, activeId],
  );

  const [labMode,setLabMode]=useState("Practice");
  function openProblem(problem: PlaygroundProblem) {
    setLastCode(problem.id);
    try {sessionStorage.setItem("snai_last_code",problem.id)}catch{}
    window.open("/lab?question="+encodeURIComponent(problem.id)+"&mode="+labMode,"_blank","noopener");
  }

  useEffect(() => {
    const id = searchParams.get("problem");
    if (id && searchParams.get("tab") === "coding") {
      const q = problems.find((x) => x.id === id);
      if(q)location.replace("/lab?question="+encodeURIComponent(q.id)+"&mode=Practice");
    }
  }, [searchParams, problems]);
  function handleRun() {
    if (!activeProblem) return;
    const res = executeScript(activeProblem, code);
    setResult(res);
    setSubmittedSuccess(false);
    if (res.stderr.length > 0 && res.stdout.length === 0) {
      setOutputTab("ERROR");
    } else {
      setOutputTab("OUTPUT");
    }
  }

  function handleSubmit() {
    if (!activeProblem) return;
    const res = executeScript(activeProblem, code);
    setResult(res);
    recordBatch([
      {
        id: "code-" + activeProblem.id,
        topic: "Shell scripting",
        source: "Coding",
        question: activeProblem.title,
        answer: res.allPassed ? "Passed" : "Checks failed",
        expected: "Pass all validation inputs",
        why: activeProblem.hint,
        correct: res.allPassed,
        assisted: showHint || showSolution,
        href: "/commands",
        retry: "/playground?tab=coding&problem=" + activeProblem.id,
      },
    ]);
    if (res.allPassed) {
      setSubmittedSuccess(true);
      setOutputTab("OUTPUT");
      if (!solvedIds.includes(activeProblem.id)) {
        const next = [...solvedIds, activeProblem.id];
        setSolvedIds(next);
        try {
          window.localStorage.setItem(SOLVED_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
      }
    } else {
      setSubmittedSuccess(false);
      setOutputTab("CHECKS");
    }
  }

  const easyTotal = useMemo(
    () => problems.filter((p) => p.difficulty === "Easy").length,
    [problems],
  );
  const medTotal = useMemo(
    () => problems.filter((p) => p.difficulty === "Medium").length,
    [problems],
  );
  const hardTotal = useMemo(
    () => problems.filter((p) => p.difficulty === "Hard").length,
    [problems],
  );

  const easySolved = useMemo(
    () =>
      problems.filter(
        (p) => p.difficulty === "Easy" && validSolvedSet.has(p.id),
      ).length,
    [problems, validSolvedSet],
  );
  const medSolved = useMemo(
    () =>
      problems.filter(
        (p) => p.difficulty === "Medium" && validSolvedSet.has(p.id),
      ).length,
    [problems, validSolvedSet],
  );
  const hardSolved = useMemo(
    () =>
      problems.filter(
        (p) => p.difficulty === "Hard" && validSolvedSet.has(p.id),
      ).length,
    [problems, validSolvedSet],
  );

  const suggested =
    problems.find((p) => p.id === lastCode && !validSolvedSet.has(p.id)) ??
    problems.find((p) => !validSolvedSet.has(p.id));
  const prompts = {
    discovery:
      "Use the manual to learn an unfamiliar command, then solve a file task.",
    contest:
      "Practise shell commands in a simulated filesystem. Each lab checks your result.",
    coding:
      "Write a script to solve a problem and run it against different inputs.",
    quizzes:
      "Choose a topic and check your understanding with multiple-choice questions.",
    visualizers: "Change inputs and watch how a system or model responds.",
    "mock-tests":
      "Work through a timed paper, then review your answers and revisit weak topics.",
  };
  const renderTabs = () => (
    <>
      <div role="group" aria-label="Playground sections" className="lab-tabs">
        {(
          [
            ["discovery", "Command Discovery", SquareTerminal],
            ["contest", "CLI labs", Terminal],
            ["coding", "Challenges", Code2],
            ["quizzes", "Quizzes", BookOpen],
            ["visualizers", "Visualizers", PanelsTopLeft],
            ["mock-tests", "Mock Tests", ClipboardList],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            aria-pressed={section === id}
            onClick={() => selectSection(id)}
          >
            <Icon aria-hidden="true" size={17} />
            {label}
          </button>
        ))}
      </div>
      <p className="tab-purpose">{prompts[section]}</p>
    </>
  );
  if (section === "discovery")
    return (
      <div className="space-y-5">
        {renderTabs()}
        <Discovery />
      </div>
    );
  if (section === "contest") {
    return (
      <div className="space-y-6">
        {renderTabs()}
        <CliContestWorkspace challenges={contestChallenges} />
      </div>
    );
  }

  if (section === "visualizers") {
    return (
      <div id="labs" className="space-y-6">
        {renderTabs()}
        <div className="min-w-0 overflow-x-hidden">
          <VisualizersHub />
        </div>
      </div>
    );
  }

  if (section === "quizzes") {
    return (
      <div className="space-y-6">
        {renderTabs()}

        <QuizExplorer quizzes={quizzes} />
      </div>
    );
  }

  if (section === "mock-tests") {
    return (
      <div className="space-y-6">
        {renderTabs()}
        <MockTestsHub exams={mockExams} />
      </div>
    );
  }

  // ============================================================
  // CODING CHALLENGES LIST VIEW (Easy / Medium / Hard Interactive Filtering)
  // ============================================================
  if (!activeProblem) {
    const difficultyCards: {
      key: DifficultyFilter;
      label: string;
      sublabel: string;
      solved: number;
      total: number;
      icon: typeof Layers;
      accentText: string;
      activeBorder: string;
      dotClass: string;
    }[] = [
      {
        key: "All",
        label: "All Questions",
        sublabel: "Complete curated bank",
        solved: validSolvedSet.size,
        total: problems.length,
        icon: Layers,
        accentText: "text-foreground",
        activeBorder: "border-foreground ring-1 ring-foreground bg-elevated",
        dotClass: "bg-foreground",
      },
      {
        key: "Easy",
        label: "Easy",
        sublabel: "Foundational concepts",
        solved: easySolved,
        total: easyTotal,
        icon: CheckCircle2,
        accentText: "text-emerald-700 dark:text-emerald-400",
        activeBorder:
          "border-emerald-600 ring-1 ring-emerald-600/60 bg-emerald-500/5 dark:border-emerald-400 dark:ring-emerald-400/50",
        dotClass: "bg-emerald-600 dark:bg-emerald-400",
      },
      {
        key: "Medium",
        label: "Medium",
        sublabel: "Combined concepts",
        solved: medSolved,
        total: medTotal,
        icon: SlidersHorizontal,
        accentText: "text-amber-700 dark:text-amber-400",
        activeBorder:
          "border-amber-600 ring-1 ring-amber-600/60 bg-amber-500/5 dark:border-amber-400 dark:ring-amber-400/50",
        dotClass: "bg-amber-600 dark:bg-amber-400",
      },
      {
        key: "Hard",
        label: "Hard",
        sublabel: "Investigation & debugging",
        solved: hardSolved,
        total: hardTotal,
        icon: Flame,
        accentText: "text-rose-700 dark:text-rose-400",
        activeBorder:
          "border-rose-600 ring-1 ring-rose-600/60 bg-rose-500/5 dark:border-rose-400 dark:ring-rose-400/50",
        dotClass: "bg-rose-600 dark:bg-rose-400",
      },
    ];

    return (
      <div className="space-y-6">
        {renderTabs()}
<label className="flex gap-3 items-center">Mode <select className="rounded border border-border bg-surface p-2" value={labMode} onChange={e=>setLabMode(e.target.value)}>{["Learning","Practice","Exam"].map(x=><option key={x}>{x}</option>)}</select></label>
        {suggested && (
          <div className="coding-next flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-elevated p-5">
            <div className="space-y-1">
              <p className="font-mono text-xs text-muted">
                {lastCode === suggested.id ? "CONTINUE" : "NEXT CHALLENGE"} ·{" "}
                {suggested.difficulty}
              </p>
              <h2 className="text-lg font-semibold">
                <button
                  type="button"
                  className="text-left hover:underline"
                  onClick={() => openProblem(suggested)}
                >
                  {suggested.title}
                </button>
              </h2>
              <p className="text-sm text-muted">
                Run your script to preview the output, then submit it for
                grading.
              </p>
            </div>
            <button
              type="button"
              className="rounded-full bg-foreground px-5 py-3 text-sm font-medium text-background"
              onClick={() => openProblem(suggested)}
            >
              Open challenge →
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-subtle">
          <p>Commands run in a simulated terminal in your browser.</p>
          {diffFilter !== "All" && (
            <button
              type="button"
              onClick={() => selectDifficulty("All")}
              className="font-mono text-xs font-medium text-foreground underline underline-offset-4 hover:opacity-80"
            >
              Show All Questions ({problems.length})
            </button>
          )}
        </div>

        {/* Interactive Difficulty Navigation Cards */}
        <div
          role="group"
          aria-label="Filter challenges by difficulty"
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {difficultyCards.map((card) => {
            const Icon = card.icon;
            const isSelected = diffFilter === card.key;
            return (
              <button
                key={card.key}
                type="button"
                aria-pressed={isSelected}
                onClick={() =>
                  selectDifficulty(
                    card.key === "All" ? "All" : isSelected ? "All" : card.key,
                  )
                }
                className={cn(
                  "group flex flex-col justify-between rounded-xl border p-4 text-left transition-all duration-150",
                  isSelected
                    ? card.activeBorder
                    : "border-border bg-surface hover:border-border-strong hover:bg-elevated",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 text-xs font-semibold",
                      card.accentText,
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{card.label}</span>
                  </span>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider",
                      isSelected
                        ? "bg-foreground text-background"
                        : "border border-border bg-background text-subtle",
                    )}
                  >
                    {isSelected ? "Active" : "Filter"}
                  </span>
                </div>

                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <p className="font-mono text-2xl font-semibold tabular-nums text-foreground">
                    {card.solved}{" "}
                    <span className="text-sm font-normal text-subtle">
                      / {card.total}
                    </span>
                  </p>
                  <span className="text-[11px] text-muted">
                    {card.sublabel}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Search, Synchronized Difficulty Dropdown, Topic & Status Filters */}
        <div className="grid gap-3 rounded-xl border border-border bg-surface p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-subtle"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${problems.length} challenges...`}
              aria-label="Search coding challenges"
              className="h-9 w-full rounded-md border border-border bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-subtle focus:border-accent focus:outline-none"
            />
          </div>

          <select
            value={diffFilter}
            onChange={(e) =>
              selectDifficulty(e.target.value as DifficultyFilter)
            }
            aria-label="Filter by difficulty"
            className="h-9 rounded-md border border-border bg-background px-3 text-sm text-foreground focus:border-accent focus:outline-none"
          >
            <option value="All">All Difficulties ({problems.length})</option>
            <option value="Easy">Easy ({easyTotal})</option>
            <option value="Medium">Medium ({medTotal})</option>
            <option value="Hard">Hard ({hardTotal})</option>
          </select>

          <select
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            aria-label="Filter by topic tag"
            className="h-9 rounded-md border border-border bg-background px-3 text-sm text-foreground focus:border-accent focus:outline-none"
          >
            {allTags.map((t) => (
              <option key={t} value={t}>
                {t === "All" ? "All Topics" : t}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as typeof statusFilter)
            }
            aria-label="Filter by completion status"
            className="h-9 rounded-md border border-border bg-background px-3 text-sm text-foreground focus:border-accent focus:outline-none"
          >
            <option value="All">All Status</option>
            <option value="Solved">Solved</option>
            <option value="Unsolved">Unsolved</option>
          </select>
        </div>

        {/* Questions Table */}
        <div className="overflow-hidden rounded-xl border border-border bg-surface">
          <div className="flex items-center justify-between border-b border-border bg-elevated px-4 py-2.5 text-xs text-muted sm:px-5">
            <span>
              Showing{" "}
              <strong className="text-foreground">{filtered.length}</strong>{" "}
              {filtered.length === 1 ? "challenge" : "challenges"}
              {diffFilter !== "All" ? ` · Difficulty: ${diffFilter}` : ""}
            </span>
            {(diffFilter !== "All" ||
              statusFilter !== "All" ||
              tagFilter !== "All" ||
              search.trim() !== "") && (
              <button
                type="button"
                onClick={resetFilters}
                className="font-mono text-[11px] font-medium text-foreground hover:underline"
              >
                Reset filters
              </button>
            )}
          </div>

          <div className="divide-y divide-border">
            {filtered.length === 0 ? (
              <div className="space-y-3 p-8 text-center">
                <p className="text-sm text-muted">
                  No coding challenges match the selected filters.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 rounded-md border border-border-strong bg-background px-3.5 py-1.5 text-xs font-medium text-foreground hover:bg-elevated"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset all filters</span>
                </button>
              </div>
            ) : (
              filtered.map((p) => {
                const isSolved = validSolvedSet.has(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => openProblem(p)}
                    className="group flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-elevated/60 sm:px-5"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      {isSolved ? (
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                          aria-label="Solved"
                        />
                      ) : (
                        <Circle
                          className="h-4 w-4 shrink-0 text-subtle"
                          aria-label="Unsolved"
                        />
                      )}
                      <span className="w-7 shrink-0 font-mono text-xs text-subtle">
                        #{p.number}
                      </span>
                      <span className="truncate text-sm font-medium text-foreground transition-colors group-hover:underline sm:text-[15px]">
                        {p.title}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "rounded border px-2 py-0.5 text-[11px] font-medium",
                          difficultyBadge[p.difficulty],
                        )}
                      >
                        {p.difficulty}
                      </span>
                      <div className="hidden flex-wrap gap-1.5 md:flex">
                        {p.tags.slice(0, 3).map((tag) => (
                          <span
                            key={tag}
                            className="rounded border border-border bg-background px-2 py-0.5 text-[11px] text-muted"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      <ChevronRight
                        className="h-4 w-4 text-subtle transition-colors group-hover:text-foreground"
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    );
  }

  // ============================================================
  // SPLIT-PANE PROBLEM SOLVER VIEW
  // ============================================================
  const navList = filtered.length > 0 ? filtered : problems;
  const currentIdx = navList.findIndex((p) => p.id === activeProblem.id);
  const prevProblem = currentIdx > 0 ? navList[currentIdx - 1] : null;
  const nextProblem =
    currentIdx >= 0 && currentIdx < navList.length - 1
      ? navList[currentIdx + 1]
      : null;
  const lineCount = Math.max(code.split("\n").length, 10);

  return (
    <div className={cn("active-lab space-y-4", focus && "zen-lab")}>
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-surface px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setActiveId(null);
              setFocus(false);
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-elevated px-2.5 py-1 text-xs font-medium text-foreground hover:border-border-strong"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            All Questions
          </button>
          <span className="font-mono text-xs text-subtle">
            #{activeProblem.number}
          </span>
          <span className="text-sm font-semibold text-foreground">
            {activeProblem.title}
          </span>
          <span
            className={cn(
              "rounded border px-2 py-0.5 text-[11px] font-medium",
              difficultyBadge[activeProblem.difficulty],
            )}
          >
            {activeProblem.difficulty}
          </span>
          {validSolvedSet.has(activeProblem.id) && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Solved
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="rounded-lg border border-border px-3 py-1.5 text-xs"
            onClick={() => setFocus(!focus)}
          >
            {focus ? "Exit Zen" : "Zen mode"}
          </button>
          <button
            type="button"
            disabled={!prevProblem}
            onClick={() => prevProblem && openProblem(prevProblem)}
            className="inline-flex items-center gap-1 rounded border border-border bg-background px-2.5 py-1 text-xs text-muted hover:text-foreground disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Prev
          </button>
          <button
            type="button"
            disabled={!nextProblem}
            onClick={() => nextProblem && openProblem(nextProblem)}
            className="inline-flex items-center gap-1 rounded border border-border bg-background px-2.5 py-1 text-xs text-muted hover:text-foreground disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Split Pane */}
      <div className="grid gap-4 lg:grid-cols-12">
        {/* Left Pane: Question Specification */}
        <div className="space-y-5 rounded-xl border border-border bg-surface p-5 lg:col-span-5 lg:max-h-[76vh] lg:overflow-y-auto">
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {activeProblem.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded border border-border bg-elevated px-2 py-0.5 text-[11px] text-muted"
                >
                  {tag}
                </span>
              ))}
            </div>
            <p className="text-[15px] leading-relaxed text-foreground/90">
              {activeProblem.description}
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-subtle">
              Given Directory Structure
            </h3>
            <pre className="overflow-x-auto rounded-lg border border-border bg-background p-3.5 font-mono text-xs leading-relaxed text-foreground">
              {activeProblem.directoryTree}
            </pre>
          </div>

          {activeProblem.preExistingNotes.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-subtle">
                Pre-existing Permissions / State
              </h3>
              <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted">
                {activeProblem.preExistingNotes.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-subtle">
              Actions to Perform
            </h3>
            <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-foreground/90">
              {activeProblem.actions.map((act, idx) => (
                <li key={idx}>{act}</li>
              ))}
            </ol>
          </div>

          <div className="flex flex-wrap gap-2 border-t border-border pt-4">
            <button
              type="button"
              onClick={() => setShowHint((h) => !h)}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-elevated px-3 py-1.5 text-xs font-medium text-muted hover:text-foreground"
            >
              <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
              {showHint ? "Hide Hint" : "Show Hint"}
            </button>
            <button
              type="button"
              onClick={() => setShowSolution((s) => !s)}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-elevated px-3 py-1.5 text-xs font-medium text-muted hover:text-foreground"
            >
              {showSolution ? "Hide Solution" : "Show Solution"}
            </button>
          </div>

          {showHint && (
            <div className="rounded-lg border border-border-strong bg-elevated p-3 text-xs leading-relaxed text-foreground">
              <strong className="font-semibold">Hint:</strong>{" "}
              {activeProblem.hint}
            </div>
          )}

          {showSolution && (
            <pre className="overflow-x-auto rounded-lg border border-border bg-background p-3 font-mono text-xs leading-relaxed text-emerald-700 dark:text-emerald-400">
              {activeProblem.solution}
            </pre>
          )}
        </div>

        {/* Right Pane: Code Editor + Output Console */}
        <div className="flex flex-col gap-4 lg:col-span-7">
          <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-surface">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-elevated/60 px-4 py-2.5">
              <div className="flex items-center gap-2 font-mono text-xs text-muted">
                <Terminal
                  className="h-3.5 w-3.5 text-foreground"
                  aria-hidden="true"
                />
                <span>Bash / Git Script</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCode("");
                    setResult(null);
                    setSubmittedSuccess(false);
                  }}
                  className="inline-flex items-center gap-1 rounded border border-border bg-surface px-2.5 py-1 text-xs text-muted hover:text-foreground"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  Reset
                </button>
                <button
                  type="button"
                  onClick={handleRun}
                  className="inline-flex items-center gap-1.5 rounded border border-border bg-elevated px-3 py-1 text-xs font-medium text-foreground hover:border-border-strong"
                >
                  <Play
                    className="h-3 w-3 text-foreground"
                    aria-hidden="true"
                  />
                  Run
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="inline-flex items-center gap-1.5 rounded bg-accent px-3.5 py-1 text-xs font-medium text-accent-fg hover:bg-accent-hover"
                >
                  <Send className="h-3 w-3" aria-hidden="true" />
                  Submit
                </button>
              </div>
            </div>

            <div className="flex bg-background font-mono text-[13.5px] leading-6">
              <div
                aria-hidden="true"
                className="select-none border-r border-border bg-surface/50 px-3 py-3 text-right text-xs leading-6 text-subtle"
              >
                {Array.from({ length: lineCount }, (_, i) => (
                  <div key={i}>{i + 1}</div>
                ))}
              </div>
              <textarea
                value={code}
                onKeyDown={(e) => {
                  if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                    e.preventDefault();
                    if (e.shiftKey) handleSubmit();
                    else handleRun();
                  }
                }}
                onChange={(e) => {
                  setCode(e.target.value);
                  setResult(null);
                  setSubmittedSuccess(false);
                }}
                spellCheck={false}
                placeholder={`# Write your Bash / Git commands here (one per line)\n# Click 'Run' to test output or 'Submit' to verify all tasks`}
                aria-label="Bash and Git script editor"
                rows={12}
                className="w-full resize-y bg-transparent p-3 text-foreground placeholder:text-subtle focus:outline-none"
              />
            </div>
          </div>

          <p className="text-xs text-muted">
            ⌘/Ctrl + Enter to run · Add Shift to submit · Drafts stay in this
            tab
          </p>
          {result && outputTab === "CHECKS" && (
            <LabCoach
              checks={result.checks}
              retry={() =>
                document
                  .querySelector<HTMLTextAreaElement>(
                    '[aria-label="Bash and Git script editor"]',
                  )
                  ?.focus()
              }
            />
          )}
          <div className="overflow-hidden rounded-xl border border-border bg-surface">
            <div className="flex items-center gap-1 border-b border-border bg-elevated/60 px-3 py-1.5">
              {(["OUTPUT", "CHECKS", "ERROR"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setOutputTab(tab)}
                  className={cn(
                    "rounded px-3 py-1 font-mono text-xs font-medium transition-colors",
                    outputTab === tab
                      ? "bg-background text-foreground"
                      : "text-muted hover:text-foreground",
                  )}
                >
                  {tab}
                  {tab === "ERROR" && result && result.stderr.length > 0 && (
                    <span className="ml-1.5 rounded-full bg-rose-500/20 px-1.5 text-[10px] text-rose-700 dark:text-rose-400">
                      {result.stderr.length}
                    </span>
                  )}
                  {tab === "CHECKS" && result && (
                    <span className="ml-1.5 text-[10px] text-subtle">
                      ({result.checks.filter((c) => c.passed).length}/
                      {result.checks.length})
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div className="min-h-[160px] max-h-[260px] overflow-y-auto bg-background p-4 font-mono text-xs leading-relaxed">
              {!result ? (
                <p className="text-subtle">
                  Run your commands or click Submit to see output and task
                  verification.
                </p>
              ) : outputTab === "OUTPUT" ? (
                <div className="space-y-3">
                  {submittedSuccess && (
                    <div className="rounded-md border border-emerald-600/30 bg-emerald-500/10 px-3 py-2 text-emerald-700 dark:border-emerald-500/30 dark:text-emerald-400">
                      All checks passed.{" "}
                      {nextProblem && (
                        <button
                          className="underline"
                          onClick={() => openProblem(nextProblem)}
                        >
                          Next challenge →
                        </button>
                      )}
                    </div>
                  )}
                  {result.stdout.length > 0 ? (
                    <pre className="whitespace-pre-wrap text-foreground">
                      {result.stdout.join("\n")}
                    </pre>
                  ) : (
                    <p className="text-subtle">(No stdout output)</p>
                  )}
                  {result.stderr.length > 0 && (
                    <pre className="whitespace-pre-wrap text-rose-700 dark:text-rose-400">
                      {result.stderr.join("\n")}
                    </pre>
                  )}
                </div>
              ) : outputTab === "CHECKS" ? (
                <ul className="space-y-2">
                  {result.checks.map((chk, idx) => (
                    <li key={idx} className="flex items-center gap-2">
                      {chk.passed ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 shrink-0 text-rose-700 dark:text-rose-400" />
                      )}
                      <span
                        className={
                          chk.passed
                            ? "text-emerald-700 dark:text-emerald-400"
                            : "text-rose-700 dark:text-rose-400"
                        }
                      >
                        [{chk.passed ? "PASS" : "FAIL"}]
                      </span>
                      <span className="text-foreground/90">{chk.label}</span>
                    </li>
                  ))}
                </ul>
              ) : result.stderr.length > 0 ? (
                <pre className="whitespace-pre-wrap text-rose-700 dark:text-rose-400">
                  {result.stderr.join("\n")}
                </pre>
              ) : (
                <p className="text-subtle">No errors.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
