<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import {
  CheckCircle2,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  Terminal,
  XCircle,
} from 'lucide-vue-next';
import { ApiError, api, streamSSE } from '@/api/client';
import MarkdownView from '@/components/MarkdownView.vue';
import type { AfternoonCase, BlankScoreDetail, CaseCheckSubQResp, CaseSubmitResp } from '@/types/api';

const cases = ref<AfternoonCase[]>([]);
const loading = ref(false);
const activeCaseId = ref('');
const filterCategory = ref('');

const answers = ref<Record<string, string>>({});
const subqResults = ref<Record<number, CaseCheckSubQResp>>({});
const submitResult = ref<CaseSubmitResp | null>(null);
const submitting = ref(false);
const checkingSub = ref<number | null>(null);

const aiStreaming = ref(false);
const aiOutput = ref('');
const aiError = ref('');
let aiAbort: AbortController | null = null;

const categories = computed(() => {
  const s = new Set<string>();
  cases.value.forEach((c) => {
    if (c.category) s.add(c.category);
  });
  return Array.from(s);
});

const filteredCases = computed(() =>
  filterCategory.value ? cases.value.filter((c) => c.category === filterCategory.value) : cases.value
);

const activeCase = computed<AfternoonCase | null>(
  () => cases.value.find((c) => c.id === activeCaseId.value) ?? filteredCases.value[0] ?? null
);

function blankKey(subIndex: number, blankIndex: number): string {
  return `q${subIndex}_b${blankIndex}`;
}

function getBlankDetail(subIndex: number, blankIndex: number): BlankScoreDetail | undefined {
  const key = blankKey(subIndex, blankIndex);
  const fromSubmit = submitResult.value?.blank_details?.find((b) => b.blank_key === key);
  if (fromSubmit) return fromSubmit;
  return subqResults.value[subIndex]?.blank_details?.find((b) => b.blank_key === key);
}

function selectCase(id: string) {
  stopAI();
  activeCaseId.value = id;
  answers.value = {};
  subqResults.value = {};
  submitResult.value = null;
  aiOutput.value = '';
  aiError.value = '';
}

async function loadCases() {
  loading.value = true;
  try {
    const list = await api.get<AfternoonCase[]>('/cases');
    cases.value = Array.isArray(list) ? list : [];
    if (cases.value.length && !activeCaseId.value) {
      activeCaseId.value = cases.value[0].id;
    }
  } finally {
    loading.value = false;
  }
}

async function checkSubQuestion(subIndex: number) {
  if (!activeCase.value || checkingSub.value !== null) return;
  checkingSub.value = subIndex;
  try {
    const resp = await api.post<CaseCheckSubQResp>('/cases/check-subq', {
      case_id: activeCase.value.id,
      sub_index: subIndex,
      answers: answers.value,
    });
    subqResults.value[subIndex] = resp;
  } finally {
    checkingSub.value = null;
  }
}

async function submitCase() {
  if (!activeCase.value || submitting.value) return;
  submitting.value = true;
  try {
    submitResult.value = await api.post<CaseSubmitResp>('/cases/submit', {
      case_id: activeCase.value.id,
      answers: answers.value,
    });
  } finally {
    submitting.value = false;
  }
}

function stopAI() {
  if (aiAbort) {
    aiAbort.abort();
    aiAbort = null;
  }
  aiStreaming.value = false;
}

async function askAICase(promptType: 'topo' | 'cli') {
  if (!activeCase.value || aiStreaming.value) return;
  stopAI();
  aiOutput.value = '';
  aiError.value = '';
  aiStreaming.value = true;
  aiAbort = new AbortController();

  try {
    await streamSSE(
      '/ai/case/stream',
      { case_id: activeCase.value.id, prompt_type: promptType },
      (chunk) => {
        aiOutput.value += chunk;
      },
      aiAbort.signal
    );
  } catch (err) {
    if ((err as Error).name !== 'AbortError') {
      aiError.value = err instanceof ApiError ? err.message : 'AI 案例答疑暂不可用';
    }
  } finally {
    aiStreaming.value = false;
    aiAbort = null;
  }
}

onMounted(() => {
  void loadCases();
});

onUnmounted(() => {
  stopAI();
});
</script>

<template>
  <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
    <!-- 左侧案例列表 -->
    <aside class="lg:col-span-4 rounded-2xl p-4 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 space-y-3 h-fit">
      <div class="flex items-center justify-between gap-2">
        <h1 class="text-sm font-bold">下午案例真题 ({{ filteredCases.length }})</h1>
        <select
          v-model="filterCategory"
          class="px-2.5 py-1 rounded-lg text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
        >
          <option value="">全部分类</option>
          <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
        </select>
      </div>

      <div v-if="loading" class="py-8 flex justify-center">
        <Loader2 class="w-5 h-5 animate-spin text-indigo-500" />
      </div>

      <div v-else class="space-y-1.5 max-h-[65vh] overflow-y-auto pr-1">
        <button
          v-for="item in filteredCases"
          :key="item.id"
          type="button"
          @click="selectCase(item.id)"
          class="w-full text-left p-3 rounded-xl border transition"
          :class="
            activeCase?.id === item.id
              ? 'border-indigo-500 bg-indigo-500/10'
              : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/60'
          "
        >
          <div class="flex items-center gap-1.5 text-[11px] text-slate-400">
            <span class="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-300 font-medium">
              {{ item.year }} · 试题{{ item.paper_number }}
            </span>
            <span>{{ item.category }}</span>
          </div>
          <div class="text-xs sm:text-sm font-medium mt-1 line-clamp-2">{{ item.title }}</div>
        </button>
      </div>
    </aside>

    <!-- 右侧作答区 -->
    <section class="lg:col-span-8 space-y-4">
      <div
        v-if="!activeCase"
        class="rounded-2xl p-10 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 text-center text-sm text-slate-400"
      >
        请选择左侧的一道下午案例真题开始练习。
      </div>

      <article
        v-else
        class="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 space-y-5"
      >
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div class="flex flex-wrap items-center gap-2 text-xs">
              <span class="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-300 font-medium">
                {{ activeCase.year }} · 试题{{ activeCase.paper_number }}
              </span>
              <span class="text-slate-400">满分 {{ activeCase.total_score }} 分</span>
            </div>
            <h2 class="text-lg sm:text-xl font-bold mt-2">{{ activeCase.title }}</h2>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button
              v-if="!aiStreaming"
              type="button"
              @click="askAICase('topo')"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/20"
            >
              <Sparkles class="w-3.5 h-3.5" /> AI 拓扑解构
            </button>
            <button
              v-if="!aiStreaming"
              type="button"
              @click="askAICase('cli')"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-sky-500/10 text-sky-600 dark:text-sky-400 hover:bg-sky-500/20"
            >
              <Terminal class="w-3.5 h-3.5" /> 华为 CLI 答疑
            </button>
            <button
              v-else
              type="button"
              @click="stopAI"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-500/15 text-rose-500"
            >
              <Square class="w-3 h-3" /> 停止生成
            </button>
            <button
              type="button"
              @click="selectCase(activeCase.id)"
              class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RotateCcw class="w-3.5 h-3.5" /> 清空重练
            </button>
          </div>
        </div>

        <!-- 背景与逻辑拓扑 -->
        <div class="space-y-3">
          <div class="text-xs font-semibold text-indigo-600 dark:text-indigo-400">一、试题背景与网络拓扑</div>
          <MarkdownView :content="activeCase.background" />
          <pre
            v-if="activeCase.topology_text"
            class="rounded-xl p-4 bg-[#0f1420] text-[#dce4f0] border border-slate-700/50 text-xs font-mono overflow-x-auto leading-relaxed"
          >{{ activeCase.topology_text }}</pre>
        </div>

        <!-- AI 案例答疑流式输出 -->
        <div
          v-if="aiOutput || aiStreaming || aiError"
          class="rounded-xl p-4 bg-indigo-500/5 border border-indigo-500/20 space-y-2"
        >
          <div class="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            <Sparkles class="w-3.5 h-3.5" />
            <span>AI 案例助教</span>
            <Loader2 v-if="aiStreaming" class="w-3.5 h-3.5 animate-spin ml-1" />
          </div>
          <p v-if="aiError" class="text-xs text-rose-500">{{ aiError }}</p>
          <MarkdownView v-else :content="aiOutput" />
        </div>

        <!-- 小题作答列表 -->
        <div class="space-y-4">
          <div
            v-for="sub in activeCase.questions"
            :key="sub.sub_index"
            class="rounded-xl p-4 bg-slate-50/70 dark:bg-slate-900/50 border border-slate-200/70 dark:border-slate-800 space-y-3"
          >
            <div class="flex items-center justify-between gap-2">
              <div class="text-sm font-semibold">问题 {{ sub.sub_index }}：{{ sub.title }}</div>
              <button
                type="button"
                :disabled="checkingSub === sub.sub_index"
                @click="checkSubQuestion(sub.sub_index)"
                class="px-3 py-1 rounded-lg text-xs font-medium bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-600 dark:text-indigo-400 transition"
              >
                {{ checkingSub === sub.sub_index ? '核对中...' : '即时核对本小题' }}
              </button>
            </div>

            <MarkdownView v-if="sub.question" :content="sub.question" />

            <div class="space-y-2.5">
              <div v-for="b in sub.blanks" :key="b.index" class="space-y-1">
                <label class="block text-xs text-slate-600 dark:text-slate-300">
                  ({{ b.index }}) {{ b.prompt }}
                  <span class="text-slate-400 ml-1">[{{ b.score }} 分]</span>
                </label>
                <input
                  v-model="answers[blankKey(sub.sub_index, b.index)]"
                  type="text"
                  placeholder="请输入命令或答案..."
                  class="w-full px-3.5 py-2 rounded-xl text-xs sm:text-sm font-mono bg-white dark:bg-[#0f1420] border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
                <div
                  v-if="getBlankDetail(sub.sub_index, b.index)"
                  class="text-xs px-3 py-2 rounded-lg flex flex-wrap items-center gap-2"
                  :class="
                    getBlankDetail(sub.sub_index, b.index)?.is_correct
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                  "
                >
                  <CheckCircle2 v-if="getBlankDetail(sub.sub_index, b.index)?.is_correct" class="w-3.5 h-3.5 shrink-0" />
                  <XCircle v-else class="w-3.5 h-3.5 shrink-0" />
                  <span>
                    得分 {{ getBlankDetail(sub.sub_index, b.index)?.score }}/{{ getBlankDetail(sub.sub_index, b.index)?.max_score }}
                    ｜ 参考答案：<code>{{ getBlankDetail(sub.sub_index, b.index)?.standard_ans?.join(' / ') }}</code>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 整题交卷与评分结果 -->
        <div class="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-200/70 dark:border-slate-800/70">
          <div v-if="submitResult" class="text-sm font-semibold">
            本次得分：
            <span class="text-indigo-600 dark:text-indigo-400 font-mono text-base">
              {{ submitResult.earned_score }} / {{ submitResult.total_score }}
            </span>
            <span class="text-xs text-slate-400 ml-2">得分率 {{ Math.round(submitResult.pass_rate) }}%</span>
          </div>
          <div v-else class="text-xs text-slate-400">完成所有空位后可提交系统自动评分</div>

          <button
            type="button"
            :disabled="submitting"
            @click="submitCase"
            class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-semibold transition"
          >
            <Loader2 v-if="submitting" class="w-4 h-4 animate-spin" />
            <Send v-else class="w-4 h-4" />
            <span>提交整题评分</span>
          </button>
        </div>
      </article>
    </section>
  </div>
</template>
