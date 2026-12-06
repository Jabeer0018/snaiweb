import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getAllMockExams } from "@/lib/content";
import { MockTestsHub } from "@/components/MockTestsHub";

export const metadata = {
  title: "Mock Tests",
  description:
    "10 full-length SNAI mock examinations (350 original questions, 124 points each) with Real Exam Mode, Practice Mode, and concept analytics.",
};

export default function MockTestsPage() {
  const exams = getAllMockExams();

  return (
    <div className="space-y-8">
      <header className="space-y-3 border-b border-border pb-7">
        <Link
          href="/playground?tab=mock-tests"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Playground / Mock Tests</span>
        </Link>
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-subtle">
          Examination Centre · 10 Full-Length Assessments
        </p>
        <h1 className="text-3xl font-semibold tracking-[-0.035em] text-foreground sm:text-5xl">
          SNAI Mock Tests
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-base">
          10 full-length, mixed-syllabus practice examinations (35 questions ·
          124 points each) covering Scenario MCQs, Numerical/Typed problems,
          two Integrated Case Studies, and Matching pairs.
        </p>
      </header>

      <MockTestsHub exams={exams} />
    </div>
  );
}
