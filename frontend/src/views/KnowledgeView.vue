<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import {
  BookOpen,
  Eye,
  EyeOff,
  SlidersHorizontal,
  Sparkles,
  Lightbulb,
  Target,
  Library,
  Globe,
  Volume2,
  Shuffle,
  X,
  Search,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  Ruler,
  Calculator,
  Pencil,
} from 'lucide-vue-next';
import AiExplainDrawer from '@/components/AiExplainDrawer.vue';

const props = defineProps<{
  vm: Record<string, any>;
}>();

const kbProseEl = ref<HTMLElement | null>(null);
const showKbAiPanel = ref(false);

const knowledgeArticles = computed<any[]>(() => props.vm.knowledgeArticles || []);
const filteredKnowledgeArticles = computed<any[]>(() => props.vm.filteredKnowledgeArticles || []);
const filteredKnowledgeBySubject = computed<any[]>(() => props.vm.filteredKnowledgeBySubject || []);
const activeArticle = computed<any>(() => props.vm.activeArticle || null);
const examFlashcards = computed<any[]>(() => props.vm.examFlashcards || []);
const currentFlashcard = computed<any>(() => examFlashcards.value[props.vm.flashcardIdx || 0] || null);
const coreCheatTips = computed<any[]>(() => props.vm.coreCheatTips || []);
const formulaList = computed<any[]>(() => props.vm.formulaList || []);

const level2Headings = computed<any[]>(() =>
  (props.vm.activeArticleHeadings || []).filter((x: any) => x.level <= 2).slice(0, 6)
);

const kbAiTitle = computed(() => {
  if (props.vm.kbAIPromptType === 'mnemonic') return '架构师 AI 考点速记口诀与心法';
  if (props.vm.kbAIPromptType === 'quiz') return '考纲高仿真机考单选测验 (2道)';
  return '知识点架构师深度答疑';
});

const kbCustomQuestion = computed({
  get: () => props.vm.kbCustomQuestion || '',
  set: (v: string) => {
    props.vm.kbCustomQuestion = v;
  },
});

const subjectTabs = [
  { k: 'all', l: '全部' },
  { k: 'net', l: '网工' },
  { k: 'sec', l: '信安' },
];

const formulaCategories = computed(() => [
  { k: 'all', l: `全部 (${formulaList.value.length})` },
  { k: 'net', l: '物理·链路·传输' },
  { k: 'route', l: 'IP子网·路由' },
  { k: 'hw', l: '硬件·存储' },
  { k: 'sec', l: '信安·软工' },
]);

function triggerKbAI(mode: 'mnemonic' | 'explain' | 'quiz' | 'custom', prompt?: string) {
  props.vm.showKbMoreMenu = false;
  showKbAiPanel.value = true;
  props.vm.callKbAI?.(mode, prompt);
}

function handleKbAiSubmit(text: string) {
  props.vm.callKbAI?.('custom', text);
}

function handleKbAiClear() {
  props.vm.clearAIConversation?.('knowledge', activeArticle.value?.id);
}

function selectSubjectFilter(k: string) {
  props.vm.knowledgeSubjectFilter = k;
  props.vm.selectedKnowledgeCategory = '';
}

function selectArticle(id: string | number, closeMobile = false) {
  props.vm.activeArticleID = id;
  if (closeMobile) props.vm.isKbMobileDrawerOpen = false;
  props.vm.scrollToTop?.();
}

function speakCurrentFlashcard() {
  const card = currentFlashcard.value;
  if (!card) return;
  const text = props.vm.isFlashcardFlipped
    ? `${card.a}。${card.tip || ''}`
    : card.q;
  props.vm.speakZh?.(text);
}

function jumpToFlashcard(idx: number) {
  props.vm.flashcardIdx = idx;
  props.vm.isFlashcardFlipped = false;
}

function toggleCheatRecite() {
  props.vm.isCheatTipReciteMode = !props.vm.isCheatTipReciteMode;
  props.vm.revealedCheatTipIds = {};
}

function goFormulaCalcLab() {
  props.vm.currentTab = 'calc';
  props.vm.calcSubTab = 'formulas';
}

function safeRenderMarkdown(md: string): string {
  if (typeof props.vm.renderMarkdown === 'function') {
    return props.vm.renderMarkdown(md || '');
  }
  return md || '';
}

function safeCleanFormula(f: string): string {
  if (typeof props.vm.cleanFormula === 'function') {
    return props.vm.cleanFormula(f || '');
  }
  return f || '';
}

function safeFormatFormula(f: string): string {
  if (typeof props.vm.formatFormulaHtml === 'function') {
    return props.vm.formatFormulaHtml(f || '');
  }
  return f || '';
}

watch(
  kbProseEl,
  (el) => {
    props.vm.kbProseRef = el;
  },
  { immediate: true }
);

onMounted(() => {
  if (kbProseEl.value) props.vm.kbProseRef = kbProseEl.value;
});

onBeforeUnmount(() => {
  if (props.vm.kbProseRef === kbProseEl.value) props.vm.kbProseRef = null;
});
</script>

<template>
  <div class="knowledge-view w-full px-3 sm:px-6 pt-4 sm:pt-5">
    <div
      :class="vm.knowledgeSubTab === 'articles' && vm.isKbSidebarOpen ? 'max-w-[1320px]' : 'max-w-[960px]'"
      class="mx-auto space-y-5 pb-20 md:pb-8 transition-all duration-200"
    >
      <!-- 单行毛玻璃顶栏 -->
      <div class="relative z-20 glass-card !rounded-2xl p-3 sm:p-4 flex flex-wrap items-center justify-between gap-3">
        <!-- 左侧分段胶囊切换 -->
        <div class="flex items-center overflow-x-auto max-w-full p-1 rounded-xl bg-slate-200/65 dark:bg-slate-800/80 border border-slate-300/40 dark:border-white/[0.06] gap-0.5">
          <button
            type="button"
            @click="vm.openKnowledgeSubTab?.('articles')"
            :class="
              vm.knowledgeSubTab === 'articles'
                ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 font-semibold shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
            "
            class="px-2.5 sm:px-3.5 py-1.5 rounded-lg text-[12px] sm:text-[13px] transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            考点精讲
          </button>
          <button
            type="button"
            @click="vm.openKnowledgeSubTab?.('flashcards')"
            :class="
              vm.knowledgeSubTab === 'flashcards'
                ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 font-semibold shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
            "
            class="px-2.5 sm:px-3.5 py-1.5 rounded-lg text-[12px] sm:text-[13px] transition-all cursor-pointer inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <span>高频闪卡</span>
            <span class="px-1.5 py-0.5 rounded-full text-[10.5px] font-mono bg-amber-500/15 text-amber-600 dark:text-amber-300 tabular-nums">
              {{ vm.flashcardMasteredCount || 0 }}/{{ examFlashcards.length }}
            </span>
          </button>
          <button
            type="button"
            @click="vm.openKnowledgeSubTab?.('tips')"
            :class="
              vm.knowledgeSubTab === 'tips'
                ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 font-semibold shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
            "
            class="px-2.5 sm:px-3.5 py-1.5 rounded-lg text-[12px] sm:text-[13px] transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            速背锦囊
          </button>
          <button
            type="button"
            @click="vm.openKnowledgeSubTab?.('formulas')"
            :class="
              vm.knowledgeSubTab === 'formulas'
                ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 font-semibold shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
            "
            class="px-2.5 sm:px-3.5 py-1.5 rounded-lg text-[12px] sm:text-[13px] transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            必考公式
          </button>
        </div>

        <!-- 右侧阅读控制（考点精讲态） -->
        <div v-if="vm.knowledgeSubTab === 'articles'" class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            @click="vm.isKbMobileDrawerOpen = true"
            class="lg:hidden btn-secondary h-8 px-3 rounded-xl text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <BookOpen class="w-3.5 h-3.5 text-indigo-500" />
            <span>目录 ({{ filteredKnowledgeArticles.length }})</span>
          </button>
          <button
            type="button"
            @click="vm.toggleKbSidebar?.()"
            :class="
              vm.isKbSidebarOpen
                ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-700 dark:text-indigo-300 font-semibold'
                : 'btn-secondary'
            "
            class="hidden lg:inline-flex items-center gap-1.5 h-8 px-3 rounded-xl border text-[12.5px] font-medium transition cursor-pointer"
          >
            <BookOpen class="w-3.5 h-3.5 text-indigo-500" />
            <span>
              {{ vm.isKbSidebarOpen ? '收起目录' : '目录 (' + (filteredKnowledgeArticles.length || knowledgeArticles.length || 40) + ')' }}
            </span>
          </button>

          <button
            type="button"
            @click="vm.isKbReciteMode = !vm.isKbReciteMode"
            :class="
              vm.isKbReciteMode
                ? 'bg-indigo-600 text-white border-indigo-600 font-semibold shadow-sm'
                : 'btn-secondary'
            "
            class="h-8 px-3 rounded-xl border text-[12.5px] font-medium inline-flex items-center gap-1.5 transition cursor-pointer"
          >
            <EyeOff v-if="vm.isKbReciteMode" class="w-3.5 h-3.5 text-white" />
            <Eye v-else class="w-3.5 h-3.5 text-indigo-500" />
            <span>{{ vm.isKbReciteMode ? '背诵遮罩：开' : '背诵遮罩：关' }}</span>
          </button>

          <div class="inline-flex items-center rounded-xl bg-slate-100/85 dark:bg-slate-800/85 border border-slate-200/80 dark:border-white/[0.08] overflow-hidden text-[12px] font-mono font-semibold">
            <button
              type="button"
              @click="vm.setKbFontSize?.('sm')"
              :class="
                vm.kbFontSize === 'sm'
                  ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-indigo-500/10'
              "
              class="px-2.5 h-8 transition cursor-pointer"
            >
              A-
            </button>
            <button
              type="button"
              @click="vm.setKbFontSize?.('base')"
              :class="
                vm.kbFontSize === 'base'
                  ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-indigo-500/10'
              "
              class="px-2.5 h-8 border-x border-slate-200/70 dark:border-white/[0.08] transition cursor-pointer"
            >
              A
            </button>
            <button
              type="button"
              @click="vm.setKbFontSize?.('lg')"
              :class="
                vm.kbFontSize === 'lg'
                  ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-indigo-500/10'
              "
              class="px-2.5 h-8 transition cursor-pointer"
            >
              A+
            </button>
          </div>

          <!-- 更多助学工具菜单 -->
          <div class="relative kb-more-menu-container">
            <button
              type="button"
              @click.stop="vm.showKbMoreMenu = !vm.showKbMoreMenu"
              title="更多精讲助学工具"
              aria-label="更多精讲助学工具"
              class="btn-secondary h-8 w-8 rounded-xl inline-flex items-center justify-center cursor-pointer"
            >
              <SlidersHorizontal class="w-3.5 h-3.5 text-slate-500 dark:text-slate-300" />
            </button>
            <div
              v-if="vm.showKbMoreMenu"
              @click.stop
              class="absolute right-0 top-full mt-2 z-40 w-56 glass-overlay rounded-2xl p-1.5 space-y-0.5 text-[12.5px] modal-pop"
            >
              <button
                type="button"
                @click="triggerKbAI('mnemonic')"
                :disabled="vm.isKbAILoading"
                class="w-full px-3 py-2 rounded-xl text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-300 flex items-center gap-2 cursor-pointer transition"
              >
                <Sparkles class="w-3.5 h-3.5 text-indigo-500" />
                <span>AI 提炼速记口诀</span>
              </button>
              <button
                type="button"
                @click="triggerKbAI('explain')"
                :disabled="vm.isKbAILoading"
                class="w-full px-3 py-2 rounded-xl text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-300 flex items-center gap-2 cursor-pointer transition"
              >
                <Lightbulb class="w-3.5 h-3.5 text-amber-500" />
                <span>AI 大白话讲这篇</span>
              </button>
              <button
                type="button"
                @click="triggerKbAI('quiz')"
                :disabled="vm.isKbAILoading"
                class="w-full px-3 py-2 rounded-xl text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 hover:text-indigo-600 dark:hover:text-indigo-300 flex items-center gap-2 cursor-pointer transition"
              >
                <Target class="w-3.5 h-3.5 text-emerald-500" />
                <span>AI 随堂仿真 2 题</span>
              </button>
              <div class="border-t border-slate-200/70 dark:border-white/[0.08] my-1"></div>
              <button
                type="button"
                @click="vm.isKbFocusMode = !vm.isKbFocusMode; vm.showKbMoreMenu = false"
                class="w-full px-3 py-2 rounded-xl text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 flex items-center justify-between cursor-pointer transition"
              >
                <span>抓重点高亮模式</span>
                <span class="text-[11px] font-semibold" :class="vm.isKbFocusMode ? 'text-indigo-600 dark:text-indigo-300' : 'text-slate-400'">
                  {{ vm.isKbFocusMode ? '开' : '关' }}
                </span>
              </button>
              <button
                type="button"
                @click="vm.toggleKbCollapseMode?.(); vm.showKbMoreMenu = false"
                class="w-full px-3 py-2 rounded-xl text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 flex items-center justify-between cursor-pointer transition"
              >
                <span>分节折叠展开</span>
                <span class="text-[11px] font-semibold" :class="vm.isKbCollapseMode ? 'text-emerald-600 dark:text-emerald-300' : 'text-slate-400'">
                  {{ vm.isKbCollapseMode ? '折叠' : '展开' }}
                </span>
              </button>
              <button
                type="button"
                @click="vm.toggleClickSpeak?.()"
                class="w-full px-3 py-2 rounded-xl text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 flex items-center justify-between cursor-pointer transition"
              >
                <span>点英文单词即发音</span>
                <span class="text-[11px] font-semibold" :class="vm.isClickSpeakEnabled ? 'text-emerald-600 dark:text-emerald-300' : 'text-slate-400'">
                  {{ vm.isClickSpeakEnabled ? '开' : '关' }}
                </span>
              </button>
              <div class="border-t border-slate-200/70 dark:border-white/[0.08] my-1"></div>
              <button
                type="button"
                @click="vm.openVocabQuiz?.(); vm.showKbMoreMenu = false"
                class="w-full px-3 py-2 rounded-xl text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 flex items-center gap-2 cursor-pointer transition"
              >
                <Library class="w-3.5 h-3.5 opacity-75" />
                <span>生词本与闪卡复测</span>
              </button>
              <button
                type="button"
                @click="vm.currentTab = 'english'; vm.showKbMoreMenu = false"
                class="w-full px-3 py-2 rounded-xl text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 flex items-center gap-2 cursor-pointer transition"
              >
                <Globe class="w-3.5 h-3.5 opacity-75" />
                <span>软考专业英语词库</span>
              </button>
              <button
                type="button"
                @click="vm.toggleZenMode?.(); vm.showKbMoreMenu = false"
                class="w-full px-3 py-2 rounded-xl text-left text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 flex items-center justify-between cursor-pointer transition"
              >
                <span>沉浸专注阅读</span>
                <kbd class="px-1.5 py-0.5 text-[10.5px] font-mono rounded bg-slate-100 dark:bg-slate-800 text-slate-400">F</kbd>
              </button>
            </div>
          </div>
        </div>

        <!-- 右侧轻量控制（高频闪卡态） -->
        <div v-else-if="vm.knowledgeSubTab === 'flashcards'" class="flex items-center gap-2 flex-wrap">
          <button
            v-if="currentFlashcard"
            type="button"
            @click="speakCurrentFlashcard"
            title="朗读当前闪卡题面或答案"
            class="btn-secondary h-8 px-3 rounded-xl text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Volume2 class="w-3.5 h-3.5 text-emerald-500" />
            <span>朗读</span>
          </button>
          <button
            type="button"
            @click="vm.randomFlashcard?.()"
            class="btn-secondary h-8 px-3 rounded-xl text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Shuffle class="w-3.5 h-3.5 text-amber-500" />
            <span>随机抽卡</span>
          </button>
          <button
            type="button"
            @click="vm.openVocabQuiz?.()"
            class="btn-secondary h-8 px-3 rounded-xl text-[12px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Library class="w-3.5 h-3.5 text-indigo-500" />
            <span>生词本</span>
          </button>
        </div>
      </div>

      <!-- ==================== 子视图 1：考点精讲 ==================== -->
      <div v-if="vm.knowledgeSubTab === 'articles'" class="relative" @click="vm.showKbMoreMenu = false">
        <!-- 手机端毛玻璃目录抽屉 -->
        <Teleport to="body">
          <div
            v-if="vm.isKbMobileDrawerOpen"
            class="lg:hidden fixed inset-0 z-[88] flex"
            role="dialog"
            aria-modal="true"
          >
            <div
              @click="vm.isKbMobileDrawerOpen = false"
              class="fixed inset-0 bg-slate-950/60 dark:bg-black/75 backdrop-blur-xs transition-opacity"
            ></div>

            <aside
              class="kb-mobile-drawer relative z-10 w-[85vw] max-w-[340px] h-[100dvh] shadow-2xl p-4 flex flex-col pt-[calc(1rem+env(safe-area-inset-top,0px))] pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))]"
            >
              <div class="flex items-center justify-between pb-3 border-b border-slate-200/75 dark:border-white/10 shrink-0">
                <div class="flex items-center gap-2">
                  <span class="text-sm font-bold text-slate-900 dark:text-white">考点知识大纲</span>
                  <span class="text-xs px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 font-mono">
                    {{ knowledgeArticles.length }}篇
                  </span>
                </div>
                <button
                  type="button"
                  @click="vm.isKbMobileDrawerOpen = false"
                  aria-label="关闭目录"
                  class="w-7 h-7 rounded-lg inline-flex items-center justify-center text-slate-500 hover:bg-slate-200/60 dark:hover:bg-white/10 cursor-pointer"
                >
                  <X class="w-4 h-4" />
                </button>
              </div>
              <div class="my-3 space-y-2 shrink-0">
                <div class="relative">
                  <input
                    v-model="vm.knowledgeSearchQuery"
                    type="text"
                    placeholder="搜考点/公式..."
                    class="w-full pl-8 pr-7 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-900/80 text-base sm:text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                  <Search class="w-3.5 h-3.5 absolute left-2.5 top-3 sm:top-2.5 text-slate-400" />
                </div>
                <div class="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-xs">
                  <button
                    v-for="tab in subjectTabs"
                    :key="tab.k"
                    type="button"
                    @click="selectSubjectFilter(tab.k)"
                    :class="
                      vm.knowledgeSubjectFilter === tab.k
                        ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white font-semibold shadow-xs'
                        : 'text-slate-500 dark:text-slate-400'
                    "
                    class="py-1 rounded-md transition cursor-pointer truncate"
                  >
                    {{ tab.l }}
                  </button>
                </div>
                <select
                  v-model="vm.selectedKnowledgeCategory"
                  class="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-900/80 text-xs font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="">全部专题 ({{ filteredKnowledgeBySubject.length }}篇)</option>
                  <option v-for="cat in vm.knowledgeCategories || []" :key="cat" :value="cat">{{ cat }}</option>
                </select>
              </div>
              <div class="space-y-1.5 overflow-y-auto rc-scroll pr-1 flex-1 min-h-0">
                <div
                  v-for="art in filteredKnowledgeArticles"
                  :key="art.id"
                  @click="selectArticle(art.id, true)"
                  :class="
                    activeArticle && activeArticle.id === art.id
                      ? 'bg-indigo-500/10 border-l-[3px] border-indigo-600 text-indigo-800 dark:text-indigo-200 font-semibold'
                      : 'border-l-[3px] border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-white/[0.05]'
                  "
                  class="p-2.5 rounded-r-xl text-xs transition cursor-pointer flex flex-col gap-1"
                >
                  <div class="flex items-center justify-between text-[11px]">
                    <span class="text-indigo-600 dark:text-indigo-400 font-medium">{{ art.category }}</span>
                    <span class="text-slate-400">{{ art.difficulty }}</span>
                  </div>
                  <div class="line-clamp-2 leading-snug">{{ art.title }}</div>
                </div>
              </div>
            </aside>
          </div>
        </Teleport>

        <div class="flex flex-col lg:flex-row gap-4 lg:gap-2 items-start">
          <!-- PC 左侧目录树 -->
          <aside
            v-if="vm.isKbSidebarOpen"
            :style="{ width: (vm.kbLeftWidth || 276) + 'px' }"
            class="hidden lg:flex shrink-0 glass-card p-4 space-y-3 lg:sticky lg:top-4 h-[calc(100dvh-2rem)] flex-col overflow-hidden modal-pop"
          >
            <div class="flex items-center justify-between pb-2.5 border-b border-slate-200/70 dark:border-white/[0.08] shrink-0">
              <div class="flex items-center gap-1.5">
                <span class="text-xs font-bold text-slate-900 dark:text-white">考点知识大纲</span>
                <span class="text-[11px] px-1.5 py-0.5 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 font-mono">
                  {{ filteredKnowledgeArticles.length }} 篇
                </span>
              </div>
              <button
                type="button"
                @click="vm.toggleKbSidebar?.()"
                class="w-6 h-6 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/10 cursor-pointer"
                title="收起左侧目录"
              >
                <X class="w-3.5 h-3.5" />
              </button>
            </div>

            <div class="relative shrink-0">
              <Search class="w-3.5 h-3.5 absolute left-2.5 top-2 text-slate-400" />
              <input
                v-model="vm.knowledgeSearchQuery"
                type="text"
                placeholder="搜考点/公式 (香农/OSPF/STP)..."
                class="w-full pl-8 pr-7 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-900/70 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <button
                v-if="vm.knowledgeSearchQuery"
                type="button"
                @click="vm.knowledgeSearchQuery = ''"
                class="absolute right-2 top-1.5 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X class="w-3.5 h-3.5" />
              </button>
            </div>

            <div class="grid grid-cols-3 gap-1 p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-xs shrink-0">
              <button
                v-for="tab in subjectTabs"
                :key="tab.k"
                type="button"
                @click="selectSubjectFilter(tab.k)"
                :class="
                  vm.knowledgeSubjectFilter === tab.k
                    ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-white font-semibold shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                "
                class="py-1 rounded-lg transition cursor-pointer truncate"
              >
                {{ tab.l }}
              </button>
            </div>

            <select
              v-model="vm.selectedKnowledgeCategory"
              class="w-full px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/80 dark:bg-slate-900/70 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500 shrink-0 cursor-pointer"
            >
              <option value="">全部专题 ({{ filteredKnowledgeBySubject.length }}篇)</option>
              <option v-for="cat in vm.knowledgeCategories || []" :key="cat" :value="cat">{{ cat }}</option>
            </select>

            <label class="flex items-center justify-between gap-2 text-[11.5px] text-slate-500 dark:text-slate-400 cursor-pointer select-none px-0.5 shrink-0">
              <span class="inline-flex items-center gap-1.5">
                <input v-model="vm.kbOnlyWeakOrUnmastered" type="checkbox" class="rounded text-indigo-600 cursor-pointer" />
                <span>仅看薄弱 / 未吃透</span>
              </span>
              <span class="font-mono text-emerald-600 dark:text-emerald-400">
                {{ (vm.masteredArticleIds || []).length }}/{{ filteredKnowledgeArticles.length }}
              </span>
            </label>

            <div class="space-y-1.5 overflow-y-auto rc-scroll pr-1 flex-1 min-h-0">
              <div
                v-for="art in filteredKnowledgeArticles"
                :key="art.id"
                @click="selectArticle(art.id)"
                :class="
                  activeArticle && activeArticle.id === art.id
                    ? 'bg-indigo-500/10 border-l-[3px] border-indigo-600 text-indigo-900 dark:text-indigo-100 font-semibold'
                    : 'border-l-[3px] border-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-white/[0.04]'
                "
                class="p-2.5 rounded-r-xl text-xs transition cursor-pointer flex flex-col gap-1"
              >
                <div class="flex items-center justify-between gap-1 text-[11px]">
                  <span class="text-indigo-600 dark:text-indigo-400 font-medium truncate">{{ art.category }}</span>
                  <CheckCircle2 v-if="vm.isArticleMastered?.(art.id)" class="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span v-else-if="vm.isWeakArticle?.(art)" class="text-rose-500 font-semibold shrink-0">薄弱</span>
                </div>
                <div class="line-clamp-2 leading-snug">{{ art.title }}</div>
              </div>
            </div>
          </aside>

          <!-- 拖拽分割线 -->
          <div
            v-if="vm.isKbSidebarOpen"
            @pointerdown="vm.startSplitResize?.('kbLeft', $event)"
            @dblclick="vm.resetSplitWidth?.('kbLeft')"
            title="左右拖动调整目录宽度 · 双击还原默认"
            class="rk-hero-resize-handle hidden lg:flex w-2.5 self-stretch items-center justify-center cursor-col-resize group select-none shrink-0 touch-none"
          >
            <div class="w-1 h-16 rounded-full bg-slate-300/60 dark:bg-white/10 group-hover:bg-indigo-500 group-hover:h-28 transition-all"></div>
          </div>

          <!-- 主文章精读卡片 -->
          <div class="flex-1 w-full min-w-0">
            <article v-if="activeArticle" class="glass-card p-4 sm:p-8 space-y-5">
              <!-- 吸顶 2px 阅读进度条 -->
              <div class="sticky top-14 md:top-0 z-20 -mx-4 sm:-mx-8 -mt-4 sm:-mt-8 mb-3 h-0.5 bg-slate-200/50 dark:bg-white/[0.06] overflow-hidden rounded-t-[20px]">
                <div class="h-full bg-indigo-500 transition-[width] duration-150 ease-out" :style="{ width: (vm.kbReadProgress || 0) + '%' }"></div>
              </div>

              <!-- 文章头部 -->
              <div class="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200/70 dark:border-white/[0.08]">
                <div class="min-w-0 space-y-1">
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="text-[12px] font-semibold text-indigo-600 dark:text-indigo-400">
                      {{ activeArticle.category }} · {{ activeArticle.difficulty }}
                    </span>
                    <span
                      v-if="vm.isWeakArticle?.(activeArticle) && !vm.isArticleMastered?.(activeArticle.id)"
                      class="px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-300 text-[11px] font-semibold"
                    >
                      错题薄弱章
                    </span>
                  </div>
                  <h1 class="text-[18px] sm:text-[21px] font-bold text-slate-900 dark:text-white leading-snug break-words">
                    {{ activeArticle.title }}
                  </h1>
                </div>
                <div class="flex items-center gap-2 flex-wrap shrink-0">
                  <span
                    v-if="vm.isKbReciteMode"
                    class="px-2.5 py-1 rounded-full text-[11.5px] font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                  >
                    点击模糊词可单独显示
                  </span>
                  <button
                    type="button"
                    @click="vm.toggleMasteredArticle?.(activeArticle.id)"
                    :class="
                      vm.isArticleMastered?.(activeArticle.id)
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30 font-semibold'
                        : 'btn-secondary text-slate-600 dark:text-slate-300'
                    "
                    class="h-8 px-3 rounded-xl border text-[12px] transition cursor-pointer inline-flex items-center gap-1"
                  >
                    <CheckCircle2 class="w-3.5 h-3.5" />
                    <span>{{ vm.isArticleMastered?.(activeArticle.id) ? '已吃透' : '标记已吃透' }}</span>
                  </button>
                  <button
                    v-if="activeArticle.related_domain"
                    type="button"
                    @click="vm.jumpToPractice?.(activeArticle.related_domain)"
                    class="btn-primary h-8 px-3 rounded-xl text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>练考题</span>
                    <ArrowRight class="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <!-- 复用双端统一 AI 讲解抽屉/面板 -->
              <AiExplainDrawer
                v-model:open="showKbAiPanel"
                v-model="kbCustomQuestion"
                :title="kbAiTitle"
                :result="vm.kbAIResult || ''"
                :loading="!!vm.isKbAILoading"
                :history-count="(vm.kbAIChatHistory || []).length"
                placeholder="向名师追问该考点（如：8421心算法如何用于反掩码？）"
                loading-text="AI 正在为你提炼本篇考点核心口诀与深度解析..."
                :render-fn="safeRenderMarkdown"
                @stop="vm.stopKbAI?.()"
                @clear="handleKbAiClear"
                @submit="handleKbAiSubmit"
              />

              <!-- 核心口诀与公式速记 -->
              <div v-if="activeArticle.key_formula" class="inset-zone p-4 border-l-[3px] border-l-indigo-500 space-y-2.5">
                <div class="flex items-center justify-between gap-2 flex-wrap">
                  <span class="text-[12.5px] font-semibold text-indigo-600 dark:text-indigo-300">
                    高频核心口诀与公式速记
                  </span>
                  <button
                    type="button"
                    @click="vm.showKbFormulaDetail = !vm.showKbFormulaDetail"
                    class="text-[11.5px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    {{ vm.showKbFormulaDetail ? '收起详解' : '展开前因后果与符号解释' }}
                  </button>
                </div>
                <div
                  class="text-[14.5px] font-mono text-slate-800 dark:text-slate-100 leading-relaxed overflow-x-auto break-words"
                  v-html="safeRenderMarkdown(safeCleanFormula(activeArticle.key_formula))"
                ></div>
                <div
                  v-if="vm.showKbFormulaDetail && vm.activeArticleFormulaGuide"
                  class="space-y-1.5 pt-2 border-t border-slate-200/70 dark:border-white/[0.08] text-xs text-slate-600 dark:text-slate-300"
                >
                  <div><strong class="text-slate-800 dark:text-slate-100">前置铺垫：</strong>{{ vm.activeArticleFormulaGuide.prereq }}</div>
                  <div><strong class="text-emerald-700 dark:text-emerald-300">核心由来：</strong>{{ vm.activeArticleFormulaGuide.whyNeed }}</div>
                  <div v-if="vm.activeArticleFormulaGuide.vars">
                    <strong class="text-slate-800 dark:text-slate-100">符号翻译：</strong>{{ vm.activeArticleFormulaGuide.vars }}
                  </div>
                  <div v-if="vm.activeArticleFormulaGuide.example">
                    <strong class="text-slate-800 dark:text-slate-100">代入示例：</strong>{{ vm.activeArticleFormulaGuide.example }}
                  </div>
                  <div v-if="vm.activeArticleFormulaGuide.trap" class="text-rose-600 dark:text-rose-300">
                    <strong>易错坑点：</strong>{{ String(vm.activeArticleFormulaGuide.trap).replace(/^注意：\s*/, '') }}
                  </div>
                </div>
              </div>

              <!-- 大白话速览 -->
              <div v-if="vm.activeArticlePlainSummary" class="inset-zone p-4 border-l-[3px] border-l-emerald-500 space-y-1.5">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-[12.5px] font-semibold text-emerald-700 dark:text-emerald-300">
                    大白话 + 生活比喻（30 秒先看懂）
                  </span>
                  <button
                    type="button"
                    @click="vm.speakZh?.(vm.activeArticlePlainSummary)"
                    class="text-[11.5px] font-medium text-emerald-700 dark:text-emerald-300 hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Volume2 class="w-3.5 h-3.5" />
                    <span>朗读</span>
                  </button>
                </div>
                <p class="text-[14px] text-slate-700 dark:text-slate-200 leading-relaxed break-words">
                  {{ vm.activeArticlePlainSummary }}
                </p>
              </div>

              <!-- 锚点导航 -->
              <div v-if="level2Headings.length > 1" class="flex items-center gap-1.5 flex-wrap text-[12px]">
                <span class="text-slate-400 font-medium mr-0.5">本篇导航:</span>
                <button
                  v-for="(h, hIdx) in level2Headings"
                  :key="'nav-' + hIdx"
                  type="button"
                  @click="vm.scrollToHeading?.(h.text)"
                  class="px-2.5 py-1 rounded-lg bg-slate-100/80 dark:bg-white/[0.05] text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-300 border border-slate-200/70 dark:border-white/[0.08] transition cursor-pointer truncate max-w-[190px]"
                >
                  {{ h.text }}
                </button>
              </div>

              <!-- 正文精读区 -->
              <div
                ref="kbProseEl"
                class="kb-prose dark:prose-invert break-words"
                :class="{ 'recite-mode': vm.isKbReciteMode, 'kb-focus-mode': vm.isKbFocusMode }"
                v-html="safeRenderMarkdown(activeArticle.content)"
              ></div>

              <!-- 底部翻篇导航 -->
              <div class="pt-5 border-t border-slate-200/70 dark:border-white/[0.08] flex items-center justify-between gap-3">
                <button
                  type="button"
                  @click="vm.goToAdjacentArticle?.(-1)"
                  :disabled="!vm.hasPrevArticle"
                  class="btn-secondary h-9 px-4 rounded-xl text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft class="w-3.5 h-3.5" />
                  <span>上一篇</span>
                </button>
                <span class="text-xs text-slate-400 font-mono tabular-nums">
                  {{ (vm.currentArticleIndex || 0) + 1 }} / {{ filteredKnowledgeArticles.length }}
                </span>
                <button
                  type="button"
                  @click="vm.goToAdjacentArticle?.(1)"
                  :disabled="!vm.hasNextArticle"
                  class="btn-primary h-9 px-4 rounded-xl text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>下一篇</span>
                  <ArrowRight class="w-3.5 h-3.5" />
                </button>
              </div>
            </article>

            <div v-else class="glass-card py-20 text-center text-slate-400 space-y-3 flex flex-col items-center">
              <div class="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
                <BookOpen class="w-6 h-6" />
              </div>
              <div class="text-sm">正在载入知识精讲，或点击顶部「目录」选择考点文章</div>
            </div>
          </div>
        </div>
      </div>

      <!-- ==================== 子视图 2：内联 3D 高频记忆闪卡 ==================== -->
      <div v-else-if="vm.knowledgeSubTab === 'flashcards'" class="space-y-6 pt-2">
        <div class="flashcard-scene max-w-[660px] mx-auto">
          <div
            class="flashcard-inner cursor-pointer"
            :class="{ flipped: vm.isFlashcardFlipped }"
            @click="vm.isFlashcardFlipped = !vm.isFlashcardFlipped"
            title="点击翻转查看答案"
          >
            <div class="flashcard-face glass-card p-6 sm:p-8 flex flex-col justify-between">
              <div class="flex items-center justify-between gap-2 text-[12px]">
                <span class="px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 font-semibold font-mono tabular-nums">
                  闪卡 {{ (vm.flashcardIdx || 0) + 1 }} / {{ examFlashcards.length }} ·
                  {{ (currentFlashcard && (currentFlashcard.cat || currentFlashcard.tag)) || '高频核心考点' }}
                </span>
                <span class="text-slate-400">点击卡片翻转查看解析</span>
              </div>
              <div class="my-auto py-8 text-center px-2">
                <h3 class="text-[19px] sm:text-[22px] font-bold text-slate-900 dark:text-white leading-relaxed break-words">
                  {{ currentFlashcard?.q }}
                </h3>
              </div>
              <div class="flex items-center justify-center text-[12.5px] text-indigo-600 dark:text-indigo-400 font-medium">
                点击翻面
              </div>
            </div>

            <div class="flashcard-face flashcard-back obsidian-surface p-6 sm:p-8 flex flex-col justify-between text-white">
              <div class="relative z-10 flex items-center justify-between text-[12px]">
                <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 font-semibold">
                  核心答案与速记
                </span>
                <span class="text-slate-400">再次点击翻回题面</span>
              </div>
              <div class="relative z-10 my-auto py-5 text-center space-y-2.5 px-2">
                <div class="text-[20px] sm:text-[22px] font-bold text-indigo-200 font-mono leading-snug break-words">
                  {{ currentFlashcard?.a }}
                </div>
                <p v-if="currentFlashcard?.tip" class="text-[13.5px] text-slate-200/90 leading-relaxed max-w-lg mx-auto break-words">
                  {{ currentFlashcard.tip }}
                </p>
              </div>
              <div class="relative z-10 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  @click.stop="vm.markFlashcard?.('hard')"
                  class="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-rose-500/30 border border-white/15 text-slate-100 font-medium text-[12.5px] transition-colors cursor-pointer"
                >
                  再记一次
                </button>
                <button
                  type="button"
                  @click.stop="vm.markFlashcard?.('known')"
                  class="px-4 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-[12.5px] transition-colors cursor-pointer"
                >
                  已掌握（计入今日任务）
                </button>
                <button
                  v-if="currentFlashcard"
                  type="button"
                  @click.stop="vm.openArticleFromCard?.(currentFlashcard, true)"
                  title="没吃透？一键直达对应深度精讲"
                  class="px-3 py-1.5 rounded-xl bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-400/30 text-indigo-200 font-medium text-[12px] inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <BookOpen class="w-3.5 h-3.5" />
                  <span>看精讲</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="max-w-[660px] mx-auto flex items-center justify-between gap-3">
          <button
            type="button"
            @click="vm.prevFlashcard?.()"
            class="btn-secondary h-9 px-4 rounded-xl text-[13px] font-medium cursor-pointer"
          >
            上一张
          </button>
          <div class="flex items-center gap-2">
            <button
              v-for="dIdx in vm.flashcardVisibleDots || []"
              :key="dIdx"
              type="button"
              @click="jumpToFlashcard(dIdx)"
              :aria-label="'跳到第 ' + (dIdx + 1) + ' 张'"
              :class="
                dIdx === vm.flashcardIdx
                  ? 'w-6 bg-indigo-600 dark:bg-indigo-400'
                  : vm.flashcardMastery?.[examFlashcards[dIdx]?.q] === 'known'
                    ? 'w-2 bg-emerald-400'
                    : 'w-2 bg-slate-300 dark:bg-slate-600'
              "
              class="h-2 rounded-full transition-all duration-200 cursor-pointer"
            ></button>
          </div>
          <button
            type="button"
            @click="vm.nextFlashcard?.()"
            class="btn-primary h-9 px-5 rounded-xl text-[13px] font-semibold cursor-pointer"
          >
            下一张
          </button>
        </div>
      </div>

      <!-- ==================== 子视图 3：核心考点必背锦囊 ==================== -->
      <div v-else-if="vm.knowledgeSubTab === 'tips'" class="rc-card p-4 sm:p-5 space-y-4">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div class="flex items-center gap-2">
            <h3 class="text-base font-bold text-slate-900 dark:text-zinc-100 inline-flex items-center gap-1.5">
              <Lightbulb class="w-4 h-4 text-amber-500" />
              <span>核心考点必背锦囊</span>
            </h3>
            <span class="text-xs font-mono text-slate-400 dark:text-zinc-500">{{ coreCheatTips.length }} 条</span>
          </div>
          <div class="flex items-center gap-2 text-xs flex-wrap">
            <button
              type="button"
              @click="toggleCheatRecite"
              :class="
                vm.isCheatTipReciteMode
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-white/[0.1]'
              "
              class="px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer"
            >
              {{ vm.isCheatTipReciteMode ? '背诵遮罩中' : '开启背诵遮罩' }}
            </button>
            <button
              type="button"
              @click="vm.shuffleCheatTips?.()"
              class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.1] text-slate-700 dark:text-zinc-300 text-xs font-semibold transition inline-flex items-center gap-1 cursor-pointer"
            >
              <Shuffle class="w-3.5 h-3.5" />
              <span>换一批</span>
            </button>
            <button
              type="button"
              @click="vm.isAllCheatTipsExpanded = !vm.isAllCheatTipsExpanded"
              class="px-2.5 py-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20 text-xs font-bold transition cursor-pointer"
            >
              {{ vm.isAllCheatTipsExpanded ? '只看精选' : '显示全部 ' + coreCheatTips.length + ' 条' }}
            </button>
          </div>
        </div>

        <div class="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <div class="relative sm:w-72 shrink-0">
            <input
              v-model="vm.cheatTipSearchQuery"
              type="text"
              placeholder="搜口诀 / 协议 / 端口号 / CLI..."
              class="w-full pl-8 pr-7 py-1.5 text-base sm:text-xs rounded-lg bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10 focus:border-indigo-500/60 focus:outline-none text-slate-800 dark:text-zinc-100 placeholder-slate-400 dark:placeholder-zinc-500"
            />
            <Search class="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <button
              v-if="vm.cheatTipSearchQuery"
              type="button"
              @click="vm.cheatTipSearchQuery = ''"
              class="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 text-xs cursor-pointer"
            >
              ✕
            </button>
          </div>
          <div class="flex items-center gap-1.5 flex-wrap text-xs">
            <button
              v-for="cat in vm.cheatTipCategories || []"
              :key="cat"
              type="button"
              @click="vm.selectedTipCategory = cat"
              :class="
                vm.selectedTipCategory === cat
                  ? 'bg-indigo-600 text-white font-bold shadow-xs'
                  : 'bg-slate-100/70 dark:bg-white/[0.04] text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-200'
              "
              class="px-2.5 py-1 rounded-lg whitespace-nowrap transition cursor-pointer"
            >
              {{ cat }}
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          <div
            v-for="tip in vm.displayedCheatTips || []"
            :key="tip.id"
            @click="vm.isCheatTipReciteMode && vm.toggleCheatTipReveal?.(tip.id)"
            :class="vm.isCheatTipReciteMode ? 'cursor-pointer' : ''"
            class="p-4 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/70 dark:bg-white/[0.025] hover:border-indigo-500/40 transition flex flex-col justify-between gap-2"
          >
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2 min-w-0">
                <span class="text-xs font-mono font-bold text-indigo-500 dark:text-indigo-400 shrink-0">#{{ tip.id }}</span>
                <span class="text-sm font-bold text-slate-900 dark:text-zinc-100 truncate">{{ tip.title }}</span>
              </div>
              <button
                type="button"
                @click.stop="vm.openArticleFromCard?.(tip)"
                title="跳转到该考点的完整深度精讲"
                class="px-2 py-0.5 rounded bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 text-xs font-semibold transition inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                <BookOpen class="w-3.5 h-3.5" />
                <span>精讲</span>
              </button>
            </div>
            <p
              v-if="!vm.isCheatTipReciteMode || vm.revealedCheatTipIds?.[tip.id]"
              class="text-sm text-slate-700 dark:text-zinc-200 leading-relaxed break-words"
            >
              {{ tip.content }}
            </p>
            <p v-else class="text-sm text-amber-600 dark:text-amber-400/90 italic py-1 inline-flex items-center gap-1">
              <Lightbulb class="w-3.5 h-3.5 shrink-0" />
              <span>先尝试口述核心要点，点击卡片核对口诀 →</span>
            </p>
            <div class="text-xs text-slate-400 dark:text-zinc-500">{{ tip.category }}</div>
          </div>
        </div>
      </div>

      <!-- ==================== 子视图 4：软考 21 条必考公式速查 ==================== -->
      <div v-else-if="vm.knowledgeSubTab === 'formulas'" class="rc-card p-4 sm:p-5 space-y-4">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <h3 class="text-base font-bold text-slate-900 dark:text-zinc-100 inline-flex items-center gap-1.5">
              <Ruler class="w-4 h-4 text-indigo-500" />
              <span>软考高频必考公式速查 ({{ formulaList.length }} 条)</span>
            </h3>
            <p class="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              按考纲模块筛选浏览，默认展示公式与白话原理，点击下方展开真题例算与防坑提醒
            </p>
          </div>
          <button
            type="button"
            @click="goFormulaCalcLab"
            class="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Calculator class="w-3.5 h-3.5" />
            <span>去公式手算与闯关演练场 →</span>
          </button>
        </div>

        <div class="flex items-center gap-1.5 flex-wrap text-xs">
          <button
            v-for="fc in formulaCategories"
            :key="fc.k"
            type="button"
            @click="vm.formulaCategoryFilter = fc.k"
            :class="
              vm.formulaCategoryFilter === fc.k
                ? 'bg-indigo-600 text-white font-semibold shadow-xs'
                : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300 hover:bg-slate-200/70 dark:hover:bg-white/[0.1]'
            "
            class="px-3 py-1 rounded-xl transition cursor-pointer"
          >
            {{ fc.l }}
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div
            v-for="f in vm.filteredFormulaList || []"
            :key="f.id"
            class="p-4 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-slate-50/60 dark:bg-white/[0.025] space-y-2.5 flex flex-col justify-between"
          >
            <div class="space-y-2">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-xs font-bold shrink-0">
                    {{ f.tag }}
                  </span>
                  <h4 class="text-sm font-bold text-slate-900 dark:text-white truncate">{{ f.name }}</h4>
                </div>
                <button
                  type="button"
                  @click="vm.openArticleFromCard?.(f)"
                  class="px-2 py-0.5 rounded bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 text-xs font-semibold transition inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <BookOpen class="w-3.5 h-3.5" />
                  <span>精讲</span>
                </button>
              </div>
              <div
                class="px-3.5 py-2.5 rounded-lg bg-white dark:bg-black/40 border border-slate-200/70 dark:border-white/10 rk-formula-math text-[15px] sm:text-base font-bold text-indigo-700 dark:text-indigo-300 overflow-x-auto whitespace-pre-wrap leading-relaxed"
                v-html="safeFormatFormula(String(f.formula || '').replace(/\s+·\s+/g, '\n'))"
              ></div>
              <p class="text-xs text-slate-700 dark:text-zinc-200 leading-relaxed break-words">
                <strong class="inline-flex items-center gap-1"><Lightbulb class="w-3.5 h-3.5 text-amber-500" /> 白话记法：</strong>
                <span v-html="safeFormatFormula(f.plain)"></span>
              </p>
              <div
                v-if="vm.expandedFormulaIds?.[f.id]"
                class="pt-1.5 border-t border-slate-200/70 dark:border-white/[0.08] space-y-1.5 animate-fadeIn"
              >
                <p class="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed break-words">
                  <strong class="inline-flex items-center gap-1"><Pencil class="w-3.5 h-3.5 text-indigo-500" /> 真题例算：</strong>
                  <span v-html="safeFormatFormula(f.example)"></span>
                </p>
                <p class="text-xs text-rose-600 dark:text-rose-400 leading-relaxed break-words" v-html="safeFormatFormula(f.trap)"></p>
              </div>
            </div>
            <div class="pt-1 flex items-center justify-between text-[11.5px]">
              <button
                type="button"
                @click="vm.expandedFormulaIds[f.id] = !vm.expandedFormulaIds[f.id]"
                class="text-indigo-600 dark:text-indigo-400 hover:underline font-medium cursor-pointer inline-flex items-center gap-1"
              >
                <span>{{ vm.expandedFormulaIds?.[f.id] ? '收起例算与坑点 ▴' : '展开真题例算与防坑提醒 ▾' }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.knowledge-view {
  overflow-x: clip;
}

.kb-mobile-drawer {
  background: rgba(255, 255, 255, 0.96);
  border-right: 1px solid rgba(15, 23, 42, 0.1);
  backdrop-filter: blur(20px);
}
</style>

<style>
html.dark .kb-mobile-drawer {
  background: rgba(15, 23, 42, 0.96);
  border-right-color: rgba(255, 255, 255, 0.1);
}
</style>
