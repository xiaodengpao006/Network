import Dexie, { type Table } from 'dexie';

export interface CachedQuestionRow {
  id: number;
  subject: string;
  domain: string;
  type: string;
  title: string;
  options: string[];
  answer: string;
  explanation: string;
  difficulty: number;
  cachedAt: number;
  [key: string]: unknown;
}

export interface OfflineAnswerRow {
  id?: number;
  question_id: number;
  user_answer: string;
  mode: string;
  rating: number;
  createdAt: number;
  synced: 0 | 1;
}

export interface CachedWrongRow {
  id: number;
  subject: string;
  domain: string;
  payload: CachedQuestionRow;
  updatedAt: number;
}

export class RKQuizOfflineDB extends Dexie {
  questions!: Table<CachedQuestionRow, number>;
  wrongBook!: Table<CachedWrongRow, number>;
  answerQueue!: Table<OfflineAnswerRow, number>;

  constructor() {
    super('rk_quiz_dexie_v2');
    this.version(1).stores({
      questions: 'id, subject, domain, difficulty, cachedAt',
      wrongBook: 'id, subject, domain, updatedAt',
      answerQueue: '++id, question_id, synced, createdAt',
    });
  }
}

export const offlineDb = new RKQuizOfflineDB();
