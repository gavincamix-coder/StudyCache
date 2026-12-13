"use client";
import { useRef, useState } from "react";
import { FileText, Upload, X, Sparkles } from "lucide-react";
import type { StudyPack } from "@/types/study";
import { savePack } from "@/lib/db";
export default function CreatePackModal({onClose,onCreated}:{onClose:()=>void;onCreated:(p:StudyPack)=>void}) {
  const [text,setText]=useState(""),[level,setLevel]=useState<"High School"|"Undergraduate">("Undergraduate"),[name,setName]=useState("Pasted lecture notes"),[busy,setBusy]=useState(false),[error,setError]=useState("");
  const fileRef=useRef<HTMLInputElement>(null);
  async function readFile(file:File){
    setName(file.name);setError("");
    try {
      if(file.size>8*1024*1024) throw new Error("Please choose a file smaller than 8 MB.");
      if(file.type==="application/pdf"||file.name.toLowerCase().endsWith(".pdf")){
        const pdfjs=await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc=`https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;
        const data=await file.arrayBuffer();const pdf=await pdfjs.getDocument({data}).promise;let result="";
        for(let i=1;i<=pdf.numPages;i++){const page=await pdf.getPage(i);const content=await page.getTextContent();result+=content.items.map((item:any)=>"str" in item?item.str:"").join(" ")+"\n";}
        setText(result);
      } else if(file.type==="text/plain"||file.type==="text/markdown"||/\.(txt|md)$/i.test(file.name)) setText(await file.text());
      else throw new Error("Supported formats are PDF, TXT and Markdown.");
    }catch(e){setError(e instanceof Error?e.message:"Could not read this file.");}
  }
  async function generate(){
    setError("");setBusy(true);
    try {
      const response=await fetch("/api/generate-pack",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text,level,sourceName:name})});
      const data=await response.json();if(!response.ok)throw new Error(data.error||"Generation failed.");
      await savePack(data.pack as StudyPack);onCreated(data.pack as StudyPack);onClose();
    }catch(e){setError(e instanceof Error?e.message:"Could not generate pack.");}finally{setBusy(false);}
  }
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="create-title">
    <div className="surface max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-7">
      <div className="mb-5 flex items-center justify-between"><div><p className="text-xs font-bold uppercase tracking-widest text-teal-700">Create offline pack</p><h2 id="create-title" className="text-2xl font-black">Turn notes into revision</h2></div><button onClick={onClose} aria-label="Close" className="rounded-lg border p-2"><X/></button></div>
      <button onClick={()=>fileRef.current?.click()} className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 p-5 font-semibold hover:border-teal-600"><Upload/> Upload PDF, TXT or MD<input ref={fileRef} type="file" accept=".pdf,.txt,.md,text/plain,text/markdown,application/pdf" hidden onChange={e=>{const f=e.target.files?.[0];if(f)void readFile(f)}}/></button>
      <p className="my-3 truncate text-xs text-slate-500"><FileText size={14} className="mr-1 inline"/>{name}</p>
      <label className="mb-1 block text-sm font-bold" htmlFor="notes">Lecture notes</label><textarea id="notes" value={text} onChange={e=>setText(e.target.value)} rows={9} placeholder="Paste your lecture notes here..." className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm leading-6 text-slate-900"/>
      <div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-sm font-bold">Study level<select value={level} onChange={e=>setLevel(e.target.value as typeof level)} className="mt-1 block w-full rounded-xl border bg-white p-3 text-slate-900"><option>High School</option><option>Undergraduate</option></select></label><div className="text-sm text-slate-500"><b>Privacy note</b><p className="mt-1">Your notes are sent to the selected AI provider for generation. The resulting pack is saved locally in this browser.</p></div></div>
      {error&&<p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
      <button disabled={busy||text.trim().length<80} onClick={generate} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 font-bold text-white disabled:opacity-40">{busy?<span>Generating pack…</span>:<><Sparkles size={18}/> Generate & Cache Offline Pack</>}</button>
      <p className="mt-2 text-center text-xs text-slate-500">Minimum 80 characters · Maximum 60,000 characters · PDF maximum 8 MB</p>
    </div>
  </div>;
}
