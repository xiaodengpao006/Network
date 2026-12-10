<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import {
  ShieldAlert,
  ArrowRight,
  GraduationCap,
  Zap,
  X,
  Play,
  ArrowLeftRight,
  RefreshCw,
  RotateCcw,
  CalendarCheck,
  PenLine,
  TrendingUp,
  Flame,
  ChevronRight,
  Target,
  CheckCircle2,
  Cloud,
  HardDrive,
  Clock,
  Shield,
  Terminal,
  Lightbulb,
  BarChart3,
  Sparkles,
  ChevronDown,
  Compass,
  Search,
  Ruler,
  Hourglass,
} from 'lucide-vue-next';
import { useDeviceStore } from '@/stores/device';

const props = defineProps<{
  vm: Record<string, any>;
}>();

const device = useDeviceStore();

const bentoRowEl = ref<HTMLElement | null>(null);
const bottomBentoRowEl = ref<HTMLElement | null>(null);

const stats = computed<Record<string, any>>(() => props.vm.stats || {});
const afternoonReadiness = computed<Record<string, any>>(
  () => props.vm.afternoonReadiness || {}
);
const coachRoadmapInfo = computed<Record<string, any>>(
  () => props.vm.coachRoadmapInfo || { stageName: '', daysLeft: 0, prescription: '', stages: [], stageIdx: 0 }
);
const activeSubject = computed(() =>
  props.vm.activeExamTrack === 'security'
    ? props.vm.securityExamSubject || {}
    : props.vm.networkExamSubject || {}
);

const countdown = computed(() => {
  if (typeof props.vm.getCountdown === 'function') {
    return props.vm.getCountdown(activeSubject.value) || { days: '0', hours: '00', minutes: '00', seconds: '00' };
  }
  return { days: '0', hours: '00', minutes: '00', seconds: '00' };
});

const estimatedExamScore = computed(() => Number(props.vm.estimatedExamScore || 0));
const morningExamCount = computed(() => Number(props.vm.morningExamCount || 0));
const totalAnswered = computed(() => Number(stats.value.total_answered || 0));
const totalProgressPct = computed(() =>
  Math.min(100, Math.round((totalAnswered.value / 1500) * 100))
);

const isBothPassed = computed(
  () =>
    morningExamCount.value > 0 &&
    Number(afternoonReadiness.value.paper_count || 0) > 0 &&
    estimatedExamScore.value >= 45 &&
    Number(afternoonReadiness.value.estimated_score || 0) >= 45
);

const isSinglePassed = computed(
  () =>
    estimatedExamScore.value >= 45 ||
    Number(afternoonReadiness.value.estimated_score || 0) >= 45
);

function getDomainStat(dom: string) {
  if (typeof props.vm.getDomainStat === 'function') {
    return props.vm.getDomainStat(dom) || { total: 0, correct: 0, accuracy: 0, bank_total: 0 };
  }
  return { total: 0, correct: 0, accuracy: 0, bank_total: 0 };
}

function recalcDashboard() {
  props.vm.loadDashboard?.();
  props.vm.showToast?.('已按最新答题记录重新核算通关进度', 'success', 1800);
}

function openExamDate() {
  const subjName =
    props.vm.activeExamTrack === 'security' ? '信息安全工程师' : '软考网络工程师';
  props.vm.openExamDateModal?.(subjName, activeSubject.value.exam_date);
}

function goSrsReview() {
  props.vm.reviewSubTab = 'srs';
  props.vm.quickStart?.('review');
}

function goCaseOrSecLab() {
  props.vm.currentTab = props.vm.activeExamTrack === 'security' ? 'sec-lab' : 'case';
}

function goLabOrSecLab() {
  props.vm.currentTab = props.vm.activeExamTrack === 'security' ? 'sec-lab' : 'lab';
}

function safeRenderMarkdown(md: string): string {
  if (typeof props.vm.renderMarkdown === 'function') {
    return props.vm.renderMarkdown(md || '');
  }
  return md || '';
}

onMounted(() => {
  if (bentoRowEl.value) props.vm.bentoRowRef = bentoRowEl.value;
  if (bottomBentoRowEl.value) props.vm.bottomBentoRowRef = bottomBentoRowEl.value;
});

onBeforeUnmount(() => {
  if (props.vm.bentoRowRef === bentoRowEl.value) props.vm.bentoRowRef = null;
  if (props.vm.bottomBentoRowRef === bottomBentoRowEl.value) props.vm.bottomBentoRowRef = null;
});
</script>

<template>
  <div class="dashboard-view w-full px-3 sm:px-6 pt-4 sm:pt-5">
    <div class="max-w-[1440px] mx-auto space-y-5 pb-20 md:pb-8">
      <!-- 弱口令安全提醒 -->
      <div
        v-if="vm.isDefaultPassword"
        class="glass-card !rounded-2xl px-4 py-2 border-l-[3px] border-l-rose-500 flex items-center justify-between gap-3 text-xs"
      >
        <div class="flex items-center gap-2.5 text-rose-600 dark:text-rose-300 font-medium min-w-0">
          <div class="w-7 h-7 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <ShieldAlert class="w-4 h-4" />
          </div>
          <span class="truncate">当前管理员仍在使用默认密码 (admin123)，公网部署建议立即修改</span>
        </div>
        <button
          type="button"
          @click="vm.showPasswordModal = true"
          class="text-rose-600 dark:text-rose-300 font-semibold hover:underline shrink-0 cursor-pointer inline-flex items-center gap-1"
        >
          <span>修改密码</span>
          <ArrowRight class="w-3.5 h-3.5" />
        </button>
      </div>

      <!-- 一键续学毛玻璃横幅 -->
      <div
        v-if="vm.lastStudyRecord"
        class="glass-card !rounded-2xl px-4 py-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 border-l-[3px] border-l-indigo-500 overflow-hidden"
      >
        <div class="flex items-start sm:items-center gap-3 w-full max-w-full min-w-0 overflow-hidden">
          <div class="w-8 h-8 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0">
            <GraduationCap class="w-4 h-4" />
          </div>
          <div class="min-w-0 flex-1 max-w-full flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[13px]">
            <span class="font-semibold text-indigo-600 dark:text-indigo-300 shrink-0">
              上次停在 · {{ vm.lastStudyRecord.badge }}
            </span>
            <span class="font-medium text-slate-800 dark:text-slate-100 max-w-full truncate">
              {{ vm.lastStudyRecord.title }}
            </span>
            <span
              v-if="vm.lastStudyRecord.ts"
              class="text-[12px] text-slate-400 dark:text-slate-500 font-mono shrink-0"
            >
              ({{ vm.formatRelativeStudyTime?.(vm.lastStudyRecord.ts) }})
            </span>
          </div>
        </div>
        <div class="flex items-center gap-2 shrink-0 self-end sm:self-center">
          <button
            type="button"
            @click="vm.resumeLastStudy?.()"
            class="btn-primary h-8 px-3.5 rounded-full text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Zap class="w-3.5 h-3.5" />
            <span>立即续学</span>
            <ArrowRight class="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            @click="vm.dismissLastStudy?.()"
            title="忽略本次续学提示"
            aria-label="关闭续学提示"
            class="w-7 h-7 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X class="w-4 h-4" />
          </button>
        </div>
      </div>

      <!-- 今日 15 分钟微学习 -->
      <div class="glass-card !rounded-2xl p-4 sm:p-5 border border-indigo-500/20 space-y-3.5">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="space-y-0.5 min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 text-[11px] font-bold">
                今日 15 分钟微学习 · 已完成 {{ vm.todayMicroDoneCount || 0 }}/3
              </span>
              <h2 class="text-sm sm:text-[15px] font-extrabold text-slate-900 dark:text-white">
                不知道先学什么？按下面 3 步轻松开麦
              </h2>
            </div>
            <p class="text-xs text-slate-500 dark:text-slate-400">
              三步联动闭环：先看懂 1 个动态原理 → 趁热打铁刷 20 道同专题打散题 → 动手敲同专题实操，告别死记硬背
            </p>
          </div>
          <div class="flex items-center gap-2 shrink-0 flex-wrap">
            <button
              type="button"
              @click="vm.switchTodayMicroTopic?.()"
              title="切换下一组联动专题（1/2/3 步同步联动）"
              class="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300 transition cursor-pointer"
            >
              换个专题 ↻
            </button>
            <button
              type="button"
              @click="vm.showBeginnerRoadmap = !vm.showBeginnerRoadmap"
              class="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300 transition cursor-pointer"
            >
              {{ vm.showBeginnerRoadmap ? '收起 4 阶段路线图 ▴' : '零基础 4 阶段路线图 ▾' }}
            </button>
            <button
              type="button"
              @click="vm.startNextTodayMicroStep?.()"
              class="btn-primary px-4 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Play class="w-3.5 h-3.5" />
              <span>{{ (vm.todayMicroDoneCount || 0) >= 3 ? '今日已通关 · 继续刷题' : '开始今日学习 →' }}</span>
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          <button
            v-for="ms in vm.todayMicroSteps || []"
            :key="ms.key"
            type="button"
            @click="vm.startTodayMicroStep?.(ms.key)"
            :class="
              ms.done
                ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-800 dark:text-emerald-200'
                : 'bg-slate-50/80 dark:bg-white/[0.03] border-slate-200/80 dark:border-white/[0.08] hover:border-indigo-400/70 text-slate-800 dark:text-slate-100'
            "
            class="p-3 rounded-xl border text-left transition cursor-pointer flex items-center justify-between gap-2.5"
          >
            <div class="min-w-0 space-y-0.5">
              <div class="text-xs font-bold flex items-center gap-1.5">
                <span :class="ms.done ? 'text-emerald-600 dark:text-emerald-400' : 'text-indigo-500'">
                  {{ ms.done ? '✓' : '○' }}
                </span>
                <span class="truncate">{{ ms.title }}</span>
              </div>
              <div class="text-[11.5px] opacity-80 truncate">{{ ms.desc }}</div>
            </div>
            <span
              class="px-2 py-1 rounded-lg text-[11px] font-bold shrink-0"
              :class="
                ms.done
                  ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                  : 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-300'
              "
            >
              {{ ms.done ? '已完成' : ms.cta }}
            </span>
          </button>
        </div>

        <!-- 零基础 4 阶段通关路线图 -->
        <div
          v-if="vm.showBeginnerRoadmap"
          class="pt-3 border-t border-slate-200/80 dark:border-white/[0.08] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
        >
          <div
            v-for="(st, sIdx) in vm.beginnerRoadmapStages || []"
            :key="sIdx"
            class="p-3.5 rounded-xl bg-slate-50/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] space-y-2"
          >
            <div class="text-xs font-extrabold text-indigo-700 dark:text-indigo-300">{{ st.stage }}</div>
            <p class="text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed">{{ st.goal }}</p>
            <div class="flex flex-wrap gap-1.5 pt-1">
              <button
                v-for="(act, aIdx) in st.actions || []"
                :key="aIdx"
                type="button"
                @click="act.fn?.()"
                class="px-2 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 hover:border-indigo-400 text-[11px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer transition"
              >
                {{ act.label }} →
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Row 1：12 列等高 Bento（左黑曜石主考期焦点卡 + 右 2×2 毛玻璃 KPI 矩阵） -->
      <section ref="bentoRowEl" class="relative flex flex-col lg:flex-row gap-5 items-stretch group/bento">
        <!-- 左侧：黑曜石主线备考焦点卡 -->
        <div
          class="obsidian-surface p-5 sm:p-6 flex flex-col justify-between gap-6 text-white group/hero select-text lg:w-[58.333%]"
          :class="{
            'ring-2 ring-indigo-500/50':
              vm.isDraggingHeroWidth || vm.isDraggingHeroHeight || vm.isDraggingHeroCorner,
          }"
          :style="device.isDesktop ? vm.heroCardStyle : undefined"
        >
          <div class="relative z-10 flex flex-col xl:flex-row xl:items-start justify-between gap-5">
            <div class="space-y-3 min-w-0">
              <div class="flex flex-wrap items-center gap-2 text-[11.5px]">
                <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 font-medium">
                  <span
                    class="relative w-1.5 h-1.5 rounded-full pulse-ring"
                    :class="
                      vm.activeExamTrack === 'security'
                        ? 'bg-emerald-400 text-emerald-400'
                        : 'bg-indigo-400 text-indigo-400'
                    "
                  ></span>
                  {{ vm.activeExamTrack === 'security' ? '双轨备战 · 信息安全专属' : '2027 上半年 · 核心主线' }}
                </span>
                <button
                  type="button"
                  @click="openExamDate"
                  class="px-2.5 py-1 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/10 text-slate-200 transition-colors cursor-pointer"
                >
                  调整考期
                </button>
                <button
                  type="button"
                  @click="vm.switchExamTrack?.(vm.activeExamTrack === 'security' ? 'network' : 'security')"
                  class="px-2.5 py-1 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/10 text-slate-200 inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <ArrowLeftRight class="w-3 h-3" />
                  <span>{{ vm.activeExamTrack === 'security' ? '切回网络工程师' : '切换信息安全备战' }}</span>
                </button>
                <button
                  type="button"
                  @click="recalcDashboard"
                  class="px-2.5 py-1 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/10 text-slate-300 inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <RefreshCw class="w-3 h-3" />
                  <span>重算进度</span>
                </button>
                <button
                  v-if="vm.isHeroCustomSized"
                  type="button"
                  @click="vm.resetHeroLayout?.()"
                  title="已开启个性化记忆尺寸，点击重置为默认"
                  class="px-2.5 py-1 rounded-full bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/30 text-indigo-200 transition-colors cursor-pointer inline-flex items-center gap-1"
                >
                  <RotateCcw class="w-3 h-3" />
                  <span>恢复默认尺寸</span>
                </button>
              </div>

              <div>
                <h1 class="text-[22px] sm:text-[27px] font-bold tracking-[-0.02em] text-white leading-tight">
                  {{ vm.activeExamTrack === 'security' ? '软考信息安全工程师（中级）' : '软考网络工程师（中级）' }}
                </h1>
                <p class="text-[12.5px] text-slate-300/80 font-mono mt-1.5 tabular-nums">
                  目标考期：{{ activeSubject.exam_date || '2027-05-22 09:00:00' }}
                </p>
              </div>
            </div>

            <!-- 实时倒计时牌 -->
            <div class="flex items-center gap-1.5 sm:gap-2 shrink-0 self-start select-none font-mono tabular-nums">
              <div class="countdown-box w-[52px] sm:w-[58px] py-2 rounded-xl text-center">
                <div class="text-[19px] sm:text-[22px] font-bold text-white leading-none">{{ countdown.days }}</div>
                <div class="text-[10.5px] text-slate-300/75 mt-1 font-sans">天</div>
              </div>
              <span class="text-indigo-300/60 font-bold">:</span>
              <div class="countdown-box w-[48px] sm:w-[54px] py-2 rounded-xl text-center">
                <div class="text-[19px] sm:text-[22px] font-bold text-white leading-none">{{ countdown.hours }}</div>
                <div class="text-[10.5px] text-slate-300/75 mt-1 font-sans">时</div>
              </div>
              <span class="text-indigo-300/60 font-bold">:</span>
              <div class="countdown-box w-[48px] sm:w-[54px] py-2 rounded-xl text-center">
                <div class="text-[19px] sm:text-[22px] font-bold text-white leading-none">{{ countdown.minutes }}</div>
                <div class="text-[10.5px] text-slate-300/75 mt-1 font-sans">分</div>
              </div>
              <span class="text-indigo-300/60 font-bold">:</span>
              <div class="countdown-box w-[48px] sm:w-[54px] py-2 rounded-xl text-center">
                <div class="text-[19px] sm:text-[22px] font-bold text-indigo-300 leading-none">{{ countdown.seconds }}</div>
                <div class="text-[10.5px] text-slate-300/75 mt-1 font-sans">秒</div>
              </div>
            </div>
          </div>

          <!-- 底部通关进度条 + 行动按钮 -->
          <div class="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-3.5 border-t border-white/10">
            <div class="flex-1 min-w-0">
              <div class="flex items-center justify-between text-[12.5px] mb-2">
                <span class="text-slate-300">通关题量进度 · 目标 1500 题</span>
                <span class="font-mono font-semibold text-indigo-300 tabular-nums">
                  {{ totalAnswered }} / 1500 ({{ totalProgressPct }}%)
                </span>
              </div>
              <div class="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  class="h-full rounded-full bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-400 shadow-[0_0_12px_rgba(99,102,241,0.7)] transition-all duration-500"
                  :style="{ width: Math.max(2, totalProgressPct) + '%' }"
                ></div>
              </div>
            </div>

            <button
              type="button"
              @click="vm.quickStart?.('practice')"
              class="btn-primary h-10 px-5 rounded-xl text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
            >
              <span>继续章节刷题</span>
              <ArrowRight class="w-4 h-4" />
            </button>
          </div>

          <!-- PC 端自由拉伸把手 -->
          <div
            class="rk-hero-resize-handle hidden lg:flex absolute top-0 -right-2 bottom-0 w-4 items-center justify-center cursor-col-resize z-20 group/handle select-none touch-none"
            @pointerdown.prevent="vm.startDragHeroWidth?.($event)"
            @dblclick.prevent="vm.resetHeroWidth?.()"
            title="左右拖拽自由拉伸宽度 · 双击恢复默认"
          >
            <div class="w-1 h-14 rounded-full bg-indigo-500/30 group-hover/handle:bg-indigo-400 group-hover/handle:w-1.5 group-hover/handle:h-24 transition-all"></div>
          </div>
          <div
            class="rk-hero-resize-handle hidden lg:flex absolute -bottom-2 left-0 right-0 h-4 items-center justify-center cursor-row-resize z-20 group/handle-v select-none touch-none"
            @pointerdown.prevent="vm.startDragHeroHeight?.($event)"
            @dblclick.prevent="vm.resetHeroHeight?.()"
            title="上下拖拽自由拉伸高度 · 双击恢复默认"
          >
            <div class="h-1 w-16 rounded-full bg-indigo-500/30 group-hover/handle-v:bg-indigo-400 group-hover/handle-v:h-1.5 group-hover/handle-v:w-28 transition-all"></div>
          </div>
          <div
            class="rk-hero-resize-handle hidden lg:flex absolute bottom-1 right-1 w-5 h-5 items-center justify-center cursor-nwse-resize z-20 opacity-40 hover:opacity-100 transition-opacity select-none touch-none"
            @pointerdown.prevent="vm.startDragHeroCorner?.($event)"
            @dblclick.prevent="vm.resetHeroLayout?.()"
            title="斜向双向自由拉伸宽高 · 双击恢复默认"
          >
            <svg class="w-3.5 h-3.5 text-indigo-300 drop-shadow" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="19" cy="19" r="1.75" />
              <circle cx="19" cy="13" r="1.75" />
              <circle cx="13" cy="19" r="1.75" />
            </svg>
          </div>
        </div>

        <!-- 右侧：2×2 毛玻璃 KPI 矩阵 -->
        <div class="flex-1 min-w-0 sm:min-w-[280px] grid grid-cols-2 gap-3 sm:gap-4">
          <div class="glass-card spotlight-card p-4 sm:p-5 flex flex-col justify-between">
            <div class="relative z-10 flex items-center justify-between gap-2">
              <span class="text-[13px] font-medium text-slate-500 dark:text-slate-400">连续打卡</span>
              <div class="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <CalendarCheck class="w-4 h-4" />
              </div>
            </div>
            <div class="relative z-10 mt-3 flex items-baseline gap-1.5 tabular-nums">
              <span class="text-[28px] sm:text-[32px] font-bold tracking-[-0.03em] text-slate-900 dark:text-white leading-none">
                {{ stats.streak_days || 0 }}
              </span>
              <span class="text-[13px] text-slate-400 font-medium">天</span>
            </div>
          </div>

          <div class="glass-card spotlight-card p-4 sm:p-5 flex flex-col justify-between">
            <div class="relative z-10 flex items-center justify-between gap-2">
              <span class="text-[13px] font-medium text-slate-500 dark:text-slate-400">今日刷题</span>
              <div class="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                <PenLine class="w-4 h-4" />
              </div>
            </div>
            <div class="relative z-10 mt-3 flex items-baseline gap-1.5 tabular-nums">
              <span class="text-[28px] sm:text-[32px] font-bold tracking-[-0.03em] text-slate-900 dark:text-white leading-none">
                {{ stats.today_answered || 0 }}
              </span>
              <span class="text-[13px] text-slate-400 font-medium">题</span>
            </div>
          </div>

          <div class="glass-card spotlight-card p-4 sm:p-5 flex flex-col justify-between">
            <div class="relative z-10 flex items-center justify-between gap-2">
              <span class="text-[13px] font-medium text-slate-500 dark:text-slate-400">综合正确率</span>
              <div class="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <TrendingUp class="w-4 h-4" />
              </div>
            </div>
            <div class="relative z-10 mt-3 flex items-baseline gap-1 tabular-nums">
              <span
                class="text-[28px] sm:text-[32px] font-bold tracking-[-0.03em] leading-none"
                :class="(stats.overall_accuracy || 0) >= 60 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'"
              >
                {{ stats.overall_accuracy ? Number(stats.overall_accuracy).toFixed(1) : '0.0' }}
              </span>
              <span
                class="text-[14px] font-semibold"
                :class="(stats.overall_accuracy || 0) >= 60 ? 'text-emerald-600/80 dark:text-emerald-400/80' : 'text-slate-400'"
              >
                %
              </span>
            </div>
          </div>

          <button
            type="button"
            @click="vm.quickStart?.('review')"
            class="glass-card glass-card-interactive spotlight-card p-4 sm:p-5 flex flex-col justify-between text-left cursor-pointer group"
          >
            <div class="relative z-10 flex items-center justify-between w-full gap-2">
              <span class="text-[13px] font-medium text-slate-500 dark:text-slate-400">待消灭错题</span>
              <span
                v-if="(stats.due_reviews_count || 0) > 0"
                class="px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 tabular-nums shrink-0"
              >
                {{ stats.due_reviews_count }} 到期
              </span>
              <div
                v-else
                class="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-500 dark:text-rose-400 flex items-center justify-center shrink-0"
              >
                <Flame class="w-4 h-4" />
              </div>
            </div>
            <div class="relative z-10 mt-3 flex items-baseline justify-between w-full">
              <div class="flex items-baseline gap-1.5 tabular-nums">
                <span
                  class="text-[28px] sm:text-[32px] font-bold tracking-[-0.03em] leading-none"
                  :class="(stats.wrong_book_count || 0) > 0 ? 'text-rose-500 dark:text-rose-400' : 'text-slate-900 dark:text-white'"
                >
                  {{ stats.wrong_book_count || 0 }}
                </span>
                <span class="text-[13px] text-slate-400 font-medium">题</span>
              </div>
              <span class="text-[11.5px] font-medium text-indigo-600 dark:text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-0.5">
                <span>去复盘</span>
                <ChevronRight class="w-3 h-3" />
              </span>
            </div>
          </button>
        </div>
      </section>

      <!-- Row 2：双科通关评估 + 今日备考 4 件套 -->
      <section ref="bottomBentoRowEl" class="flex flex-col lg:flex-row gap-4 lg:gap-1 items-stretch">
        <!-- 左侧：双科通关评估 -->
        <div
          :style="device.isDesktop ? vm.bottomLeftCardStyle : undefined"
          class="w-full glass-card spotlight-card p-5 sm:p-6 flex flex-col justify-between gap-5"
        >
          <div class="relative z-10 space-y-5">
            <div class="flex items-start justify-between gap-3 flex-wrap">
              <div>
                <div class="flex items-center gap-2">
                  <div class="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                    <Target class="w-4 h-4" />
                  </div>
                  <h2 class="text-[15.5px] font-semibold text-slate-900 dark:text-white">
                    {{ vm.activeExamTrack === 'network' ? '双科通关评估（均需 ≥ 45 分）' : '当前预估考分（综合知识）' }}
                  </h2>
                </div>
                <p class="text-[12px] text-slate-500 dark:text-slate-400 mt-1.5">
                  {{
                    vm.activeExamTrack === 'network'
                      ? '软考单科成绩不保留 · 上午与下午须同次双过 45 分'
                      : (vm.examHistory || []).length > 0
                        ? '综合全真模考与知识域正确率实时测算'
                        : '基于当前刷题基线估算'
                  }}
                </p>
              </div>

              <span
                v-if="vm.activeExamTrack === 'network'"
                class="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11.5px] font-medium border"
                :class="
                  isBothPassed
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20'
                    : isSinglePassed
                      ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20'
                      : 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/20'
                "
              >
                <span
                  class="w-1.5 h-1.5 rounded-full"
                  :class="isBothPassed ? 'bg-emerald-500' : isSinglePassed ? 'bg-amber-500' : 'bg-sky-500'"
                ></span>
                {{
                  isBothPassed
                    ? '双科稳过线'
                    : estimatedExamScore >= 45 && Number(afternoonReadiness.estimated_score || 0) >= 45
                      ? '刷题达标·待真卷验证'
                      : isSinglePassed
                        ? '单科短板预警'
                        : '待摸底冲刺'
                }}
              </span>
              <span
                v-else
                class="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11.5px] font-medium border"
                :class="
                  morningExamCount > 0 && estimatedExamScore >= 45
                    ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20'
                    : estimatedExamScore > 0
                      ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20'
                      : 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/20'
                "
              >
                <span
                  class="w-1.5 h-1.5 rounded-full"
                  :class="
                    morningExamCount > 0 && estimatedExamScore >= 45
                      ? 'bg-emerald-500'
                      : estimatedExamScore > 0
                        ? 'bg-amber-500'
                        : 'bg-sky-500'
                  "
                ></span>
                {{
                  morningExamCount > 0 && estimatedExamScore >= 45
                    ? '已过45分线'
                    : estimatedExamScore >= 45
                      ? '刷题达标·待模考'
                      : estimatedExamScore > 0
                        ? '冲刺及格线'
                        : '待摸底'
                }}
              </span>
            </div>

            <!-- 科目一：综合知识 -->
            <div class="space-y-2">
              <div class="flex items-center justify-between text-[13px] gap-2">
                <div class="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-100 min-w-0">
                  <span class="w-2.5 h-2.5 rounded-sm bg-sky-500 shrink-0"></span>
                  <span class="truncate">科目一 · 综合知识</span>
                  <span class="text-[11px] font-normal text-slate-400 shrink-0">
                    {{ morningExamCount > 0 ? '(含' + morningExamCount + '次模考)' : '(仅刷题估算)' }}
                  </span>
                </div>
                <div class="flex items-center gap-2 tabular-nums shrink-0">
                  <span class="font-mono">
                    <strong
                      class="text-[15px]"
                      :class="estimatedExamScore >= 45 ? 'text-emerald-600 dark:text-emerald-400' : 'text-indigo-600 dark:text-indigo-400'"
                    >
                      {{ estimatedExamScore }}
                    </strong>
                    <span class="text-slate-400"> / 75</span>
                  </span>
                  <span
                    class="px-1.5 py-0.5 rounded-md text-[11px] font-semibold"
                    :class="
                      estimatedExamScore >= 45
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                        : 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
                    "
                  >
                    {{ estimatedExamScore >= 45 ? '+' + (estimatedExamScore - 45) + '分' : '差' + (45 - estimatedExamScore) + '分' }}
                  </span>
                </div>
              </div>
              <div class="relative h-2.5 w-full rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-visible">
                <div
                  class="h-full rounded-full transition-all duration-500"
                  :class="
                    estimatedExamScore >= 45
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                      : 'bg-gradient-to-r from-sky-500 to-indigo-500'
                  "
                  :style="{ width: Math.min(100, Math.round((estimatedExamScore / 75) * 100)) + '%' }"
                ></div>
                <div class="absolute top-[-3px] bottom-[-3px] w-[2px] bg-amber-500 rounded-full z-10" style="left: 60%" title="45分及格线"></div>
              </div>
            </div>

            <!-- 科目二：下午案例 -->
            <div v-if="vm.activeExamTrack === 'network'" class="space-y-2">
              <div class="flex items-center justify-between text-[13px] gap-2">
                <div class="flex items-center gap-2 font-medium text-slate-800 dark:text-slate-100 min-w-0">
                  <span class="w-2.5 h-2.5 rounded-sm bg-rose-500 shrink-0"></span>
                  <span class="truncate">科目二 · 下午案例</span>
                  <span class="text-[11px] font-normal text-slate-400 shrink-0">
                    {{
                      (afternoonReadiness.paper_count || 0) > 0
                        ? '(含' + afternoonReadiness.paper_count + '套整卷)'
                        : (afternoonReadiness.total_attempts || 0) > 0
                          ? '(仅单题估算)'
                          : ''
                    }}
                  </span>
                </div>
                <div class="flex items-center gap-2 tabular-nums shrink-0">
                  <span class="font-mono">
                    <strong
                      class="text-[15px]"
                      :class="
                        (afternoonReadiness.estimated_score || 0) >= 45
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-amber-600 dark:text-amber-400'
                      "
                    >
                      {{ afternoonReadiness.estimated_score || 0 }}
                    </strong>
                    <span class="text-slate-400"> / 75</span>
                  </span>
                  <span
                    class="px-1.5 py-0.5 rounded-md text-[11px] font-semibold"
                    :class="
                      (afternoonReadiness.estimated_score || 0) >= 45
                        ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                        : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                    "
                  >
                    {{
                      (afternoonReadiness.total_attempts || 0) > 0
                        ? (afternoonReadiness.estimated_score || 0) >= 45
                          ? '+' + ((afternoonReadiness.estimated_score || 0) - 45) + '分'
                          : '差' + (45 - (afternoonReadiness.estimated_score || 0)) + '分'
                        : '待测'
                    }}
                  </span>
                </div>
              </div>
              <div class="relative h-2.5 w-full rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-visible">
                <div
                  class="h-full rounded-full transition-all duration-500"
                  :class="
                    (afternoonReadiness.estimated_score || 0) >= 45
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                      : 'bg-gradient-to-r from-rose-500 to-amber-500'
                  "
                  :style="{
                    width: Math.min(100, Math.round(((afternoonReadiness.estimated_score || 0) / 75) * 100)) + '%',
                  }"
                ></div>
                <div class="absolute top-[-3px] bottom-[-3px] w-[2px] bg-amber-500 rounded-full z-10" style="left: 60%" title="45分及格线"></div>
              </div>
              <div class="flex justify-end text-[10.5px] text-slate-400 font-mono">
                <span style="margin-right: 34%">▲ 45分及格线</span>
              </div>

              <!-- 2×2 领域表现胶囊 -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <button
                  v-for="cs in afternoonReadiness.category_stats || []"
                  :key="cs.group"
                  type="button"
                  @click="vm.currentTab = 'case'"
                  class="inset-zone inset-zone-interactive px-3.5 py-2.5 flex items-center justify-between text-[12.5px] cursor-pointer text-left"
                >
                  <span class="text-slate-600 dark:text-slate-300 truncate">{{ cs.group }}</span>
                  <span
                    class="font-mono font-semibold shrink-0 ml-2 tabular-nums"
                    :class="
                      cs.attempts === 0
                        ? 'text-slate-400'
                        : cs.avg_rate >= 60
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-500'
                    "
                  >
                    {{ cs.attempts > 0 ? Math.round(cs.avg_rate) + '%' : '--' }}
                  </span>
                </button>
              </div>
            </div>
          </div>

          <div
            v-if="vm.activeExamTrack === 'network'"
            class="relative z-10 pt-3.5 border-t border-slate-200/70 dark:border-white/[0.08] flex items-center justify-between text-[12.5px]"
          >
            <span class="text-slate-500 dark:text-slate-400">
              已完成整套下午卷
              <strong class="text-slate-800 dark:text-slate-100 font-mono tabular-nums">
                {{ afternoonReadiness.paper_count || 0 }}
              </strong>
              套
            </span>
            <button
              type="button"
              @click="vm.openAfternoonPaperLobby?.()"
              class="font-semibold text-amber-600 dark:text-amber-400 hover:underline inline-flex items-center gap-1 cursor-pointer"
            >
              <span>测一套下午4题卷</span>
              <ArrowRight class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <!-- 拖拽分割线 -->
        <div
          @pointerdown.prevent="vm.startDragBottomSplit?.($event)"
          @dblclick.prevent="vm.resetBottomSplit?.()"
          title="左右拖拽自由分配左右看板宽度 · 双击还原默认"
          class="rk-hero-resize-handle hidden lg:flex w-3 self-stretch items-center justify-center cursor-col-resize group select-none shrink-0 touch-none"
        >
          <div class="w-1 h-16 rounded-full bg-slate-300/60 dark:bg-white/10 group-hover:bg-indigo-500 group-hover:h-28 transition-all"></div>
        </div>

        <!-- 右侧：今日备考 4 件套 -->
        <div class="flex-1 min-w-0 glass-card spotlight-card p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div class="relative z-10 space-y-5">
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div class="flex flex-wrap items-center gap-2.5">
                  <div class="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <CheckCircle2 class="w-4 h-4" />
                  </div>
                  <h2 class="text-[15.5px] font-semibold text-slate-900 dark:text-white">今日备考 4 件套</h2>
                  <span
                    class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border"
                    :class="
                      vm.dailyCloudSynced
                        ? 'bg-teal-500/10 text-teal-700 dark:text-teal-300 border-teal-500/20'
                        : 'bg-slate-200/60 dark:bg-slate-800 text-slate-500 border-slate-300/40 dark:border-white/10'
                    "
                  >
                    <Cloud v-if="vm.dailyCloudSynced" class="w-3 h-3" />
                    <HardDrive v-else class="w-3 h-3" />
                    <span>{{ vm.dailyCloudSynced ? '已云端同步' : '本地已存' }}</span>
                  </span>
                </div>
                <p class="text-[12px] text-slate-500 dark:text-slate-400 mt-1.5">
                  先清艾宾浩斯 SRS 抗遗忘，再刷题、翻闪卡、练实操，每天 4 步稳过线
                </p>
              </div>
              <span
                class="px-3 py-1 rounded-full text-[11.5px] font-semibold border tabular-nums"
                :class="
                  vm.dailyChecklistDoneCount === 4
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/25'
                    : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border-indigo-500/20'
                "
              >
                {{
                  vm.dailyChecklistDoneCount === 4
                    ? '今日已达标 (4 / 4)'
                    : '已完成 ' + (vm.dailyChecklistDoneCount || 0) + ' / 4 项'
                }}
              </span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                @click="goSrsReview"
                :class="
                  (stats.due_reviews_count || 0) === 0
                    ? '!bg-emerald-500/[0.08] !border-emerald-500/30'
                    : '!bg-rose-500/[0.06] dark:!bg-rose-500/[0.10] !border-rose-500/25'
                "
                class="inset-zone inset-zone-interactive p-4 text-left flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div class="flex items-center justify-between gap-1.5">
                  <span
                    class="text-[13.5px] font-semibold inline-flex items-center gap-1"
                    :class="
                      (stats.due_reviews_count || 0) === 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    "
                  >
                    <CheckCircle2 v-if="(stats.due_reviews_count || 0) === 0" class="w-3.5 h-3.5" />
                    <span>{{ (stats.due_reviews_count || 0) === 0 ? 'SRS 清零' : '1. SRS 复习' }}</span>
                  </span>
                  <span
                    class="text-[11.5px] font-mono font-semibold tabular-nums"
                    :class="(stats.due_reviews_count || 0) === 0 ? 'text-emerald-500' : 'text-rose-500'"
                  >
                    {{ (stats.due_reviews_count || 0) === 0 ? '已清零' : '待复 ' + stats.due_reviews_count }}
                  </span>
                </div>
                <p class="text-[12px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  艾宾浩斯到期错题清零
                </p>
              </button>

              <button
                type="button"
                @click="vm.quickStart?.('practice')"
                :class="(stats.today_answered || 0) >= 15 ? '!bg-emerald-500/[0.08] !border-emerald-500/30' : ''"
                class="inset-zone inset-zone-interactive p-4 text-left flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div class="flex items-center justify-between gap-1.5">
                  <span
                    class="text-[13.5px] font-semibold inline-flex items-center gap-1"
                    :class="
                      (stats.today_answered || 0) >= 15
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-slate-800 dark:text-slate-100'
                    "
                  >
                    <CheckCircle2 v-if="(stats.today_answered || 0) >= 15" class="w-3.5 h-3.5" />
                    <span>{{ (stats.today_answered || 0) >= 15 ? '刷题热身' : '2. 刷题热身' }}</span>
                  </span>
                  <span class="text-[11.5px] font-mono font-semibold text-indigo-600 dark:text-indigo-400 tabular-nums">
                    {{ Math.min(15, stats.today_answered || 0) }}/15
                  </span>
                </div>
                <p class="text-[12px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  今日完成 15 道单选
                </p>
              </button>

              <button
                type="button"
                @click="vm.openFlashcards?.()"
                :class="(vm.dailyFlashcardCount || 0) >= 5 ? '!bg-emerald-500/[0.08] !border-emerald-500/30' : ''"
                class="inset-zone inset-zone-interactive p-4 text-left flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div class="flex items-center justify-between gap-1.5">
                  <span
                    class="text-[13.5px] font-semibold inline-flex items-center gap-1"
                    :class="
                      (vm.dailyFlashcardCount || 0) >= 5
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-slate-800 dark:text-slate-100'
                    "
                  >
                    <CheckCircle2 v-if="(vm.dailyFlashcardCount || 0) >= 5" class="w-3.5 h-3.5" />
                    <span>{{ (vm.dailyFlashcardCount || 0) >= 5 ? '闪卡记忆' : '3. 闪卡记忆' }}</span>
                  </span>
                  <span class="text-[11.5px] font-mono font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
                    {{ Math.min(5, vm.dailyFlashcardCount || 0) }}/5
                  </span>
                </div>
                <p class="text-[12px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  翻看 5 张高频闪卡
                </p>
              </button>

              <button
                type="button"
                @click="goCaseOrSecLab"
                :class="vm.dailyLabDone ? '!bg-emerald-500/[0.08] !border-emerald-500/30' : ''"
                class="inset-zone inset-zone-interactive p-4 text-left flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div class="flex items-center justify-between gap-1.5">
                  <span
                    class="text-[13.5px] font-semibold inline-flex items-center gap-1"
                    :class="
                      vm.dailyLabDone
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-slate-800 dark:text-slate-100'
                    "
                  >
                    <CheckCircle2 v-if="vm.dailyLabDone" class="w-3.5 h-3.5" />
                    <span>{{ vm.dailyLabDone ? '案例/实操' : '4. 案例/实操' }}</span>
                  </span>
                  <span class="text-[11.5px] font-mono font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {{ vm.dailyLabDone ? '1/1' : '0/1' }}
                  </span>
                </div>
                <p class="text-[12px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  提交 1 套案例或 VRP
                </p>
              </button>
            </div>
          </div>

          <div class="relative z-10 pt-3.5 border-t border-slate-200/70 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
            <div class="flex flex-wrap items-center gap-2">
              <button
                type="button"
                @click="vm.quickStart?.('exam')"
                class="h-8 px-3 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/20 text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Clock class="w-3.5 h-3.5" />
                <span>全真连考模考</span>
              </button>
              <button
                type="button"
                @click="goLabOrSecLab"
                class="h-8 px-3 rounded-xl bg-sky-500/10 hover:bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/20 text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Shield v-if="vm.activeExamTrack === 'security'" class="w-3.5 h-3.5" />
                <Terminal v-else class="w-3.5 h-3.5" />
                <span>{{ vm.activeExamTrack === 'security' ? '信安 10 关靶场' : 'VRP 20 关实操' }}</span>
              </button>
              <button
                type="button"
                @click="vm.openKnowledgeSubTab?.('tips')"
                class="h-8 px-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/20 text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Lightbulb class="w-3.5 h-3.5" />
                <span>速背锦囊 ({{ (vm.coreCheatTips || []).length }}条)</span>
              </button>
            </div>
            <span class="text-[12px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              题库 {{ stats.total_in_bank || 0 }} 题
            </span>
          </div>
        </div>
      </section>

      <!-- Row 3：深度学情分析与名师路线图 -->
      <section class="glass-card p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap items-center gap-3 min-w-0">
            <div class="w-8 h-8 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">
              <BarChart3 class="w-4 h-4" />
            </div>
            <h2 class="text-[15px] font-semibold text-slate-900 dark:text-white">深度学情分析与名师路线图</h2>
            <span class="text-[12.5px] font-medium text-indigo-600 dark:text-indigo-300 tabular-nums">
              {{ coachRoadmapInfo.stageName }} · 距考 {{ coachRoadmapInfo.daysLeft }} 天
            </span>
          </div>
          <div class="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              @click="vm.startAIDiagnosis?.()"
              class="btn-primary h-9 px-4 rounded-xl text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles class="w-4 h-4" />
              <span>AI 盲区诊断</span>
            </button>
            <button
              type="button"
              @click="vm.toggleDashboardDeepPanel?.()"
              :aria-expanded="vm.showDashboardDeepPanel ? 'true' : 'false'"
              class="btn-secondary h-9 px-3.5 rounded-xl text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>{{ vm.showDashboardDeepPanel ? '收起学情分析与路线图' : '展开知识域 / 走势 / 路线图' }}</span>
              <ChevronDown
                class="w-3.5 h-3.5 transition-transform duration-300"
                :class="vm.showDashboardDeepPanel ? 'rotate-180' : ''"
              />
            </button>
          </div>
        </div>

        <div
          v-if="vm.showDashboardDeepPanel"
          class="pt-4 border-t border-slate-200/75 dark:border-white/[0.08] space-y-5 animate-fadeIn"
        >
          <!-- 名师 4 阶段备考作战路线图 -->
          <div class="inset-zone p-4 sm:p-5 space-y-3.5">
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
              <div class="flex items-start gap-3 min-w-0">
                <div class="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0 mt-0.5">
                  <Compass class="w-4 h-4" />
                </div>
                <div class="min-w-0">
                  <div class="flex items-center gap-2 flex-wrap">
                    <h3 class="text-sm font-semibold text-slate-900 dark:text-white">
                      20年软考名师 4 阶段备考路线图
                    </h3>
                    <span class="px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/25 tabular-nums">
                      当前：{{ coachRoadmapInfo.stageName }} · 距考试 {{ coachRoadmapInfo.daysLeft }} 天
                    </span>
                  </div>
                  <p class="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                    <strong class="text-indigo-600 dark:text-indigo-400">今日处方：</strong>
                    {{ coachRoadmapInfo.prescription }}
                  </p>
                </div>
              </div>
              <div class="flex items-center gap-1.5 flex-wrap shrink-0">
                <button
                  v-if="vm.activeExamTrack === 'network'"
                  type="button"
                  @click="vm.jumpToKnowledgeArticle?.('display-tshoot-guide')"
                  class="px-2.5 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/20 text-xs font-semibold transition cursor-pointer inline-flex items-center gap-1"
                >
                  <Search class="w-3.5 h-3.5" />
                  <span>排错 display 秘籍</span>
                </button>
                <button
                  v-if="vm.activeExamTrack === 'network'"
                  type="button"
                  @click="vm.jumpToKnowledgeArticle?.('vlsm-cabling-table-guide')"
                  class="px-2.5 py-1.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/20 text-xs font-semibold transition cursor-pointer inline-flex items-center gap-1"
                >
                  <Ruler class="w-3.5 h-3.5" />
                  <span>VLSM &amp; 布线查表</span>
                </button>
                <button
                  type="button"
                  @click="vm.startWrongPractice?.('wrong')"
                  class="px-2.5 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 text-xs font-semibold transition cursor-pointer inline-flex items-center gap-1"
                >
                  <Flame class="w-3.5 h-3.5" />
                  <span>错题本重练</span>
                </button>
              </div>
            </div>

            <div class="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              <div
                v-for="(st, sIdx) in coachRoadmapInfo.stages || []"
                :key="st.name"
                class="p-3 rounded-xl border text-xs transition"
                :class="
                  sIdx === coachRoadmapInfo.stageIdx
                    ? 'bg-indigo-500/10 border-indigo-500/35 text-slate-900 dark:text-white'
                    : sIdx < coachRoadmapInfo.stageIdx
                      ? 'bg-emerald-500/10 border-emerald-500/25 text-slate-600 dark:text-slate-300'
                      : 'bg-white/60 dark:bg-slate-900/50 border-slate-200/70 dark:border-white/[0.06] text-slate-500 dark:text-slate-400'
                "
              >
                <div class="flex items-center justify-between gap-1 font-semibold">
                  <span class="truncate inline-flex items-center gap-1">
                    <CheckCircle2 v-if="sIdx < coachRoadmapInfo.stageIdx" class="w-3.5 h-3.5 shrink-0 text-emerald-500" />
                    <Flame v-else-if="sIdx === coachRoadmapInfo.stageIdx" class="w-3.5 h-3.5 shrink-0 text-indigo-500" />
                    <Hourglass v-else class="w-3.5 h-3.5 shrink-0 text-slate-400" />
                    <span class="truncate">{{ st.name }}</span>
                  </span>
                  <span class="font-mono text-[11px] opacity-80 shrink-0">{{ st.window }}</span>
                </div>
                <div class="text-xs opacity-85 mt-1 line-clamp-1">{{ st.focus }}</div>
              </div>
            </div>
          </div>

          <!-- 六大知识域掌握度 + 模考趋势 -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div class="lg:col-span-6 inset-zone p-4 sm:p-5 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between mb-4 flex-wrap gap-2">
                  <div>
                    <h3 class="text-[13.5px] font-semibold text-slate-900 dark:text-white">
                      六大核心知识域掌握度
                    </h3>
                    <p class="text-xs text-slate-400 mt-0.5">
                      按去重独立题统计真实掌握率（每域满 10 题计入达标评估）· 点击专项刷题
                    </p>
                  </div>
                  <span class="text-[11.5px] font-mono px-2 py-0.5 rounded-md bg-white/70 dark:bg-slate-800/80 text-slate-500 dark:text-slate-300 border border-slate-200/70 dark:border-white/10">
                    目标线 ≥ 60%
                  </span>
                </div>

                <div class="space-y-3.5">
                  <div
                    v-for="dom in vm.officialDomains || []"
                    :key="dom"
                    @click="vm.jumpToPractice?.(dom)"
                    class="group cursor-pointer space-y-1.5"
                  >
                    <div class="flex items-center justify-between text-[12.5px] gap-2">
                      <span class="font-medium text-slate-700 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition truncate">
                        {{ dom }}
                      </span>
                      <div class="flex items-center gap-2 font-mono tabular-nums shrink-0">
                        <span
                          class="text-xs font-semibold"
                          :class="
                            getDomainStat(dom).total === 0
                              ? 'text-slate-400'
                              : getDomainStat(dom).total < 10
                                ? 'text-amber-600 dark:text-amber-400'
                                : getDomainStat(dom).accuracy >= 60
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-rose-500'
                          "
                        >
                          <template v-if="getDomainStat(dom).total === 0">
                            未开始
                            <span v-if="getDomainStat(dom).bank_total" class="text-[11px] font-normal opacity-75">
                              (0/{{ getDomainStat(dom).bank_total }}题)
                            </span>
                          </template>
                          <template v-else-if="getDomainStat(dom).total < 10">
                            样本不足
                            <span class="text-[11px] font-normal opacity-85">
                              (掌握 {{ getDomainStat(dom).correct }}/{{ getDomainStat(dom).total }} · 满10题评估)
                            </span>
                          </template>
                          <template v-else>
                            {{ getDomainStat(dom).accuracy }}%
                            <span class="text-[11px] font-normal opacity-80">
                              ({{ getDomainStat(dom).correct }}/{{ getDomainStat(dom).total }}题{{
                                getDomainStat(dom).bank_total ? ' · 库共' + getDomainStat(dom).bank_total : ''
                              }})
                            </span>
                          </template>
                        </span>
                        <span class="text-[11px] text-indigo-500 opacity-0 group-hover:opacity-100 transition inline-flex items-center gap-0.5">
                          <span>去练</span>
                          <ArrowRight class="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                    <div class="w-full h-2 rounded-full bg-slate-200/80 dark:bg-slate-800 overflow-hidden">
                      <div
                        class="h-full rounded-full transition-all duration-500"
                        :class="
                          getDomainStat(dom).total === 0
                            ? 'bg-transparent'
                            : getDomainStat(dom).total < 10
                              ? 'bg-amber-400/75'
                              : getDomainStat(dom).accuracy >= 60
                                ? 'bg-gradient-to-r from-indigo-500 to-sky-400'
                                : 'bg-rose-500'
                        "
                        :style="{
                          width:
                            (getDomainStat(dom).total < 10
                              ? Math.min(getDomainStat(dom).total * 10, getDomainStat(dom).accuracy)
                              : getDomainStat(dom).accuracy) + '%',
                        }"
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="lg:col-span-6 inset-zone p-4 sm:p-5 flex flex-col justify-between space-y-3">
              <div class="flex items-center justify-between gap-2">
                <div>
                  <h3 class="text-[13.5px] font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                    <TrendingUp class="w-4 h-4 text-indigo-500" />
                    <span>全真模考分数趋势</span>
                  </h3>
                  <p class="text-xs text-slate-400 mt-0.5">近 10 次科目一模考走势 · 及格线 45 分</p>
                </div>
                <button
                  type="button"
                  @click="vm.quickStart?.('exam')"
                  class="px-2.5 py-1 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 text-xs font-semibold cursor-pointer transition inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <span>去模考</span>
                  <ArrowRight class="w-3 h-3" />
                </button>
              </div>
              <div v-if="(vm.examHistory || []).length > 0" class="h-44 w-full relative">
                <canvas id="examTrendChart"></canvas>
              </div>
              <div
                v-else
                class="h-44 flex flex-col items-center justify-center text-xs text-slate-400 bg-white/50 dark:bg-slate-900/40 rounded-xl border border-dashed border-slate-300/70 dark:border-white/10 space-y-2.5 px-4 text-center"
              >
                <BarChart3 class="w-6 h-6 opacity-50" />
                <span>暂无全真模考记录，完成一次 75 题模考即可解锁走势图</span>
                <button
                  type="button"
                  @click="vm.quickStart?.('exam')"
                  class="btn-primary px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  立即开始模考
                </button>
              </div>
            </div>
          </div>

          <!-- 今日 5 分钟 AI 弱项扫雷微测 -->
          <div class="inset-zone p-4 sm:p-5 space-y-3">
            <div class="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 class="text-[13.5px] font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                  <Target class="w-4 h-4 text-emerald-500" />
                  <span>今日 5 分钟 AI 弱项扫雷微测</span>
                </h3>
                <p class="text-xs text-slate-400 mt-0.5">自动锁定你最薄弱的 2 个知识域，现场生成 3 道短题</p>
              </div>
              <button
                type="button"
                @click="vm.startWeaknessQuiz?.()"
                :disabled="vm.isWeaknessQuizLoading"
                class="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold shadow-sm cursor-pointer transition disabled:opacity-50 inline-flex items-center gap-1.5"
              >
                <Zap class="w-3.5 h-3.5" />
                <span>{{ vm.isWeaknessQuizLoading ? '出题中...' : '生成今日 3 题' }}</span>
              </button>
            </div>
            <div
              v-if="!vm.isWeaknessQuizLoading && !vm.weaknessQuizResult"
              class="p-3.5 rounded-xl bg-white/50 dark:bg-slate-900/40 border border-dashed border-slate-300/70 dark:border-white/10 text-xs text-slate-500 dark:text-slate-400 leading-relaxed"
            >
              每天花 5 分钟做 3 道针对你薄弱点的防剧透微测题，答案默认折叠，独立思考后再点击核对。
            </div>
            <div
              v-if="vm.isWeaknessQuizLoading && !vm.weaknessQuizResult"
              class="rc-ai-output p-3 rounded-xl text-xs text-indigo-500 flex items-center gap-2"
            >
              <span class="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></span>
              <span>正在分析你的知识域薄弱项并命制 3 道扫雷题...</span>
            </div>
            <div
              v-if="vm.weaknessQuizResult"
              class="rc-ai-output p-4 rounded-xl text-sm kb-prose dark:prose-invert max-w-none max-h-[300px] overflow-y-auto break-words"
            >
              <div v-html="safeRenderMarkdown(vm.weaknessQuizResult)"></div>
              <span
                v-if="vm.isWeaknessQuizLoading"
                class="inline-block w-1.5 h-3.5 bg-indigo-500 animate-pulse ml-0.5 align-middle"
              ></span>
            </div>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.dashboard-view {
  overflow-x: clip;
}
</style>
