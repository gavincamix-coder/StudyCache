export type Difficulty = "Easy" | "Medium" | "Hard";
export type Rating = "again" | "good" | "mastered";

export interface GlossaryTerm { term: string; definition: string }
export interface Flashcard {
  id: string; question: string; answer: string; difficulty: Difficulty;
  repetitions: number; intervalDays: number; easeFactor: number;
  dueAt: number; lastReviewedAt?: number;
}
export interface QuizQuestion {
  id: string; question: string; options: [string, string, string, string];
  correctIndex: number; explanation: string;
}
export interface StudyPack {
  id: string; title: string; level: "High School" | "Undergraduate";
  eli5Summary: string[]; glossary: GlossaryTerm[]; flashcards: Flashcard[];
  quiz: QuizQuestion[]; createdAt: number; updatedAt: number;
  sourceName: string; sourceCharacters: number;
}
export interface QuizAttempt {
  id: string; packId: string; score: number; total: number;
  answers: number[]; completedAt: number;
}
export interface SyncTask {
  id: string; type: "analytics" | "backup"; payload: unknown; createdAt: number;
}
