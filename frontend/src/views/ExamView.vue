<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Loader2,
  Play,
  RotateCcw,
  Send,
  Trophy,
  XCircle,
} from 'lucide-vue-next';
import { ApiError, api } from '@/api/client';
import MarkdownView from '@/components/MarkdownView.vue';
import { useAuthStore } from '@/stores/auth';
import type { ExamGenerateResp, ExamResultResp, Question } from '@/types/api';

const auth = useAuthStore();

const stage = ref<'lobby' | 'running' | 'result'>('lobby');
const loading = ref(false);
const submitting = ref(false);
const errorMsg = ref('');

const paperId = ref('');
const questions = ref<Question[]>([]);
const currentIndex = ref(0);
const answers = ref<Record<number, string>>({});
const flagged = ref<Record<number, boolean>>({});
const remainingSeconds = ref(7200);
const elapsedSeconds = ref(0);
const examResult = ref<ExamResultResp | null>(null);
const showOnlyWrong = ref(true);

let timerHandle: ReturnType<typeof setInterval> | null = null;
let draftTimer: ReturnType<typeof setTimeout> | null = null;

const currentQ = computed(() => questions.value[currentIndex.value] ?? null);
const answeredCount = computed(() => Object.values(answers.value).filter((v) => Boolean(v?.trim())).length);

const formattedTimer = computed(() => {
  const sec = Math.max(0, remainingSeconds.value);
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
});

const reviewList = computed(() => {
  const items = examResult.value?.review_items ?? [];
  return showOnlyWrong.value ? items.filter((i) => !i.is_correct) : items;
});

function optionLetter(idx: number): string {
  return String.fromCharCode(65 + idx);
}

function stripOptionPrefix(opt: string, letter: string): string {
  return opt.replace(new RegExp(`^${letter}[\\.、\\)\\s]+`, 'i'), '');
}

function stopTimer() {
  if (timerHandle) {
    clearInterval(timerHandle);
    timerHandle = null;
  }
  if (draftTimer) {
    clearTimeout(draftTimer);
    draftTimer = null;
  }
}

function startTimer() {
  stopTimer();
  timerHandle = setInterval(() => {
    elapsedSeconds.value += 1;
    if (remainingSeconds.value > 0) {
      remainingSeconds.value -= 1;
    } else {
      stopTimer();
      void submitExam();
    }
  }, 1000);
}

function scheduleDraftSync() {
  if (!paperId.value || stage.value !== 'running') return;
  if (draftTimer) clearTimeout(draftTimer);
  draftTimer = setTimeout(() => {
    void api
      .put(`/exam/session/${encodeURIComponent(paperId.value)}/draft`, {
        answers: answers.value,
        flagged_map: flagged.value,
        current_index: currentIndex.value,
        remaining_seconds: remainingSeconds.value,
        elapsed_seconds: elapsedSeconds.value,
        is_linked_mode: false,
      })
      .catch(() => {});
  }, 800);
}

function hydrateSession(resp: ExamGenerateResp) {
  paperId.value = resp.paper_id;
  questions.value = resp.questions || [];
  currentIndex.value = resp.current_index ?? 0;

  const ansMap: Record<number, string> = {};
  if (resp.answers) {
    for (const [k, v] of Object.entries(resp.answers)) {
      ansMap[Number(k)] = v;
    }
  }
  answers.value = ansMap;

  const flagMap: Record<number, boolean> = {};
  if (resp.flagged_map) {
    for (const [k, v] of Object.entries(resp.flagged_map)) {
      flagMap[Number(k)] = Boolean(v);
    }
  }
  flagged.value = flagMap;

  remainingSeconds.value = resp.remaining_seconds ?? (resp.duration_minutes ? resp.duration_minutes * 60 : 7200);
  elapsedSeconds.value = resp.elapsed_seconds ?? 0;
  examResult.value = null;
  stage.value = 'running';
  startTimer();
}

async function startNewExam() {
  loading.value = true;
  errorMsg.value = '';
  try {
    const resp = await api.get<ExamGenerateResp>(
      `/exam/generate?subject=${encodeURIComponent(auth.currentSubject)}`
    );
    hydrateSession(resp);
  } catch (err) {
    errorMsg.value = err instanceof ApiError ? err.message : '生成模拟试卷失败，请检查网络连接';
  } finally {
    loading.value = false;
  }
}

async function checkActiveSession() {
  loading.value = true;
  try {
    const resp = await api.get<ExamGenerateResp>('/exam/session/active');
    if (resp?.paper_id && resp.questions?.length) {
      hydrateSession(resp);
    }
  } catch {
    // 无活跃会话，停留在考场大厅
  } finally {
    loading.value = false;
  }
}

function selectOption(q: Question, letter: string) {
  if (q.type === 'multiple') {
    const cur = (answers.value[q.id] || '').split('').filter(Boolean);
    const next = cur.includes(letter) ? cur.filter((x) => x !== letter) : [...cur, letter].sort();
    answers.value[q.id] = next.join('');
  } else {
    answers.value[q.id] = letter;
  }
  scheduleDraftSync();
}

function toggleFlag(qId: number) {
  flagged.value[qId] = !flagged.value[qId];
  scheduleDraftSync();
}

async function submitExam() {
  if (submitting.value || !questions.value.length) return;
  submitting.value = true;
  errorMsg.value = '';
  stopTimer();

  try {
    const resp = await api.post<ExamResultResp>('/exam/submit', {
      subject: auth.currentSubject,
      paper_id: paperId.value,
      question_ids: questions.value.map((q) => q.id),
      answers: answers.value,
      duration_seconds: elapsedSeconds.value,
    });
    examResult.value = resp;
    stage.value = 'result';
    void auth.loadBootstrap().catch(() => {});
  } catch (err) {
    errorMsg.value = err instanceof ApiError ? err.message : '交卷失败，请稍后重试';
    startTimer();
  } finally {
    submitting.value = false;
  }
}

async function discardExam() {
  stopTimer();
  await api.del('/exam/session/active').catch(() => {});
  stage.value = 'lobby';
  questions.value = [];
  paperId.value = '';
}

onMounted(() => {
  void checkActiveSession();
});

onUnmounted(() => {
  stopTimer();
});
</script>

<template>
  <div class="space-y-5">
    <!-- 1. 考场大厅 -->
    <section
      v-if="stage === 'lobby'"
      class="rounded-2xl p-6 sm:p-8 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 space-y-6"
    >
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span class="inline-block px-2.5 py-0.5 rounded-lg text-xs font-mono bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            全真机考仿真 · 75 题 / 120 分钟 / 45 分及格
          </span>
          <h1 class="text-xl sm:text-2xl font-bold mt-2">{{ auth.currentSubject }} · 全真模拟考场</h1>
          <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            支持服务端会话断点续考与跨设备草稿实时同步，刷新页面不丢卷。
          </p>
        </div>

        <button
          type="button"
          :disabled="loading"
          @click="startNewExam"
          class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-semibold shadow-sm shadow-indigo-500/25 transition"
        >
          <Loader2 v-if="loading" class="w-4 h-4 animate-spin" />
          <Play v-else class="w-4 h-4" />
          <span>开始全真模考</span>
        </button>
      </div>

      <p v-if="errorMsg" class="text-xs text-rose-500 bg-rose-500/10 px-3 py-2 rounded-xl">{{ errorMsg }}</p>

      <!-- 历史模考记录 -->
      <div class="space-y-2.5">
        <h2 class="text-sm font-semibold text-slate-700 dark:text-slate-200">历史模考成绩（最近 {{ auth.examHistory.length }} 次）</h2>
        <div v-if="auth.examHistory.length" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div
            v-for="rec in auth.examHistory.slice(0, 9)"
            :key="rec.id"
            class="rounded-xl p-4 bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 flex items-center justify-between"
          >
            <div>
              <div class="text-lg font-bold tabular-nums" :class="rec.is_pass ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'">
                {{ rec.score }} <span class="text-xs font-normal text-slate-400">/ {{ rec.total_questions || 75 }}</span>
              </div>
              <div class="text-[11px] text-slate-400 mt-0.5">
                用时 {{ Math.round(rec.duration_seconds / 60) }} 分钟 · {{ rec.is_pass ? '已达标' : '未及格' }}
              </div>
            </div>
            <span
              class="px-2 py-1 rounded-lg text-[11px] font-medium"
              :class="rec.is_pass ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-rose-500/15 text-rose-500'"
            >
              {{ rec.is_pass ? 'PASS' : 'FAIL' }}
            </span>
          </div>
        </div>
        <p v-else class="text-xs text-slate-400 py-4">暂无模考记录，点击上方按钮开启首次模拟考。</p>
      </div>
    </section>

    <!-- 2. 考试进行中 -->
    <section v-else-if="stage === 'running' && currentQ" class="space-y-4">
      <div class="rounded-2xl px-4 py-3 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <span class="inline-flex items-center gap-1.5 font-mono text-sm font-bold text-indigo-600 dark:text-indigo-400">
            <Clock class="w-4 h-4" />
            {{ formattedTimer }}
          </span>
          <span class="text-xs text-slate-500 dark:text-slate-400">
            已答 <strong class="text-slate-800 dark:text-slate-100">{{ answeredCount }}</strong> / {{ questions.length }}
          </span>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            @click="discardExam"
            class="px-3 py-1.5 rounded-lg text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            放弃本卷
          </button>
          <button
            type="button"
            :disabled="submitting"
            @click="submitExam"
            class="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white transition"
          >
            <Loader2 v-if="submitting" class="w-3.5 h-3.5 animate-spin" />
            <Send v-else class="w-3.5 h-3.5" />
            <span>立即交卷</span>
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <!-- 题目主体 -->
        <article class="lg:col-span-8 rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 space-y-4">
          <div class="flex items-center justify-between text-xs">
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-1 rounded-lg font-mono font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                第 {{ currentIndex + 1 }} 题
              </span>
              <span class="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {{ currentQ.domain }}
              </span>
            </div>
            <button
              type="button"
              @click="toggleFlag(currentQ.id)"
              class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg transition"
              :class="flagged[currentQ.id] ? 'bg-amber-500/20 text-amber-600 dark:text-amber-300' : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'"
            >
              <Flag class="w-3.5 h-3.5" />
              <span>{{ flagged[currentQ.id] ? '已标记' : '标记存疑' }}</span>
            </button>
          </div>

          <MarkdownView :content="currentQ.title" />

          <div class="space-y-2.5">
            <button
              v-for="(opt, idx) in currentQ.options"
              :key="idx"
              type="button"
              @click="selectOption(currentQ, optionLetter(idx))"
              class="w-full text-left px-4 py-3 rounded-xl border transition flex items-start gap-3 text-sm"
              :class="
                (answers[currentQ.id] || '').includes(optionLetter(idx))
                  ? 'border-indigo-500 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
                  : 'border-slate-200 dark:border-slate-800 hover:border-indigo-400/50'
              "
            >
              <span class="w-6 h-6 rounded-lg shrink-0 font-mono text-xs font-bold flex items-center justify-center bg-slate-100 dark:bg-slate-800">
                {{ optionLetter(idx) }}
              </span>
              <span class="leading-relaxed">{{ stripOptionPrefix(opt, optionLetter(idx)) }}</span>
            </button>
          </div>

          <div class="flex items-center justify-between pt-3 border-t border-slate-200/70 dark:border-slate-800/70">
            <button
              type="button"
              :disabled="currentIndex <= 0"
              @click="currentIndex -= 1; scheduleDraftSync()"
              class="inline-flex items-center gap-1 px-4 py-2 rounded-xl text-xs font-medium bg-slate-100 dark:bg-slate-800 disabled:opacity-40"
            >
              <ChevronLeft class="w-4 h-4" /> 上一题
            </button>
            <button
              type="button"
              :disabled="currentIndex >= questions.length - 1"
              @click="currentIndex += 1; scheduleDraftSync()"
              class="inline-flex items-center gap-1 px-4 py-2 rounded-xl text-xs font-medium bg-indigo-600 text-white disabled:opacity-40"
            >
              下一题 <ChevronRight class="w-4 h-4" />
            </button>
          </div>
        </article>

        <!-- 右侧答题卡 -->
        <aside class="lg:col-span-4 rounded-2xl p-4 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80">
          <div class="text-xs font-semibold mb-3">答题卡（点击快速跳转）</div>
          <div class="grid grid-cols-7 sm:grid-cols-10 lg:grid-cols-6 gap-1.5 max-h-[420px] overflow-y-auto pr-1">
            <button
              v-for="(item, idx) in questions"
              :key="item.id"
              type="button"
              @click="currentIndex = idx; scheduleDraftSync()"
              class="h-8 rounded-lg text-xs font-mono font-medium transition relative"
              :class="
                idx === currentIndex
                  ? 'bg-indigo-600 text-white ring-2 ring-indigo-400/50'
                  : answers[item.id]
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
              "
            >
              {{ idx + 1 }}
              <span v-if="flagged[item.id]" class="w-1.5 h-1.5 rounded-full bg-amber-400 absolute top-1 right-1" />
            </button>
          </div>
        </aside>
      </div>
    </section>

    <!-- 3. 交卷成绩单与错题复盘 -->
    <section v-else-if="stage === 'result' && examResult" class="space-y-4">
      <div class="rounded-2xl p-6 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center gap-4">
          <div
            class="w-14 h-14 rounded-2xl flex items-center justify-center"
            :class="examResult.is_pass ? 'bg-emerald-500/15 text-emerald-500' : 'bg-rose-500/15 text-rose-500'"
          >
            <Trophy class="w-7 h-7" />
          </div>
          <div>
            <div class="text-2xl font-bold tabular-nums">
              {{ examResult.score }} <span class="text-sm font-normal text-slate-400">/ {{ examResult.total }} 分</span>
            </div>
            <div class="text-xs text-slate-500 dark:text-slate-400 mt-1">
              正确 {{ examResult.correct_count }} · 错误 {{ examResult.wrong_count }} · 未答 {{ examResult.unanswered_count }} · 用时 {{ Math.round(examResult.duration_seconds / 60) }} 分钟
            </div>
          </div>
        </div>

        <button
          type="button"
          @click="stage = 'lobby'"
          class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium"
        >
          <RotateCcw class="w-4 h-4" />
          <span>返回考场大厅</span>
        </button>
      </div>

      <div class="rounded-2xl p-5 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-sm font-bold">逐题复盘</h2>
          <label class="inline-flex items-center gap-2 text-xs text-slate-500 cursor-pointer">
            <input v-model="showOnlyWrong" type="checkbox" class="rounded" />
            <span>仅看错题/未答</span>
          </label>
        </div>

        <div class="space-y-3">
          <div
            v-for="item in reviewList"
            :key="item.question.id"
            class="rounded-xl p-4 border space-y-2"
            :class="item.is_correct ? 'border-emerald-500/30 bg-emerald-500/5' : 'border-rose-500/30 bg-rose-500/5'"
          >
            <div class="flex items-center justify-between text-xs">
              <span class="font-semibold flex items-center gap-1.5">
                <CheckCircle2 v-if="item.is_correct" class="w-4 h-4 text-emerald-500" />
                <XCircle v-else class="w-4 h-4 text-rose-500" />
                第 {{ item.index + 1 }} 题 · {{ item.question.domain }}
              </span>
              <span class="font-mono">
                你的答案：{{ item.user_answer || '未作答' }} ｜ 正确答案：{{ item.question.answer }}
              </span>
            </div>
            <MarkdownView :content="item.question.title" />
            <MarkdownView v-if="item.question.explanation" :content="item.question.explanation" />
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
