"use client";
import { useState } from "react";
import { Volume2, VolumeX, Type, Sun } from "lucide-react";
import type { StudyPack } from "@/types/study";
export default function AccessibleReader({pack}:{pack:StudyPack}) {
  const [large,setLarge]=useState(false),[cream,setCream]=useState(false),[spacing,setSpacing]=useState(false),[speaking,setSpeaking]=useState(false);
  const text=[...pack.eli5Summary,...pack.glossary.map(g=>`${g.term}. ${g.definition}`)].join(". ");
  function speak(){ if(typeof window==="undefined"||!("speechSynthesis" in window)){alert("Read aloud is not supported by this browser.");return;}
    if(speaking){window.speechSynthesis.cancel();setSpeaking(false);return;}
    const utterance=new SpeechSynthesisUtterance(text); utterance.onend=()=>setSpeaking(false); utterance.onerror=()=>setSpeaking(false); window.speechSynthesis.cancel();window.speechSynthesis.speak(utterance);setSpeaking(true);
  }
  return <div className={`rounded-2xl border border-slate-200 bg-white/80 p-5 ${cream?"reading-cream":""} ${large?"reading-large":""} ${spacing?"reading-mode":""}`}>
    <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
      <h3 className="text-lg font-bold">Accessible summary</h3>
      <div className="flex flex-wrap gap-2">
        <button onClick={speak} className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-3 py-2 text-sm font-semibold text-white">{speaking?<VolumeX size={16}/>:<Volume2 size={16}/>} {speaking?"Stop":"Read aloud"}</button>
        <button onClick={()=>setLarge(v=>!v)} aria-pressed={large} className="rounded-xl border px-3 py-2 text-sm"><Type size={16}/></button>
        <button onClick={()=>setSpacing(v=>!v)} aria-pressed={spacing} className="rounded-xl border px-3 py-2 text-sm">Aa spacing</button>
        <button onClick={()=>setCream(v=>!v)} aria-pressed={cream} className="rounded-xl border px-3 py-2 text-sm"><Sun size={16}/> Warm</button>
      </div>
    </div>
    <div className="space-y-3">{pack.eli5Summary.map((item,i)=><p key={i} className="leading-8">{i+1}. {item}</p>)}</div>
    <h4 className="mb-3 mt-7 font-bold">Key terms</h4>
    <dl className="grid gap-3 sm:grid-cols-2">{pack.glossary.map(g=><div key={g.term} className="rounded-xl border border-slate-200/80 p-3"><dt className="font-bold">{g.term}</dt><dd className="mt-1 text-sm leading-6">{g.definition}</dd></div>)}</dl>
  </div>;
}
