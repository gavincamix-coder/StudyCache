"use client";
import { Moon, Sun, BookOpenCheck } from "lucide-react";
export default function Navbar({dark,onTheme}:{dark:boolean;onTheme:()=>void}) {
  return <header className="glass sticky top-0 z-30 border-b border-white/50">
    <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
      <a href="#" className="flex items-center gap-2 font-black tracking-tight text-xl"><span className="rounded-xl bg-teal-700 p-2 text-white"><BookOpenCheck size={21}/></span>StudyCache</a>
      <div className="flex items-center gap-3"><span className="hidden text-xs font-semibold text-slate-500 sm:inline">LEARN ANYWHERE</span>
        <button onClick={onTheme} aria-label="Toggle colour theme" className="rounded-xl border border-slate-200 p-2 hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-700">{dark?<Sun size={18}/>:<Moon size={18}/>}</button>
      </div>
    </div>
  </header>;
}
