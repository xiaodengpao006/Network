<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  NotebookPen,
  RefreshCw,
  Sparkles,
  Square,
  WifiOff,
  XCircle,
} from 'lucide-vue-next';
import { ApiError, streamSSE } from '@/api/client';
import MarkdownView from '@/components/MarkdownView.vue';
import { useAuthStore } from '@/stores/auth';
import { useQuizStore } from '@/stores/quiz';

const route = useRoute();
const auth = useAuthStore();
const quiz = useQuizStore();

const selectedDomain = ref<string>(typeof route.query.domain === 'string' ? route.query.domain : '');
const selectedMode = ref<'all' | 'unanswered' | 'wrong' | 'due'>('all');
const selectedOrder = ref<'default' | 'random'>('default');

const multiSelected = ref<string[]>([]);
const spellInput = ref('');
const noteDraft = ref('');
const noteSaving = ref(false);
const noteSavedTip = ref(false);

const aiStreaming = ref(false);
const aiOutput = ref('');
const aiError = ref('');
let aiAbort: AbortController | null = null;

const domains = computed(() => (auth.dashboard?.domain_accuracy ?? []).map((d) => d.domain));
const q = computed(() => quiz.currentQuestion);
const isAnswered = computed(() => Boolean(quiz.lastResult));

function optionLetter(idx: number): string {
  return String.fromCharCode(65 + idx);
}

function stripOptionPrefix(opt: string, letter: string): string {
  return opt.replace(new RegExp(`^${letter}[\\.、\\)\\s]+`, 'i'), '');
}

async function fetchList() {
  stopAI();
  await quiz.loadQuestions({
    domain: selectedDomain.value || undefined,
    mode: selectedMode.value,
    order: selectedOrder.value,
    limit: 120,
  });
}

async function pickSingleOption(letter: string) {
  if (isAnswered.value || quiz.submitting) return;
  await quiz.submitCurrentAnswer(letter, 'practice', 2);
}

function toggleMultiOption(letter: string) {
  if (isAnswered.value) return;
  if (multiSelected.value.includes(letter)) {
    multiSelected.value = multiSelected.value.filter((l) => l !== letter);
  } else {
    multiSelected.value = [...multiSelected.value, letter].sort();
  }
}

async function submitMultiOrSpell() {
  if (isAnswered.value || quiz.submitting || !q.value) return;
  const ans = q.value.type === 'multiple' ? multiSelected.value.join('') : spellInput.value.trim();
  if (!ans) return;
  await quiz.submitCurrentAnswer(ans, 'practice', 2);
}

function optionBtnClass(letter: string): string {
  const res = quiz.lastResult;
  if (!res) {
    const active = q.value?.type === 'multiple' ? multiSelected.value.includes(letter) : quiz.selectedAnswer === letter;
    return active
      ? 'border-indigo-500 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
      : 'border-slate-200 dark:border-slate-800 hover:border-indigo-400/60 hover:bg-slate-50 dark:hover:bg-slate-800/60';
  }
  const correctSet = (res.correct_answer || '').toUpperCase();
  const userSet = (quiz.selectedAnswer || '').toUpperCase();
  const isRightOpt = correctSet.includes(letter);
  const isPicked = userSet.includes(letter);

  if (isRightOpt) {
    return 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300';
  }
  if (isPicked && !isRightOpt) {
    return 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300';
  }
  return 'border-slate-200/70 dark:border-slate-800/70 opacity-60';
}

function nextQuestion() {
  stopAI();
  if (quiz.currentIndex < quiz.questions.length - 1) {
    quiz.goToQuestion(quiz.currentIndex + 1);
  }
}

function prevQuestion() {
  stopAI();
  if (quiz.currentIndex > 0) {
    quiz.goToQuestion(quiz.currentIndex - 1);
  }
}

async function handleSaveNote() {
  if (!q.value || noteSaving.value) return;
  noteSaving.value = true;
  noteSavedTip.value = false;
  try {
    await quiz.saveNote(q.value.id, noteDraft.value);
    noteSavedTip.value = true;
    setTimeout(() => {
      noteSavedTip.value = false;
    }, 2000);
  } finally {
    noteSaving.value = false;
  }
}

function stopAI() {
  if (aiAbort) {
    aiAbort.abort();
    aiAbort = null;
  }
  aiStreaming.value = false;
}

async function askAIExplain(promptType: 'explain' | 'wrong_reason' = 'explain') {
  if (!q.value || aiStreaming.value) return;
  stopAI();
  aiOutput.value = '';
  aiError.value = '';
  aiStreaming.value = true;
  aiAbort = new AbortController();

  try {
    await streamSSE(
      '/ai/explain/stream',
      { question_id: q.value.id, prompt_type: promptType },
      (chunk) => {
        aiOutput.value += chunk;
      },
      aiAbort.signal
    );
  } catch (err) {
    if ((err as Error).name !== 'AbortError') {
      aiError.value = err instanceof ApiError ? err.message : 'AI 解析服务暂不可用或当前处于离线状态';
    }
  } finally {
    aiStreaming.value = false;
    aiAbort = null;
  }
}

function onKeydown(e: KeyboardEvent) {
  const tag = (e.target as HTMLElement | null)?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (e.key === 'ArrowRight') {
    nextQuestion();
  } else if (e.key === 'ArrowLeft') {
    prevQuestion();
  } else if (!isAnswered.value && q.value?.type === 'single') {
    const idx = ['1', '2', '3', '4'].indexOf(e.key);
    const upper = e.key.toUpperCase();
    const letterIdx = ['A', 'B', 'C', 'D'].indexOf(upper);
    const chosen = idx >= 0 ? optionLetter(idx) : letterIdx >= 0 ? upper : '';
    if (chosen && (q.value.options?.length ?? 0) > chosen.charCodeAt(0) - 65) {
      void pickSingleOption(chosen);
    }
  }
}

watch(
  () => q.value?.id,
  () => {
    multiSelected.value = [];
    spellInput.value = '';
    noteDraft.value = q.value?.user_state?.note || '';
    aiOutput.value = '';
    aiError.value = '';
    stopAI();
  },
  { immediate: true }
);

onMounted(() => {
  window.addEventListener('keydown', onKeydown);
  // 若是从错题本等自定义会话跳入，保留当前会话；否则按筛选条件拉取
  if (route.query.source !== 'custom') {
    void fetchList();
  }
});

onUnmounted(() => {
  window.removeEventListener('keydown', onKeydown);
  stopAI();
});
</script>

<template>
  <div class="space-y-4">
    <!-- 顶部筛选栏 -->
    <section class="rounded-2xl p-4 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center gap-2.5">
      <select
        v-model="selectedDomain"
        @change="fetchList"
        class="px-3 py-2 rounded-xl text-xs sm:text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
      >
        <option value="">全部知识域</option>
        <option v-for="d in domains" :key="d" :value="d">{{ d }}</option>
      </select>

      <select
        v-model="selectedMode"
        @change="fetchList"
        class="px-3 py-2 rounded-xl text-xs sm:text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
      >
        <option value="all">全部题目</option>
        <option value="unanswered">只看未刷</option>
        <option value="due">SRS 待复习</option>
        <option value="wrong">错题专练</option>
      </select>

      <select
        v-model="selectedOrder"
        @change="fetchList"
        class="px-3 py-2 rounded-xl text-xs sm:text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
      >
        <option value="default">顺序练习</option>
        <option value="random">随机乱序</option>
      </select>

      <button
        type="button"
        @click="fetchList"
        class="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 transition"
      >
        <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': quiz.loading }" />
        <span>刷新题单</span>
      </button>

      <span
        v-if="quiz.isOfflineSource"
        class="ml-auto inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs bg-amber-500/15 text-amber-600 dark:text-amber-300"
      >
        <WifiOff class="w-3.5 h-3.5" />
        离线缓存题库
      </span>
    </section>

    <!-- 加载中 / 空状态 -->
    <div
      v-if="quiz.loading"
      class="rounded-2xl p-12 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 flex flex-col items-center justify-center gap-3 text-sm text-slate-400"
    >
      <Loader2 class="w-6 h-6 animate-spin text-indigo-500" />
      <span>正在加载题库...</span>
    </div>

    <div
      v-else-if="!q"
      class="rounded-2xl p-12 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 text-center text-sm text-slate-400"
    >
      当前筛选条件下暂无题目，请切换知识域或筛选模式。
    </div>

    <!-- 题目主卡片 -->
    <article
      v-else
      class="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-5"
    >
      <!-- 题目元信息 -->
      <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div class="flex flex-wrap items-center gap-2">
          <span class="px-2.5 py-1 rounded-lg font-mono font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
            {{ quiz.currentIndex + 1 }} / {{ quiz.questions.length }}
          </span>
          <span class="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            {{ q.domain }}
          </span>
          <span class="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
            {{ q.type === 'multiple' ? '多选题' : q.type === 'spell' ? '填空/拼写' : '单选题' }}
          </span>
          <span
            v-if="(q.user_state?.wrong_count ?? 0) >= 3"
            class="px-2 py-1 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400 font-medium"
          >
            顽固错题 · 错 {{ q.user_state?.wrong_count }} 次
          </span>
        </div>
        <span class="text-slate-400 font-mono">#{{ q.id }}</span>
      </div>

      <!-- 题干（KaTeX + 护眼华为 CLI 自动高亮） -->
      <MarkdownView :content="q.title" />

      <!-- 选项区（单选 / 多选） -->
      <div v-if="q.options?.length && q.type !== 'spell'" class="space-y-2.5">
        <button
          v-for="(opt, idx) in q.options"
          :key="idx"
          type="button"
          :disabled="isAnswered || quiz.submitting"
          @click="q.type === 'multiple' ? toggleMultiOption(optionLetter(idx)) : pickSingleOption(optionLetter(idx))"
          class="w-full text-left px-4 py-3 rounded-xl border transition flex items-start gap-3 text-sm"
          :class="optionBtnClass(optionLetter(idx))"
        >
          <span class="w-6 h-6 rounded-lg shrink-0 font-mono text-xs font-bold flex items-center justify-center bg-slate-100 dark:bg-slate-800">
            {{ optionLetter(idx) }}
          </span>
          <span class="leading-relaxed">{{ stripOptionPrefix(opt, optionLetter(idx)) }}</span>
        </button>

        <button
          v-if="q.type === 'multiple' && !isAnswered"
          type="button"
          :disabled="!multiSelected.length || quiz.submitting"
          @click="submitMultiOrSpell"
          class="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-medium transition"
        >
          提交多选答案（已选 {{ multiSelected.join('') || '无' }}）
        </button>
      </div>

      <!-- 填空/拼写题输入 -->
      <div v-else-if="q.type === 'spell'" class="flex flex-col sm:flex-row gap-2.5">
        <input
          v-model="spellInput"
          :disabled="isAnswered"
          type="text"
          placeholder="请输入答案..."
          @keyup.enter="submitMultiOrSpell"
          class="flex-1 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
        />
        <button
          v-if="!isAnswered"
          type="button"
          :disabled="!spellInput.trim() || quiz.submitting"
          @click="submitMultiOrSpell"
          class="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-medium transition"
        >
          提交判分
        </button>
      </div>

      <!-- 判分结果与官方解析 -->
      <div
        v-if="quiz.lastResult"
        class="rounded-2xl p-4 sm:p-5 border space-y-4"
        :class="
          quiz.lastResult.is_correct
            ? 'bg-emerald-500/5 border-emerald-500/30'
            : 'bg-rose-500/5 border-rose-500/30'
        "
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2 font-semibold text-sm">
            <CheckCircle2 v-if="quiz.lastResult.is_correct" class="w-5 h-5 text-emerald-500" />
            <XCircle v-else class="w-5 h-5 text-rose-500" />
            <span :class="quiz.lastResult.is_correct ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'">
              {{ quiz.lastResult.is_correct ? '回答正确！' : `回答错误 · 正确答案：${quiz.lastResult.correct_answer}` }}
            </span>
            <span v-if="quiz.lastResult.offline" class="px-2 py-0.5 rounded-md text-[11px] bg-amber-500/20 text-amber-600 dark:text-amber-300">
              离线判分 · 已入队等待联网同步
            </span>
          </div>

          <button
            v-if="!aiStreaming"
            type="button"
            @click="askAIExplain(quiz.lastResult.is_correct ? 'explain' : 'wrong_reason')"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-600 dark:text-indigo-400 transition"
          >
            <Sparkles class="w-3.5 h-3.5" />
            <span>AI 深度精讲</span>
          </button>
          <button
            v-else
            type="button"
            @click="stopAI"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-500/15 text-rose-600 dark:text-rose-400"
          >
            <Square class="w-3 h-3" />
            <span>停止生成</span>
          </button>
        </div>

        <div v-if="quiz.lastResult.explanation || q.explanation" class="pt-2 border-t border-slate-200/60 dark:border-slate-800/60">
          <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">官方解析</div>
          <MarkdownView :content="quiz.lastResult.explanation || q.explanation" />
        </div>

        <!-- AI 流式精讲输出 -->
        <div
          v-if="aiOutput || aiStreaming || aiError"
          class="rounded-xl p-4 bg-indigo-500/5 border border-indigo-500/20 space-y-2"
        >
          <div class="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            <Sparkles class="w-3.5 h-3.5" />
            <span>AI 架构师精讲</span>
            <Loader2 v-if="aiStreaming" class="w-3.5 h-3.5 animate-spin ml-1" />
          </div>
          <p v-if="aiError" class="text-xs text-rose-500">{{ aiError }}</p>
          <MarkdownView v-else :content="aiOutput" />
        </div>

        <!-- 个人备考笔记 -->
        <div class="pt-2 border-t border-slate-200/60 dark:border-slate-800/60 space-y-2">
          <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span class="inline-flex items-center gap-1.5 font-medium">
              <NotebookPen class="w-3.5 h-3.5" />
              个人解题笔记 / 记忆口诀
            </span>
            <span v-if="noteSavedTip" class="text-emerald-500">已保存至云端</span>
          </div>
          <div class="flex gap-2">
            <input
              v-model="noteDraft"
              type="text"
              placeholder="记录易错点或速记口诀..."
              class="flex-1 px-3 py-2 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
            <button
              type="button"
              :disabled="noteSaving"
              @click="handleSaveNote"
              class="px-3.5 py-2 rounded-xl text-xs font-medium bg-slate-900 dark:bg-indigo-600 text-white hover:opacity-90 disabled:opacity-50 transition"
            >
              {{ noteSaving ? '保存中' : '保存笔记' }}
            </button>
          </div>
        </div>
      </div>

      <!-- 底部切题控制栏 -->
      <div class="flex items-center justify-between pt-2 border-t border-slate-200/70 dark:border-slate-800/70">
        <button
          type="button"
          :disabled="quiz.currentIndex <= 0"
          @click="prevQuestion"
          class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 disabled:opacity-40 transition"
        >
          <ChevronLeft class="w-4 h-4" />
          <span>上一题</span>
        </button>

        <span class="hidden sm:inline text-xs text-slate-400">快捷键：1-4 / A-D 选答 · ← / → 切题</span>

        <button
          type="button"
          :disabled="quiz.currentIndex >= quiz.questions.length - 1"
          @click="nextQuestion"
          class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white transition"
        >
          <span>下一题</span>
          <ChevronRight class="w-4 h-4" />
        </button>
      </div>
    </article>
  </div>
</template>
