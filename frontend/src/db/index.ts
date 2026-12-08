import Dexie, { type Table } from 'dexie';
import type { ExamRecord, Question } from '@/types/api';

export interface CachedQuestion extends Question {
  cachedAt: number;
}

export interface OfflineAnswerMutation {
  id?: number;
  question_id: number;
  user_answer: string;
  mode: string;
  rating: number;
  createdAt: number;
  synced: 0 | 1;
}

export interface CachedWrongItem {
  questionId: number;
  subject: string;
  domain: string;
  question: Question;
  updatedAt: number;
}

export interface KVEntry {
  key: string;
  value: string;
  updatedAt: number;
  dirty: 0 | 1;
}

export class RKQuizDatabase extends Dexie {
  questions!: Table<CachedQuestion, number>;
  answerQueue!: Table<OfflineAnswerMutation, number>;
  wrongBook!: Table<CachedWrongItem, number>;
  examRecords!: Table<ExamRecord, number>;
  kvStore!: Table<KVEntry, string>;

  constructor() {
    super('rk_quiz_v2_db');
    this.version(1).stores({
      questions: 'id, subject, domain, difficulty, cachedAt',
      answerQueue: '++id, question_id, synced, createdAt',
      wrongBook: 'questionId, subject, domain, updatedAt',
      examRecords: 'id, subject, created_at',
      kvStore: 'key, dirty, updatedAt',
    });
  }
}

export const db = new RKQuizDatabase();

export async function cacheQuestions(list: Question[]) {
  if (!list.length) return;
  const now = Date.now();
  await db.questions.bulkPut(list.map((q) => ({ ...q, cachedAt: now })));
}

export async function getCachedQuestions(subject: string, domain?: string): Promise<Question[]> {
  let rows = await db.questions.where('subject').equals(subject).toArray();
  if (domain) {
    rows = rows.filter((q) => q.domain === domain);
  }
  return rows;
}

export async function enqueueOfflineAnswer(item: Omit<OfflineAnswerMutation, 'id' | 'createdAt' | 'synced'>) {
  await db.answerQueue.add({
    ...item,
    createdAt: Date.now(),
    synced: 0,
  });
}

export async function getPendingOfflineCount(): Promise<number> {
  return db.answerQueue.where('synced').equals(0).count();
}

export async function putKVLocal(key: string, value: unknown, dirty: 0 | 1 = 1) {
  const serialized = typeof value === 'string' ? value : JSON.stringify(value);
  await db.kvStore.put({
    key,
    value: serialized,
    updatedAt: Date.now(),
    dirty,
  });
}

export async function getKVLocal<T>(key: string, fallback: T): Promise<T> {
  const row = await db.kvStore.get(key);
  if (!row) return fallback;
  try {
    return JSON.parse(row.value) as T;
  } catch {
    return (row.value as unknown as T) ?? fallback;
  }
}
