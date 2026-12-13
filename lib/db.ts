import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { StudyPack, QuizAttempt, SyncTask, Rating } from "@/types/study";

interface StudyCacheDB extends DBSchema {
  packs: { key: string; value: StudyPack; indexes: { "by-created": number } };
  attempts: { key: string; value: QuizAttempt; indexes: { "by-pack": string; "by-date": number } };
  queue: { key: string; value: SyncTask; indexes: { "by-created": number } };
}
let dbPromise: Promise<IDBPDatabase<StudyCacheDB>> | undefined;

function db() {
  if (typeof window === "undefined") throw new Error("StudyCache storage is only available in the browser.");
  dbPromise ??= openDB<StudyCacheDB>("studycache-db", 1, {
    upgrade(database) {
      const packs = database.createObjectStore("packs", { keyPath: "id" });
      packs.createIndex("by-created", "createdAt");
      const attempts = database.createObjectStore("attempts", { keyPath: "id" });
      attempts.createIndex("by-pack", "packId");
      attempts.createIndex("by-date", "completedAt");
      const queue = database.createObjectStore("queue", { keyPath: "id" });
      queue.createIndex("by-created", "createdAt");
    }
  });
  return dbPromise;
}

export async function savePack(pack: StudyPack) {
  const database = await db();
  await database.put("packs", pack);
  return pack;
}
export async function getPack(id: string) {
  return (await db()).get("packs", id);
}
export async function getAllPacks() {
  return (await db()).getAllFromIndex("packs", "by-created").then(items => items.reverse());
}
export async function deletePack(id: string) {
  const database = await db();
  const tx = database.transaction(["packs", "attempts"], "readwrite");
  await tx.objectStore("packs").delete(id);
  const attempts = await tx.objectStore("attempts").index("by-pack").getAllKeys(id);
  await Promise.all(attempts.map(key => tx.objectStore("attempts").delete(key)));
  await tx.done;
}
export async function rateFlashcard(packId: string, cardId: string, rating: Rating) {
  const database = await db();
  const pack = await database.get("packs", packId);
  if (!pack) throw new Error("Study pack not found.");
  const card = pack.flashcards.find(item => item.id === cardId);
  if (!card) throw new Error("Flashcard not found.");
  const now = Date.now();
  card.repetitions = rating === "again" ? 0 : card.repetitions + 1;
  if (rating === "again") card.intervalDays = 0;
  else if (rating === "good") card.intervalDays = card.repetitions === 1 ? 1 : card.repetitions === 2 ? 3 : Math.max(4, Math.round(card.intervalDays * card.easeFactor));
  else card.intervalDays = Math.max(7, Math.round((card.intervalDays || 1) * card.easeFactor * 1.5));
  if (rating === "again") card.easeFactor = Math.max(1.3, card.easeFactor - 0.2);
  else card.easeFactor = Math.min(2.8, card.easeFactor + (rating === "mastered" ? 0.15 : 0.05));
  card.dueAt = now + card.intervalDays * 86400000;
  card.lastReviewedAt = now;
  pack.updatedAt = now;
  await database.put("packs", pack);
  return pack;
}
export async function saveQuizAttempt(attempt: QuizAttempt) {
  await (await db()).put("attempts", attempt);
}
export async function getQuizHistory(packId: string) {
  return (await db()).getAllFromIndex("attempts", "by-pack", packId).then(items => items.sort((a,b) => b.completedAt-a.completedAt));
}
export async function enqueueSync(task: SyncTask) {
  await (await db()).put("queue", task);
}
export async function getSyncQueue() {
  return (await db()).getAllFromIndex("queue", "by-created");
}
export async function removeSyncTask(id: string) {
  await (await db()).delete("queue", id);
}
export async function estimateStorageBytes() {
  const packs = await getAllPacks();
  return new Blob([JSON.stringify(packs)]).size;
}
export async function seedDemoPacks(demos: StudyPack[]) {
  const database = await db();
  const tx = database.transaction("packs", "readwrite");
  for (const pack of demos) if (!(await tx.store.get(pack.id))) await tx.store.put(pack);
  await tx.done;
}
