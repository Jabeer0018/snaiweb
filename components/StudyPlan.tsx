"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Target } from "lucide-react";
import { loadMockStorage, type CompletedAttempt } from "@/lib/mock-storage";
import { LessonKnowledgeChecks, type KnowledgeCheckQuestion } from "./LessonKnowledgeChecks";

type Row = {title:string; href:string; correct:number; total:number};

function summarize(attempts: CompletedAttempt[]) {
  const seen = new Set<string>();
  const rows = new Map<string, Row>();
  for (const attempt of attempts.sort((a,b) => b.completedAt-a.completedAt)) {
    for (const q of attempt.outcomes ?? []) {
      if (!q.attempted || seen.has(q.id) || !/^\/(notes|papers)\/[\w-]+(\/[\w-]+)?$/.test(q.href)) continue;
      seen.add(q.id);
      const href = q.href.split("/").slice(0,3).join("/");
      const row = rows.get(href) ?? {title:q.title.split(" — ")[0],href,correct:0,total:0};
      row.total++;
      if (q.correct) row.correct++;
      rows.set(href,row);
    }
  }
  return Array.from(rows.values()).sort((a,b)=>a.correct/a.total-b.correct/b.total || b.total-a.total);
}

export function StudyPlan({titles}:{titles:Record<string,string>}) {
  const [rows,setRows] = useState<Row[]>([]);
  const [selected,setSelected] = useState("");
  const [checks,setChecks] = useState<KnowledgeCheckQuestion[] | null>(null);
  const [failed,setFailed] = useState(false);
  const [more,setMore] = useState(false);
  useEffect(()=>{
    const refresh = () => setRows(summarize(Object.values(loadMockStorage().completed).flat()));
    refresh();
    window.addEventListener("storage",refresh);
    return () => window.removeEventListener("storage",refresh);
  },[]);
  useEffect(()=>{
    if (!selected) return;
    const controller = new AbortController();
    fetch("/api/practice/"+selected,{signal:controller.signal})
      .then(r => {if(!r.ok) throw Error(); return r.json()})
      .then(data=>{if(!controller.signal.aborted) setChecks(data.questions)})
      .catch(()=>{if(!controller.signal.aborted) setFailed(true)});
    return ()=>controller.abort();
  },[selected]);
  return <section className="overflow-hidden rounded-2xl border border-border bg-elevated" aria-labelledby="plan-title">
    <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-7">
      <div className="max-w-xl space-y-2">
        <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-muted"><Target size={16}/>Personal study plan</div>
        <h2 id="plan-title" className="text-2xl font-semibold tracking-tight">{rows.length ? "What to revisit next" : "Find your starting point"}</h2>
        <p className="text-sm leading-relaxed text-muted">{rows.length ? "Your lowest scores appear first. Each question counts once, using your latest submitted answer on this device. Skips are excluded." : "Submit a mock test to see which topics need work. You can also start with the revision notes below."}</p>
      </div>
      <Link className="inline-flex items-center gap-2 rounded-full bg-foreground px-5 py-3 text-sm font-medium text-background" href="/playground?tab=mock-tests">Choose a mock test <ArrowUpRight size={16}/></Link>
    </div>
    {(more ? rows : rows.slice(0,4)).map(r=>{
      const slug=r.href.split("/")[2], pct=Math.round(100*r.correct/r.total);
      const open=selected===slug;
      return <div key={r.href} className="border-t border-border bg-background p-5 sm:px-7">
        <div className="grid items-center gap-3 md:grid-cols-[1fr_12rem_8rem]">
          <Link href={r.href} className="text-sm font-semibold hover:underline">{titles[slug] ?? r.title} ↗</Link>
          <div><div className="mb-2 flex justify-between font-mono text-xs"><span>{r.correct}/{r.total} correct</span><span>{pct}%</span></div>
            <div className="h-1.5 overflow-hidden rounded-full bg-surface"><div className="h-full rounded-full bg-foreground" style={{width:pct+"%"}}/></div>
          </div>
          {titles[slug] && <button type="button" aria-expanded={open} onClick={()=>{setFailed(false);setChecks(null);setSelected(open?"":slug)}} className="rounded-lg border border-border px-3 py-2.5 text-sm hover:bg-surface">{open?"Close practice":"Practise now"}</button>}
        </div>
        {open && <div className="mt-4" aria-live="polite">{failed ? "Practice could not load. Reopen to retry or use the notes link." : checks ? <LessonKnowledgeChecks key={slug} questions={checks} title="Check your understanding"/> : "Loading practice…"}</div>}
      </div>
    })}
    {rows.length>4 && <button type="button" className="w-full border-t border-border p-4 text-sm font-medium hover:underline" onClick={()=>setMore(!more)}>{more?"Show priority topics":"See all "+rows.length+" topics"}</button>}
  </section>;
}
