import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { api } from '@/api/client';
import { cacheQuestions, db, enqueueOfflineAnswer, getCachedQuestions, getPendingOfflineCount } from '@/db';
import { useAuthStore } from '@/stores/auth';
import type { Question, SubmitAnswerResp } from '@/types/api';

export interface QuizLoadOptions {
  domain?: string;
  mode?: 'all' | 'unanswered' | 'wrong' | 'due';
  order?: 'default' | 'random';
  keyword?: string;
  limit?: number;
}

export const useQuizStore = defineStore('quiz', () => {
  const auth = useAuthStore();

  const questions = ref<Question[]>([]);
  const currentIndex = ref(0);
  const selectedAnswer = ref('');
  const lastResult = ref<SubmitAnswerResp | null>(null);
  const loading = ref(false);
  const submitting = ref(false);
  const isOfflineSource = ref(false);
  const pendingOfflineCount = ref(0);

  const wrongBook = ref<Question[]>([]);
  const wrongLoading = ref(false);

  const currentQuestion = computed<Question | null>(() => questions.value[currentIndex.value] ?? null);

  async function refreshPendingCount() {
    pendingOfflineCount.value = await getPendingOfflineCount().catch(() => 0);
  }

  async function loadQuestions(opts: QuizLoadOptions = {}) {
    loading.value = true;
    isOfflineSource.value = false;
    selectedAnswer.value = '';
    lastResult.value = null;

    const subject = auth.currentSubject;
    const params = new URLSearchParams();
    params.set('subject', subject);
    if (opts.domain) params.set('domain', opts.domain);
    if (opts.mode) params.set('mode', opts.mode);
    if (opts.order) params.set('order', opts.order);
    if (opts.keyword) params.set('keyword', opts.keyword);
    params.set('limit', String(opts.limit ?? 100));

    try {
      const list = await api.get<Question[]>(`/questions?${params.toString()}`);
      questions.value = Array.isArray(list) ? list : [];
      currentIndex.value = 0;
      void cacheQuestions(questions.value).catch(() => {});
    } catch {
      // 离线降级：从 Dexie IndexedDB 读取本地缓存题库
      const cached = await getCachedQuestions(subject, opts.domain).catch(() => []);
      questions.value = cached;
      currentIndex.value = 0;
      isOfflineSource.value = true;
    } finally {
      loading.value = false;
      void refreshPendingCount();
    }
  }

  function startCustomSession(list: Question[], startIdx = 0) {
    questions.value = list;
    currentIndex.value = Math.max(0, Math.min(startIdx, Math.max(0, list.length - 1)));
    selectedAnswer.value = '';
    lastResult.value = null;
  }

  function goToQuestion(idx: number) {
    if (idx < 0 || idx >= questions.value.length) return;
    currentIndex.value = idx;
    selectedAnswer.value = '';
    lastResult.value = null;
  }

  async function submitCurrentAnswer(answer: string, mode = 'practice', rating = 2): Promise<SubmitAnswerResp | null> {
    const q = currentQuestion.value;
    if (!q || !answer.trim()) return null;

    submitting.value = true;
    selectedAnswer.value = answer;

    try {
      const resp = await api.post<SubmitAnswerResp>('/quiz/submit', {
        question_id: q.id,
        user_answer: answer,
        mode,
        rating,
      });
      lastResult.value = resp;
      // 同步刷新本地题目状态
      if (q.user_state) {
        q.user_state.is_in_wrong_book = resp.is_in_wrong_book;
        q.user_state.consecutive_correct = resp.consecutive_correct;
        q.user_state.wrong_count = resp.wrong_count;
      }
      return resp;
    } catch {
      // 断网兜底：本地即时判分 + 写入 Dexie 离线待同步队列
      const normalizedUser = answer.trim().toUpperCase();
      const normalizedTarget = (q.answer || '').trim().toUpperCase();
      const isCorrect = normalizedUser === normalizedTarget;
      await enqueueOfflineAnswer({
        question_id: q.id,
        user_answer: answer,
        mode,
        rating,
      });
      await refreshPendingCount();

      const offlineResp: SubmitAnswerResp = {
        is_correct: isCorrect,
        correct_answer: q.answer,
        explanation: q.explanation,
        consecutive_correct: isCorrect ? (q.user_state?.consecutive_correct ?? 0) + 1 : 0,
        is_in_wrong_book: !isCorrect,
        wrong_count: (q.user_state?.wrong_count ?? 0) + (isCorrect ? 0 : 1),
        offline: true,
      };
      lastResult.value = offlineResp;
      return offlineResp;
    } finally {
      submitting.value = false;
    }
  }

  async function flushOfflineQueue(): Promise<number> {
    const pending = await db.answerQueue.where('synced').equals(0).toArray();
    if (!pending.length) return 0;

    let syncedCount = 0;
    for (const item of pending) {
      try {
        await api.post('/quiz/submit', {
          question_id: item.question_id,
          user_answer: item.user_answer,
          mode: item.mode,
          rating: item.rating,
        });
        if (item.id !== undefined) {
          await db.answerQueue.update(item.id, { synced: 1 });
        }
        syncedCount++;
      } catch {
        break; // 网络仍不可达，保留队列等待下次同步
      }
    }
    await refreshPendingCount();
    if (syncedCount > 0) {
      void auth.loadBootstrap().catch(() => {});
    }
    return syncedCount;
  }

  async function saveNote(questionId: number, note: string) {
    await api.post('/quiz/note', { question_id: questionId, note });
    const target = questions.value.find((q) => q.id === questionId);
    if (target) {
      if (!target.user_state) {
        target.user_state = {
          id: 0,
          user_id: auth.profile?.id ?? 0,
          question_id: questionId,
          wrong_count: 0,
          consecutive_correct: 0,
          is_in_wrong_book: false,
          mastery_level: 0,
          ease_factor: 2.5,
          interval_days: 0,
          last_result: 0,
          note,
        };
      } else {
        target.user_state.note = note;
      }
    }
  }

  async function loadWrongBook() {
    wrongLoading.value = true;
    const subject = auth.currentSubject;
    try {
      const list = await api.get<Question[]>(`/quiz/wrong-book?subject=${encodeURIComponent(subject)}`);
      wrongBook.value = Array.isArray(list) ? list : [];
      // 写入 Dexie 离线错题缓存
      const now = Date.now();
      await db.wrongBook.where('subject').equals(subject).delete().catch(() => {});
      if (wrongBook.value.length) {
        await db.wrongBook
          .bulkPut(
            wrongBook.value.map((q) => ({
              questionId: q.id,
              subject: q.subject || subject,
              domain: q.domain,
              question: q,
              updatedAt: now,
            }))
          )
          .catch(() => {});
      }
    } catch {
      const cached = await db.wrongBook.where('subject').equals(subject).toArray().catch(() => []);
      wrongBook.value = cached.map((c) => c.question);
    } finally {
      wrongLoading.value = false;
    }
  }

  async function removeFromWrongBook(questionId: number) {
    await api.post('/quiz/remove-wrong', { question_id: questionId });
    wrongBook.value = wrongBook.value.filter((q) => q.id !== questionId);
    await db.wrongBook.delete(questionId).catch(() => {});
    if (auth.dashboard && auth.dashboard.wrong_book_count > 0) {
      auth.dashboard.wrong_book_count -= 1;
    }
  }

  return {
    questions,
    currentIndex,
    currentQuestion,
    selectedAnswer,
    lastResult,
    loading,
    submitting,
    isOfflineSource,
    pendingOfflineCount,
    wrongBook,
    wrongLoading,
    refreshPendingCount,
    loadQuestions,
    startCustomSession,
    goToQuestion,
    submitCurrentAnswer,
    flushOfflineQueue,
    saveNote,
    loadWrongBook,
    removeFromWrongBook,
  };
});
