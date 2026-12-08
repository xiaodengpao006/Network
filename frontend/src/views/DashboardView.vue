<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import { ArrowRight, CheckCircle2, Flame, Layers, Target } from 'lucide-vue-next';
import { useAuthStore } from '@/stores/auth';
import MathText from '@/components/MathText.vue';
import MarkdownView from '@/components/MarkdownView.vue';

const auth = useAuthStore();

const accuracyPercent = computed(() => {
  const val = auth.dashboard?.overall_accuracy ?? 0;
  return val <= 1 ? Math.round(val * 100) : Math.round(val);
});

const sampleCliMarkdown = [
  '```text',
  '[Huawei] dhcp enable',
  '[Huawei] ip pool POOL_STAFF',
  '[Huawei-ip-pool-POOL_STAFF] network 192.168.20.0 mask 255.255.255.0',
  '[Huawei-ip-pool-POOL_STAFF] gateway-list 192.168.20.1',
  '```',
].join('\n');
</script>

<template>
  <div class="space-y-6">
    <!-- 顶部欢迎与考期状态 -->
    <section class="rounded-2xl p-5 sm:p-6 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 shadow-sm">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p class="text-xs font-medium text-indigo-600 dark:text-indigo-400">
            v2.0 Phase 1 · Go + SQLite 云端同步已连接
          </p>
          <h1 class="text-xl sm:text-2xl font-bold mt-1">
            欢迎回来，{{ auth.profile?.username || '备考学员' }}
          </h1>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
            当前备考科目：{{ auth.currentSubject }} · 距离目标考期还剩 {{ auth.examCountdownDays }} 天
          </p>
        </div>

        <RouterLink
          to="/quiz"
          class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium shadow-sm shadow-indigo-500/25 transition"
        >
          <Flame class="w-4 h-4" />
          <span>立即刷题</span>
          <ArrowRight class="w-4 h-4" />
        </RouterLink>
      </div>
    </section>

    <!-- 真实统计指标卡片 -->
    <section class="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
      <div class="rounded-2xl p-4 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80">
        <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>累计刷题</span>
          <Layers class="w-4 h-4 text-indigo-500" />
        </div>
        <div class="text-2xl font-bold mt-2 tabular-nums">
          {{ auth.dashboard?.total_answered ?? 0 }}
        </div>
      </div>

      <div class="rounded-2xl p-4 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80">
        <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>真实正确率</span>
          <Target class="w-4 h-4 text-emerald-500" />
        </div>
        <div class="text-2xl font-bold mt-2 tabular-nums text-emerald-600 dark:text-emerald-400">
          {{ accuracyPercent }}%
        </div>
      </div>

      <div class="rounded-2xl p-4 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80">
        <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>待攻坚错题</span>
          <Flame class="w-4 h-4 text-rose-500" />
        </div>
        <div class="text-2xl font-bold mt-2 tabular-nums text-rose-600 dark:text-rose-400">
          {{ auth.dashboard?.wrong_count ?? 0 }}
        </div>
      </div>

      <div class="rounded-2xl p-4 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80">
        <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>今日已刷</span>
          <CheckCircle2 class="w-4 h-4 text-sky-500" />
        </div>
        <div class="text-2xl font-bold mt-2 tabular-nums">
          {{ auth.dashboard?.today_answered ?? 0 }}
        </div>
      </div>
    </section>

    <!-- Phase 1 核心渲染底座自检（KaTeX MathText + 护眼 CLI MarkdownView） -->
    <section class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div class="rounded-2xl p-5 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80">
        <h2 class="text-sm font-semibold mb-2">KaTeX 专用公式组件（&lt;MathText&gt;）</h2>
        <p class="text-xs text-slate-500 dark:text-slate-400 mb-3">
          海明码校验位数公式与香农定理（零 MathJax，极速本地渲染）：
        </p>
        <div class="rounded-xl p-3.5 bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 space-y-2">
          <MathText formula="2^r \ge k + r + 1" :display-mode="true" />
          <MathText formula="C = W \cdot \log_2\left(1 + \frac{S}{N}\right)" :display-mode="true" />
        </div>
      </div>

      <div class="rounded-2xl p-5 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80">
        <h2 class="text-sm font-semibold mb-2">护眼华为 CLI 渲染组件（&lt;MarkdownView&gt;）</h2>
        <p class="text-xs text-slate-500 dark:text-slate-400 mb-2">
          完整继承 v1.9.30 护眼深灰底色与提示符降权高亮：
        </p>
        <MarkdownView :content="sampleCliMarkdown" />
      </div>
    </section>
  </div>
</template>
