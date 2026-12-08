import { offlineDb, type CachedQuestionRow } from '@/db';

const originalFetch = window.fetch.bind(window);

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function getRequestUrl(input: RequestInfo | URL): string {
  if (typeof input === 'string') return input;
  if (input instanceof URL) return input.toString();
  return input.url;
}

export async function flushOfflineAnswerQueue(onFlushed?: (count: number) => void): Promise<number> {
  const pending = await offlineDb.answerQueue.where('synced').equals(0).toArray().catch(() => []);
  if (!pending.length) return 0;

  const token = localStorage.getItem('rk_token') || '';
  if (!token) return 0;

  let synced = 0;
  for (const item of pending) {
    try {
      const resp = await originalFetch('/api/quiz/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          question_id: item.question_id,
          user_answer: item.user_answer,
          mode: item.mode,
          rating: item.rating,
        }),
      });
      if (!resp.ok) break;
      if (item.id !== undefined) {
        await offlineDb.answerQueue.update(item.id, { synced: 1 });
      }
      synced++;
    } catch {
      break;
    }
  }

  if (synced > 0) {
    onFlushed?.(synced);
  }
  return synced;
}

export function installOfflineFetchBridge(onQueueChanged?: () => void) {
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const rawUrl = getRequestUrl(input);
    const method = (init?.method || (input instanceof Request ? input.method : 'GET')).toUpperCase();
    const parsedUrl = new URL(rawUrl, window.location.origin);
    const pathname = parsedUrl.pathname;

    // 1. 题库拉取：联网自动写入 Dexie；断网自动从 Dexie 读取
    if (method === 'GET' && pathname === '/api/questions') {
      try {
        const resp = await originalFetch(input, init);
        if (resp.ok) {
          const clone = resp.clone();
          void clone
            .json()
            .then((list: unknown) => {
              if (Array.isArray(list) && list.length) {
                const now = Date.now();
                const rows = (list as CachedQuestionRow[]).map((q) => ({ ...q, cachedAt: now }));
                void offlineDb.questions.bulkPut(rows).catch(() => {});
              }
            })
            .catch(() => {});
        }
        return resp;
      } catch (err) {
        const subject = parsedUrl.searchParams.get('subject') || '';
        const domain = parsedUrl.searchParams.get('domain') || '';
        let rows = subject
          ? await offlineDb.questions.where('subject').equals(subject).toArray().catch(() => [])
          : await offlineDb.questions.toArray().catch(() => []);
        if (domain) {
          rows = rows.filter((q) => q.domain === domain);
        }
        if (rows.length) {
          return jsonResponse(rows, 200);
        }
        throw err;
      }
    }

    // 2. 错题本拉取：联网缓存 Dexie；断网读 Dexie
    if (method === 'GET' && pathname === '/api/quiz/wrong-book') {
      try {
        const resp = await originalFetch(input, init);
        if (resp.ok) {
          const clone = resp.clone();
          const subject = parsedUrl.searchParams.get('subject') || '软考网络工程师';
          void clone
            .json()
            .then((list: unknown) => {
              if (Array.isArray(list)) {
                const now = Date.now();
                const rows = (list as CachedQuestionRow[]).map((q) => ({
                  id: q.id,
                  subject: q.subject || subject,
                  domain: q.domain || '',
                  payload: { ...q, cachedAt: now },
                  updatedAt: now,
                }));
                void offlineDb.wrongBook
                  .where('subject')
                  .equals(subject)
                  .delete()
                  .then(() => (rows.length ? offlineDb.wrongBook.bulkPut(rows) : undefined))
                  .catch(() => {});
              }
            })
            .catch(() => {});
        }
        return resp;
      } catch (err) {
        const subject = parsedUrl.searchParams.get('subject') || '软考网络工程师';
        const rows = await offlineDb.wrongBook.where('subject').equals(subject).toArray().catch(() => []);
        if (rows.length) {
          return jsonResponse(
            rows.map((r) => r.payload),
            200
          );
        }
        throw err;
      }
    }

    // 3. 刷题提交：断网时本地即时判分 + 入 Dexie 补传队列
    if (method === 'POST' && pathname === '/api/quiz/submit') {
      try {
        return await originalFetch(input, init);
      } catch (err) {
        if (typeof init?.body === 'string') {
          try {
            const payload = JSON.parse(init.body) as {
              question_id: number;
              user_answer: string;
              mode?: string;
              rating?: number;
            };
            const cachedQ = await offlineDb.questions.get(payload.question_id);
            if (cachedQ) {
              await offlineDb.answerQueue.add({
                question_id: payload.question_id,
                user_answer: payload.user_answer,
                mode: payload.mode || 'practice',
                rating: payload.rating ?? 2,
                createdAt: Date.now(),
                synced: 0,
              });
              onQueueChanged?.();
              const isCorrect =
                (payload.user_answer || '').trim().toUpperCase() === (cachedQ.answer || '').trim().toUpperCase();
              return jsonResponse({
                is_correct: isCorrect,
                correct_answer: cachedQ.answer,
                explanation: cachedQ.explanation,
                consecutive_correct: isCorrect ? 1 : 0,
                is_in_wrong_book: !isCorrect,
                wrong_count: isCorrect ? 0 : 1,
                offline: true,
              });
            }
          } catch {
            // fall through
          }
        }
        throw err;
      }
    }

    return originalFetch(input, init);
  };
}
