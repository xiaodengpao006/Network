<script setup lang="ts">
import { ref, computed } from 'vue';
import {
  FileText,
  X,
  Map,
  Terminal,
  Timer,
  PanelLeft,
  Pin,
  Medal,
  CheckCircle2,
  AlertTriangle,
  MessageSquare,
  Compass,
  Menu,
  RotateCcw,
} from 'lucide-vue-next';
import AiExplainDrawer from '@/components/AiExplainDrawer.vue';

const props = defineProps<{
  vm: Record<string, any>;
}>();

const showCaseAiPanel = ref(false);

const cases = computed<any[]>(() => props.vm.cases || []);
const filteredCases = computed<any[]>(() => props.vm.filteredCases || []);
const caseYears = computed<string[]>(() => props.vm.caseYears || []);
const activeCase = computed<any>(() => props.vm.activeCase || null);

const caseAiTitle = computed(() => {
  if (props.vm.caseAIPromptType === 'cli') return '华为 VRP 命令行填空精讲';
  if (props.vm.caseAIPromptType === 'topo') return '案例网络拓扑与背景架构深度解构';
  return '架构师案例深度答疑';
});

const caseCustomQuestion = computed({
  get: () => props.vm.caseCustomQuestion || '',
  set: (v: string) => {
    props.vm.caseCustomQuestion = v;
  },
});

function triggerCaseAI(mode: 'topo' | 'cli' | 'custom', prompt?: string) {
  showCaseAiPanel.value = true;
  props.vm.callCaseAI?.(mode, prompt);
}

function handleCaseAiSubmit(text: string) {
  props.vm.callCaseAI?.('custom', text);
}

function handleCaseAiClear() {
  props.vm.clearAIConversation?.('case', activeCase.value?.id);
}

function selectMobileCase(id: string | number) {
  props.vm.selectCase?.(id);
  props.vm.isCaseMobileDrawerOpen = false;
  props.vm.scrollToTop?.();
}

function openPaperLobby(year: string) {
  props.vm.openAfternoonPaperLobby?.(year);
  props.vm.isCaseMobileDrawerOpen = false;
}

function openVrpLab() {
  props.vm.currentTab = 'lab';
  props.vm.isCaseMobileDrawerOpen = false;
}

function safeRenderMarkdown(md: string): string {
  if (typeof props.vm.renderMarkdown === 'function') {
    return props.vm.renderMarkdown(md || '');
  }
  return md || '';
}

function subQuestionTotalScore(subQ: any): number {
  const blanks: any[] = subQ?.blanks || [];
  return blanks.reduce((sum, b) => sum + Number(b?.score || 0), 0);
}
</script>

<template>
  <div class="cases-view w-full px-3 sm:px-6 pt-4 sm:pt-5 relative">
    <div class="max-w-[1360px] mx-auto pb-20 md:pb-6">
      <!-- 桌面端折叠题单后的悬浮恢复按钮（精准避开 AppShell 240px 侧边栏） -->
      <button
        v-if="!vm.isCaseSidebarOpen"
        type="button"
        @click="vm.toggleCaseSidebar?.()"
        class="hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-xl rc-card text-xs font-bold text-slate-700 dark:text-zinc-200 hover:text-indigo-600 dark:hover:text-indigo-400 fixed left-[256px] top-4 z-30 shadow-lg cursor-pointer transition border border-slate-200 dark:border-white/10"
      >
        <Menu class="w-4 h-4 text-indigo-500" />
        <span>展开案例题单</span>
      </button>

      <!-- 手机/平板端悬浮「案例题单」抽屉触发按钮 -->
      <button
        v-show="!vm.isMobileKeyboardOpen && !showCaseAiPanel"
        type="button"
        @click="vm.isCaseMobileDrawerOpen = true"
        class="lg:hidden fixed right-4 bottom-[calc(4.6rem+env(safe-area-inset-bottom,0px))] z-30 flex items-center gap-1.5 px-3 py-2 rounded-full bg-amber-600/95 text-white font-bold text-xs shadow-lg backdrop-blur-md border border-white/20 active:scale-95 transition cursor-pointer"
      >
        <FileText class="w-4 h-4" />
        <span>案例题单 ({{ cases.length }})</span>
      </button>

      <!-- 手机/平板端半透明毛玻璃题单抽屉 -->
      <Teleport to="body">
        <div
          v-if="vm.isCaseMobileDrawerOpen"
          class="lg:hidden fixed inset-0 z-[88] flex"
          role="dialog"
          aria-modal="true"
        >
          <div
            @click="vm.isCaseMobileDrawerOpen = false"
            class="fixed inset-0 bg-slate-950/60 dark:bg-black/75 backdrop-blur-xs transition-opacity"
          ></div>

          <aside
            class="case-mobile-drawer relative z-10 w-[85vw] max-w-[340px] h-[100dvh] shadow-2xl p-4 flex flex-col pt-[calc(1rem+env(safe-area-inset-top,0px))] pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))]"
          >
            <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/10 shrink-0">
              <div>
                <h2 class="text-sm font-bold text-slate-900 dark:text-zinc-100">下午案例真题库</h2>
                <p class="text-xs text-slate-500 dark:text-zinc-400">共 {{ cases.length }} 套 · 点击即刻作答</p>
              </div>
              <button
                type="button"
                @click="vm.isCaseMobileDrawerOpen = false"
                aria-label="关闭案例题单"
                class="p-1.5 text-slate-500 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white rounded-lg cursor-pointer"
              >
                <X class="w-4 h-4" />
              </button>
            </div>

            <!-- 快捷模考与 VRP 实操入口 -->
            <div class="grid grid-cols-2 gap-2 mt-3 shrink-0">
              <button
                type="button"
                @click="openPaperLobby(vm.selectedCaseYear)"
                class="text-xs px-2.5 py-2 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 active:scale-95 font-bold cursor-pointer text-center"
              >
                整套75分模考
              </button>
              <button
                type="button"
                @click="openVrpLab"
                class="text-xs px-2.5 py-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 active:scale-95 font-semibold cursor-pointer text-center"
              >
                VRP实操
              </button>
            </div>

            <!-- 按考期年份筛选 -->
            <div class="flex items-center gap-1 flex-wrap text-xs my-3 shrink-0">
              <button
                type="button"
                @click="vm.selectedCaseYear = ''"
                :class="
                  vm.selectedCaseYear === ''
                    ? 'bg-amber-600 text-white font-bold'
                    : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400'
                "
                class="px-2 py-0.5 rounded-md whitespace-nowrap cursor-pointer"
              >
                全部
              </button>
              <button
                v-for="yr in caseYears"
                :key="yr"
                type="button"
                @click="vm.selectedCaseYear = yr"
                :class="
                  vm.selectedCaseYear === yr
                    ? 'bg-amber-600 text-white font-bold'
                    : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-400'
                "
                class="px-2 py-0.5 rounded-md whitespace-nowrap cursor-pointer"
              >
                {{ yr }}
              </button>
            </div>

            <!-- 移动端题单列表 -->
            <div class="space-y-1.5 overflow-y-auto pr-1 flex-1 min-h-0">
              <div
                v-for="c in filteredCases"
                :key="c.id"
                @click="selectMobileCase(c.id)"
                :class="
                  vm.activeCaseId === c.id
                    ? 'bg-amber-50 dark:bg-amber-950/60 border-l-4 border-amber-500 text-amber-900 dark:text-amber-100 font-semibold'
                    : 'border-l-4 border-transparent text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800/60'
                "
                class="p-2.5 rounded-r-xl text-xs transition cursor-pointer space-y-1"
              >
                <div class="flex items-center justify-between text-xs">
                  <span class="font-mono text-amber-600 dark:text-amber-400 font-bold">
                    {{ c.year }} · 试题{{ c.paper_number }}
                  </span>
                  <span class="font-mono text-slate-400 dark:text-zinc-500">{{ c.total_score }}分</span>
                </div>
                <div class="text-xs leading-snug line-clamp-2">{{ c.title }}</div>
              </div>
            </div>
          </aside>
        </div>
      </Teleport>

      <!-- 主布局：PC 端左侧案例目录 + 右侧试卷工作台 -->
      <div class="flex flex-col lg:flex-row gap-3 lg:gap-2 items-start">
        <!-- PC 端左侧固定题单目录 -->
        <aside
          v-if="vm.isCaseSidebarOpen"
          :style="{ width: (vm.caseLeftWidth || 276) + 'px' }"
          class="hidden lg:flex shrink-0 rc-card p-4 space-y-3 lg:sticky lg:top-4 lg:h-[calc(100dvh-2rem)] flex-col overflow-hidden"
        >
          <div class="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200/80 dark:border-white/[0.08] shrink-0">
            <div class="flex items-center gap-2 min-w-0">
              <h2 class="text-sm font-bold text-slate-900 dark:text-zinc-100 truncate">下午案例题库</h2>
              <span class="text-[11px] font-mono px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-zinc-400 shrink-0">
                {{ cases.length }}套
              </span>
            </div>
            <button
              type="button"
              @click="vm.toggleCaseSidebar?.()"
              class="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-zinc-200 hover:bg-slate-100 dark:hover:bg-white/[0.06] rounded-lg cursor-pointer transition shrink-0"
              title="收起左侧题单，开启专注全屏答题"
            >
              <X class="w-4 h-4" />
            </button>
          </div>

          <div class="shrink-0">
            <select
              v-model="vm.selectedCaseYear"
              aria-label="按考期筛选案例"
              class="case-select w-full px-2.5 py-1.5 rounded-xl text-xs font-medium cursor-pointer"
            >
              <option value="">全部考期真题（{{ cases.length }} 套）</option>
              <option v-for="yr in caseYears" :key="yr" :value="yr">{{ yr }}</option>
            </select>
          </div>

          <div class="space-y-1.5 overflow-y-auto pr-1 flex-1 min-h-0">
            <div
              v-for="c in filteredCases"
              :key="c.id"
              @click="vm.selectCase?.(c.id)"
              :class="
                vm.activeCaseId === c.id
                  ? 'bg-indigo-600/12 border-indigo-500 text-indigo-700 dark:text-indigo-200 font-semibold'
                  : 'border-transparent text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-white/[0.04]'
              "
              class="p-2.5 rounded-xl border-l-4 transition cursor-pointer space-y-1"
            >
              <div class="flex items-center justify-between text-xs">
                <span class="font-mono text-amber-600 dark:text-amber-400 font-bold">
                  {{ c.year }} · 试题{{ c.paper_number }}
                </span>
                <span class="font-mono text-slate-400 dark:text-zinc-500">{{ c.total_score }}分</span>
              </div>
              <div class="text-xs leading-snug line-clamp-2">{{ c.title }}</div>
            </div>
          </div>

          <div class="pt-2.5 border-t border-slate-200/80 dark:border-white/[0.08] grid grid-cols-2 gap-2 shrink-0">
            <button
              type="button"
              @click="openPaperLobby(vm.selectedCaseYear)"
              class="px-2 py-1.5 rounded-xl bg-amber-500/12 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 text-[11.5px] font-semibold cursor-pointer transition text-center whitespace-nowrap"
              title="按考期整套 4 题 75 分限时模考"
            >
              整套75分模考
            </button>
            <button
              type="button"
              @click="openVrpLab"
              class="px-2 py-1.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20 text-[11.5px] font-semibold cursor-pointer transition text-center whitespace-nowrap"
            >
              VRP 实操
            </button>
          </div>
        </aside>

        <!-- 左栏拖拽分割线 -->
        <div
          v-if="vm.isCaseSidebarOpen"
          @pointerdown="vm.startSplitResize?.('caseLeft', $event)"
          @dblclick="vm.resetSplitWidth?.('caseLeft')"
          title="左右拖动调整题单宽度 · 双击还原默认"
          class="hidden lg:flex w-2.5 self-stretch items-center justify-center cursor-col-resize group select-none shrink-0 touch-none"
        >
          <div class="w-1 h-16 rounded-full bg-slate-300/60 dark:bg-white/10 group-hover:bg-amber-500 group-hover:h-28 transition-all"></div>
        </div>

        <!-- 右侧 Word 试卷流工作台 -->
        <div
          v-if="activeCase"
          class="flex-1 w-full min-w-0 rc-card p-4 sm:p-8 lg:p-10 space-y-6 sm:space-y-8"
        >
          <!-- 试卷抬头 -->
          <div class="pb-5 border-b border-slate-200 dark:border-white/[0.08] space-y-3">
            <div class="space-y-2">
              <div class="flex items-center gap-2 flex-wrap text-xs">
                <span class="px-2.5 py-0.5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-300 font-bold border border-amber-500/30">
                  {{ activeCase.year }} · 试题{{ activeCase.paper_number }}
                </span>
                <span class="px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300">
                  {{ activeCase.category }}
                </span>
                <span class="font-mono text-slate-400 dark:text-zinc-500">
                  满分 {{ activeCase.total_score }} 分 / 及格 {{ Math.round(activeCase.total_score * 0.6) }} 分
                </span>
              </div>
              <h1 class="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug tracking-tight break-words">
                {{ activeCase.title }}
              </h1>
            </div>

            <div class="flex items-center justify-between gap-2 flex-wrap pt-1">
              <div class="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  @click="triggerCaseAI('topo')"
                  :disabled="vm.isCaseAILoading"
                  class="px-3 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/18 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20 text-xs font-semibold flex items-center gap-1.5 transition shrink-0 cursor-pointer"
                >
                  <Map class="w-3.5 h-3.5" />
                  <span>AI 拓扑解构</span>
                </button>
                <button
                  type="button"
                  @click="triggerCaseAI('cli')"
                  :disabled="vm.isCaseAILoading"
                  class="px-3 py-1.5 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/18 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20 text-xs font-semibold flex items-center gap-1.5 transition shrink-0 cursor-pointer"
                >
                  <Terminal class="w-3.5 h-3.5" />
                  <span>华为 CLI 答疑</span>
                </button>
              </div>

              <div class="flex items-center gap-2 flex-wrap">
                <!-- 120 分钟限时倒计时 -->
                <div
                  class="flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-xs font-mono"
                  :class="
                    (vm.caseExamSeconds || 7200) < 900
                      ? 'bg-rose-500/15 border-rose-500/40 text-rose-500 animate-pulse'
                      : 'bg-slate-50 dark:bg-white/[0.04] border-slate-200 dark:border-white/10 text-slate-700 dark:text-zinc-200'
                  "
                >
                  <span class="inline-flex items-center gap-1">
                    <Timer class="w-3.5 h-3.5" />
                    {{ vm.formatExamTime?.(vm.caseExamSeconds) }}
                  </span>
                  <button
                    type="button"
                    @click="vm.toggleCaseTimer?.()"
                    class="px-2 py-0.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-sans font-semibold cursor-pointer transition"
                  >
                    {{ vm.isCaseTimerRunning ? '暂停' : '计时' }}
                  </button>
                  <button
                    v-if="(vm.caseExamSeconds || 7200) < 7200"
                    type="button"
                    @click="vm.resetCaseTimer?.()"
                    class="text-slate-400 hover:text-rose-500 cursor-pointer"
                    title="重置120分钟"
                  >
                    <RotateCcw class="w-3 h-3" />
                  </button>
                </div>

                <button
                  type="button"
                  @click="vm.toggleCaseSidebar?.()"
                  class="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/[0.06] text-xs text-slate-600 dark:text-zinc-300 font-medium cursor-pointer transition"
                >
                  <PanelLeft class="w-3.5 h-3.5" />
                  <span>{{ vm.isCaseSidebarOpen ? '专注答题' : '展开题单' }}</span>
                </button>
                <button
                  type="button"
                  @click="vm.resetCaseAnswers?.()"
                  class="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 hover:bg-rose-500/10 hover:border-rose-300 hover:text-rose-600 text-slate-600 dark:text-zinc-300 text-xs font-medium transition shrink-0 cursor-pointer"
                >
                  清空重练
                </button>
              </div>
            </div>
          </div>

          <!-- 复用双端统一 AI 讲解抽屉/面板 -->
          <AiExplainDrawer
            v-model:open="showCaseAiPanel"
            v-model="caseCustomQuestion"
            :title="caseAiTitle"
            :result="vm.caseAIResult || ''"
            :loading="!!vm.isCaseAILoading"
            :history-count="(vm.caseAIChatHistory || []).length"
            placeholder="针对本案例追问 AI（如：为什么这题的 OSPF 不能配在 Area 0？华为该配置命令有什么坑？）"
            loading-text="AI 正在深度解构案例拓扑、接口 IP 规划与华为 CLI 命令..."
            :render-fn="safeRenderMarkdown"
            @stop="vm.stopCaseAI?.()"
            @clear="handleCaseAiClear"
            @submit="handleCaseAiSubmit"
          />

          <!-- 一、试题背景与网络拓扑 -->
          <section class="space-y-4">
            <h2 class="text-base font-bold text-slate-900 dark:text-zinc-100 pl-3 border-l-4 border-indigo-500">
              一、试题背景与网络拓扑
            </h2>
            <div
              class="kb-prose dark:prose-invert !max-w-none w-full !p-0 leading-8 text-slate-700 dark:text-zinc-300 break-words"
              v-html="safeRenderMarkdown(activeCase.background)"
            ></div>

            <div v-if="activeCase.topology_text" class="pt-2 w-full">
              <div class="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                逻辑拓扑结构参考：
              </div>
              <pre
                class="obsidian-surface !rounded-2xl text-emerald-300 p-4 font-mono text-xs overflow-x-auto leading-relaxed select-all w-full max-w-full"
              >{{ activeCase.topology_text }}</pre>
            </div>
          </section>

          <!-- 吸顶可折叠题干/拓扑速查条 -->
          <div
            :class="vm.isZenMode ? 'top-2' : 'top-16 md:top-3'"
            class="sticky z-20 px-3.5 py-2 rounded-xl bg-slate-50/95 dark:bg-zinc-900/95 backdrop-blur-md border border-slate-200/85 dark:border-white/10 text-slate-700 dark:text-slate-200 shadow-sm"
          >
            <div class="flex items-center justify-between gap-2">
              <button
                type="button"
                @click="vm.showStickyCaseStem = !vm.showStickyCaseStem"
                class="flex-1 flex items-center gap-2 text-left text-xs font-bold cursor-pointer min-w-0"
              >
                <Pin class="w-3.5 h-3.5 shrink-0" />
                <span class="truncate">
                  {{ vm.showStickyCaseStem ? '收起试题背景与拓扑参数' : '吸顶速查：展开题干背景 / 拓扑图' }}
                </span>
                <span class="text-indigo-600 dark:text-indigo-300 shrink-0">
                  {{ vm.showStickyCaseStem ? '▴' : '▾' }}
                </span>
              </button>
            </div>
            <div
              v-if="vm.showStickyCaseStem"
              class="mt-2.5 pt-2.5 border-t border-slate-200 dark:border-white/10 max-h-[50dvh] overflow-y-auto space-y-3 text-xs"
            >
              <div
                class="kb-prose dark:prose-invert !max-w-none !p-0 !text-[0.84rem] leading-relaxed"
                v-html="safeRenderMarkdown(activeCase.background)"
              ></div>
              <pre
                v-if="activeCase.topology_text"
                class="obsidian-surface text-emerald-400 p-3 rounded-lg font-mono text-xs overflow-x-auto border border-slate-800 dark:border-white/10 leading-relaxed"
              >{{ activeCase.topology_text }}</pre>
            </div>
          </div>

          <!-- 二、分小题作答区 -->
          <section class="space-y-8 pt-2">
            <div
              v-for="subQ in activeCase.questions || []"
              :key="subQ.sub_index"
              class="pt-6 border-t border-slate-200 dark:border-white/[0.08] space-y-4"
            >
              <div class="flex items-center justify-between flex-wrap gap-2">
                <h3 class="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                  <span class="px-2.5 py-0.5 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 text-xs font-bold">
                    问题 {{ subQ.sub_index }}
                  </span>
                  <span class="break-words">{{ subQ.title }}</span>
                </h3>
                <div class="flex items-center gap-2 flex-wrap">
                  <span
                    v-if="vm.subQChecked?.[subQ.sub_index] && vm.subQCheckResults?.[subQ.sub_index]"
                    class="px-2 py-0.5 rounded-md text-xs font-mono font-bold"
                    :class="
                      vm.subQCheckResults[subQ.sub_index].earned_score ===
                      vm.subQCheckResults[subQ.sub_index].total_score
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                    "
                  >
                    得分 {{ vm.subQCheckResults[subQ.sub_index].earned_score }}/{{
                      vm.subQCheckResults[subQ.sub_index].total_score
                    }}
                  </span>
                  <button
                    v-if="vm.subQChecked?.[subQ.sub_index]"
                    type="button"
                    @click="vm.toggleSubQCheck?.(subQ.sub_index, true)"
                    :disabled="vm.subQChecking?.[subQ.sub_index]"
                    class="px-2.5 py-1 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-500/30 text-xs font-bold transition cursor-pointer disabled:opacity-50"
                  >
                    {{ vm.subQChecking?.[subQ.sub_index] ? '核对中...' : '↻ 重新核对' }}
                  </button>
                  <button
                    type="button"
                    @click="vm.toggleSubQCheck?.(subQ.sub_index)"
                    :disabled="vm.subQChecking?.[subQ.sub_index]"
                    class="px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-xs font-bold transition cursor-pointer disabled:opacity-50"
                  >
                    {{
                      vm.subQChecking?.[subQ.sub_index]
                        ? '判分中...'
                        : vm.subQChecked?.[subQ.sub_index]
                          ? '收起核对'
                          : '✓ 核对本小题'
                    }}
                  </button>
                  <span class="text-xs font-mono text-slate-400 dark:text-zinc-500">
                    本小题共 {{ subQuestionTotalScore(subQ) }} 分
                  </span>
                </div>
              </div>

              <!-- 题干与配置代码 -->
              <pre
                v-if="subQ.question"
                class="text-[13.5px] sm:text-[14px] text-slate-800 dark:text-zinc-200 leading-7 font-mono whitespace-pre-wrap break-words bg-slate-50 dark:bg-white/[0.03] p-4 sm:p-5 rounded-xl border border-slate-200/80 dark:border-white/[0.08] select-all overflow-x-auto"
              >{{ subQ.question }}</pre>

              <!-- 填空答题区 -->
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1">
                <div
                  v-for="b in subQ.blanks || []"
                  :key="b.index"
                  class="p-3.5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-slate-50/50 dark:bg-white/[0.02] space-y-2"
                >
                  <div class="flex items-center justify-between text-xs gap-2">
                    <label class="font-bold text-slate-800 dark:text-zinc-200 break-words">
                      空 ({{ b.index }})
                      <span v-if="b.prompt" class="font-normal text-slate-500 dark:text-zinc-400">
                        · {{ b.prompt }}
                      </span>
                    </label>
                    <span class="text-xs font-mono text-slate-400 shrink-0">{{ b.score }}分</span>
                  </div>
                  <input
                    v-model="vm.caseAnswers['q' + subQ.sub_index + '_b' + b.index]"
                    type="text"
                    autocomplete="off"
                    autocapitalize="none"
                    autocorrect="off"
                    spellcheck="false"
                    :placeholder="'输入空 (' + b.index + ') 答案...'"
                    class="w-full px-3.5 py-2.5 bg-white dark:bg-zinc-950 border border-slate-300 dark:border-white/10 rounded-lg font-mono text-base sm:text-sm text-slate-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                  />

                  <!-- 单空核对反馈 -->
                  <div
                    v-if="vm.subQChecked?.[subQ.sub_index]"
                    class="p-2.5 rounded-lg text-xs space-y-1.5 border"
                    :class="
                      vm.isSubQBlankCorrect?.(subQ.sub_index, b)
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                        : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
                    "
                  >
                    <div class="font-bold flex items-center justify-between gap-2">
                      <span class="break-words">
                        {{
                          vm.isSubQBlankCorrect?.(subQ.sub_index, b)
                            ? '匹配正确（与正式交卷同源判分）'
                            : '参考答案：' + (b.answers || []).join(' 或 ')
                        }}
                      </span>
                      <span class="font-mono shrink-0">
                        {{ vm.isSubQBlankCorrect?.(subQ.sub_index, b) ? '+' + b.score : '0' }}/{{ b.score }}分
                      </span>
                    </div>
                    <div v-if="b.explanation" class="opacity-90 leading-relaxed break-words">
                      {{ b.explanation }}
                    </div>

                    <!-- 中文简答 AI 采分点阅卷 -->
                    <div
                      v-if="vm.isChineseEssayBlank?.(b.answers)"
                      class="pt-1.5 border-t border-current/15 space-y-2"
                    >
                      <div class="flex items-center justify-between gap-2 flex-wrap">
                        <span class="text-xs opacity-80">中文简答题支持语义等价与按点给分：</span>
                        <button
                          type="button"
                          @click="
                            vm.gradeCaseEssayBlank?.(
                              activeCase.id,
                              subQ.sub_index,
                              b.index,
                              vm.caseAnswers['q' + subQ.sub_index + '_b' + b.index],
                              b.answers,
                              b.score
                            )
                          "
                          :disabled="vm.essayGrading?.['q' + subQ.sub_index + '_b' + b.index]"
                          class="px-2.5 py-1 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition cursor-pointer disabled:opacity-50"
                        >
                          {{
                            vm.essayGrading?.['q' + subQ.sub_index + '_b' + b.index]
                              ? 'AI 阅卷中...'
                              : 'AI 采分点阅卷（支持部分得分）'
                          }}
                        </button>
                      </div>

                      <div
                        v-if="vm.essayGradeResults?.['q' + subQ.sub_index + '_b' + b.index]"
                        class="p-2.5 rounded-lg bg-white/85 dark:bg-zinc-950/75 border border-indigo-500/30 text-slate-800 dark:text-zinc-200 space-y-1.5"
                      >
                        <div class="flex items-center justify-between gap-2 font-bold">
                          <span class="text-indigo-600 dark:text-indigo-300 inline-flex items-center gap-1">
                            <Medal class="w-3.5 h-3.5" />
                            采分点评分：{{ vm.essayGradeResults['q' + subQ.sub_index + '_b' + b.index].score }} /
                            {{ vm.essayGradeResults['q' + subQ.sub_index + '_b' + b.index].max_score }} 分
                          </span>
                          <span class="text-xs font-normal text-slate-400">
                            {{ vm.essayGradeResults['q' + subQ.sub_index + '_b' + b.index].engine }}
                          </span>
                        </div>
                        <div
                          v-if="vm.essayGradeResults['q' + subQ.sub_index + '_b' + b.index].matched_points?.length"
                          class="text-xs text-emerald-700 dark:text-emerald-400 flex items-start gap-1"
                        >
                          <CheckCircle2 class="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>
                            <strong>命中采分点：</strong>
                            {{ vm.essayGradeResults['q' + subQ.sub_index + '_b' + b.index].matched_points.join('；') }}
                          </span>
                        </div>
                        <div
                          v-if="vm.essayGradeResults['q' + subQ.sub_index + '_b' + b.index].missed_points?.length"
                          class="text-xs text-amber-700 dark:text-amber-400 flex items-start gap-1"
                        >
                          <AlertTriangle class="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>
                            <strong>遗漏采分词：</strong>
                            {{ vm.essayGradeResults['q' + subQ.sub_index + '_b' + b.index].missed_points.join('；') }}
                          </span>
                        </div>
                        <div class="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed flex items-start gap-1">
                          <MessageSquare class="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>
                            <strong>阅卷点评：</strong>
                            {{ vm.essayGradeResults['q' + subQ.sub_index + '_b' + b.index].feedback }}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- 本问破题思路 -->
              <div
                v-if="(vm.subQChecked?.[subQ.sub_index] || vm.caseResult) && subQ.explanation"
                class="p-4 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/35 border border-indigo-200/80 dark:border-indigo-500/30 text-sm text-slate-700 dark:text-zinc-200 leading-7 space-y-1"
              >
                <div class="text-xs font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                  <Compass class="w-3.5 h-3.5" />
                  <span>本问破题思路与答题策略</span>
                </div>
                <div class="whitespace-pre-line break-words">{{ subQ.explanation }}</div>
              </div>
            </div>
          </section>

          <!-- 提交按钮栏 -->
          <div class="pt-6 border-t border-slate-200 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p class="text-xs text-slate-500 dark:text-zinc-400">
              支持华为 CLI 缩写容错与中文简答题关键词语义判分，答错的空位会自动沉淀进错题本。
            </p>
            <button
              type="button"
              @click="vm.submitCase?.()"
              :disabled="vm.isSubmittingCase"
              class="px-7 py-3 bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-400 hover:to-blue-400 disabled:opacity-50 text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-500/25 transition shrink-0 cursor-pointer"
            >
              {{ vm.isSubmittingCase ? '机考评分中...' : '提交试卷自动评分 →' }}
            </button>
          </div>

          <!-- 评分诊断报告 -->
          <div v-if="vm.caseResult" class="pt-6 border-t border-slate-200 dark:border-white/[0.08] space-y-5">
            <div
              class="p-5 rounded-xl flex items-center justify-between gap-4 border"
              :class="
                vm.caseResult.pass_rate >= 60
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
              "
            >
              <div class="space-y-1">
                <div class="text-lg font-bold">
                  本次得分：{{ vm.caseResult.earned_score }} / {{ vm.caseResult.total_score }} 分（{{
                    Math.round(vm.caseResult.pass_rate)
                  }}%）
                </div>
                <p class="text-xs opacity-90">{{ vm.caseResult.overall_analysis }}</p>
              </div>
            </div>

            <div class="space-y-3">
              <div
                v-for="br in vm.caseResult.blank_details || []"
                :key="br.blank_key"
                class="p-4 rounded-xl border text-sm space-y-2.5"
                :class="
                  br.is_correct
                    ? 'bg-emerald-500/5 border-emerald-500/25'
                    : 'bg-rose-500/5 border-rose-500/25'
                "
              >
                <div class="font-bold flex items-center justify-between">
                  <span
                    :class="
                      br.is_correct
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    "
                  >
                    {{ br.is_correct ? '✓' : '✕' }} 空 ({{ br.blank_index }})：{{ br.score }} /
                    {{ br.max_score }} 分
                  </span>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-xs">
                  <div class="p-2 rounded bg-slate-100 dark:bg-white/[0.04] break-words">
                    <span class="text-slate-400">你的作答：</span>
                    <span
                      :class="br.is_correct ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'"
                      class="font-bold"
                    >
                      {{ br.user_answer || '(未填)' }}
                    </span>
                  </div>
                  <div class="p-2 rounded bg-slate-100 dark:bg-white/[0.04] break-words">
                    <span class="text-slate-400">参考答案：</span>
                    <span class="text-indigo-600 dark:text-indigo-400 font-bold">
                      {{ br.standard_ans ? br.standard_ans.join(' 或 ') : '' }}
                    </span>
                  </div>
                </div>
                <div class="text-sm text-slate-700 dark:text-zinc-200 leading-7 pt-1 break-words">
                  <strong>【解析】：</strong>{{ br.explanation }}
                </div>

                <div
                  v-if="vm.isChineseEssayBlank?.(br.standard_ans)"
                  class="pt-2 border-t border-slate-200/70 dark:border-white/[0.08] space-y-2"
                >
                  <div class="flex items-center justify-between gap-2 flex-wrap">
                    <span class="text-xs text-slate-500 dark:text-zinc-400">
                      主观中文简答可申请采分点细评（语义等价给部分分）：
                    </span>
                    <button
                      type="button"
                      @click="
                        vm.gradeCaseEssayBlank?.(
                          activeCase.id,
                          vm.getSubIndexFromBlankKey?.(br.blank_key),
                          br.blank_index,
                          br.user_answer,
                          br.standard_ans,
                          br.max_score
                        )
                      "
                      :disabled="vm.essayGrading?.[br.blank_key]"
                      class="px-2.5 py-1 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition cursor-pointer disabled:opacity-50"
                    >
                      {{ vm.essayGrading?.[br.blank_key] ? 'AI 阅卷中...' : 'AI 采分点阅卷（部分给分）' }}
                    </button>
                  </div>

                  <div
                    v-if="vm.essayGradeResults?.[br.blank_key]"
                    class="p-2.5 rounded-lg bg-white dark:bg-zinc-950/80 border border-indigo-500/30 text-slate-800 dark:text-zinc-200 space-y-1.5"
                  >
                    <div class="flex items-center justify-between gap-2 font-bold">
                      <span class="text-indigo-600 dark:text-indigo-300 inline-flex items-center gap-1">
                        <Medal class="w-3.5 h-3.5" />
                        采分点评分：{{ vm.essayGradeResults[br.blank_key].score }} /
                        {{ vm.essayGradeResults[br.blank_key].max_score }} 分
                      </span>
                      <span class="text-xs font-normal text-slate-400">
                        {{ vm.essayGradeResults[br.blank_key].engine }}
                      </span>
                    </div>
                    <div
                      v-if="vm.essayGradeResults[br.blank_key].matched_points?.length"
                      class="text-xs text-emerald-700 dark:text-emerald-400 flex items-start gap-1"
                    >
                      <CheckCircle2 class="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>
                        <strong>命中采分点：</strong>
                        {{ vm.essayGradeResults[br.blank_key].matched_points.join('；') }}
                      </span>
                    </div>
                    <div
                      v-if="vm.essayGradeResults[br.blank_key].missed_points?.length"
                      class="text-xs text-amber-700 dark:text-amber-400 flex items-start gap-1"
                    >
                      <AlertTriangle class="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>
                        <strong>遗漏采分词：</strong>
                        {{ vm.essayGradeResults[br.blank_key].missed_points.join('；') }}
                      </span>
                    </div>
                    <div class="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed flex items-start gap-1">
                      <MessageSquare class="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>
                        <strong>阅卷点评：</strong>
                        {{ vm.essayGradeResults[br.blank_key].feedback }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 暂无案例提示 -->
        <div
          v-else
          class="flex-1 w-full rc-card p-10 text-center text-slate-500 dark:text-slate-400"
        >
          正在加载下午案例真题库...
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.case-select {
  background: rgba(248, 250, 252, 0.9);
  border: 1px solid rgba(148, 163, 184, 0.35);
  color: #334155;
}

.case-select:focus {
  outline: none;
  box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.35);
}

.case-mobile-drawer {
  background: rgba(255, 255, 255, 0.96);
  border-right: 1px solid rgba(15, 23, 42, 0.1);
  backdrop-filter: blur(20px);
}
</style>

<style>
html.dark .case-select {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.12);
  color: #e4e4e7;
}

html.dark .case-mobile-drawer {
  background: rgba(15, 23, 42, 0.96);
  border-right-color: rgba(255, 255, 255, 0.1);
}
</style>
