<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { Eye, EyeOff, Flame, Loader2, Play, RotateCcw, Search, Trash2 } from 'lucide-vue-next';
import MarkdownView from '@/components/MarkdownView.vue';
import { useQuizStore } from '@/stores/quiz';
import type { Question } from '@/types/api';

const router = useRouter();
const quiz = useQuizStore();

const filterDomain = ref('');
const keyword = ref('');
const expandedIds = ref<Set<number>>(new Set());
const removingId = ref<number | null>(null);

const domains = computed(() => {
  const set = new Set<string>();
  quiz.wrongBook.forEach((q) => {
    if (q.domain) set.add(q.domain);
  });
  return Array.from(set);
});

const filteredList = computed<Question[]>(() => {
  const kw = keyword.value.trim().toLowerCase();
  return quiz.wrongBook.filter((q) => {
    if (filterDomain.value && q.domain !== filterDomain.value) return false;
    if (kw && !q.title.toLowerCase().includes(kw) && !q.domain.toLowerCase().includes(kw)) return false;
    return true;
  });
});

function toggleReveal(id: number) {
  const next = new Set(expandedIds.value);
  if (next.has(id)) {
    next.delete(id);
  } else {
    next.add(id);
  }
  expandedIds.value = next;
}

function practiceSingle(q: Question) {
  quiz.startCustomSession([q], 0);
  void router.push({ path: '/quiz', query: { source: 'custom' } });
}

function practiceAllFiltered() {
  if (!filteredList.value.length) return;
  quiz.startCustomSession([...filteredList.value], 0);
  void router.push({ path: '/quiz', query: { source: 'custom' } });
}

async function handleRemove(id: number) {
  removingId.value = id;
  try {
    await quiz.removeFromWrongBook(id);
  } finally {
    removingId.value = null;
  }
}

onMounted(() => {
  void quiz.loadWrongBook();
});
</script>

<template>
  <div class="space-y-4">
    <!-- 顶部统计与筛选控制栏 -->
    <section class="rounded-2xl p-5 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-lg sm:text-xl font-bold flex items-center gap-2">
            <Flame class="w-5 h-5 text-rose-500" />
            <span>错题攻坚本</span>
            <span class="px-2 py-0.5 rounded-lg text-xs font-mono bg-rose-500/10 text-rose-600 dark:text-rose-400">
              {{ filteredList.length }} 题
            </span>
          </h1>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
            每道错题在刷题中连续做对 2 次将自动毕业移出，也支持离线复盘查看。
          </p>
        </div>

        <button
          type="button"
          :disabled="!filteredList.length"
          @click="practiceAllFiltered"
          class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs sm:text-sm font-medium shadow-sm shadow-indigo-500/25 transition"
        >
          <Play class="w-4 h-4" />
          <span>全部重做 ({{ filteredList.length }})</span>
        </button>
      </div>

      <div class="flex flex-wrap items-center gap-2.5">
        <select
          v-model="filterDomain"
          class="px-3 py-2 rounded-xl text-xs sm:text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
        >
          <option value="">全部知识域 ({{ quiz.wrongBook.length }})</option>
          <option v-for="d in domains" :key="d" :value="d">{{ d }}</option>
        </select>

        <div class="relative flex-1 min-w-[200px]">
          <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            v-model="keyword"
            type="text"
            placeholder="搜索错题题干或知识点关键字..."
            class="w-full pl-9 pr-3 py-2 rounded-xl text-xs sm:text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          />
        </div>
      </div>
    </section>

    <!-- 加载中 / 空状态 -->
    <div
      v-if="quiz.wrongLoading"
      class="rounded-2xl p-12 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 flex flex-col items-center justify-center gap-3 text-sm text-slate-400"
    >
      <Loader2 class="w-6 h-6 animate-spin text-indigo-500" />
      <span>正在加载错题本...</span>
    </div>

    <div
      v-else-if="!filteredList.length"
      class="rounded-2xl p-12 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 text-center text-sm text-slate-400"
    >
      太棒了，当前筛选条件下没有待攻坚错题！
    </div>

    <!-- 错题列表 -->
    <div v-else class="space-y-3.5">
      <article
        v-for="(q, idx) in filteredList"
        :key="q.id"
        class="rounded-2xl p-5 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-3.5"
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-2 text-xs">
            <span class="px-2.5 py-0.5 rounded-lg font-mono font-semibold bg-rose-500/10 text-rose-600 dark:text-rose-400">
              错题 #{{ idx + 1 }}
            </span>
            <span class="px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              {{ q.domain }}
            </span>
            <span class="text-slate-500 dark:text-slate-400">
              连续做对：{{ q.user_state?.consecutive_correct ?? 0 }}/2
            </span>
          </div>

          <div class="flex items-center gap-2">
            <button
              type="button"
              @click="practiceSingle(q)"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white transition"
            >
              <RotateCcw class="w-3.5 h-3.5" />
              <span>重做此题</span>
            </button>
            <button
              type="button"
              @click="toggleReveal(q.id)"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 transition"
            >
              <EyeOff v-if="expandedIds.has(q.id)" class="w-3.5 h-3.5" />
              <Eye v-else class="w-3.5 h-3.5" />
              <span>{{ expandedIds.has(q.id) ? '收起解析' : '看答案解析' }}</span>
            </button>
            <button
              type="button"
              :disabled="removingId === q.id"
              @click="handleRemove(q.id)"
              class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-slate-500 hover:text-rose-500 hover:bg-rose-500/10 transition"
              title="手动移出错题本"
            >
              <Trash2 class="w-3.5 h-3.5" />
              <span class="hidden sm:inline">手动移出</span>
            </button>
          </div>
        </div>

        <!-- 题干（统一护眼 CLI 代码块与 KaTeX） -->
        <MarkdownView :content="q.title" />

        <!-- 展开答案与解析 -->
        <div
          v-if="expandedIds.has(q.id)"
          class="rounded-xl p-4 bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 space-y-2.5"
        >
          <div class="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            正确答案：{{ q.answer }}
          </div>
          <MarkdownView v-if="q.explanation" :content="q.explanation" />
          <div
            v-if="q.user_state?.note"
            class="text-xs text-amber-700 dark:text-amber-300 bg-amber-500/10 rounded-lg px-3 py-2"
          >
            个人笔记：{{ q.user_state.note }}
          </div>
        </div>
      </article>
    </div>
  </div>
</template>
