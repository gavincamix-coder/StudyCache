"use client";
import { useEffect, useMemo, useState } from "react";
import { Activity, BookOpen, CloudOff, Database, Plus, Wifi, WifiOff, X, GraduationCap, Sparkles } from "lucide-react";
import Navbar from "@/components/Navbar";
import CreatePackModal from "@/components/CreatePackModal";
import StudyPackCard from "@/components/StudyPackCard";
import AccessibleReader from "@/components/AccessibleReader";
import FlashcardDeck from "@/components/FlashcardDeck";
import QuizRunner from "@/components/QuizRunner";
import { demoPacks } from "@/lib/demo-packs";
import { deletePack, estimateStorageBytes, getAllPacks, savePack, seedDemoPacks } from "@/lib/db";
import type { StudyPack } from "@/types/study";

export default function Home() {
  const [packs,setPacks]=useState<StudyPack[]>([]),[selected,setSelected]=useState<StudyPack|null>(null);
  const [tab,setTab]=useState<"summary"|"cards"|"quiz">("summary"),[showCreate,setShowCreate]=useState(false);
  const [online,setOnline]=useState(true),[simulated,setSimulated]=useState(false),[dark,setDark]=useState(false),[storage,setStorage]=useState(0),[ready,setReady]=useState(false);
  const isOffline=!online||simulated;
  const refresh=async()=>{const items=await getAllPacks();setPacks(items);setStorage(await estimateStorageBytes());if(selected){const latest=items.find(p=>p.id===selected.id);if(latest)setSelected(latest);}};
  useEffect(()=>{
    const update=()=>setOnline(navigator.onLine);
    update();window.addEventListener("online",update);window.addEventListener("offline",update);
    (async()=>{try{await seedDemoPacks(demoPacks);await refresh();setReady(true);}catch(e){console.error(e);setReady(true);}})();
    if("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(console.error);
    return()=>{window.removeEventListener("online",update);window.removeEventListener("offline",update);};
  },[]);
  useEffect(()=>{document.documentElement.classList.toggle("dark",dark);},[dark]);
  const totalKB=Math.max(1,Math.round(storage/1024));
  const estimatedCloudKB=useMemo(()=>Math.round(storage*3/1024),[storage]);
  async function remove(pack:StudyPack){if(!confirm(`Delete "${pack.title}" from this device?`))return;await deletePack(pack.id);if(selected?.id===pack.id)setSelected(null);await refresh();}
  function updatePack(pack:StudyPack){setSelected(pack);setPacks(old=>old.map(p=>p.id===pack.id?pack:p));void savePack(pack).then(refresh);}
  return <main className="min-h-screen pb-16">
    <Navbar dark={dark} onTheme={()=>setDark(v=>!v)}/>
    <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6">
      <section className="glass mb-7 rounded-2xl p-3 sm:flex sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          <span className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-black ${isOffline?"bg-amber-100 text-amber-900":"bg-emerald-100 text-emerald-900"}`}>{isOffline?<WifiOff size={15}/>:<Wifi size={15}/>} {isOffline?"OFFLINE MODE":"ONLINE"}</span>
          <span className="text-xs text-slate-500">{simulated?"Demo simulation enabled":online?"Connected to the internet":"No network connection detected"}</span>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3 sm:mt-0">
          <span className="text-xs text-slate-600"><Database size={14} className="mr-1 inline"/> {totalKB} KB stored locally</span>
          <button onClick={()=>setSimulated(v=>!v)} className={`rounded-xl px-3 py-2 text-xs font-bold ${simulated?"bg-amber-600 text-white":"border border-slate-300"}`}>{simulated?"Exit simulation":"Simulate Offline Mode"}</button>
        </div>
      </section>

      {!selected?<><section className="mb-9 grid items-center gap-6 lg:grid-cols-[1.35fr_.65fr]">
        <div><div className="mb-3 inline-flex items-center gap-2 rounded-full bg-teal-100 px-3 py-1.5 text-xs font-black text-teal-900"><Sparkles size={14}/> YOUR REVISION, WITHOUT THE BUFFERING</div>
          <h1 className="max-w-3xl text-4xl font-black leading-tight tracking-tight sm:text-6xl">Knowledge should work <span className="text-teal-700">offline.</span></h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 muted">Turn lecture notes into lightweight study packs. Cache once, revise anywhere — even when the network disappears.</p>
          <button onClick={()=>setShowCreate(true)} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-3.5 font-bold text-white shadow-lg shadow-teal-900/15"><Plus size={18}/> Create Study Pack</button>
        </div>
        <div className="glass rounded-3xl p-6"><div className="mb-4 flex items-center justify-between"><div className="rounded-xl bg-teal-100 p-3 text-teal-800"><GraduationCap size={26}/></div><span className="text-xs font-bold text-emerald-700">OFFLINE-FIRST</span></div><p className="text-4xl font-black">{packs.length.toString().padStart(2,"0")}</p><p className="text-sm text-slate-500">Study packs on this device</p><div className="mt-5 grid grid-cols-2 gap-3"><div className="rounded-xl bg-slate-100 p-3"><CloudOff className="mb-2 text-teal-700"/><b className="text-sm">No data</b><p className="text-xs text-slate-500">For cached revision</p></div><div className="rounded-xl bg-slate-100 p-3"><Activity className="mb-2 text-teal-700"/><b className="text-sm">Local progress</b><p className="text-xs text-slate-500">Your scores stay here</p></div></div></div>
      </section>
      <section><div className="mb-4 flex flex-wrap items-end justify-between gap-2"><div><p className="text-xs font-black uppercase tracking-widest text-teal-700">Your library</p><h2 className="text-2xl font-black">Offline Study Packs</h2></div><span className="text-xs text-slate-500">Approx. {totalKB} KB cached · cloud re-fetch estimate {estimatedCloudKB} KB</span></div>
        {!ready?<p className="rounded-xl bg-white p-5">Preparing your local library…</p>:<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{packs.map(pack=><StudyPackCard key={pack.id} pack={pack} onOpen={()=>{setSelected(pack);setTab("summary");}} onDelete={()=>void remove(pack)}/>)}</div>}
      </section></>:<section>
        <button onClick={()=>setSelected(null)} className="mb-4 text-sm font-bold text-teal-800">← Back to library</button>
        <div className="glass mb-5 rounded-3xl p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-black uppercase tracking-widest text-teal-700">Offline study workspace</p><h1 className="mt-1 text-2xl font-black sm:text-3xl">{selected.title}</h1><p className="mt-2 text-xs text-slate-500">{selected.level} · Cached on this device</p></div><span className="rounded-full bg-emerald-100 px-3 py-2 text-xs font-bold text-emerald-800"><WifiOff size={13} className="mr-1 inline"/> Offline ready</span></div>
          <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Study tools">
            {(["summary","cards","quiz"] as const).map((key)=><button key={key} role="tab" aria-selected={tab===key} onClick={()=>setTab(key)} className={`rounded-xl px-4 py-2.5 text-sm font-bold capitalize ${tab===key?"bg-teal-700 text-white":"border border-slate-300"}`}>{key==="summary"?"Summary & glossary":key==="cards"?"Flashcards":"Quiz"}</button>)}
          </div>
        </div>
        {tab==="summary"&&<AccessibleReader pack={selected}/>}
        {tab==="cards"&&<FlashcardDeck key={selected.id} initialPack={selected} onUpdate={updatePack}/>}
        {tab==="quiz"&&<QuizRunner key={selected.id} pack={selected}/>}
      </section>}
      <footer className="mt-14 border-t border-slate-200/80 pt-5 text-center text-xs text-slate-500"><b>StudyCache</b> · Built for accessible learning, even beyond the network. <span className="block mt-1">Local storage is specific to this browser and device. Export/backup is not yet enabled.</span></footer>
    </div>
    {showCreate&&<CreatePackModal onClose={()=>setShowCreate(false)} onCreated={async p=>{setPacks(old=>[p,...old]);setSelected(p);setTab("summary");await refresh();}}/>}
  </main>;
}
