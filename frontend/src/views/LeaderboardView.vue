<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { Award, Flame, Loader2, RefreshCw, Trophy } from 'lucide-vue-next';
import { api } from '@/api/client';
import type { LeaderboardResp } from '@/types/api';

const data = ref<LeaderboardResp | null>(null);
const loading = ref(false);

async function loadLeaderboard() {
  loading.value = true;
  try {
    data.value = await api.get<LeaderboardResp>('/leaderboard');
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  void loadLeaderboard();
});
</script>

<template>
  <div class="space-y-4">
    <section class="rounded-2xl p-5 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-lg sm:text-xl font-bold flex items-center gap-2">
          <Trophy class="w-5 h-5 text-amber-500" />
          <span>全服学习战力排行榜</span>
        </h1>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
          共 {{ data?.total_users ?? 0 }} 位备考学员 · 你的当前排名：
          <strong class="text-indigo-600 dark:text-indigo-400">#{{ data?.my_rank ?? '-' }}</strong>
        </p>
      </div>
      <button
        type="button"
        @click="loadLeaderboard"
        class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700"
      >
        <RefreshCw class="w-3.5 h-3.5" :class="{ 'animate-spin': loading }" /> 刷新榜单
      </button>
    </section>

    <div v-if="loading" class="py-12 flex justify-center">
      <Loader2 class="w-6 h-6 animate-spin text-indigo-500" />
    </div>

    <section
      v-else
      class="rounded-2xl bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 overflow-hidden"
    >
      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead class="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200/70 dark:border-slate-800">
            <tr>
              <th class="px-4 py-3">排名</th>
              <th class="px-4 py-3">学员</th>
              <th class="px-4 py-3">综合战力</th>
              <th class="px-4 py-3">刷题量</th>
              <th class="px-4 py-3">正确率</th>
              <th class="px-4 py-3">最高模考</th>
              <th class="px-4 py-3">连签</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200/60 dark:divide-slate-800/60">
            <tr
              v-for="u in data?.rankings || []"
              :key="u.user_id"
              :class="u.is_current_user ? 'bg-indigo-500/10 font-medium' : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'"
            >
              <td class="px-4 py-3 font-mono font-bold">
                <span v-if="u.rank === 1" class="text-amber-500">🥇 #1</span>
                <span v-else-if="u.rank === 2" class="text-slate-400">🥈 #2</span>
                <span v-else-if="u.rank === 3" class="text-amber-700 dark:text-amber-400">🥉 #3</span>
                <span v-else class="text-slate-500">#{{ u.rank }}</span>
              </td>
              <td class="px-4 py-3 flex items-center gap-2">
                <span>{{ u.username }}</span>
                <span
                  v-if="u.is_current_user"
                  class="px-1.5 py-0.5 rounded text-[10px] bg-indigo-600 text-white"
                >
                  我
                </span>
              </td>
              <td class="px-4 py-3 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                <span class="inline-flex items-center gap-1"><Award class="w-3.5 h-3.5" /> {{ u.power_score }}</span>
              </td>
              <td class="px-4 py-3 font-mono">{{ u.total_answered }}</td>
              <td class="px-4 py-3 font-mono text-emerald-600 dark:text-emerald-400">{{ Math.round(u.accuracy) }}%</td>
              <td class="px-4 py-3 font-mono">{{ u.best_exam_score }} 分</td>
              <td class="px-4 py-3 font-mono">
                <span class="inline-flex items-center gap-1 text-amber-500"><Flame class="w-3.5 h-3.5" /> {{ u.streak_days }}天</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>
