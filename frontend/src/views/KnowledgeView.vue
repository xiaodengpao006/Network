<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { BookOpen, Languages, Loader2, Search, Sparkles, Square } from 'lucide-vue-next';
import { ApiError, api, streamSSE } from '@/api/client';
import MarkdownView from '@/components/MarkdownView.vue';
import type { EnglishTerm, KnowledgeArticle } from '@/types/api';

const router = useRouter();

const activeTab = ref<'articles' | 'terms'>('articles');
const articles = ref<KnowledgeArticle[]>([]);
const terms = ref<EnglishTerm[]>([]);
const loading = ref(false);
const activeArticleId = ref('');
const searchQuery = ref('');

const aiStreaming = ref(false);
const aiOutput = ref('');
const aiError = ref('');
let aiAbort: AbortController | null = null;

const filteredArticles = computed(() => {
  const kw = searchQuery.value.trim().toLowerCase();
  if (!kw) return articles.value;
  return articles.value.filter(
    (a) =>
      a.title.toLowerCase().includes(kw) ||
      a.category.toLowerCase().includes(kw) ||
      a.description.toLowerCase().includes(kw)
  );
});

const activeArticle = computed<KnowledgeArticle | null>(
  () => articles.value.find((a) => a.id === activeArticleId.value) ?? filteredArticles.value[0] ?? null
);

const filteredTerms = computed(() => {
  const kw = searchQuery.value.trim().toLowerCase();
  if (!kw) return terms.value;
  return terms.value.filter((t) =>
    `${t.term || ''} ${t.word || ''} ${t.abbr || ''} ${t.chinese || ''} ${t.meaning || ''}`
      .toLowerCase()
      .includes(kw)
  );
});

function stopAI() {
  if (aiAbort) {
    aiAbort.abort();
    aiAbort = null;
  }
  aiStreaming.value = false;
}

function selectArticle(id: string) {
  stopAI();
  activeArticleId.value = id;
  aiOutput.value = '';
  aiError.value = '';
}

async function askAIKnowledge(promptType: 'mnemonic' | 'quiz') {
  if (!activeArticle.value || aiStreaming.value) return;
  stopAI();
  aiOutput.value = '';
  aiError.value = '';
  aiStreaming.value = true;
  aiAbort = new AbortController();

  try {
    await streamSSE(
      '/ai/knowledge/stream',
      { article_id: activeArticle.value.id, prompt_type: promptType },
      (chunk) => {
        aiOutput.value += chunk;
      },
      aiAbort.signal
    );
  } catch (err) {
    if ((err as Error).name !== 'AbortError') {
      aiError.value = err instanceof ApiError ? err.message : 'AI 考点助教暂不可用';
    }
  } finally {
    aiStreaming.value = false;
    aiAbort = null;
  }
}

async function loadData() {
  loading.value = true;
  try {
    const [artRes, termRes] = await Promise.all([
      api.get<KnowledgeArticle[]>('/knowledge-base').catch(() => []),
      api.get<EnglishTerm[]>('/knowledge-base/terms').catch(() => []),
    ]);
    articles.value = Array.isArray(artRes) ? artRes : [];
    terms.value = Array.isArray(termRes) ? termRes : [];
    if (articles.value.length && !activeArticleId.value) {
      activeArticleId.value = articles.value[0].id;
    }
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  void loadData();
});

onUnmounted(() => {
  stopAI();
});
</script>

<template>
  <div class="space-y-4">
    <!-- 顶部切换与搜索 -->
    <section class="rounded-2xl p-4 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
      <div class="flex p-1 rounded-xl bg-slate-100 dark:bg-slate-900 text-xs font-medium">
        <button
          type="button"
          @click="activeTab = 'articles'"
          class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition"
          :class="activeTab === 'articles' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'"
        >
          <BookOpen class="w-3.5 h-3.5" /> 考点精讲 ({{ articles.length }})
        </button>
        <button
          type="button"
          @click="activeTab = 'terms'"
          class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg transition"
          :class="activeTab === 'terms' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-400'"
        >
          <Languages class="w-3.5 h-3.5" /> 高频专业英语 ({{ terms.length }})
        </button>
      </div>

      <div class="relative flex-1 min-w-[200px] max-w-sm">
        <Search class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          v-model="searchQuery"
          type="text"
          :placeholder="activeTab === 'articles' ? '搜索考点标题或分类...' : '搜索英文缩写或中文释义...'"
          class="w-full pl-9 pr-3 py-2 rounded-xl text-xs sm:text-sm bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
        />
      </div>
    </section>

    <div v-if="loading" class="py-12 flex justify-center">
      <Loader2 class="w-6 h-6 animate-spin text-indigo-500" />
    </div>

    <!-- 考点精讲两栏阅读 -->
    <section v-else-if="activeTab === 'articles'" class="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <aside class="lg:col-span-4 rounded-2xl p-3.5 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 space-y-1.5 max-h-[70vh] overflow-y-auto">
        <button
          v-for="art in filteredArticles"
          :key="art.id"
          type="button"
          @click="selectArticle(art.id)"
          class="w-full text-left p-3 rounded-xl border transition"
          :class="
            activeArticle?.id === art.id
              ? 'border-indigo-500 bg-indigo-500/10'
              : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/60'
          "
        >
          <div class="text-[11px] text-indigo-600 dark:text-indigo-400 font-medium">{{ art.category }}</div>
          <div class="text-xs sm:text-sm font-semibold mt-0.5">{{ art.title }}</div>
          <div class="text-[11px] text-slate-400 mt-0.5 line-clamp-1">{{ art.description }}</div>
        </button>
      </aside>

      <article
        v-if="activeArticle"
        class="lg:col-span-8 rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 space-y-4"
      >
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span class="px-2 py-0.5 rounded-md text-xs bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              {{ activeArticle.category }}
            </span>
            <h1 class="text-xl font-bold mt-2">{{ activeArticle.title }}</h1>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">{{ activeArticle.description }}</p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <button
              v-if="activeArticle.related_domain"
              type="button"
              @click="router.push({ path: '/quiz', query: { domain: activeArticle.related_domain } })"
              class="px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20"
            >
              专项刷题
            </button>
            <button
              v-if="!aiStreaming"
              type="button"
              @click="askAIKnowledge('mnemonic')"
              class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-500/20"
            >
              <Sparkles class="w-3.5 h-3.5" /> AI 记忆口诀
            </button>
            <button
              v-else
              type="button"
              @click="stopAI"
              class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-500/15 text-rose-500"
            >
              <Square class="w-3 h-3" /> 停止
            </button>
          </div>
        </div>

        <div
          v-if="aiOutput || aiStreaming || aiError"
          class="rounded-xl p-4 bg-indigo-500/5 border border-indigo-500/20 space-y-2"
        >
          <div class="text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
            <Sparkles class="w-3.5 h-3.5" /> AI 速记口诀
            <Loader2 v-if="aiStreaming" class="w-3.5 h-3.5 animate-spin ml-1" />
          </div>
          <p v-if="aiError" class="text-xs text-rose-500">{{ aiError }}</p>
          <MarkdownView v-else :content="aiOutput" />
        </div>

        <MarkdownView :content="activeArticle.content" :breaks="false" />
      </article>
    </section>

    <!-- 高频专业英语词库 -->
    <section v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      <div
        v-for="(t, idx) in filteredTerms"
        :key="idx"
        class="rounded-2xl p-4 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 space-y-1.5"
      >
        <div class="flex items-center justify-between gap-2">
          <span class="font-mono text-sm font-bold text-indigo-600 dark:text-indigo-400">
            {{ t.abbr || t.term || t.word }}
          </span>
          <span v-if="t.category" class="text-[11px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
            {{ t.category }}
          </span>
        </div>
        <div v-if="t.abbr && (t.term || t.word)" class="text-xs text-slate-500">{{ t.term || t.word }}</div>
        <div class="text-sm font-medium">{{ t.chinese || t.meaning }}</div>
        <div v-if="t.note || t.example" class="text-xs text-slate-400 pt-1">{{ t.note || t.example }}</div>
      </div>
    </section>
  </div>
</template>
