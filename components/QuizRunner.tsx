"use client";
import { useState } from "react";
import type { StudyPack, QuizAttempt } from "@/types/study";
import { saveQuizAttempt, getQuizHistory } from "@/lib/db";
export default function QuizRunner({pack}:{pack:StudyPack}) {
  const [answers,setAnswers]=useState<number[]>([]),[submitted,setSubmitted]=useState(false),[history,setHistory]=useState<QuizAttempt[]>([]);
  const score=pack.quiz.reduce((sum,q,i)=>sum+(answers[i]===q.correctIndex?1:0),0);
  async function finish(){const attempt:QuizAttempt={id:crypto.randomUUID(),packId:pack.id,score,total:pack.quiz.length,answers,completedAt:Date.now()};await saveQuizAttempt(attempt);setSubmitted(true);setHistory(await getQuizHistory(pack.id));}
  async function loadHistory(){setHistory(await getQuizHistory(pack.id));}
  return <div className="space-y-5">
    {pack.quiz.map((q,i)=><section key={q.id} className="rounded-2xl border border-slate-200 bg-white/80 p-4">
      <p className="mb-3 font-bold">{i+1}. {q.question}</p>
      <div className="grid gap-2 sm:grid-cols-2">{q.options.map((option,j)=><button key={j} disabled={submitted} onClick={()=>setAnswers(old=>{const next=[...old];next[i]=j;return next})} className={`rounded-xl border p-3 text-left text-sm ${answers[i]===j?"border-teal-700 bg-teal-50 text-teal-950": "border-slate-200 hover:bg-slate-50"} ${submitted&&j===q.correctIndex?"!border-emerald-600 !bg-emerald-50":""}`}>{String.fromCharCode(65+j)}. {option}</button>)}</div>
      {submitted&&<div className="mt-3 rounded-xl bg-slate-50 p-3 text-sm leading-6"><b>{answers[i]===q.correctIndex?"Correct.":"Review this answer."}</b> {q.explanation}</div>}
    </section>)}
    {!submitted?<button disabled={answers.filter(v=>v!==undefined).length!==pack.quiz.length} onClick={finish} className="w-full rounded-xl bg-teal-700 px-5 py-3 font-bold text-white disabled:opacity-40">Submit answers</button>:
      <div className="rounded-2xl bg-emerald-50 p-5 text-center text-emerald-950"><p className="text-3xl font-black">{score}/{pack.quiz.length}</p><p className="font-semibold">Your quiz score</p><button onClick={()=>{setAnswers([]);setSubmitted(false)}} className="mt-3 rounded-xl border border-emerald-700 px-4 py-2">Try again</button></div>}
    <button onClick={loadHistory} className="text-sm font-semibold text-teal-800 underline">View local score history</button>
    {history.length>0&&<div className="rounded-xl bg-slate-50 p-3 text-sm"><b>Previous attempts</b>{history.map(h=><p key={h.id}>{new Date(h.completedAt).toLocaleString()} — {h.score}/{h.total}</p>)}</div>}
  </div>;
}
