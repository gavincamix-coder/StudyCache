"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import type { StudyPack, Rating } from "@/types/study";
import { rateFlashcard } from "@/lib/db";
export default function FlashcardDeck({initialPack,onUpdate}:{initialPack:StudyPack;onUpdate:(p:StudyPack)=>void}) {
  const [index,setIndex]=useState(0),[flipped,setFlipped]=useState(false),[busy,setBusy]=useState(false);
  const card=initialPack.flashcards[index];
  async function rate(rating:Rating){try{setBusy(true);const updated=await rateFlashcard(initialPack.id,card.id,rating);onUpdate(updated);setFlipped(false);setIndex(i=>(i+1)%updated.flashcards.length);}catch(e){alert(e instanceof Error?e.message:"Could not save progress.");}finally{setBusy(false);}}
  if(!card)return <p>No flashcards in this pack.</p>;
  return <div className="mx-auto max-w-2xl">
    <div className="mb-3 flex justify-between text-sm text-slate-500"><span>Card {index+1} of {initialPack.flashcards.length}</span><span>{card.difficulty} · {card.repetitions} reviews</span></div>
    <button onClick={()=>setFlipped(v=>!v)} aria-label="Flip flashcard" aria-live="polite" className="w-full text-left">
      <div className={`flashcard relative h-64 sm:h-72 ${flipped?"flipped":""}`}>
        <div className="card-face glass absolute inset-0 flex flex-col items-center justify-center rounded-3xl p-8 text-center">
          <span className="mb-4 text-xs font-bold uppercase tracking-widest text-teal-700">Question</span><p className="text-xl font-bold sm:text-2xl">{card.question}</p><span className="absolute bottom-5 text-xs text-slate-400">Tap to reveal answer</span>
        </div>
        <div className="card-face card-back absolute inset-0 flex flex-col items-center justify-center rounded-3xl border border-teal-200 bg-teal-50 p-8 text-center text-slate-900">
          <span className="mb-4 text-xs font-bold uppercase tracking-widest text-teal-800">Answer</span><p className="text-lg font-semibold leading-8">{card.answer}</p>
        </div>
      </div>
    </button>
    <div className="mt-5 flex flex-wrap justify-center gap-2">
      <button disabled={busy} onClick={()=>rate("again")} className="rounded-xl bg-rose-100 px-4 py-3 font-semibold text-rose-800 disabled:opacity-50">Again</button>
      <button disabled={busy} onClick={()=>rate("good")} className="rounded-xl bg-amber-100 px-4 py-3 font-semibold text-amber-900 disabled:opacity-50">Good</button>
      <button disabled={busy} onClick={()=>rate("mastered")} className="rounded-xl bg-emerald-100 px-4 py-3 font-semibold text-emerald-900 disabled:opacity-50">Mastered</button>
    </div>
    <div className="mt-4 flex justify-center gap-3">
      <button onClick={()=>{setIndex(i=>(i-1+initialPack.flashcards.length)%initialPack.flashcards.length);setFlipped(false)}} className="rounded-lg border p-2" aria-label="Previous card"><ChevronLeft/></button>
      <button onClick={()=>setFlipped(false)} className="rounded-lg border p-2" aria-label="Reset card"><RotateCcw size={18}/></button>
      <button onClick={()=>{setIndex(i=>(i+1)%initialPack.flashcards.length);setFlipped(false)}} className="rounded-lg border p-2" aria-label="Next card"><ChevronRight/></button>
    </div>
  </div>;
}
