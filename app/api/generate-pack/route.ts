import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { randomUUID } from "crypto";

export const runtime = "nodejs";
const Input = z.object({
  text: z.string().trim().min(80, "Please provide at least 80 characters of lecture material.").max(60000),
  level: z.enum(["High School", "Undergraduate"]).default("Undergraduate"),
  sourceName: z.string().max(160).optional().default("Lecture notes")
});
const Output = z.object({
  title: z.string().min(3).max(100),
  eli5Summary: z.array(z.string().min(5)).min(4).max(12),
  glossary: z.array(z.object({term:z.string().min(1),definition:z.string().min(5)})).min(5).max(8),
  flashcards: z.array(z.object({question:z.string().min(5),answer:z.string().min(2),difficulty:z.enum(["Easy","Medium","Hard"])})).min(8).max(10),
  quiz: z.array(z.object({
    question:z.string().min(5),
    options:z.array(z.string().min(1)).length(4),
    correctIndex:z.number().int().min(0).max(3),
    explanation:z.string().min(5)
  })).length(5)
});
type OutputType = z.infer<typeof Output>;

function fallback(text: string, level: string): OutputType {
  const clean = text.replace(/\s+/g," ").trim();
  const sentences = clean.match(/[^.!?]+[.!?]?/g)?.map(s=>s.trim()).filter(Boolean) ?? [];
  const topic = clean.split(/[.!?\n]/)[0]?.slice(0,70) || "Your lecture topic";
  const takeaways = sentences.slice(0,6);
  while (takeaways.length < 4) takeaways.push("Review this concept and connect it to the main ideas in your lecture notes.");
  const words = [...new Set(clean.match(/\b[A-Za-z][A-Za-z-]{5,}\b/g) ?? [])].slice(0,8);
  while(words.length < 5) words.push(["Concept","Process","System","Example","Principle"][words.length]);
  return {
    title: topic.replace(/^./,c=>c.toUpperCase()),
    eli5Summary: takeaways.map(s=>`${s} (${level} level: focus on understanding the idea and how it connects to the topic.)`),
    glossary: words.slice(0,8).map(term=>({term,definition:`A key term from your notes. Re-read the surrounding passage and explain how ${term} relates to the main topic.`})),
    flashcards: Array.from({length:8},(_,i)=>({
      question: i===0 ? `What is the central idea of ${topic}?` : `Explain the key idea: ${words[i % words.length]}.`,
      answer: i===0 ? takeaways[0] : `Use your notes to describe ${words[i % words.length]} and give one relevant example.`,
      difficulty: i<3 ? "Easy" : i<6 ? "Medium" : "Hard"
    })),
    quiz: Array.from({length:5},(_,i)=>({
      question: i===0 ? `Which statement best introduces ${topic}?` : `Which is the best revision approach for ${words[i % words.length]}?`,
      options:["Memorize the heading only","Explain the idea and connect it to the notes","Ignore examples","Skip the topic"],
      correctIndex:1,
      explanation:"A strong answer demonstrates understanding and connects the concept to the lecture material. This is a safe demo question; use an AI provider for content-specific assessment."
    }))
  };
}
function extractJson(raw: string): unknown {
  const cleaned = raw.replace(/^```(?:json)?\s*/i,"").replace(/\s*```$/,"").trim();
  try { return JSON.parse(cleaned); } catch {
    const start=cleaned.indexOf("{"), end=cleaned.lastIndexOf("}");
    if(start>=0 && end>start) return JSON.parse(cleaned.slice(start,end+1));
    throw new Error("AI returned invalid JSON.");
  }
}
async function callProvider(provider: string, key: string, model: string, prompt: string): Promise<unknown> {
  if(provider==="gemini") {
    const response=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`,{
      method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:"application/json",temperature:0.3}})
    });
    if(!response.ok) throw new Error(`Gemini request failed (${response.status}).`);
    const data=await response.json();
    return extractJson(data.candidates?.[0]?.content?.parts?.map((p:{text?:string})=>p.text??"").join("")??"");
  }
  const endpoint=provider==="groq" ? "https://api.groq.com/openai/v1/chat/completions" : "https://api.openai.com/v1/chat/completions";
  const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${key}`},
    body:JSON.stringify({model,temperature:0.3,response_format:{type:"json_object"},messages:[{role:"system",content:"You create accurate, accessible study materials. Return only valid JSON matching the requested schema."},{role:"user",content:prompt}]})});
  if(!response.ok) throw new Error(`${provider} request failed (${response.status}).`);
  const data=await response.json();
  return extractJson(data.choices?.[0]?.message?.content??"");
}
export async function POST(request: NextRequest) {
  try {
    const parsed=Input.safeParse(await request.json());
    if(!parsed.success) return NextResponse.json({error:parsed.error.issues[0]?.message??"Invalid request."},{status:400});
    const {text,level,sourceName}=parsed.data;
    const provider=(process.env.AI_PROVIDER??"groq").toLowerCase();
    const key=process.env.AI_API_KEY;
    let content: OutputType;
    let mode:"ai"|"demo"="ai";
    if(!key) {
      if(process.env.ALLOW_DEMO_FALLBACK==="false") return NextResponse.json({error:"AI_API_KEY is not configured."},{status:503});
      content=fallback(text,level); mode="demo";
    } else {
      const model=process.env.AI_MODEL || (provider==="gemini" ? "gemini-1.5-flash" : provider==="groq" ? "llama-3.3-70b-versatile" : "gpt-4o-mini");
      const prompt=`Create an offline revision pack from the lecture text below for ${level} students. Simplify without inventing facts. Return exactly this JSON shape: {"title":"...","eli5Summary":["4-8 clear takeaways"],"glossary":[{"term":"...","definition":"..."}],"flashcards":[{"question":"...","answer":"...","difficulty":"Easy|Medium|Hard"}],"quiz":[{"question":"...","options":["A","B","C","D"],"correctIndex":0,"explanation":"..."}]}. Requirements: 5-8 glossary terms, 8-10 active-recall flashcards, exactly 5 multiple-choice questions, exactly four options per question, correctIndex zero-based. Explanations must teach why the answer is correct. Avoid ambiguity. Lecture text:\n${text}`;
      const raw=await callProvider(provider,key,model,prompt);
      const validated=Output.safeParse(raw);
      if(!validated.success) throw new Error("AI response did not match the required study-pack structure. Try again.");
      content=validated.data;
    }
    const now=Date.now();
    const pack={
      ...content, id:randomUUID(), level, sourceName, sourceCharacters:text.length,
      createdAt:now, updatedAt:now,
      flashcards:content.flashcards.map(card=>({...card,id:randomUUID(),repetitions:0,intervalDays:0,easeFactor:2.5,dueAt:now})),
      quiz:content.quiz.map(question=>({...question,id:randomUUID(),options:question.options as [string,string,string,string]}))
    };
    return NextResponse.json({pack,mode});
  } catch(error) {
    console.error("StudyCache generation error:",error);
    return NextResponse.json({error:error instanceof Error?error.message:"Unable to generate study pack."},{status:502});
  }
}
