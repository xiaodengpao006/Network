<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import {
  ArrowRight,
  BookMarked,
  CheckCircle2,
  CloudUpload,
  Flame,
  Layers,
  RefreshCw,
  RotateCcw,
  Target,
} from 'lucide-vue-next';
import { useAuthStore } from '@/stores/auth';
import { useQuizStore } from '@/stores/quiz';
import { useSettingsStore } from '@/stores/settings';
import type { DomainStat } from '@/types/api';

const router = useRouter();
const auth = useAuthStore();
const quiz = useQuizStore();
const settings = useSettingsStore();

const chartCanvas = ref<HTMLCanvasElement | null>(null);
let chartInstance: { destroy: () => void } | null = null;
const syncingQueue = ref(false);

const accuracyPercent = computed(() => {
  const val = auth.dashboard?.overall_accuracy ?? 0;
  return val <= 1 && val > 0 ? Math.round(val * 100) : Math.round(val);
});

const bankCoverage = computed(() => {
  const total = auth.dashboard?.total_in_bank ?? 0;
  const answered = auth.dashboard?.total_answered ?? 0;
  if (!total) return 0;
  return Math.min(100, Math.round((answered / total) * 100));
});

const domainList = computed<DomainStat[]>(() => auth.dashboard?.domain_accuracy ?? []);

function domainBarClass(d: DomainStat): string {
  if (d.total < 5) return 'bg-amber-400 dark:bg-amber-500';
  if (d.accuracy >= 60) return 'bg-gradient-to-r from-indigo-500 to-sky-400';
  return 'bg-gradient-to-r from-rose-500 to-amber-500';
}

function domainTextClass(d: DomainStat): string {
  if (d.total < 5) return 'text-amber-600 dark:text-amber-400';
  if (d.accuracy >= 60) return 'text-emerald-600 dark:text-emerald-400';
  return 'text-rose-600 dark:text-rose-400';
}

function jumpToDomain(domain: string) {
  void router.push({ path: '/quiz', query: { domain } });
}

async function handleSyncOffline() {
  syncingQueue.value = true;
  try {
    await quiz.flushOfflineQueue();
  } finally {
    syncingQueue.value = false;
  }
}

async function renderExamChart() {
  if (!chartCanvas.value || !auth.examHistory.length) return;
  const { Chart } = await import('chart.js/auto');

  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }

  const recent = [...auth.examHistory].slice(0, 10).reverse();
  const isDark = settings.theme === 'dark';
  const gridColor = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.08)';
  const tickColor = isDark ? '#94a3b8' : '#64748b';

  chartInstance = new Chart(chartCanvas.value, {
    type: 'line',
    data: {
      labels: recent.map((_r, i) => `#${i + 1}`),
      datasets: [
        {
          label: '模考得分（满分 75）',
          data: recent.map((r) => r.score),
          borderColor: '#6366f1',
          backgroundColor: 'rgba(99, 102, 241, 0.14)',
          borderWidth: 2.5,
          fill: true,
          tension: 0.35,
          pointRadius: 4,
          pointBackgroundColor: '#6366f1',
        },
        {
          label: '及格线 (45)',
          data: recent.map(() => 45),
          borderColor: '#10b981',
          borderDash: [5, 5],
          borderWidth: 1.5,
          pointRadius: 0,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: { color: tickColor, font: { size: 11 } },
        },
      },
      scales: {
        y: {
          min: 0,
          max: 75,
          grid: { color: gridColor },
          ticks: { color: tickColor },
        },
        x: {
          grid: { display: false },
          ticks: { color: tickColor },
        },
      },
    },
  });
}

onMounted(() => {
  void quiz.refreshPendingCount();
  void renderExamChart();
});

watch(
  () => [auth.examHistory.length, settings.theme],
  () => {
    void renderExamChart();
  }
);

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.destroy();
    chartInstance = null;
  }
});
</script>

<template>
  <div class="space-y-5">
    <!-- 离线待同步提醒条 -->
    <div
      v-if="quiz.pendingOfflineCount > 0"
      class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 text-xs"
    >
      <div class="flex items-center gap-2">
        <CloudUpload class="w-4 h-4 shrink-0" />
        <span>本地 IndexedDB 有 <strong>{{ quiz.pendingOfflineCount }}</strong> 条离线刷题记录等待同步至云端。</span>
      </div>
      <button
        type="button"
        :disabled="syncingQueue || !auth.isOnline"
        @click="handleSyncOffline"
        class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-medium transition"
      >
        <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': syncingQueue }" />
        <span>{{ syncingQueue ? '同步中...' : '立即同步云端' }}</span>
      </button>
    </div>

    <!-- 顶部欢迎与考期状态 -->
    <section class="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div class="inline-flex items-center gap-2 text-xs font-medium text-indigo-600 dark:text-indigo-400">
            <span>{{ auth.currentSubject }}</span>
            <span>·</span>
            <span>连续打卡 {{ auth.dashboard?.streak_days ?? 0 }} 天</span>
          </div>
          <h1 class="text-xl sm:text-2xl font-bold mt-1">
            欢迎回来，{{ auth.profile?.username || '备考学员' }}
          </h1>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
            距离目标考期还剩 <strong class="text-slate-800 dark:text-slate-100">{{ auth.examCountdownDays }}</strong> 天 · 题库覆盖率 {{ bankCoverage }}%（{{ auth.dashboard?.total_answered ?? 0 }}/{{ auth.dashboard?.total_in_bank ?? 0 }}）
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <RouterLink
            to="/quiz"
            class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium shadow-sm shadow-indigo-500/25 transition"
          >
            <Flame class="w-4 h-4" />
            <span>开始刷题</span>
            <ArrowRight class="w-4 h-4" />
          </RouterLink>
          <RouterLink
            to="/wrong-book"
            class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-sm font-medium transition"
          >
            <RotateCcw class="w-4 h-4 text-rose-500" />
            <span>错题攻坚 ({{ auth.dashboard?.wrong_book_count ?? 0 }})</span>
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- 四大核心真实指标 -->
    <section class="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
      <div class="rounded-2xl p-4 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80">
        <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>累计刷题</span>
          <Layers class="w-4 h-4 text-indigo-500" />
        </div>
        <div class="text-2xl font-bold mt-2 tabular-nums">
          {{ auth.dashboard?.total_answered ?? 0 }}
        </div>
        <div class="text-[11px] text-slate-400 mt-1">今日已刷 {{ auth.dashboard?.today_answered ?? 0 }} 题</div>
      </div>

      <div class="rounded-2xl p-4 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80">
        <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>真实正确率</span>
          <Target class="w-4 h-4 text-emerald-500" />
        </div>
        <div class="text-2xl font-bold mt-2 tabular-nums text-emerald-600 dark:text-emerald-400">
          {{ accuracyPercent }}%
        </div>
        <div class="text-[11px] text-slate-400 mt-1">目标线 ≥ 60%（45/75 分）</div>
      </div>

      <div class="rounded-2xl p-4 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80">
        <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>错题本待攻克</span>
          <Flame class="w-4 h-4 text-rose-500" />
        </div>
        <div class="text-2xl font-bold mt-2 tabular-nums text-rose-600 dark:text-rose-400">
          {{ auth.dashboard?.wrong_book_count ?? 0 }}
        </div>
        <div class="text-[11px] text-slate-400 mt-1">连续做对 2 次自动移出</div>
      </div>

      <div class="rounded-2xl p-4 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80">
        <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>SRS 待复习</span>
          <BookMarked class="w-4 h-4 text-sky-500" />
        </div>
        <div class="text-2xl font-bold mt-2 tabular-nums text-sky-600 dark:text-sky-400">
          {{ auth.dashboard?.due_reviews_count ?? 0 }}
        </div>
        <div class="text-[11px] text-slate-400 mt-1">艾宾浩斯遗忘曲线调度</div>
      </div>
    </section>

    <!-- 六大核心知识域真实掌握度 + 模考趋势图 -->
    <section class="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div class="lg:col-span-7 rounded-2xl p-5 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80">
        <div class="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2 class="text-sm sm:text-base font-bold">核心知识域掌握度</h2>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              基于真实作答统计（≥ 5 题计入达标评估）· 点击任意知识域直接专项刷题
            </p>
          </div>
          <span class="shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-medium border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400">
            目标线 ≥ 60%
          </span>
        </div>

        <div v-if="domainList.length" class="space-y-3.5">
          <button
            v-for="d in domainList"
            :key="d.domain"
            type="button"
            @click="jumpToDomain(d.domain)"
            class="w-full text-left group"
          >
            <div class="flex items-center justify-between text-xs sm:text-sm mb-1.5">
              <span class="font-medium text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition">
                {{ d.domain }}
              </span>
              <span class="font-mono text-xs" :class="domainTextClass(d)">
                <template v-if="d.total > 0">
                  <strong>{{ Math.round(d.accuracy) }}%</strong>
                  <span class="opacity-80 ml-1">({{ d.correct }}/{{ d.total }}题{{ d.total < 5 ? ' · 样本少' : '' }})</span>
                </template>
                <template v-else>
                  <span class="text-slate-400">未刷 (题库 {{ d.bank_total }} 题)</span>
                </template>
              </span>
            </div>
            <div class="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800/90 overflow-hidden">
              <div
                class="h-full rounded-full transition-all duration-500"
                :class="domainBarClass(d)"
                :style="{ width: `${d.total > 0 ? Math.max(4, Math.min(100, Math.round(d.accuracy))) : 0}%` }"
              />
            </div>
          </button>
        </div>

        <div v-else class="py-10 text-center text-xs text-slate-400">
          暂无知识域作答统计，点击上方「开始刷题」积累你的真实能力画像。
        </div>
      </div>

      <!-- 全真模考分数趋势（Chart.js 按需懒加载） -->
      <div class="lg:col-span-5 rounded-2xl p-5 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 flex flex-col">
        <div class="flex items-center justify-between mb-3">
          <div>
            <h2 class="text-sm sm:text-base font-bold">模考成绩趋势</h2>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">最近 10 次全真模拟考得分曲线</p>
          </div>
          <CheckCircle2 class="w-4 h-4 text-emerald-500" />
        </div>

        <div v-if="auth.examHistory.length" class="flex-1 min-h-[220px] relative">
          <canvas ref="chartCanvas" />
        </div>
        <div v-else class="flex-1 min-h-[200px] flex flex-col items-center justify-center text-center text-xs text-slate-400">
          <p>暂无模考成绩记录</p>
          <RouterLink to="/exam" class="mt-2 text-indigo-600 dark:text-indigo-400 hover:underline">
            前往全真模考 →
          </RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>
