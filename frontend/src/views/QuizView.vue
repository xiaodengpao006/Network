<script setup lang="ts">
import { computed } from 'vue';
import {
  SlidersHorizontal,
  LayoutGrid,
  Flame,
  CheckCircle2,
  Clock,
  RotateCcw,
  Volume2,
  CircleX,
  Lightbulb,
  BookOpen,
  Square,
  Sparkles,
  PenLine,
  ShieldCheck,
  Target,
  MessageSquare,
  ArrowLeft,
  ArrowRight,
  Zap,
  ArrowUpRight,
  Shuffle,
} from 'lucide-vue-next';
import AiExplainDrawer from '@/components/AiExplainDrawer.vue';

const props = defineProps<{
  vm: Record<string, any>;
}>();

const currentQuestion = computed(() => props.vm.currentQuestion || null);
const questions = computed<any[]>(() => props.vm.questions || []);
const learningLinks = computed<any[]>(() => {
  if (!currentQuestion.value || typeof props.vm.getQuestionLearningLinks !== 'function') {
    return [];
  }
  return props.vm.getQuestionLearningLinks(currentQuestion.value) || [];
});

const aiTurnCount = computed(() => Math.floor(((props.vm.aiChatHistory || []).length) / 2));

const customQuestionText = computed({
  get: () => props.vm.customQuestionText || '',
  set: (v: string) => {
    props.vm.customQuestionText = v;
  },
});

const showAiPanel = computed({
  get: () => !!props.vm.showPracticeAiPanel,
  set: (v: boolean) => {
    props.vm.showPracticeAiPanel = v;
  },
});

function switchTab(tab: string) {
  props.vm.currentTab = tab;
}

function handleDomainChange() {
  props.vm.practiceMode = 'normal';
  props.vm.loadQuestions?.();
}

function triggerAiExplain() {
  props.vm.showPracticeAiPanel = true;
  props.vm.callAI?.('explain');
}

function triggerAiWrongReason() {
  props.vm.showPracticeAiPanel = true;
  props.vm.callAI?.('wrong_reason', props.vm.answeredState?.userAnswer);
}

function triggerAiRecheck() {
  props.vm.showPracticeAiPanel = true;
  props.vm.callAI?.(
    'custom',
    '我对这道题的标准答案有些存疑，请你按软考网络工程师第6版教程重新推导并核对答案是否正确，如果原答案有误请明确指出。'
  );
}

function triggerAiVariant() {
  props.vm.showPracticeAiPanel = true;
  props.vm.callAI?.('variant');
}

function triggerAiGrammar() {
  props.vm.showPracticeAiPanel = true;
  props.vm.callAI?.('grammar');
}

function handleAiSubmit(text: string) {
  props.vm.callAI?.('custom', text);
}

function handleAiClear() {
  props.vm.clearAIConversation?.('question', currentQuestion.value?.id);
}

function safeRenderStem(text: string): string {
  if (typeof props.vm.renderStemMarkdown === 'function') {
    return props.vm.renderStemMarkdown(text || '');
  }
  return text || '';
}

function safeRenderExplanation(): string {
  if (!currentQuestion.value) return '';
  const cleaned =
    typeof props.vm.cleanExplanation === 'function'
      ? props.vm.cleanExplanation(currentQuestion.value.explanation, currentQuestion.value)
      : currentQuestion.value.explanation || '';
  return safeRenderStem(cleaned);
}

function safeFormatOption(text: string): string {
  if (typeof props.vm.formatOptionHtml === 'function') {
    return props.vm.formatOptionHtml(text || '');
  }
  return text || '';
}

function safeRenderMarkdown(md: string): string {
  if (typeof props.vm.renderMarkdown === 'function') {
    return props.vm.renderMarkdown(md || '');
  }
  return md || '';
}
</script>

<template>
  <div class="quiz-view w-full px-3 sm:px-6 pt-4 sm:pt-5">
    <div
      :class="vm.showPracticeSheetSidebar ? 'max-w-[1220px]' : 'max-w-[920px]'"
      class="mx-auto space-y-4 sm:space-y-5 pb-20 md:pb-6 transition-all duration-200"
    >
      <!-- 错题本重练专属横幅 -->
      <div
        v-if="vm.practiceMode !== 'normal'"
        class="glass-card !rounded-2xl px-4 py-3 border-l-[3px] border-l-rose-500 flex items-center justify-between flex-wrap gap-3"
      >
        <div class="text-xs sm:text-sm min-w-0">
          <div class="font-semibold text-rose-700 dark:text-rose-300">
            {{
              vm.practiceMode === 'wrong_stubborn'
                ? '顽固错题攻坚模式（仅错 ≥ 3 次）'
                : '错题本重练模式（连续做对 2 次自动移出）'
            }}
          </div>
          <div class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            共 {{ questions.length }} 道待消灭错题 · 每次答对累加连对进度，不覆盖正常章节断点
          </div>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            @click="vm.startWrongPractice?.(vm.practiceMode === 'wrong_stubborn' ? 'wrong' : 'wrong_stubborn')"
            class="btn-secondary h-8 px-3 rounded-xl text-xs font-semibold cursor-pointer"
          >
            {{ vm.practiceMode === 'wrong_stubborn' ? '切换全部错题' : '仅练顽固错题' }}
          </button>
          <button
            type="button"
            @click="vm.exitWrongPractice?.()"
            class="h-8 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition cursor-pointer"
          >
            退出重练
          </button>
        </div>
      </div>

      <!-- 统一单行毛玻璃顶栏（筛选/背题/专注收拢进折叠条） -->
      <div class="glass-card !rounded-2xl p-3 sm:p-4 space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2.5">
          <div class="flex flex-wrap items-center gap-2 min-w-0">
            <div
              class="inline-flex flex-wrap items-center p-1 rounded-xl bg-slate-200/65 dark:bg-slate-800/80 border border-slate-300/40 dark:border-white/[0.06]"
            >
              <button
                type="button"
                @click="vm.practiceMode = 'normal'"
                class="px-2.5 sm:px-3 py-1 rounded-lg text-[12px] sm:text-[12.5px] font-semibold bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 shadow-sm transition-all cursor-pointer whitespace-nowrap"
              >
                章节刷题
              </button>
              <button
                type="button"
                @click="switchTab('review')"
                class="px-2.5 sm:px-3 py-1 rounded-lg text-[12px] sm:text-[12.5px] font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer whitespace-nowrap"
              >
                错题复盘 (SRS)
              </button>
              <button
                type="button"
                @click="switchTab('case')"
                class="px-2.5 sm:px-3 py-1 rounded-lg text-[12px] sm:text-[12.5px] font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer whitespace-nowrap"
              >
                下午案例
              </button>
              <button
                type="button"
                @click="switchTab('exam')"
                class="px-2.5 sm:px-3 py-1 rounded-lg text-[12px] sm:text-[12.5px] font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all cursor-pointer whitespace-nowrap"
              >
                全真模考
              </button>
            </div>
            <span
              class="px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 font-mono text-[12px] font-semibold tabular-nums"
            >
              已答 {{ vm.answeredQuestionCount || 0 }} / {{ questions.length }}
            </span>
          </div>

          <div class="flex items-center gap-1.5 sm:gap-2 flex-wrap">
            <!-- 一键域内打散 / 智能混排快捷按钮 -->
            <button
              type="button"
              @click="vm.reshufflePracticeQuestions?.()"
              :class="
                vm.selectedOrder === 'shuffle' || vm.selectedOrder === 'smart'
                  ? 'bg-emerald-500/12 border-emerald-500/35 text-emerald-700 dark:text-emerald-300 font-semibold'
                  : 'btn-secondary'
              "
              :title="vm.selectedOrder === 'smart' ? '当前：智能混排（点击重新洗牌）' : '在当前知识域内随机打散全部题目顺序'"
              class="h-8 px-2.5 rounded-xl border text-[12px] font-medium inline-flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
            >
              <Shuffle class="w-3.5 h-3.5 text-emerald-500" />
              <span>{{ vm.selectedOrder === 'smart' ? '智能混排' : (vm.selectedOrder === 'shuffle' ? '再洗牌' : '随机打散') }}</span>
            </button>
            <button
              type="button"
              @click="vm.showPracticePrefs = !vm.showPracticePrefs"
              :class="
                vm.showPracticePrefs || vm.selectedDomain || vm.selectedDifficulty || vm.isReciteMode
                  ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-700 dark:text-indigo-300 font-semibold'
                  : 'btn-secondary'
              "
              class="h-8 px-2.5 rounded-xl border text-[12px] font-medium inline-flex items-center gap-1.5 transition cursor-pointer"
            >
              <SlidersHorizontal class="w-3.5 h-3.5 text-indigo-500" />
              <span class="max-w-[96px] truncate">
                {{ vm.selectedDomain || (vm.isReciteMode ? '背题中' : '筛选') }}
              </span>
            </button>
            <button
              type="button"
              @click="vm.showAnswerSheet = true"
              class="btn-secondary h-8 px-2.5 sm:px-3 rounded-xl text-[12px] sm:text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LayoutGrid class="w-3.5 h-3.5 text-indigo-500" />
              <span class="font-mono tabular-nums">
                答题卡 {{ (vm.currentIndex || 0) + 1 }} / {{ questions.length }}
              </span>
            </button>
            <button
              type="button"
              @click="vm.resetCurrentPracticeProgress?.()"
              class="h-8 px-2.5 rounded-xl text-[12px] font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer whitespace-nowrap"
            >
              重置进度
            </button>
          </div>
        </div>

        <!-- 趁热打铁 20 题专题打散横幅 -->
        <div
          v-if="vm.activeMicroTopicDrill"
          class="pt-2.5 border-t border-slate-200/70 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2 text-xs"
        >
          <div class="flex items-center gap-2 flex-wrap min-w-0">
            <span class="px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 font-bold shrink-0">
              趁热打铁 · {{ vm.activeMicroTopicDrill.label }}
            </span>
            <span class="text-slate-600 dark:text-slate-300">
              共 {{ vm.activeMicroTopicDrill.total }} 道随机打散题（精准命中 {{ vm.activeMicroTopicDrill.matched }} 题 · 所属 {{ vm.activeMicroTopicDrill.domain }}）
            </span>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              @click="vm.reshufflePracticeQuestions?.()"
              class="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 font-semibold transition cursor-pointer"
            >
              重新打散
            </button>
            <button
              type="button"
              @click="vm.exitMicroTopicDrill?.()"
              class="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-700 dark:text-slate-200 font-medium transition cursor-pointer"
            >
              返回全部题库
            </button>
          </div>
        </div>

        <!-- 折叠的章节筛选与刷题模式面板 -->
        <div
          v-if="vm.showPracticePrefs"
          class="pt-3 border-t border-slate-200/70 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2.5 modal-pop"
        >
          <div class="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <select
              v-model="vm.selectedSubject"
              @change="vm.loadDomainsAndQuestions?.()"
              class="quiz-select px-2.5 py-1.5 rounded-xl text-xs font-medium"
            >
              <option v-for="cat in vm.categories || []" :key="cat.subject" :value="cat.subject">
                {{ cat.subject }}
              </option>
            </select>
            <select
              v-model="vm.selectedDomain"
              @change="handleDomainChange"
              class="quiz-select px-2.5 py-1.5 rounded-xl text-xs font-medium max-w-[220px]"
            >
              <option value="">全部知识域</option>
              <option v-for="dom in vm.currentDomains || []" :key="dom.name" :value="dom.name">
                {{ dom.name }} ({{ dom.done_count }}/{{ dom.total }})
              </option>
            </select>
            <select
              v-model="vm.selectedDifficulty"
              @change="handleDomainChange"
              class="quiz-select px-2.5 py-1.5 rounded-xl text-xs font-medium"
            >
              <option value="">全部难度</option>
              <option value="1">Lv.1 基础过渡</option>
              <option value="2">Lv.2 核心高频</option>
              <option value="3">Lv.3 压轴冲刺</option>
            </select>
            <select
              v-model="vm.selectedOrder"
              @change="handleDomainChange"
              class="quiz-select px-2.5 py-1.5 rounded-xl text-xs font-medium"
            >
              <option value="default">顺序刷题（默认题号）</option>
              <option value="shuffle">🔀 随机打散（当前知识域）</option>
              <option value="smart">✨ 智能混排（错题/未做优先+打散）</option>
              <option value="diff_asc">从易到难</option>
              <option value="diff_desc">从难到易</option>
            </select>
          </div>
          <div class="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              @click="vm.isReciteMode = !vm.isReciteMode"
              :class="
                vm.isReciteMode
                  ? 'bg-amber-500 text-white font-semibold'
                  : 'btn-secondary text-slate-700 dark:text-slate-200'
              "
              class="h-7 px-2.5 rounded-lg text-xs transition cursor-pointer"
            >
              {{ vm.isReciteMode ? '背题：开' : '背题模式' }}
            </button>
            <button
              type="button"
              @click="vm.toggleZenMode?.()"
              :class="
                vm.isZenMode
                  ? 'bg-indigo-600 text-white font-semibold'
                  : 'btn-secondary text-slate-700 dark:text-slate-200'
              "
              class="hidden sm:inline-flex items-center h-7 px-2.5 rounded-lg text-xs transition cursor-pointer"
            >
              {{ vm.isZenMode ? '退出专注' : '专注模式' }}
            </button>
            <button
              type="button"
              @click="vm.togglePracticeSheetSidebar?.()"
              :class="
                vm.showPracticeSheetSidebar
                  ? 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/30 font-semibold'
                  : 'btn-secondary text-slate-600 dark:text-slate-300'
              "
              class="hidden lg:inline-flex items-center h-7 px-2.5 rounded-lg border text-xs transition cursor-pointer"
            >
              {{ vm.showPracticeSheetSidebar ? '收起侧边题卡' : '固定侧边题卡' }}
            </button>
          </div>
        </div>
      </div>

      <!-- 暂无题目 -->
      <div
        v-if="questions.length === 0 || !currentQuestion"
        class="glass-card p-10 sm:p-12 text-center text-slate-500 dark:text-slate-400"
      >
        <div class="font-semibold text-base text-slate-700 dark:text-slate-200">当前分类暂无题目</div>
        <div class="text-sm mt-1">可在“题库管理”中批量导入或切换其他知识域</div>
      </div>

      <!-- 试卷主卡片区 + 可选 PC 端右侧固定答题卡 -->
      <div v-else class="flex flex-col lg:flex-row gap-4 lg:gap-2 items-start">
        <div
          @touchstart.passive="vm.practiceSwipe?.onStart?.($event)"
          @touchend.passive="vm.practiceSwipe?.onEnd?.($event)"
          class="flex-1 w-full min-w-0 glass-card p-4 sm:p-7 space-y-5 relative"
        >
          <!-- 题头元信息 -->
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2 flex-wrap">
              <span
                class="px-2.5 py-0.5 rounded-full text-[11.5px] font-mono font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 tabular-nums"
              >
                第 {{ (vm.currentIndex || 0) + 1 }} 题
              </span>
              <span
                class="px-2.5 py-0.5 rounded-full text-[11.5px] font-medium bg-slate-200/75 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              >
                {{ currentQuestion.domain || '综合考点' }}
              </span>
              <span
                v-if="(vm.practiceSessionStreak || 0) >= 2"
                class="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold inline-flex items-center gap-0.5"
              >
                <Flame class="w-3 h-3" />连对 {{ vm.practiceSessionStreak }}
              </span>
              <span
                v-if="currentQuestion.user_state?.last_answered_at"
                :class="
                  currentQuestion.user_state.last_result === 1
                    ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25'
                    : 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25'
                "
                class="px-2 py-0.5 rounded-full border text-[11px] font-semibold inline-flex items-center gap-1"
              >
                <CheckCircle2 v-if="currentQuestion.user_state.last_result === 1" class="w-3 h-3" />
                <Clock v-else class="w-3 h-3" />
                <span>
                  {{ currentQuestion.user_state.last_result === 1 ? '已做 · 上次正确' : '已做 · 上次答错' }}
                  <template v-if="vm.practiceMode === 'normal' && vm.currentSavedChoiceLabel">
                    （{{
                      vm.currentSavedChoiceLabel === '已作答'
                        ? '已填命令'
                        : '选 ' + vm.currentSavedChoiceLabel
                    }}）
                  </template>
                </span>
              </span>
              <button
                v-if="
                  vm.practiceMode === 'normal' &&
                  vm.answeredState?.hasAnswered &&
                  currentQuestion.user_state?.last_answered_at
                "
                type="button"
                @click="vm.retryCurrentQuestion?.()"
                class="px-2 py-0.5 rounded-full bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-500/25 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer transition"
              >
                <RotateCcw class="w-3 h-3" /><span>重做此题</span>
              </button>
              <span
                v-if="(currentQuestion.user_state?.wrong_count || 0) >= 3"
                class="px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-300 text-[11px] font-semibold"
              >
                错 {{ currentQuestion.user_state.wrong_count }} 次
              </span>
            </div>
            <div class="flex items-center gap-2">
              <button
                v-if="currentQuestion.word_audio_text || currentQuestion.subject === '英语专项'"
                type="button"
                @click="vm.speakText?.(currentQuestion.word_audio_text || currentQuestion.title)"
                class="px-2.5 py-1 bg-sky-500/10 hover:bg-sky-500/20 text-sky-700 dark:text-sky-300 rounded-lg text-xs font-medium inline-flex items-center gap-1 cursor-pointer transition"
              >
                <Volume2 class="w-3.5 h-3.5" /><span>朗读</span>
              </button>
              <span class="text-[12px] text-slate-400 font-mono">
                {{ vm.difficultyLabel?.(currentQuestion.difficulty) }}
              </span>
            </div>
          </div>

          <!-- 题干 -->
          <div
            class="text-[16px] sm:text-[18px] font-semibold text-slate-900 dark:text-white leading-[1.7] prose dark:prose-invert max-w-none break-words"
            v-html="safeRenderStem(currentQuestion.title)"
          ></div>

          <div
            v-if="currentQuestion.word_phonetic"
            class="text-sm font-mono text-indigo-700 dark:text-indigo-300 font-semibold bg-indigo-500/10 px-3 py-1.5 rounded-lg w-fit"
          >
            音标: {{ currentQuestion.word_phonetic }}
          </div>

          <!-- 选项列表 -->
          <div
            v-if="currentQuestion.type !== 'spell' && currentQuestion.type !== 'case_fill'"
            class="space-y-2.5"
          >
            <div
              v-for="opt in vm.currentDisplayOptions || []"
              :key="opt.displayKey"
              @click="vm.selectOption?.(opt.displayKey)"
              :class="vm.getOptionStyle?.(opt.displayKey)"
              class="px-3.5 sm:px-4 py-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3"
            >
              <div class="flex items-center gap-3 min-w-0">
                <span
                  class="w-7 h-7 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/90 dark:border-white/10 shadow-2xs text-xs font-mono font-semibold text-slate-600 dark:text-slate-200 inline-flex items-center justify-center shrink-0"
                >
                  {{ opt.displayKey }}
                </span>
                <span
                  class="text-[14.5px] leading-relaxed break-words min-w-0"
                  v-html="safeFormatOption(opt.text)"
                ></span>
              </div>
              <span
                v-if="vm.shouldShowOptionBadge?.(opt.displayKey)"
                class="font-semibold text-xs shrink-0 whitespace-nowrap"
              >
                {{ vm.getOptionBadge?.(opt.displayKey) }}
              </span>
            </div>
          </div>

          <!-- 下午案例命令填空 -->
          <div v-else-if="currentQuestion.type === 'case_fill'" class="inset-zone p-4 sm:p-5 space-y-4">
            <div class="flex items-center justify-between flex-wrap gap-2">
              <div class="font-semibold text-sm text-slate-800 dark:text-slate-100">
                下午案例 · CLI 核心命令填空
              </div>
              <div class="text-xs text-slate-400">支持多空格容错与小写自适应</div>
            </div>
            <div class="space-y-3">
              <div v-for="(hint, idx) in currentQuestion.options || []" :key="idx" class="space-y-1.5">
                <label class="block text-sm font-semibold text-slate-700 dark:text-slate-200 font-mono">
                  {{ hint }}
                </label>
                <div class="flex items-center gap-2">
                  <input
                    v-model="vm.caseFillInputs[idx]"
                    :disabled="vm.answeredState?.hasAnswered"
                    type="text"
                    autocomplete="off"
                    autocapitalize="none"
                    autocorrect="off"
                    spellcheck="false"
                    placeholder="在此输入对应命令，如 port link-type trunk"
                    :class="vm.getCaseFillInputClass?.(idx)"
                    class="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border font-mono text-base sm:text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none transition"
                  />
                  <span
                    v-if="
                      vm.answeredState?.hasAnswered &&
                      vm.answeredState?.blankResults &&
                      vm.answeredState.blankResults[idx] !== undefined
                    "
                    class="text-xs font-bold whitespace-nowrap"
                  >
                    <span
                      v-if="vm.answeredState.blankResults[idx]"
                      class="text-emerald-600 dark:text-emerald-400"
                    >
                      正确
                    </span>
                    <span v-else class="text-rose-600 dark:text-rose-400">错误</span>
                  </span>
                </div>
                <div
                  v-if="vm.answeredState?.hasAnswered && vm.answeredState?.targetBlanks?.[idx]"
                  class="text-xs font-mono text-slate-500 pl-1"
                >
                  标准参考:
                  <code
                    class="text-indigo-700 dark:text-indigo-300 font-bold bg-white dark:bg-slate-900 px-1.5 py-0.5 rounded border border-slate-200 dark:border-white/10"
                  >
                    {{ vm.answeredState.targetBlanks[idx] }}
                  </code>
                </div>
              </div>
            </div>
            <div v-if="!vm.answeredState?.hasAnswered" class="pt-1">
              <button
                type="button"
                @click="vm.submitCaseFill?.()"
                class="btn-primary w-full py-2.5 rounded-xl font-semibold text-sm cursor-pointer"
              >
                提交命令并核对
              </button>
            </div>
          </div>

          <!-- 拼写模式 -->
          <div v-else class="space-y-3">
            <div class="flex gap-2">
              <input
                v-model="vm.spellingInput"
                @keyup.enter="vm.submitSpelling?.()"
                type="text"
                autocomplete="off"
                autocapitalize="none"
                autocorrect="off"
                spellcheck="false"
                enterkeyhint="done"
                placeholder="输入正确英文单词拼写..."
                :disabled="vm.answeredState?.hasAnswered"
                class="flex-1 min-w-0 px-4 py-3 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono text-base focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
              <button
                type="button"
                @click="vm.submitSpelling?.()"
                :disabled="vm.answeredState?.hasAnswered || !(vm.spellingInput || '').trim()"
                class="btn-primary px-5 sm:px-6 py-3 rounded-xl font-semibold text-sm shrink-0 cursor-pointer"
              >
                确认拼写
              </button>
            </div>
          </div>

          <!-- 作答结果反馈 + 官方解析 + AI 讲解抽屉/面板 -->
          <div v-if="vm.answeredState?.hasAnswered || vm.isReciteMode" class="space-y-4 pt-2">
            <div
              v-if="!vm.isReciteMode"
              :class="
                vm.answeredState.isCorrect
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800 dark:text-emerald-200'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-800 dark:text-rose-200'
              "
              class="p-4 rounded-2xl border space-y-2"
            >
              <div class="flex items-center justify-between flex-wrap gap-2">
                <div class="flex items-center gap-2 font-semibold text-sm">
                  <CheckCircle2 v-if="vm.answeredState.isCorrect" class="w-4 h-4 shrink-0" />
                  <CircleX v-else class="w-4 h-4 shrink-0" />
                  <span>{{ vm.answeredState.isCorrect ? '回答正确' : '回答错误' }}</span>
                  <span class="font-normal text-xs opacity-90">
                    正确答案：<strong class="font-mono text-sm underline">{{
                      vm.currentDisplayCorrectAnswer
                    }}</strong>
                  </span>
                </div>
                <span
                  v-if="vm.answeredState.isInWrongBook"
                  class="text-xs text-rose-600 dark:text-rose-300 font-semibold"
                >
                  已收录错题本
                </span>
                <span
                  v-else-if="(vm.answeredState.consecutiveCorrect || 0) >= 2"
                  class="text-xs text-emerald-600 dark:text-emerald-300 font-semibold"
                >
                  连对 2 次，已移出错题本
                </span>
              </div>
              <button
                v-if="!vm.answeredState.isCorrect"
                type="button"
                @click="triggerAiWrongReason"
                :disabled="vm.isAILoading"
                class="w-full py-2 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-700 dark:text-rose-300 border border-rose-500/25 text-xs font-semibold flex items-center justify-between gap-2 transition cursor-pointer"
              >
                <span class="inline-flex items-center gap-1.5 text-left min-w-0">
                  <Lightbulb class="w-3.5 h-3.5 shrink-0" />
                  <span class="break-words">
                    AI 错因归因：为什么不能选「{{ vm.answeredState.displayUserAnswer }}」？点击剖析陷阱
                  </span>
                </span>
                <span class="text-xs px-2 py-0.5 rounded-md bg-rose-600 text-white shrink-0">诊断</span>
              </button>
            </div>

            <!-- 官方解析区 -->
            <div class="inset-zone p-4 sm:p-5 space-y-3">
              <div
                class="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-200/75 dark:border-white/[0.08]"
              >
                <div class="flex items-center gap-2">
                  <BookOpen class="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span class="text-[13.5px] font-semibold text-slate-800 dark:text-slate-100">
                    官方解析与考点精析
                  </span>
                  <span
                    class="px-2 py-0.5 rounded-md text-[11px] bg-slate-200/70 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                  >
                    标准解法
                  </span>
                </div>
                <button
                  v-if="vm.isAILoading"
                  type="button"
                  @click="vm.stopAI?.()"
                  class="h-7 px-3 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition"
                >
                  <Square class="w-3 h-3" /><span>停止生成</span>
                </button>
                <button
                  v-else
                  type="button"
                  @click="triggerAiExplain"
                  :disabled="vm.isAILoading"
                  class="btn-primary h-7 px-3 rounded-lg text-[12px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles class="w-3.5 h-3.5" /><span>AI 讲解</span>
                </button>
              </div>
              <div
                class="text-[13.5px] leading-relaxed text-slate-700 dark:text-slate-200 prose dark:prose-invert max-w-none break-words"
                v-html="safeRenderExplanation()"
              ></div>

              <!-- 以错带学：联动知识点与实操 -->
              <div
                v-if="learningLinks.length > 0"
                class="pt-2.5 mt-2 border-t border-slate-200/70 dark:border-white/[0.08] flex items-center gap-2 flex-wrap"
              >
                <span class="text-[11.5px] font-bold text-indigo-600 dark:text-indigo-300">
                  搞懂原理 · 联动实操：
                </span>
                <button
                  v-for="(lnk, lIdx) in learningLinks"
                  :key="lIdx"
                  type="button"
                  @click="lnk.action?.()"
                  class="px-2.5 py-1 rounded-lg bg-indigo-500/12 hover:bg-indigo-500/20 text-indigo-700 dark:text-indigo-200 border border-indigo-500/25 text-[11.5px] font-semibold inline-flex items-center gap-1 transition cursor-pointer"
                >
                  <span>{{ lnk.label }}</span>
                  <ArrowUpRight class="w-3 h-3" />
                </button>
              </div>
            </div>

            <!-- 进阶工具条 -->
            <div class="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                @click="vm.showPracticeNotePanel = !vm.showPracticeNotePanel"
                :class="
                  vm.showPracticeNotePanel || (vm.userNote && vm.userNote.trim())
                    ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/35 font-semibold'
                    : 'btn-secondary text-slate-600 dark:text-slate-300'
                "
                class="px-3 py-1.5 rounded-xl border text-xs transition inline-flex items-center gap-1.5 cursor-pointer"
              >
                <PenLine class="w-3.5 h-3.5" />
                <span>
                  {{
                    vm.userNote && vm.userNote.trim()
                      ? vm.showPracticeNotePanel
                        ? '收起笔记'
                        : '查看笔记'
                      : '记笔记/口诀'
                  }}
                </span>
              </button>
              <button
                type="button"
                @click="triggerAiRecheck"
                :disabled="vm.isAILoading"
                class="btn-secondary px-3 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ShieldCheck class="w-3.5 h-3.5 text-amber-500" /><span>AI 复算核对</span>
              </button>
              <button
                type="button"
                @click="triggerAiVariant"
                :disabled="vm.isAILoading"
                class="btn-secondary px-3 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Target class="w-3.5 h-3.5 text-indigo-500" />
                <span>{{ vm.isAILoading && vm.aiPromptType === 'variant' ? '出题中...' : '变式训练' }}</span>
              </button>
              <button
                v-if="currentQuestion.subject === '英语专项'"
                type="button"
                @click="triggerAiGrammar"
                :disabled="vm.isAILoading"
                class="btn-secondary px-3 py-1.5 rounded-xl text-xs font-medium cursor-pointer"
              >
                长难句拆解
              </button>
              <button
                type="button"
                @click="showAiPanel = !showAiPanel"
                class="btn-secondary px-3 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <MessageSquare class="w-3.5 h-3.5" />
                <span>{{ showAiPanel ? '收起 AI 追问' : '自定义追问' }}</span>
                <span
                  v-if="aiTurnCount > 0"
                  class="px-1.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 font-mono text-[10.5px]"
                >
                  {{ aiTurnCount }}轮
                </span>
              </button>
            </div>

            <!-- 个人笔记面板 -->
            <div
              v-if="vm.showPracticeNotePanel"
              class="inset-zone p-4 border-l-[3px] border-l-amber-500 space-y-2 modal-pop"
            >
              <div class="text-xs font-semibold text-amber-800 dark:text-amber-300 flex items-center justify-between">
                <span class="inline-flex items-center gap-1.5">
                  <PenLine class="w-3.5 h-3.5" />我的做题笔记 / 速算口诀
                </span>
                <button
                  type="button"
                  @click="vm.saveNote?.()"
                  class="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-900 dark:text-amber-200 font-semibold transition cursor-pointer"
                >
                  {{ vm.isSavingNote ? '保存中...' : '保存笔记' }}
                </button>
              </div>
              <textarea
                v-model="vm.userNote"
                rows="2"
                placeholder="写下你的记忆口诀（如：子网掩码速算、BGP选路口诀...）"
                class="w-full text-base sm:text-sm p-2.5 rounded-xl border border-amber-200/80 dark:border-amber-500/30 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              ></textarea>
            </div>
          </div>

          <!-- 独立 AI 讲解与多轮追问抽屉/面板（支持作答前后随时唤起） -->
          <AiExplainDrawer
            v-model:open="showAiPanel"
            v-model="customQuestionText"
            title="架构师解析"
            :result="vm.aiResult || ''"
            :loading="!!vm.isAILoading"
            :history-count="(vm.aiChatHistory || []).length"
            :render-fn="safeRenderMarkdown"
            @stop="vm.stopAI?.()"
            @clear="handleAiClear"
            @submit="handleAiSubmit"
            @save-note="vm.saveAIResultToNote?.()"
          />

          <!-- 桌面端底部三段式操作条 -->
          <div
            class="pt-4 border-t border-slate-200/75 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3"
          >
            <button
              type="button"
              @click="vm.prevQuestion?.()"
              :disabled="(vm.currentIndex || 0) === 0"
              class="btn-secondary h-9 px-4 rounded-xl text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft class="w-4 h-4" />
              <span>上一题</span>
            </button>
            <button
              type="button"
              @click="vm.autoNextOnCorrect = !vm.autoNextOnCorrect"
              :class="
                vm.autoNextOnCorrect
                  ? 'bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-300 font-semibold'
                  : 'bg-white/75 dark:bg-slate-800/75 border-slate-200/80 dark:border-white/10 text-slate-600 dark:text-slate-300 font-medium'
              "
              class="h-9 px-3.5 rounded-xl text-[12.5px] inline-flex items-center gap-1.5 border transition-colors cursor-pointer"
            >
              <Zap class="w-3.5 h-3.5" />
              <span>{{ vm.autoNextOnCorrect ? '连刷：开' : '连刷：关' }}</span>
            </button>
            <button
              type="button"
              @click="vm.nextQuestion?.()"
              :disabled="(vm.currentIndex || 0) >= questions.length - 1"
              class="btn-primary h-9 px-5 rounded-xl text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>下一题</span>
              <ArrowRight class="w-4 h-4" />
            </button>
          </div>

          <!-- 手机端拇指区快捷操作条 (< md) -->
          <div
            v-if="
              questions.length > 0 &&
              !vm.showAnswerSheet &&
              !vm.isImagePreviewOpen &&
              !vm.isMobileKeyboardOpen &&
              !showAiPanel
            "
            :class="
              vm.isZenMode
                ? 'bottom-[calc(0.5rem+env(safe-area-inset-bottom,0px))]'
                : 'bottom-[calc(4.4rem+env(safe-area-inset-bottom,0px))]'
            "
            class="quiz-mobile-bar md:hidden fixed left-3 right-3 z-30 rounded-2xl px-2.5 py-2 flex items-center justify-between gap-1.5 no-print"
          >
            <button
              type="button"
              @click="vm.prevQuestion?.()"
              :disabled="(vm.currentIndex || 0) === 0"
              class="btn-secondary px-2.5 py-2 rounded-xl text-xs font-semibold shrink-0"
            >
              上题
            </button>
            <button
              type="button"
              @click="vm.showAnswerSheet = true"
              class="px-2.5 py-2 rounded-xl bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20 text-xs font-mono font-semibold tabular-nums shrink-0"
            >
              {{ (vm.currentIndex || 0) + 1 }}/{{ questions.length }}
            </button>
            <button
              type="button"
              @click="triggerAiExplain"
              class="px-2.5 py-2 rounded-xl bg-indigo-600/10 text-indigo-700 dark:text-indigo-300 border border-indigo-500/25 text-xs font-semibold inline-flex items-center gap-1 shrink-0"
            >
              <Sparkles class="w-3.5 h-3.5" />
              <span>AI</span>
            </button>
            <button
              type="button"
              @click="vm.autoNextOnCorrect = !vm.autoNextOnCorrect"
              :class="
                vm.autoNextOnCorrect
                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                  : 'btn-secondary'
              "
              class="px-2.5 py-2 rounded-xl border text-xs font-semibold shrink-0"
            >
              {{ vm.autoNextOnCorrect ? '连刷开' : '连刷' }}
            </button>
            <button
              type="button"
              @click="vm.nextQuestion?.()"
              :disabled="(vm.currentIndex || 0) >= questions.length - 1"
              class="btn-primary px-3 py-2 rounded-xl text-xs font-semibold shrink-0"
            >
              下题
            </button>
          </div>
        </div>

        <!-- PC 端右侧答题卡自由拖拽分割线 (双击复位) -->
        <div
          v-if="vm.showPracticeSheetSidebar"
          @pointerdown="vm.startSplitResize?.('practiceSheet', $event)"
          @dblclick="vm.resetSplitWidth?.('practiceSheet')"
          title="左右拖动调整答题卡宽度 · 双击还原默认"
          class="rk-hero-resize-handle hidden lg:flex w-2.5 self-stretch items-center justify-center cursor-col-resize group select-none shrink-0 touch-none"
        >
          <div
            class="w-1 h-16 rounded-full bg-slate-300/60 dark:bg-white/10 group-hover:bg-indigo-500 group-hover:h-28 transition-all"
          ></div>
        </div>

        <!-- PC 端右侧固定答题卡 -->
        <aside
          v-if="vm.showPracticeSheetSidebar"
          :style="{ width: (vm.practiceSheetWidth || 260) + 'px' }"
          class="hidden lg:flex shrink-0 sticky top-4 glass-card p-4 flex-col gap-3 max-h-[calc(100dvh-2rem)]"
        >
          <div class="flex items-center justify-between pb-2.5 border-b border-slate-200/70 dark:border-white/[0.08]">
            <span class="font-semibold text-sm text-slate-800 dark:text-slate-100">答题卡</span>
            <span class="text-xs font-mono text-slate-500 tabular-nums">
              {{ (vm.currentIndex || 0) + 1 }} / {{ questions.length }}
            </span>
          </div>
          <div class="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span class="inline-flex items-center gap-1">
              <span class="w-2.5 h-2.5 rounded-sm bg-indigo-600"></span>当前
            </span>
            <span class="inline-flex items-center gap-1">
              <span class="w-2.5 h-2.5 rounded-sm bg-emerald-500/30 border border-emerald-500/50"></span>做对
            </span>
            <span class="inline-flex items-center gap-1">
              <span class="w-2.5 h-2.5 rounded-sm bg-rose-500/30 border border-rose-500/50"></span>错题
            </span>
            <span class="inline-flex items-center gap-1">
              <span class="w-2.5 h-2.5 rounded-sm bg-slate-200 dark:bg-white/10"></span>未答
            </span>
          </div>
          <div class="overflow-y-auto rc-scroll grid grid-cols-5 gap-1.5 pr-1 flex-1 min-h-0">
            <button
              v-for="(q, idx) in questions"
              :key="q.id"
              type="button"
              @click="vm.jumpToQuestion?.(idx)"
              :class="vm.practiceSheetBtnClass?.(q, idx)"
              class="h-8 rounded-lg text-xs font-mono font-semibold transition flex items-center justify-center cursor-pointer"
            >
              {{ idx + 1 }}
            </button>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<style scoped>
.quiz-select {
  background: rgba(248, 250, 252, 0.9);
  border: 1px solid rgba(148, 163, 184, 0.35);
  color: #1e293b;
}

.quiz-select:focus {
  outline: none;
  box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.45);
}

.quiz-mobile-bar {
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid rgba(15, 23, 42, 0.1);
  box-shadow: 0 10px 28px -8px rgba(15, 23, 42, 0.18);
  backdrop-filter: blur(18px);
}
</style>

<style>
html.dark .quiz-select {
  background: rgba(15, 23, 42, 0.78);
  border-color: rgba(255, 255, 255, 0.12);
  color: #f1f5f9;
}

html.dark .quiz-mobile-bar {
  background: rgba(15, 23, 42, 0.94);
  border-color: rgba(255, 255, 255, 0.1);
  box-shadow: 0 12px 32px -8px rgba(2, 6, 23, 0.72);
}
</style>
