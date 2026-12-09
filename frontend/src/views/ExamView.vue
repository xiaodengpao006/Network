<script setup lang="ts">
import { computed } from 'vue';
import {
  AlertTriangle,
  RefreshCw,
  FileText,
  Flame,
  BookOpen,
  BookMarked,
  Timer,
  User,
  CheckCircle2,
  Trophy,
  CircleX,
  ArrowRight,
  Search,
  CircleDot,
  ClipboardList,
  Sparkles,
  Compass,
} from 'lucide-vue-next';

const props = defineProps<{
  vm: Record<string, any>;
}>();

const examState = computed<Record<string, any>>(() => props.vm.examState || {});
const paperExamState = computed<Record<string, any>>(() => props.vm.paperExamState || {});
const officialSubmitConfirm = computed<Record<string, any>>(
  () => props.vm.officialSubmitConfirm || {}
);
const examQuestions = computed<any[]>(() => props.vm.examQuestions || []);
const currentExamQuestion = computed<any>(() => props.vm.currentExamQuestion || {});
const examResult = computed<Record<string, any>>(() => props.vm.examResult || {});
const paperExamResult = computed<Record<string, any> | null>(
  () => props.vm.paperExamResult || null
);
const activePaperCase = computed<any>(() => props.vm.activePaperCase || null);

const isLobby = computed(
  () =>
    !examState.value.isStarted &&
    !examState.value.isSubmitted &&
    !paperExamState.value.isStarted &&
    !paperExamState.value.isSubmitted
);

const morningProgressPct = computed(() =>
  examQuestions.value.length
    ? Math.round(((props.vm.examAnsweredCount || 0) / examQuestions.value.length) * 100)
    : 0
);

const paperProgressPct = computed(() =>
  props.vm.paperExamTotalBlanks
    ? Math.round(((props.vm.paperExamFilledCount || 0) / props.vm.paperExamTotalBlanks) * 100)
    : 0
);

const isMorningSubmitLocked = computed(
  () =>
    !!props.vm.isEnforce90MinLimit &&
    Number(examState.value.elapsedSeconds || 0) < Number(examState.value.minAdvanceSeconds || 0)
);

const lockMinutesLeft = computed(() =>
  Math.ceil(
    (Number(examState.value.minAdvanceSeconds || 0) - Number(examState.value.elapsedSeconds || 0)) /
      60
  )
);

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function safeRenderStem(md: string): string {
  if (typeof props.vm.renderStemMarkdown === 'function') {
    return props.vm.renderStemMarkdown(md || '');
  }
  return md || '';
}

function safeRenderMarkdown(md: string): string {
  if (typeof props.vm.renderMarkdown === 'function') {
    return props.vm.renderMarkdown(md || '');
  }
  return md || '';
}

function safeFormatOption(text: string): string {
  if (typeof props.vm.formatOptionHtml === 'function') {
    return props.vm.formatOptionHtml(text || '');
  }
  return text || '';
}

function safeCleanExplanation(q: any): string {
  if (typeof props.vm.cleanExplanation === 'function') {
    return props.vm.cleanExplanation(q?.explanation, q);
  }
  return q?.explanation || '';
}

function isPaperSubQComplete(c: any, sq: any): boolean {
  const blanks: any[] = sq?.blanks || [];
  if (blanks.length === 0) return false;
  return blanks.every(
    (b) => String(props.vm.getPaperBlankAnswer?.(c.id, sq.sub_index, b.index) || '').trim() !== ''
  );
}

function subQScore(sq: any): number {
  return (sq?.blanks || []).reduce((sum: number, b: any) => sum + Number(b?.score || 0), 0);
}

function findPaperCaseQuestionsWithExplanation(caseId: string | number): any[] {
  const cases: any[] = paperExamState.value.cases || [];
  const found = cases.find((x) => x.id === caseId);
  if (!found || !found.questions) return [];
  return found.questions.filter((x: any) => !!x.explanation);
}

function onPaperBlankInput(caseId: string | number, subIndex: number, blankIndex: number, e: Event) {
  const val = (e.target as HTMLInputElement)?.value ?? '';
  props.vm.setPaperBlankAnswer?.(caseId, subIndex, blankIndex, val);
}

function selectPaperCaseIdx(idx: number) {
  if (props.vm.paperExamState) {
    props.vm.paperExamState.activeIdx = idx;
  }
  props.vm.scrollToTop?.();
}

function stepPaperCase(delta: number) {
  const cur = Number(paperExamState.value.activeIdx || 0);
  const max = Math.max(0, (paperExamState.value.cases || []).length - 1);
  selectPaperCaseIdx(Math.min(max, Math.max(0, cur + delta)));
}
</script>

<template>
  <div class="exam-view w-full px-3 sm:px-6 pt-4 sm:pt-5">
    <div class="max-w-[1260px] mx-auto space-y-6 pb-20 md:pb-8">
      <!-- ==================== 官方软考机考 30 秒交卷确认弹窗 ==================== -->
      <Teleport to="body">
        <div
          v-if="officialSubmitConfirm.show"
          class="fixed inset-0 z-[100] bg-slate-900/65 backdrop-blur-[2px] flex items-center justify-center p-3 sm:p-4"
        >
          <div class="w-full max-w-3xl max-h-[90dvh] overflow-y-auto bg-white dark:bg-[#161B28] rounded-xl border border-[#B8D4F0] dark:border-slate-700 shadow-2xl">
            <div class="bg-gradient-to-r from-[#0D7BE5] to-[#1078E0] text-white px-5 py-3 flex items-center justify-between sticky top-0 z-10">
              <span class="font-extrabold text-sm sm:text-base tracking-wide">
                交卷确认 · {{ officialSubmitConfirm.kind === 'paper' ? '科目二（应用技术）' : '科目一（综合知识）' }}
              </span>
              <button
                type="button"
                @click="vm.cancelOfficialSubmitConfirm?.()"
                class="text-white/80 hover:text-white text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div class="bg-[#FFFCE6] dark:bg-amber-950/50 border-b border-[#F3E19D] dark:border-amber-700/50 px-5 py-2.5 text-xs text-amber-900 dark:text-amber-200 font-semibold flex items-center gap-2">
              <AlertTriangle class="w-4 h-4 text-[#EA6A15] shrink-0" />
              <span>请仔细核对您的答题情况，确认无误后点击“确认正常并交卷”。30 秒倒计时结束后系统将自动为您提交试卷。</span>
            </div>

            <div class="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
              <div class="md:col-span-7 space-y-2.5">
                <div class="text-xs font-extrabold text-slate-700 dark:text-slate-200">答题卡状态核对</div>
                <div
                  v-if="officialSubmitConfirm.kind === 'morning'"
                  class="grid grid-cols-10 gap-1 max-h-[260px] overflow-y-auto rc-scroll p-2 bg-[#F8FAFC] dark:bg-slate-900/70 rounded border border-slate-200 dark:border-slate-700"
                >
                  <div
                    v-for="(q, idx) in examQuestions"
                    :key="q.id"
                    :class="
                      vm.examDisplayAnswers?.[q.id]
                        ? 'bg-[#1D8A43] text-white border-[#1D8A43]'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600'
                    "
                    class="h-7 rounded-xs border text-[11px] font-mono font-bold flex items-center justify-center relative"
                  >
                    {{ pad2(idx + 1) }}
                    <span
                      v-if="vm.examFlaggedMap?.[q.id]"
                      class="absolute top-0 right-0 w-0 h-0 border-t-[7px] border-t-[#EA6A15] border-l-[7px] border-l-transparent"
                    ></span>
                  </div>
                </div>
                <div
                  v-else
                  class="space-y-2 max-h-[260px] overflow-y-auto rc-scroll p-2 bg-[#F8FAFC] dark:bg-slate-900/70 rounded border border-slate-200 dark:border-slate-700"
                >
                  <div
                    v-for="c in paperExamState.cases || []"
                    :key="c.id"
                    class="p-2.5 bg-white dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2 text-xs"
                  >
                    <span class="font-bold text-slate-800 dark:text-slate-100 truncate">
                      试题 {{ c.paper_number }} · {{ c.title }}
                    </span>
                    <span
                      :class="
                        vm.getPaperCaseFilledCount?.(c) >= vm.getPaperCaseTotalBlanks?.(c) &&
                        vm.getPaperCaseTotalBlanks?.(c) > 0
                          ? 'bg-[#1D8A43] text-white'
                          : vm.getPaperCaseFilledCount?.(c) > 0
                            ? 'bg-[#1976D2] text-white'
                            : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                      "
                      class="px-2 py-0.5 rounded font-mono font-bold shrink-0"
                    >
                      {{ vm.getPaperCaseFilledCount?.(c) }}/{{ vm.getPaperCaseTotalBlanks?.(c) }} 空
                    </span>
                  </div>
                </div>
              </div>

              <div class="md:col-span-5 bg-[#DCEAF8] dark:bg-[#1A2639] rounded-lg p-4 border border-[#B8D4F0] dark:border-sky-800/60 space-y-3">
                <div class="text-sm font-extrabold text-[#0A4D94] dark:text-sky-300">作答统计</div>
                <div v-if="officialSubmitConfirm.kind === 'morning'" class="space-y-1.5 text-xs text-slate-800 dark:text-slate-200 font-medium">
                  <div class="flex justify-between">
                    <span>总题数：</span>
                    <span class="font-mono font-bold text-slate-900 dark:text-white">{{ examQuestions.length }} 题</span>
                  </div>
                  <div class="flex justify-between">
                    <span>已作答：</span>
                    <span class="font-mono font-bold text-[#1D8A43] dark:text-emerald-400">{{ vm.examAnsweredCount || 0 }} 题</span>
                  </div>
                  <div class="flex justify-between">
                    <span>未作答：</span>
                    <span class="font-mono font-bold text-[#EA6A15] dark:text-orange-400">
                      {{ examQuestions.length - (vm.examAnsweredCount || 0) }} 题
                    </span>
                  </div>
                  <div class="flex justify-between">
                    <span>标记复查：</span>
                    <span class="font-mono font-bold text-amber-700 dark:text-amber-300">{{ vm.examFlaggedCount || 0 }} 题</span>
                  </div>
                </div>
                <div v-else class="space-y-1.5 text-xs text-slate-800 dark:text-slate-200 font-medium">
                  <div class="flex justify-between">
                    <span>大题总数：</span>
                    <span class="font-mono font-bold text-slate-900 dark:text-white">{{ (paperExamState.cases || []).length }} 题</span>
                  </div>
                  <div class="flex justify-between">
                    <span>填空总数：</span>
                    <span class="font-mono font-bold text-slate-900 dark:text-white">{{ vm.paperExamTotalBlanks || 0 }} 空</span>
                  </div>
                  <div class="flex justify-between">
                    <span>已填答案：</span>
                    <span class="font-mono font-bold text-[#1D8A43] dark:text-emerald-400">{{ vm.paperExamFilledCount || 0 }} 空</span>
                  </div>
                  <div class="flex justify-between">
                    <span>未填答案：</span>
                    <span class="font-mono font-bold text-[#EA6A15] dark:text-orange-400">
                      {{ (vm.paperExamTotalBlanks || 0) - (vm.paperExamFilledCount || 0) }} 空
                    </span>
                  </div>
                </div>

                <div class="p-2.5 rounded bg-white dark:bg-slate-900 border border-[#B8D4F0] dark:border-slate-700 text-center">
                  <div class="text-xs font-bold text-[#EA6A15] dark:text-orange-400">
                    自动提交中，浏览时间剩余
                    <span class="font-mono text-base font-black">{{ officialSubmitConfirm.secondsLeft }}</span> 秒
                  </div>
                </div>

                <div class="flex flex-col gap-2 pt-1">
                  <button
                    type="button"
                    @click="vm.confirmOfficialSubmitNow?.()"
                    class="w-full py-2 bg-[#1677D2] hover:bg-[#1262B0] text-white rounded font-extrabold text-xs sm:text-sm shadow cursor-pointer transition"
                  >
                    确认正常并交卷
                  </button>
                  <button
                    type="button"
                    @click="vm.cancelOfficialSubmitConfirm?.()"
                    class="w-full py-2 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600 rounded font-bold text-xs sm:text-sm cursor-pointer transition"
                  >
                    返回继续作答
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Teleport>

      <!-- ==================== 1. 考前准备大厅 ==================== -->
      <div
        v-if="isLobby"
        class="rc-card p-5 sm:p-8 text-center max-w-3xl mx-auto space-y-6"
      >
        <!-- 防刷新断点恢复横幅 -->
        <div
          v-if="vm.savedExamDraftInfo"
          class="p-4 rounded-xl bg-amber-500/15 border border-amber-500/40 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div class="text-xs space-y-0.5">
            <div class="font-black text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
              <RefreshCw class="w-3.5 h-3.5 shrink-0" />
              <span>检测到未完成的机考断点（{{ vm.savedExamDraftInfo.label }}）</span>
            </div>
            <div class="text-slate-600 dark:text-zinc-300">
              已答 {{ vm.savedExamDraftInfo.answered }} · 剩余时间
              {{ vm.formatExamTime?.(vm.savedExamDraftInfo.remainingSeconds) }} · 可直接恢复继续作答
            </div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button
              type="button"
              @click="vm.resumeSavedExamSession?.()"
              class="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold cursor-pointer"
            >
              继续上次考试 →
            </button>
            <button
              type="button"
              @click="vm.discardSavedExamSession?.()"
              class="px-3.5 py-1.5 rounded-lg bg-slate-200 dark:bg-white/10 text-slate-600 dark:text-zinc-300 text-xs font-bold cursor-pointer"
            >
              放弃重开
            </button>
          </div>
        </div>

        <div class="w-14 h-14 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/25 rounded-2xl flex items-center justify-center mx-auto">
          <FileText class="w-7 h-7" />
        </div>

        <div>
          <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 font-bold text-xs border border-indigo-500/30 mb-2">
            2026 全国软考官方 240 分钟机考连考全真仿真
          </div>
          <h2 class="text-xl font-black text-slate-900 dark:text-white">
            软考网络工程师 · 上下午连考机考考场
          </h2>
          <p class="text-xs text-slate-500 dark:text-zinc-400 mt-2 leading-relaxed">
            严格还原机考连考规则：<strong>科目一（75题·120分钟）满 90 分钟可提前交卷，省下最多 30 分钟自动结转累加至科目二（4道案例大题·75分）</strong>。
            两科须同次均 ≥ 45 分方为合格；第 71~75 题采用<strong>整篇真题英文完形原子抽题</strong>；内置疑难标旗、防刷新恢复与纯白草稿纸。
          </p>
        </div>

        <!-- 三种机考模式选择器 -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
          <button
            type="button"
            @click="vm.examLaunchMode = 'linked'"
            :class="
              vm.examLaunchMode === 'linked'
                ? 'border-purple-500 bg-purple-500/10 ring-2 ring-purple-500/40'
                : 'border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/[0.04]'
            "
            class="p-4 rounded-xl border transition cursor-pointer space-y-1"
          >
            <div class="text-xs font-black text-purple-600 dark:text-purple-300 inline-flex items-center gap-1">
              <Flame class="w-3.5 h-3.5" />
              <span>240 分钟双科连考</span>
            </div>
            <div class="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
              上午75题 → 自动结转省余时间 → 下午4题75分 → 出双科拿证成绩单
            </div>
          </button>

          <button
            type="button"
            @click="vm.examLaunchMode = 'morning'"
            :class="
              vm.examLaunchMode === 'morning'
                ? 'border-indigo-500 bg-indigo-500/10 ring-2 ring-indigo-500/40'
                : 'border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/[0.04]'
            "
            class="p-4 rounded-xl border transition cursor-pointer space-y-1"
          >
            <div class="text-xs font-black text-indigo-600 dark:text-indigo-300 inline-flex items-center gap-1">
              <BookOpen class="w-3.5 h-3.5" />
              <span>仅考科目一（上午）</span>
            </div>
            <div class="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
              75 题考纲分层仿真卷 · 120 分钟 · 45 分及格 · 交卷逐题复盘
            </div>
          </button>

          <button
            type="button"
            @click="vm.examLaunchMode = 'afternoon'"
            :class="
              vm.examLaunchMode === 'afternoon'
                ? 'border-amber-500 bg-amber-500/10 ring-2 ring-amber-500/40'
                : 'border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/[0.04]'
            "
            class="p-4 rounded-xl border transition cursor-pointer space-y-1"
          >
            <div class="text-xs font-black text-amber-600 dark:text-amber-300 inline-flex items-center gap-1">
              <BookMarked class="w-3.5 h-3.5" />
              <span>仅考科目二（下午整套）</span>
            </div>
            <div class="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
              完整 4 道大题（75 分制）· 120 分钟 · 45 分及格 · 攻克挂科重灾区
            </div>
          </button>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
          <div v-if="vm.examLaunchMode !== 'afternoon'" class="space-y-1.5">
            <label class="block text-xs font-bold text-slate-600 dark:text-zinc-300">科目一模考科目：</label>
            <select
              v-model="vm.selectedExamSubject"
              class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-900 text-xs font-bold text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option v-for="sub in vm.examSubjectOptions || []" :key="sub.name" :value="sub.name">
                {{ sub.display_name || sub.name }}
              </option>
            </select>
          </div>
          <div
            v-if="vm.examLaunchMode !== 'morning'"
            class="space-y-1.5"
            :class="vm.examLaunchMode === 'afternoon' ? 'sm:col-span-2' : ''"
          >
            <label class="block text-xs font-bold text-slate-600 dark:text-zinc-300">
              科目二下午 4 题 75 分套卷（2023~2026 真题）：
            </label>
            <select
              v-model="vm.selectedAfternoonYear"
              class="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-900 text-xs font-bold text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="">随机抽取 1 套完整 75 分下午真题卷</option>
              <option v-for="p in vm.afternoonPaperSets || []" :key="p.year" :value="p.year">
                {{ p.year }} · 4道大题（满分 {{ p.total_score }} 分）
              </option>
            </select>
          </div>
        </div>

        <!-- 考纪开关 -->
        <div
          v-if="vm.examLaunchMode !== 'afternoon'"
          class="flex items-center justify-between gap-3 p-3.5 bg-slate-50 dark:bg-zinc-800/60 rounded-xl border border-slate-200 dark:border-zinc-700 text-left text-xs"
        >
          <div>
            <div class="font-bold text-slate-800 dark:text-zinc-100 flex items-center gap-1.5">
              <Timer class="w-3.5 h-3.5 text-purple-500 shrink-0" />
              <span>严格遵循 90 分钟禁交卷纪律</span>
            </div>
            <div class="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
              模拟官方真实考场硬性规则（平时练习或快速验证连考流程时可取消勾选）
            </div>
          </div>
          <input
            v-model="vm.isEnforce90MinLimit"
            type="checkbox"
            class="w-4 h-4 text-purple-600 rounded cursor-pointer shrink-0"
          />
        </div>

        <button
          type="button"
          @click="vm.launchSelectedExamMode?.()"
          class="w-full py-3.5 sm:py-4 text-white rounded-xl font-black text-sm sm:text-base shadow-lg transition transform hover:-translate-y-0.5 cursor-pointer"
          :class="
            vm.examLaunchMode === 'afternoon'
              ? 'bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 shadow-amber-600/30'
              : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 shadow-purple-600/30'
          "
        >
          {{
            vm.examLaunchMode === 'linked'
              ? '进入 240 分钟双科连考考场（从科目一开始）'
              : vm.examLaunchMode === 'afternoon'
                ? '进入科目二整套 4 题 75 分考场（开始 120 分钟计时）'
                : '进入科目一全真考场（开始 120 分钟计时）'
          }}
        </button>
      </div>

      <!-- ==================== 2. 科目一全真机考界面 ==================== -->
      <div
        v-else-if="examState.isStarted && !examState.isSubmitted"
        class="rounded-xl border border-[#B8D0B0] dark:border-slate-700/80 shadow-lg bg-[#EBF4E3] dark:bg-[#131823]"
      >
        <div class="bg-gradient-to-r from-[#0D7BE5] to-[#1078E0] text-white px-4 py-2.5 flex items-center justify-between flex-wrap gap-3 lg:sticky lg:top-0 z-30 rounded-t-xl shadow-sm">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-9 h-9 rounded-full bg-white/20 border border-white/40 flex items-center justify-center shrink-0">
              <User class="w-5 h-5 text-white" />
            </div>
            <div class="leading-tight min-w-0">
              <div class="text-xs font-bold truncate">{{ vm.currentUsername || '考生' }}</div>
              <div class="text-[11px] text-white/85 font-mono">准考证：RK2027-001</div>
            </div>
          </div>

          <div class="text-center hidden md:block">
            <div class="text-[11px] text-white/85 tracking-wide">计算机技术与软件专业技术资格（水平）考试</div>
            <div class="text-sm font-extrabold tracking-wide">
              {{ examState.isLinkedMode ? '网络工程师 · 综合知识（240分钟连考）' : '网络工程师 · 基础知识（科目一）' }}
            </div>
          </div>

          <div class="flex items-center gap-2 sm:gap-3 flex-wrap">
            <span class="hidden sm:inline-block text-xs bg-white/15 px-2.5 py-1 rounded border border-white/25 font-mono">
              机位号：001
            </span>
            <div class="px-3 py-1 rounded bg-[#084B94]/80 border border-white/25 font-mono text-sm sm:text-base font-extrabold text-[#FFE57F] tabular-nums">
              剩余时间：{{ vm.formatOfficialHMS?.(examState.remainingSeconds) }}
            </div>
            <button
              type="button"
              @click="vm.openOfficialSubmitConfirm?.('morning')"
              :disabled="examState.isSubmitting"
              :class="
                isMorningSubmitLocked
                  ? 'bg-slate-700 hover:bg-slate-600 text-slate-100 border border-white/30'
                  : 'bg-[#EA6A15] hover:bg-[#D95D0B] text-white shadow-sm'
              "
              class="px-4 py-1.5 rounded text-xs sm:text-sm font-extrabold transition cursor-pointer disabled:opacity-50"
            >
              <span v-if="examState.isSubmitting">提交中...</span>
              <span v-else-if="isMorningSubmitLocked">交卷锁 ({{ lockMinutesLeft }}m)</span>
              <span v-else>交卷</span>
            </button>
          </div>
        </div>

        <div v-if="examQuestions.length > 0" class="p-2.5 sm:p-3.5 flex flex-col lg:flex-row gap-3 items-start">
          <!-- 左侧 5 列题号导航 -->
          <aside
            v-if="!vm.isExamNavCollapsed"
            class="w-full lg:w-[272px] shrink-0 bg-white dark:bg-[#1A202E] rounded-lg border border-[#C6DEC0] dark:border-slate-700/80 shadow-xs p-3 flex flex-col gap-2.5 lg:sticky lg:top-[66px]"
          >
            <div class="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
              <div class="flex items-center gap-1.5">
                <span class="w-2 h-4 rounded-xs bg-[#0D7BE5] inline-block"></span>
                <span class="font-extrabold text-sm text-slate-800 dark:text-slate-100">答题卡</span>
                <span class="text-xs font-mono text-slate-500 dark:text-slate-400">
                  ({{ vm.examAnsweredCount || 0 }}/{{ examQuestions.length }})
                </span>
              </div>
              <button
                type="button"
                @click="vm.isExamNavCollapsed = true"
                title="收起左侧答题卡"
                class="px-2 py-0.5 text-xs text-slate-500 dark:text-slate-400 hover:text-[#0D7BE5] hover:bg-slate-100 dark:hover:bg-slate-800 rounded cursor-pointer"
              >
                收起 ◀
              </button>
            </div>

            <div class="space-y-1">
              <div class="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                <span>作答进度</span>
                <span class="font-mono text-[#1CA54C] dark:text-emerald-400">{{ morningProgressPct }}%</span>
              </div>
              <div class="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div class="h-full bg-[#1CA54C] transition-all duration-300" :style="{ width: morningProgressPct + '%' }"></div>
              </div>
            </div>

            <div class="grid grid-cols-10 lg:grid-cols-5 gap-1.5 max-h-[50vh] overflow-y-auto rc-scroll pr-1">
              <button
                v-for="(q, idx) in examQuestions"
                :key="q.id"
                type="button"
                @click="vm.examCurrentIndex = idx"
                :class="vm.officialExamSheetBtnClass?.(q.id, idx)"
                class="h-8 rounded-xs text-xs font-mono font-bold transition flex items-center justify-center relative cursor-pointer"
              >
                {{ pad2(idx + 1) }}
                <span
                  v-if="vm.examFlaggedMap?.[q.id]"
                  class="absolute top-0 right-0 w-0 h-0 border-t-[9px] border-t-[#EA6A15] border-l-[9px] border-l-transparent"
                ></span>
              </button>
            </div>

            <div class="pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300 flex-wrap gap-1.5">
              <span class="flex items-center gap-1">
                <span class="w-3 h-3 rounded-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 inline-block"></span>未答
              </span>
              <span class="flex items-center gap-1">
                <span class="w-3 h-3 rounded-xs bg-[#1D8A43] inline-block"></span>已答
              </span>
              <span class="flex items-center gap-1">
                <span class="w-3 h-3 rounded-xs bg-white dark:bg-slate-800 border-2 border-[#EA6A15] inline-block"></span>当前
              </span>
              <span class="flex items-center gap-1 text-[#EA6A15] font-bold">▲标记</span>
            </div>

            <button
              v-if="(vm.examFlaggedCount || 0) > 0"
              type="button"
              @click="vm.jumpToNextFlaggedExamQ?.()"
              class="w-full py-1.5 rounded bg-[#FFF4E5] dark:bg-amber-950/50 hover:bg-[#FFE8CC] dark:hover:bg-amber-900/50 text-[#C2510A] dark:text-amber-300 border border-[#F5B971] dark:border-amber-700/60 text-xs font-bold transition cursor-pointer"
            >
              跳至下一标记题 ({{ vm.examFlaggedCount }}) →
            </button>
          </aside>

          <!-- 右侧白色试卷主区 -->
          <div class="flex-1 w-full min-w-0 bg-white dark:bg-[#1A202E] rounded-lg border border-[#C6DEC0] dark:border-slate-700/80 shadow-xs overflow-hidden flex flex-col">
            <div
              v-if="vm.showExamInstructionStrip"
              class="bg-[#EAF5E4] dark:bg-emerald-950/40 border-b border-[#D2E6C8] dark:border-emerald-800/50 px-4 py-2 flex items-center justify-between gap-2 text-xs text-[#2B5B2E] dark:text-emerald-200"
            >
              <span>答题说明：本科目共 {{ examQuestions.length }} 道单项选择题，每题 1 分，满分 75 分。点击选项直接保存，可点击“标记”待复查。</span>
              <button
                type="button"
                @click="vm.showExamInstructionStrip = false"
                class="text-[#2B5B2E]/70 dark:text-emerald-300/80 hover:text-[#2B5B2E] dark:hover:text-emerald-100 font-bold shrink-0 cursor-pointer"
              >
                收起 ✕
              </button>
            </div>

            <div class="bg-[#EEF5FC] dark:bg-[#1C283B] border-b border-[#D4E4F4] dark:border-slate-700 px-4 py-2.5 flex items-center justify-between flex-wrap gap-2">
              <div class="flex items-center gap-2 flex-wrap">
                <button
                  v-if="vm.isExamNavCollapsed"
                  type="button"
                  @click="vm.isExamNavCollapsed = false"
                  class="px-2.5 py-1 bg-white dark:bg-slate-800 border border-[#B8D4F0] dark:border-slate-600 text-[#0D7BE5] dark:text-sky-300 rounded text-xs font-bold hover:bg-[#F5FAFF] dark:hover:bg-slate-700 cursor-pointer"
                >
                  展开答题卡 ▶
                </button>
                <span class="px-2.5 py-0.5 bg-[#0D7BE5] text-white rounded text-xs font-mono font-extrabold">
                  {{ pad2((vm.examCurrentIndex || 0) + 1) }}
                </span>
                <span class="text-sm font-bold text-slate-800 dark:text-slate-100">
                  第 {{ (vm.examCurrentIndex || 0) + 1 }} / {{ examQuestions.length }} 题
                </span>
                <span class="px-2 py-0.5 bg-white dark:bg-slate-800 border border-[#D4E4F4] dark:border-slate-600 text-slate-600 dark:text-slate-300 rounded text-xs font-medium">
                  {{ currentExamQuestion.domain }}
                </span>
              </div>
              <div class="flex items-center gap-2">
                <button
                  v-if="!vm.showExamInstructionStrip"
                  type="button"
                  @click="vm.showExamInstructionStrip = true"
                  class="text-xs text-[#0D7BE5] dark:text-sky-400 hover:underline cursor-pointer"
                >
                  说明
                </button>
                <button
                  type="button"
                  @click="vm.toggleExamFlag?.(currentExamQuestion.id)"
                  :class="
                    vm.examFlaggedMap?.[currentExamQuestion.id]
                      ? 'bg-[#EA6A15] text-white border-[#EA6A15]'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-[#CBD5E1] dark:border-slate-600 hover:border-[#EA6A15] hover:text-[#EA6A15]'
                  "
                  class="px-3 py-1 rounded border text-xs font-bold transition cursor-pointer"
                >
                  {{ vm.examFlaggedMap?.[currentExamQuestion.id] ? '★ 已标记' : '☆ 标记' }}
                </button>
              </div>
            </div>

            <!-- 考场手算草稿纸 -->
            <div
              v-if="vm.showExamDraftPad"
              class="bg-[#FFFCE6] dark:bg-amber-950/40 border-b border-[#F3E19D] dark:border-amber-700/50 p-3.5 space-y-2"
            >
              <div class="flex items-center justify-between text-xs gap-2">
                <span class="font-bold text-amber-800 dark:text-amber-300">
                  考场演算草稿纸（适合手算 8421 / 子网步长 / IP分片 / PERT）
                </span>
                <div class="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    @click="vm.examDraftPadText = ''"
                    class="text-slate-600 dark:text-slate-300 hover:text-rose-600 cursor-pointer"
                  >
                    清空草稿
                  </button>
                  <button
                    type="button"
                    @click="vm.showExamDraftPad = false"
                    class="text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    收起 ✕
                  </button>
                </div>
              </div>
              <textarea
                v-model="vm.examDraftPadText"
                rows="4"
                placeholder="例如：/21 => 256-248=8，第3字节 128~135，广播 135.255，最大主机 135.254..."
                class="w-full p-2.5 rounded border border-[#E5D38E] dark:border-amber-700/50 bg-white dark:bg-slate-900 font-mono text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0D7BE5]"
              ></textarea>
            </div>

            <div class="p-4 sm:p-7 space-y-5 flex-1" :style="{ fontSize: (15 * (vm.examFontZoom || 100)) / 100 + 'px' }">
              <div
                class="font-semibold text-slate-900 dark:text-slate-100 prose dark:prose-invert max-w-none leading-relaxed break-words"
                v-html="safeRenderStem(currentExamQuestion.title)"
              ></div>

              <div class="space-y-2.5">
                <div
                  v-for="opt in vm.currentExamDisplayOptions || []"
                  :key="opt.displayKey"
                  @click="vm.selectExamOption?.(opt.displayKey)"
                  :class="
                    vm.examDisplayAnswers?.[currentExamQuestion.id] === opt.displayKey
                      ? 'border-[#0D7BE5] bg-[#EEF6FF] dark:bg-sky-950/50 text-[#0A4D94] dark:text-sky-200 font-semibold'
                      : 'border-slate-200 dark:border-slate-700 hover:border-[#60A5FA] hover:bg-slate-50 dark:hover:bg-slate-800/70 text-slate-800 dark:text-slate-200 bg-white dark:bg-[#1E2536]'
                  "
                  class="px-4 py-3 rounded-md border transition cursor-pointer flex items-center justify-between gap-3"
                >
                  <div class="flex items-start gap-3 min-w-0">
                    <span
                      class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono font-bold shrink-0 mt-0.5"
                      :class="
                        vm.examDisplayAnswers?.[currentExamQuestion.id] === opt.displayKey
                          ? 'bg-[#0D7BE5] text-white border border-[#0D7BE5]'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-400 dark:border-slate-500'
                      "
                    >
                      {{ opt.displayKey }}
                    </span>
                    <span class="leading-relaxed break-words min-w-0" v-html="safeFormatOption(opt.text)"></span>
                  </div>
                  <span
                    v-if="vm.examDisplayAnswers?.[currentExamQuestion.id] === opt.displayKey"
                    class="text-xs text-[#0D7BE5] dark:text-sky-300 font-bold shrink-0"
                  >
                    已选
                  </span>
                </div>
              </div>
            </div>

            <div class="bg-[#F4F7FA] dark:bg-[#151B27] border-t border-[#E2E8F0] dark:border-slate-700 px-4 py-3 flex items-center justify-between flex-wrap gap-2">
              <div class="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  @click="vm.examCurrentIndex = Math.max(0, (vm.examCurrentIndex || 0) - 1)"
                  :disabled="(vm.examCurrentIndex || 0) === 0"
                  class="px-4 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
                >
                  上一题
                </button>
                <button
                  type="button"
                  @click="vm.examCurrentIndex = Math.min(examQuestions.length - 1, (vm.examCurrentIndex || 0) + 1)"
                  :disabled="(vm.examCurrentIndex || 0) >= examQuestions.length - 1"
                  class="px-5 py-1.5 bg-[#1677D2] hover:bg-[#1262B0] text-white rounded text-xs sm:text-sm font-bold transition disabled:opacity-40 cursor-pointer"
                >
                  下一题
                </button>
                <button
                  type="button"
                  @click="vm.toggleExamFlag?.(currentExamQuestion.id)"
                  :class="
                    vm.examFlaggedMap?.[currentExamQuestion.id]
                      ? 'bg-[#FFF4E5] dark:bg-amber-950/60 text-[#C2510A] dark:text-amber-300 border-[#F5B971] dark:border-amber-700/60'
                      : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700'
                  "
                  class="px-3.5 py-1.5 rounded border text-xs font-semibold transition cursor-pointer"
                >
                  {{ vm.examFlaggedMap?.[currentExamQuestion.id] ? '★ 取消标记' : '☆ 标记' }}
                </button>
              </div>

              <div class="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  @click="vm.showExamDraftPad = !vm.showExamDraftPad"
                  :class="
                    vm.showExamDraftPad
                      ? 'bg-[#FFFCE6] dark:bg-amber-950/60 border-[#E5D38E] dark:border-amber-700 text-amber-900 dark:text-amber-200 font-bold'
                      : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                  "
                  class="px-3 py-1.5 rounded border text-xs font-semibold transition cursor-pointer"
                >
                  草稿纸
                </button>
                <div class="inline-flex items-center bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded overflow-hidden text-xs">
                  <button
                    type="button"
                    @click="vm.examFontZoom = Math.max(85, (vm.examFontZoom || 100) - 10)"
                    title="缩小字号"
                    class="px-2.5 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold cursor-pointer"
                  >
                    ⊖ 缩小
                  </button>
                  <span class="px-2 py-1.5 border-x border-slate-200 dark:border-slate-600 font-mono text-slate-600 dark:text-slate-300">
                    {{ vm.examFontZoom || 100 }}%
                  </span>
                  <button
                    type="button"
                    @click="vm.examFontZoom = Math.min(140, (vm.examFontZoom || 100) + 10)"
                    title="放大字号"
                    class="px-2.5 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold cursor-pointer"
                  >
                    ⊕ 放大
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ==================== 3. 科目一交卷报告与复盘 ==================== -->
      <div
        v-else-if="examState.isSubmitted && !paperExamState.isStarted && !paperExamState.isSubmitted"
        class="space-y-6"
      >
        <div class="rounded-2xl overflow-hidden border border-[#B8D4F0] shadow-md bg-white dark:bg-[#161B28]">
          <div class="bg-gradient-to-b from-[#0D7BE5] to-[#1078E0] text-white px-6 py-7 text-center rounded-b-[2rem] shadow-xs space-y-2">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-xs font-semibold">
              <CheckCircle2 class="w-4 h-4 text-[#FFE57F]" />
              <span>科目一已成功提交 · 机位号 001</span>
            </div>
            <h2 class="text-2xl sm:text-3xl font-black tracking-wide">交卷成功！请您不要关机！</h2>
            <p class="text-xs sm:text-sm text-white/90 max-w-2xl mx-auto">
              {{
                vm.selectedExamSubject === '软考网络工程师'
                  ? '本场为 240 分钟双科连考，您可点击下方“继续作答下一科”直接进入科目二（应用技术），也可先查看下方科目一成绩与逐题复盘。'
                  : '您的答卷已安全上传并完成自动阅卷，请核对下方成绩报告与错题复盘。'
              }}
            </p>
            <div class="pt-3 flex items-center justify-center flex-wrap gap-3">
              <button
                v-if="vm.selectedExamSubject === '软考网络工程师'"
                type="button"
                @click="vm.startAfternoonPaperExam?.(vm.selectedAfternoonYear, vm.examCarryoverSeconds, examResult.score)"
                class="px-6 py-2.5 bg-[#1677D2] hover:bg-[#0D5DB0] text-white border border-white/40 rounded-lg text-sm font-extrabold shadow cursor-pointer transition"
              >
                继续作答下一科（+{{ Math.floor((vm.examCarryoverSeconds || 0) / 60) }}m 结转）→
              </button>
              <button
                type="button"
                @click="vm.resetExamToLobby?.()"
                class="px-5 py-2.5 bg-[#EA6A15] hover:bg-[#D95D0B] text-white rounded-lg text-sm font-extrabold shadow cursor-pointer transition"
              >
                交卷离场（返回大厅）
              </button>
            </div>
          </div>
        </div>

        <div class="rc-card p-6 sm:p-8 text-center space-y-6">
          <div
            :class="
              examResult.is_pass
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                : 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30'
            "
            class="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto shadow-md"
          >
            <Trophy v-if="examResult.is_pass" class="w-8 h-8" />
            <Flame v-else class="w-8 h-8" />
          </div>

          <div>
            <div
              :class="examResult.is_pass ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'"
              class="text-3xl font-black font-mono"
            >
              {{ examResult.score }}
              <span class="text-base font-normal text-slate-500 dark:text-zinc-400">/ {{ examResult.total }} 分</span>
            </div>
            <div class="text-base font-extrabold text-slate-800 dark:text-zinc-100 mt-1">
              {{
                examResult.is_pass
                  ? '恭喜！科目一达到及格线（≥45分）'
                  : '科目一尚未达标（标准 45 分及格线），请务必下方逐题复盘！'
              }}
            </div>
            <div class="text-xs text-slate-500 dark:text-zinc-400 mt-1.5 flex items-center justify-center flex-wrap gap-2">
              <span class="inline-flex items-center gap-1">
                <Timer class="w-3.5 h-3.5" />
                用时 {{ Math.floor((examResult.duration_seconds || 0) / 60) }} 分
                {{ (examResult.duration_seconds || 0) % 60 }} 秒
              </span>
              <span>·</span>
              <span class="text-emerald-600 dark:text-emerald-400 font-bold inline-flex items-center gap-1">
                <CheckCircle2 class="w-3.5 h-3.5" /> 做对 {{ examResult.correct_count }} 题
              </span>
              <span>·</span>
              <span class="text-rose-600 dark:text-rose-400 font-bold inline-flex items-center gap-1">
                <CircleX class="w-3.5 h-3.5" /> 错误/未答 {{ examResult.wrong_count }} 题
              </span>
              <span
                v-if="(examResult.unanswered_count || 0) > 0"
                class="px-2 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 font-bold"
              >
                含未作答 {{ examResult.unanswered_count }} 题
              </span>
            </div>
          </div>

          <div
            v-if="vm.selectedExamSubject === '软考网络工程师'"
            class="max-w-xl mx-auto p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-200 space-y-1"
          >
            <div class="font-bold flex items-center justify-center gap-1.5">
              <Timer class="w-3.5 h-3.5" /> 240 分钟机考连考·时间结转计算
            </div>
            <div>
              上午提前交卷省余时间已按官方上限（最多 30 分钟）自动结转：
              <strong class="font-mono text-amber-600 dark:text-amber-300">
                +{{ Math.floor((vm.examCarryoverSeconds || 0) / 60) }} 分
                {{ (vm.examCarryoverSeconds || 0) % 60 }} 秒
              </strong>，
              切入科目二整套 4 题卷可用总时长
              <strong class="font-mono">{{ Math.floor((7200 + (vm.examCarryoverSeconds || 0)) / 60) }} 分钟</strong>！
            </div>
          </div>

          <div class="max-w-md mx-auto h-64">
            <canvas id="examRadarChart"></canvas>
          </div>

          <div class="flex justify-center flex-wrap gap-3">
            <button
              v-if="vm.selectedExamSubject === '软考网络工程师'"
              type="button"
              @click="vm.startAfternoonPaperExam?.(vm.selectedAfternoonYear, vm.examCarryoverSeconds, examResult.score)"
              class="px-6 py-2.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer inline-flex items-center gap-1.5"
            >
              <ArrowRight class="w-3.5 h-3.5" />
              <span>
                连考切入科目二：整套 4 题 75 分仿真卷 (+{{ Math.floor((vm.examCarryoverSeconds || 0) / 60) }}m结转)
              </span>
            </button>
            <button
              type="button"
              @click="vm.resetExamToLobby?.()"
              class="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold transition shadow cursor-pointer"
            >
              返回考场大厅
            </button>
            <button
              type="button"
              @click="vm.startWrongPractice?.('wrong')"
              class="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition shadow cursor-pointer inline-flex items-center gap-1.5"
            >
              <Flame class="w-3.5 h-3.5" />
              <span>立即重练本卷错题</span>
            </button>
          </div>
        </div>

        <!-- 逐题深度复盘 -->
        <div v-if="examResult.review_items?.length > 0" class="rc-card p-5 sm:p-6 space-y-5">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-white/10">
            <div>
              <h3 class="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Search class="w-4 h-4 text-indigo-500" />
                <span>科目一逐题深度复盘</span>
              </h3>
              <p class="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                对照“你的选择”与“标准答案”，每一道错题与未答题均已自动归入错题本并排入艾宾浩斯复习
              </p>
            </div>
            <div class="flex items-center gap-1.5 flex-wrap text-xs">
              <button
                type="button"
                @click="vm.examReviewFilter = 'wrong'"
                :class="
                  vm.examReviewFilter === 'wrong'
                    ? 'bg-rose-600 text-white font-bold shadow-xs'
                    : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300'
                "
                class="px-3 py-1.5 rounded-lg transition cursor-pointer inline-flex items-center gap-1"
              >
                <CircleX class="w-3.5 h-3.5" />
                <span>仅看错题/未答 ({{ examResult.wrong_count }})</span>
              </button>
              <button
                v-if="(examResult.unanswered_count || 0) > 0"
                type="button"
                @click="vm.examReviewFilter = 'unanswered'"
                :class="
                  vm.examReviewFilter === 'unanswered'
                    ? 'bg-amber-600 text-white font-bold shadow-xs'
                    : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300'
                "
                class="px-3 py-1.5 rounded-lg transition cursor-pointer inline-flex items-center gap-1"
              >
                <CircleDot class="w-3.5 h-3.5" />
                <span>仅看未作答 ({{ examResult.unanswered_count }})</span>
              </button>
              <button
                type="button"
                @click="vm.examReviewFilter = 'all'"
                :class="
                  vm.examReviewFilter === 'all'
                    ? 'bg-indigo-600 text-white font-bold shadow-xs'
                    : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300'
                "
                class="px-3 py-1.5 rounded-lg transition cursor-pointer inline-flex items-center gap-1"
              >
                <ClipboardList class="w-3.5 h-3.5" />
                <span>查看全卷 ({{ examResult.review_items.length }})</span>
              </button>
            </div>
          </div>

          <div
            v-if="(vm.filteredExamReviews || []).length === 0"
            class="py-10 text-center text-sm text-emerald-600 dark:text-emerald-400 font-bold inline-flex items-center justify-center gap-1.5 w-full"
          >
            <Sparkles class="w-4 h-4" />
            <span>当前筛选下没有错题，全卷表现非常扎实！可切换「查看全卷」回看全部解析。</span>
          </div>

          <div v-else class="space-y-4">
            <div
              v-for="item in vm.filteredExamReviews || []"
              :key="item.question.id"
              class="p-4 sm:p-5 rounded-2xl border space-y-3"
              :class="
                item.is_correct
                  ? 'border-emerald-500/25 bg-emerald-500/[0.03]'
                  : !item.is_answered
                    ? 'border-amber-500/30 bg-amber-500/[0.04]'
                    : 'border-rose-500/30 bg-rose-500/[0.04]'
              "
            >
              <div class="flex items-center justify-between flex-wrap gap-2">
                <div class="flex items-center gap-2 flex-wrap text-xs">
                  <span class="px-2 py-0.5 rounded-md bg-slate-200/80 dark:bg-white/10 text-slate-800 dark:text-zinc-200 font-mono font-bold">
                    第 {{ item.index }} 题
                  </span>
                  <span class="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 font-bold">
                    {{ item.question.domain }}
                  </span>
                  <span v-if="item.is_correct" class="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold inline-flex items-center gap-1">
                    <CheckCircle2 class="w-3.5 h-3.5" /> 答对 (+1分)
                  </span>
                  <span v-else-if="!item.is_answered" class="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 font-bold inline-flex items-center gap-1">
                    <CircleDot class="w-3.5 h-3.5" /> 未作答 (0分)
                  </span>
                  <span v-else class="px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-600 dark:text-rose-400 font-bold inline-flex items-center gap-1">
                    <CircleX class="w-3.5 h-3.5" /> 答错 (0分)
                  </span>
                </div>
                <div class="text-xs font-mono">
                  <span class="text-slate-500 dark:text-zinc-400">你的作答：</span>
                  <strong :class="item.is_correct ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'">
                    {{ item.is_answered ? vm.getExamDisplayKey?.(item.question, item.user_answer) : '未作答' }}
                  </strong>
                  <span class="mx-2 text-slate-400">|</span>
                  <span class="text-slate-500 dark:text-zinc-400">正确答案：</span>
                  <strong class="text-emerald-600 dark:text-emerald-400">
                    {{ item.question._displayCorrectAnswer || item.question.answer }}
                  </strong>
                </div>
              </div>

              <div
                class="text-sm font-bold text-slate-900 dark:text-zinc-100 leading-relaxed prose dark:prose-invert max-w-none break-words"
                v-html="safeRenderStem(item.question.title)"
              ></div>

              <div v-if="item.question._displayOptions?.length" class="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                <div
                  v-for="opt in item.question._displayOptions"
                  :key="opt.displayKey"
                  class="px-3 py-2 rounded-xl border flex items-start gap-2"
                  :class="
                    opt.displayKey === item.question._displayCorrectAnswer
                      ? 'border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200 font-bold'
                      : item.is_answered && opt.displayKey === vm.getExamDisplayKey?.(item.question, item.user_answer)
                        ? 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300 font-bold'
                        : 'border-slate-200/70 dark:border-white/[0.08] text-slate-600 dark:text-zinc-400'
                  "
                >
                  <span class="font-mono font-bold shrink-0">{{ opt.displayKey }}.</span>
                  <span class="leading-relaxed break-words" v-html="safeFormatOption(opt.text)"></span>
                </div>
              </div>

              <div class="p-4 rounded-xl bg-white/80 dark:bg-zinc-950/60 border border-slate-200/70 dark:border-white/[0.08] text-sm space-y-1.5">
                <div class="font-bold text-indigo-600 dark:text-indigo-400 inline-flex items-center gap-1">
                  <BookOpen class="w-3.5 h-3.5" />
                  <span>官方考点解析</span>
                </div>
                <div
                  class="text-slate-700 dark:text-zinc-200 leading-7 prose dark:prose-invert max-w-none break-words"
                  v-html="safeRenderStem(safeCleanExplanation(item.question))"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ==================== 4. 科目二整套 4 题机考界面 ==================== -->
      <div
        v-else-if="paperExamState.isStarted && !paperExamState.isSubmitted"
        class="rounded-xl border border-[#B8D0B0] dark:border-slate-700/80 shadow-lg bg-[#EBF4E3] dark:bg-[#131823]"
      >
        <div class="bg-gradient-to-r from-[#0D7BE5] to-[#1078E0] text-white px-4 py-2.5 flex items-center justify-between flex-wrap gap-3 lg:sticky lg:top-0 z-30 rounded-t-xl shadow-sm">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-9 h-9 rounded-full bg-white/20 border border-white/40 flex items-center justify-center shrink-0">
              <User class="w-5 h-5 text-white" />
            </div>
            <div class="leading-tight min-w-0">
              <div class="text-xs font-bold truncate">{{ vm.currentUsername || '考生' }}</div>
              <div class="text-[11px] text-white/85 font-mono">准考证：RK2027-001</div>
            </div>
          </div>

          <div class="text-center hidden md:block">
            <div class="text-[11px] text-white/85 tracking-wide">
              计算机技术与软件专业技术资格（水平）考试
              <span
                v-if="(paperExamState.carryoverSeconds || 0) > 0"
                class="ml-1 px-1.5 py-0.5 rounded bg-white/20 text-[#FFE57F] font-mono"
              >
                +{{ Math.floor(paperExamState.carryoverSeconds / 60) }}m结转
              </span>
            </div>
            <div class="text-sm font-extrabold tracking-wide">
              {{
                (paperExamState.morningScore ?? -1) >= 0
                  ? '240m 连考 · 网络工程师 · 应用技术'
                  : '网络工程师 · 应用技术（科目二 · ' + paperExamState.year + '）'
              }}
            </div>
          </div>

          <div class="flex items-center gap-2 sm:gap-3 flex-wrap">
            <span class="hidden sm:inline-block text-xs bg-white/15 px-2.5 py-1 rounded border border-white/25 font-mono">
              机位号：001
            </span>
            <div class="px-3 py-1 rounded bg-[#084B94]/80 border border-white/25 font-mono text-sm sm:text-base font-extrabold text-[#FFE57F] tabular-nums">
              剩余时间：{{ vm.formatOfficialHMS?.(paperExamState.remainingSeconds) }}
            </div>
            <button
              type="button"
              @click="vm.openOfficialSubmitConfirm?.('paper')"
              :disabled="paperExamState.isSubmitting"
              class="px-4 py-1.5 bg-[#EA6A15] hover:bg-[#D95D0B] disabled:opacity-50 text-white rounded text-xs sm:text-sm font-extrabold shadow-sm transition cursor-pointer"
            >
              {{ paperExamState.isSubmitting ? '阅卷中...' : '交卷' }}
            </button>
          </div>
        </div>

        <div class="p-2.5 sm:p-3.5 flex flex-col lg:flex-row gap-3 items-start">
          <aside
            v-if="!vm.isExamNavCollapsed"
            class="w-full lg:w-[272px] shrink-0 bg-white dark:bg-[#1A202E] rounded-lg border border-[#C6DEC0] dark:border-slate-700/80 shadow-xs p-3 flex flex-col gap-2.5 lg:sticky lg:top-[66px]"
          >
            <div class="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-700">
              <div class="flex items-center gap-1.5">
                <span class="w-2 h-4 rounded-xs bg-[#0D7BE5] inline-block"></span>
                <span class="font-extrabold text-sm text-slate-800 dark:text-slate-100">案例答题卡</span>
                <span class="text-xs font-mono text-slate-500 dark:text-slate-400">
                  ({{ vm.paperExamFilledCount || 0 }}/{{ vm.paperExamTotalBlanks || 0 }})
                </span>
              </div>
              <button
                type="button"
                @click="vm.isExamNavCollapsed = true"
                title="收起左侧答题卡"
                class="px-2 py-0.5 text-xs text-slate-500 dark:text-slate-400 hover:text-[#0D7BE5] hover:bg-slate-100 dark:hover:bg-slate-800 rounded cursor-pointer"
              >
                收起 ◀
              </button>
            </div>

            <div class="space-y-1">
              <div class="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                <span>填空进度</span>
                <span class="font-mono text-[#1CA54C] dark:text-emerald-400">{{ paperProgressPct }}%</span>
              </div>
              <div class="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <div class="h-full bg-[#1CA54C] transition-all duration-300" :style="{ width: paperProgressPct + '%' }"></div>
              </div>
            </div>

            <div class="space-y-2">
              <button
                v-for="(c, cIdx) in paperExamState.cases || []"
                :key="c.id"
                type="button"
                @click="selectPaperCaseIdx(cIdx)"
                :class="[
                  vm.getPaperCaseFilledCount?.(c) >= vm.getPaperCaseTotalBlanks?.(c) &&
                  vm.getPaperCaseTotalBlanks?.(c) > 0
                    ? 'bg-[#1D8A43] text-white'
                    : vm.getPaperCaseFilledCount?.(c) > 0
                      ? 'bg-[#1976D2] text-white'
                      : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700',
                  paperExamState.activeIdx === cIdx
                    ? 'border-2 border-[#EA6A15] shadow-xs'
                    : 'border border-slate-300 dark:border-slate-600',
                ]"
                class="w-full p-2.5 rounded text-left transition cursor-pointer space-y-1.5"
              >
                <div class="flex items-center justify-between text-xs font-mono">
                  <span class="font-extrabold">试题 {{ c.paper_number }} ({{ c.total_score }}分)</span>
                  <span class="font-bold">
                    {{ vm.getPaperCaseFilledCount?.(c) }}/{{ vm.getPaperCaseTotalBlanks?.(c) }}
                  </span>
                </div>
                <div class="text-[11px] line-clamp-1 opacity-90">{{ c.title }}</div>
                <div class="flex items-center gap-1.5 flex-wrap pt-0.5">
                  <span
                    v-for="sq in c.questions || []"
                    :key="sq.sub_index"
                    class="inline-flex items-center gap-0.5 text-[10px] font-mono opacity-95"
                  >
                    <span>{{ isPaperSubQComplete(c, sq) ? '●' : '○' }}</span>
                    <span>Q{{ sq.sub_index }}</span>
                  </span>
                </div>
              </button>
            </div>

            <div class="pt-2 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-300 flex-wrap gap-1">
              <span class="flex items-center gap-1">
                <span class="w-3 h-3 rounded-xs bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 inline-block"></span>未答
              </span>
              <span class="flex items-center gap-1">
                <span class="w-3 h-3 rounded-xs bg-[#1976D2] inline-block"></span>部分
              </span>
              <span class="flex items-center gap-1">
                <span class="w-3 h-3 rounded-xs bg-[#1D8A43] inline-block"></span>已答
              </span>
              <span class="flex items-center gap-1">
                <span class="w-3 h-3 rounded-xs bg-white dark:bg-slate-800 border-2 border-[#EA6A15] inline-block"></span>当前
              </span>
            </div>
          </aside>

          <!-- 右侧分栏作答区 -->
          <div
            v-if="activePaperCase"
            class="flex-1 w-full min-w-0 bg-white dark:bg-[#1A202E] rounded-lg border border-[#C6DEC0] dark:border-slate-700/80 shadow-xs overflow-hidden flex flex-col"
          >
            <div class="bg-[#EEF5FC] dark:bg-[#1C283B] border-b border-[#D4E4F4] dark:border-slate-700 px-4 py-2.5 flex items-center justify-between flex-wrap gap-2">
              <div class="flex items-center gap-2 flex-wrap min-w-0">
                <button
                  v-if="vm.isExamNavCollapsed"
                  type="button"
                  @click="vm.isExamNavCollapsed = false"
                  class="px-2.5 py-1 bg-white dark:bg-slate-800 border border-[#B8D4F0] dark:border-slate-600 text-[#0D7BE5] dark:text-sky-300 rounded text-xs font-bold hover:bg-[#F5FAFF] dark:hover:bg-slate-700 cursor-pointer"
                >
                  展开答题卡 ▶
                </button>
                <span class="px-2.5 py-0.5 bg-[#0D7BE5] text-white rounded text-xs font-extrabold">
                  {{ activePaperCase.year }} · 试题 {{ activePaperCase.paper_number }}
                </span>
                <span class="text-sm font-extrabold text-slate-900 dark:text-slate-100 truncate">
                  {{ activePaperCase.title }}
                </span>
                <span class="px-2 py-0.5 bg-white dark:bg-slate-800 border border-[#D4E4F4] dark:border-slate-600 text-slate-600 dark:text-slate-300 rounded text-xs font-mono">
                  满分 {{ activePaperCase.total_score }} 分
                </span>
              </div>

              <div class="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  @click="vm.showExamDraftPad = !vm.showExamDraftPad"
                  :class="
                    vm.showExamDraftPad
                      ? 'bg-[#FFFCE6] dark:bg-amber-950/60 border-[#E5D38E] dark:border-amber-700 text-amber-900 dark:text-amber-200 font-bold'
                      : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700'
                  "
                  class="px-2.5 py-1 rounded border text-xs font-semibold transition cursor-pointer"
                >
                  草稿纸
                </button>
                <div class="inline-flex items-center bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded overflow-hidden text-xs">
                  <button
                    type="button"
                    @click="vm.examFontZoom = Math.max(85, (vm.examFontZoom || 100) - 10)"
                    title="缩小字号"
                    class="px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold cursor-pointer"
                  >
                    ⊖ 缩小
                  </button>
                  <span class="px-1.5 py-1 border-x border-slate-200 dark:border-slate-600 font-mono text-slate-600 dark:text-slate-300">
                    {{ vm.examFontZoom || 100 }}%
                  </span>
                  <button
                    type="button"
                    @click="vm.examFontZoom = Math.min(140, (vm.examFontZoom || 100) + 10)"
                    title="放大字号"
                    class="px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold cursor-pointer"
                  >
                    ⊕ 放大
                  </button>
                </div>
              </div>
            </div>

            <div
              v-if="vm.showExamDraftPad"
              class="bg-[#FFFCE6] dark:bg-amber-950/40 border-b border-[#F3E19D] dark:border-amber-700/50 p-3.5 space-y-2"
            >
              <div class="flex items-center justify-between text-xs gap-2">
                <span class="font-bold text-amber-800 dark:text-amber-300">
                  科目二案例演算草稿纸（可记录 VLSM 网段表、VLAN 规划、端口对应关系）
                </span>
                <button
                  type="button"
                  @click="vm.showExamDraftPad = false"
                  class="text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer shrink-0"
                >
                  收起 ✕
                </button>
              </div>
              <textarea
                v-model="vm.examDraftPadText"
                rows="4"
                placeholder="在这里梳理拓扑接口、子网划分草稿、OSPF 反掩码..."
                class="w-full p-2.5 rounded border border-[#E5D38E] dark:border-amber-700/50 bg-white dark:bg-slate-900 font-mono text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0D7BE5]"
              ></textarea>
            </div>

            <div
              class="max-h-[42dvh] overflow-y-auto rc-scroll p-4 sm:p-5 border-b-2 border-[#CBD5E1] dark:border-slate-700 bg-white dark:bg-[#1A202E] space-y-4"
              :style="{ fontSize: (14 * (vm.examFontZoom || 100)) / 100 + 'px' }"
            >
              <div
                class="kb-prose dark:prose-invert !max-w-none !p-0 leading-7 text-slate-800 dark:text-slate-200 break-words"
                v-html="safeRenderMarkdown(activePaperCase.background)"
              ></div>
              <pre
                v-if="activePaperCase.topology_text"
                class="obsidian-surface text-emerald-400 p-4 rounded-lg font-mono text-xs overflow-x-auto border border-slate-700 leading-relaxed max-w-full"
              >{{ activePaperCase.topology_text }}</pre>
            </div>

            <div class="divide-y divide-slate-200 dark:divide-slate-700">
              <div
                v-for="subQ in activePaperCase.questions || []"
                :key="subQ.sub_index"
                class="grid grid-cols-1 lg:grid-cols-12"
              >
                <div
                  class="lg:col-span-6 p-4 bg-[#FAFCFF] dark:bg-[#151B27] lg:border-r border-slate-200 dark:border-slate-700 space-y-2.5"
                  :style="{ fontSize: (14 * (vm.examFontZoom || 100)) / 100 + 'px' }"
                >
                  <div class="flex items-center justify-between gap-2">
                    <h4 class="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 flex-wrap">
                      <span class="px-2 py-0.5 rounded bg-[#0D7BE5] text-white text-xs font-bold shrink-0">
                        问题 {{ subQ.sub_index }}
                      </span>
                      <span class="break-words">{{ subQ.title }}</span>
                    </h4>
                    <span class="text-xs font-mono text-slate-500 dark:text-slate-400 shrink-0">
                      {{ subQScore(subQ) }} 分
                    </span>
                  </div>
                  <pre
                    v-if="subQ.question"
                    class="text-[13px] text-slate-800 dark:text-slate-200 leading-6 font-mono whitespace-pre-wrap break-words bg-white dark:bg-[#1E2536] p-3 rounded border border-slate-200 dark:border-slate-700 overflow-x-auto"
                  >{{ subQ.question }}</pre>
                </div>

                <div class="lg:col-span-6 p-4 bg-white dark:bg-[#1A202E] space-y-2.5">
                  <div
                    v-for="b in subQ.blanks || []"
                    :key="b.index"
                    class="p-2.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 space-y-1.5"
                  >
                    <div class="flex items-center justify-between text-xs gap-2">
                      <label class="font-bold text-slate-800 dark:text-slate-100 break-words">
                        空 ({{ b.index }})
                        <span v-if="b.prompt" class="font-normal text-slate-500 dark:text-slate-400">
                          · {{ b.prompt }}
                        </span>
                      </label>
                      <span class="font-mono text-slate-500 dark:text-slate-400 shrink-0">{{ b.score }}分</span>
                    </div>
                    <input
                      :value="vm.getPaperBlankAnswer?.(activePaperCase.id, subQ.sub_index, b.index)"
                      @input="onPaperBlankInput(activePaperCase.id, subQ.sub_index, b.index, $event)"
                      type="text"
                      autocomplete="off"
                      autocapitalize="none"
                      autocorrect="off"
                      spellcheck="false"
                      :placeholder="'输入空 (' + b.index + ') 答案...'"
                      class="w-full px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded font-mono text-base sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#0D7BE5]"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div class="bg-[#F4F7FA] dark:bg-[#151B27] border-t border-[#E2E8F0] dark:border-slate-700 px-4 py-3 flex items-center justify-between flex-wrap gap-2">
              <button
                type="button"
                @click="stepPaperCase(-1)"
                :disabled="(paperExamState.activeIdx || 0) === 0"
                class="px-4 py-1.5 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 rounded text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 cursor-pointer"
              >
                上一道大题
              </button>
              <div class="flex items-center gap-2">
                <button
                  v-if="(paperExamState.activeIdx || 0) < (paperExamState.cases || []).length - 1"
                  type="button"
                  @click="stepPaperCase(1)"
                  class="px-5 py-1.5 bg-[#1677D2] hover:bg-[#1262B0] text-white rounded text-xs sm:text-sm font-bold cursor-pointer"
                >
                  下一道大题
                </button>
                <button
                  type="button"
                  @click="vm.openOfficialSubmitConfirm?.('paper')"
                  :disabled="paperExamState.isSubmitting"
                  class="px-5 py-1.5 bg-[#EA6A15] hover:bg-[#D95D0B] disabled:opacity-50 text-white rounded text-xs sm:text-sm font-extrabold cursor-pointer"
                >
                  {{ paperExamState.isSubmitting ? '阅卷中...' : '交卷' }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ==================== 5. 科目二整套卷 & 双科连考总成绩单 ==================== -->
      <div v-else-if="paperExamState.isSubmitted && paperExamResult" class="space-y-6">
        <div class="rc-card p-6 sm:p-8 text-center space-y-5">
          <div
            :class="
              (paperExamResult.morning_score >= 0 ? paperExamResult.both_passed : paperExamResult.is_pass)
                ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
                : 'bg-rose-500/15 text-rose-500 border border-rose-500/30'
            "
            class="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto shadow-md"
          >
            <Trophy
              v-if="paperExamResult.morning_score >= 0 ? paperExamResult.both_passed : paperExamResult.is_pass"
              class="w-8 h-8"
            />
            <Flame v-else class="w-8 h-8" />
          </div>

          <h3 class="text-xl font-black text-slate-900 dark:text-white">
            {{
              paperExamResult.morning_score >= 0
                ? '全国软考网络工程师 · 双科连考总成绩单'
                : paperExamResult.year + ' · 科目二整套 4 题模考成绩单'
            }}
          </h3>

          <div
            class="grid gap-3 max-w-xl mx-auto"
            :class="paperExamResult.morning_score >= 0 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'"
          >
            <div
              v-if="paperExamResult.morning_score >= 0"
              class="p-4 rounded-2xl border"
              :class="
                paperExamResult.morning_score >= 45
                  ? 'bg-emerald-500/10 border-emerald-500/30'
                  : 'bg-rose-500/10 border-rose-500/30'
              "
            >
              <div class="text-xs font-bold text-slate-500 dark:text-zinc-400 inline-flex items-center gap-1">
                <BookOpen class="w-3.5 h-3.5" /> 科目一·综合知识
              </div>
              <div
                class="text-3xl font-black font-mono mt-1"
                :class="paperExamResult.morning_score >= 45 ? 'text-emerald-500' : 'text-rose-500'"
              >
                {{ paperExamResult.morning_score }}
                <span class="text-sm font-normal text-slate-400">/ 75</span>
              </div>
              <div
                class="text-xs font-bold mt-1 inline-flex items-center gap-1"
                :class="paperExamResult.morning_score >= 45 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'"
              >
                <CheckCircle2 v-if="paperExamResult.morning_score >= 45" class="w-3.5 h-3.5" />
                <CircleX v-else class="w-3.5 h-3.5" />
                <span>{{ paperExamResult.morning_score >= 45 ? '合格 (≥45)' : '未达标 (<45)' }}</span>
              </div>
            </div>

            <div
              class="p-4 rounded-2xl border"
              :class="
                paperExamResult.is_pass
                  ? 'bg-emerald-500/10 border-emerald-500/30'
                  : 'bg-rose-500/10 border-rose-500/30'
              "
            >
              <div class="text-xs font-bold text-slate-500 dark:text-zinc-400 inline-flex items-center gap-1">
                <BookMarked class="w-3.5 h-3.5" /> 科目二·应用技术（4题）
              </div>
              <div
                class="text-3xl font-black font-mono mt-1"
                :class="paperExamResult.is_pass ? 'text-emerald-500' : 'text-rose-500'"
              >
                {{ paperExamResult.earned_score }}
                <span class="text-sm font-normal text-slate-400">/ {{ paperExamResult.total_score }}</span>
              </div>
              <div
                class="text-xs font-bold mt-1 inline-flex items-center gap-1"
                :class="paperExamResult.is_pass ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'"
              >
                <CheckCircle2 v-if="paperExamResult.is_pass" class="w-3.5 h-3.5" />
                <CircleX v-else class="w-3.5 h-3.5" />
                <span>{{ paperExamResult.is_pass ? '合格 (≥45)' : '未达标 (<45)' }}</span>
              </div>
            </div>
          </div>

          <p class="max-w-2xl mx-auto text-xs sm:text-sm font-semibold text-slate-700 dark:text-zinc-200 leading-relaxed">
            {{ paperExamResult.overall_analysis }}
          </p>

          <div class="flex justify-center flex-wrap gap-3">
            <button
              type="button"
              @click="vm.resetExamToLobby?.()"
              class="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold cursor-pointer"
            >
              返回机考大厅
            </button>
            <button
              type="button"
              @click="vm.startWrongPractice?.('wrong')"
              class="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
            >
              <Flame class="w-3.5 h-3.5" />
              <span>去错题本重练错空</span>
            </button>
            <button
              type="button"
              @click="vm.currentTab = 'dashboard'"
              class="px-5 py-2.5 bg-slate-100 dark:bg-white/[0.08] text-slate-700 dark:text-zinc-200 rounded-xl text-xs font-bold cursor-pointer"
            >
              查看双科看板
            </button>
          </div>
        </div>

        <!-- 4 道大题逐空复盘 -->
        <div class="space-y-4">
          <div v-for="cr in paperExamResult.case_results || []" :key="cr.case_id" class="rc-card p-5 space-y-4">
            <div class="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-slate-200 dark:border-white/10">
              <div>
                <div class="text-xs text-amber-600 dark:text-amber-400 font-bold">
                  试题 {{ cr.paper_number }} · {{ cr.category }}
                </div>
                <div class="text-sm sm:text-base font-black text-slate-900 dark:text-white mt-0.5 break-words">
                  {{ cr.title }}
                </div>
              </div>
              <div class="flex items-center gap-3">
                <span
                  class="text-base font-black font-mono"
                  :class="cr.pass_rate >= 60 ? 'text-emerald-500' : 'text-rose-500'"
                >
                  {{ cr.earned_score }} / {{ cr.total_score }} 分 ({{ Math.round(cr.pass_rate) }}%)
                </span>
                <button
                  type="button"
                  @click="vm.paperResultExpanded[cr.case_id] = !vm.paperResultExpanded[cr.case_id]"
                  class="px-3 py-1 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-xs font-bold text-slate-600 dark:text-zinc-300 cursor-pointer"
                >
                  {{ vm.paperResultExpanded?.[cr.case_id] ? '收起逐空解析 ▴' : '展开逐空解析 ▾' }}
                </button>
              </div>
            </div>

            <div v-if="vm.paperResultExpanded?.[cr.case_id]" class="space-y-3">
              <div v-if="findPaperCaseQuestionsWithExplanation(cr.case_id).length" class="space-y-2">
                <div
                  v-for="sq in findPaperCaseQuestionsWithExplanation(cr.case_id)"
                  :key="'pe-exp-' + sq.sub_index"
                  class="p-3.5 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/30 border border-indigo-200/70 dark:border-indigo-500/25 text-xs text-slate-700 dark:text-zinc-200 leading-relaxed space-y-1"
                >
                  <div class="font-bold text-indigo-700 dark:text-indigo-300 inline-flex items-center gap-1">
                    <Compass class="w-3.5 h-3.5" />
                    <span>问题 {{ sq.sub_index }} 破题思路（{{ sq.title }}）</span>
                  </div>
                  <div
                    class="prose prose-sm dark:prose-invert max-w-none leading-relaxed break-words"
                    v-html="safeRenderMarkdown(sq.explanation)"
                  ></div>
                </div>
              </div>

              <div
                v-for="br in cr.blank_details || []"
                :key="br.blank_key"
                class="p-3.5 rounded-xl border text-xs space-y-1.5"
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
                    {{ br.is_correct ? '✓' : '✕' }} {{ br.blank_key }} · 空 ({{ br.blank_index }})：{{ br.score }}/{{
                      br.max_score
                    }}
                    分
                  </span>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono">
                  <div class="p-2 rounded bg-slate-100 dark:bg-white/[0.04] break-words">
                    你的作答：
                    <strong :class="br.is_correct ? 'text-emerald-500' : 'text-rose-500'">
                      {{ br.user_answer || '(未填)' }}
                    </strong>
                  </div>
                  <div class="p-2 rounded bg-slate-100 dark:bg-white/[0.04] break-words">
                    参考答案：
                    <strong class="text-indigo-600 dark:text-indigo-400">
                      {{ (br.standard_ans || []).join(' 或 ') }}
                    </strong>
                  </div>
                </div>
                <div class="text-slate-600 dark:text-zinc-300 leading-relaxed break-words">
                  <strong>【解析】：</strong>{{ br.explanation }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.exam-view {
  overflow-x: clip;
}
</style>
