import Dexie, { type Table } from 'dexie';
import type { ExamRecord, QuestionItem } from '@/types/api';

export interface CachedQuestion extends QuestionItem {
  cachedAt: number;
}

export interface OfflineAnswerMutation {
  id?: number;
  questionId: number;
  selectedOption: string;
  isCorrect: boolean;
  spentSeconds: number;
  createdAt: number;
  synced: 0 | 1;
}

export interface CachedWrongItem {
  questionId: number;
  domain: string;
  wrongCount: number;
  consecutiveCorrect: number;
  note?: string;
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
      answerQueue: '++id, questionId, synced, createdAt',
      wrongBook: 'questionId, domain, updatedAt',
      examRecords: 'id, paper_id, created_at',
      kvStore: 'key, dirty, updatedAt',
    });
  }
}

export const db = new RKQuizDatabase();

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
