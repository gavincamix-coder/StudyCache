"use client";
import type { StudyPack } from "@/types/study";
import { BookOpen, Trash2, WifiOff } from "lucide-react";
export default function StudyPackCard({pack,onOpen,onDelete}:{pack:StudyPack;onOpen:()=>void;onDelete:()=>void}) {
  const mastered=pack.flashcards.filter(c=>c.repetitions>=3).length;
  const mastery=Math.round(mastered/Math.max(1,pack.flashcards.length)*100);
  const size=Math.max(1,Math.round(new Blob([JSON.stringify(pack)]).size/1024));
  return <article className="glass rounded-2xl p-5">
    <div className="mb-3 flex items-start justify-between"><span className="rounded-lg bg-emerald-100 p-2 text-emerald-800"><BookOpen/></span><span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-1 text-xs font-bold text-emerald-800"><WifiOff size={12}/> Offline ready</span></div>
    <h3 className="text-lg font-bold">{pack.title}</h3><p className="mt-1 text-xs text-slate-500">{pack.level} · {new Date(pack.createdAt).toLocaleDateString()}</p>
    <div className="mt-4"><div className="mb-1 flex justify-between text-xs"><span>Mastery</span><b>{mastery}%</b></div><div className="h-2 overflow-hidden rounded-full bg-slate-200"><div className="h-full rounded-full bg-teal-600" style={{width:`${mastery}%`}}/></div></div>
    <div className="mt-3 flex justify-between text-xs text-slate-500"><span>{pack.flashcards.length} flashcards · {pack.quiz.length} quiz Qs</span><span>~{size} KB</span></div>
    <div className="mt-4 flex gap-2"><button onClick={onOpen} className="flex-1 rounded-xl bg-teal-700 px-3 py-2.5 text-sm font-bold text-white">Open pack</button><button onClick={onDelete} aria-label="Delete study pack" className="rounded-xl border border-slate-200 px-3"><Trash2 size={17}/></button></div>
  </article>;
}
