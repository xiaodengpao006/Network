<script setup lang="ts">
import { computed } from 'vue';
import { Trophy, Share2, Medal, Award } from 'lucide-vue-next';

const props = defineProps<{
  vm: Record<string, any>;
}>();

const leaderboardData = computed<Record<string, any>>(
  () => props.vm.leaderboardData || { total_users: 0, my_rank: 0, rankings: [] }
);
const rankings = computed<any[]>(() => leaderboardData.value.rankings || []);
</script>

<template>
  <div class="leaderboard-view w-full px-3 sm:px-6 pt-4 sm:pt-5">
    <div class="max-w-[1200px] mx-auto space-y-6 pb-20 md:pb-8">
      <!-- 顶部黑曜石横幅 -->
      <div class="obsidian-surface text-white p-5 sm:p-6 flex items-center justify-between flex-wrap gap-4">
        <div class="relative z-10 min-w-0">
          <div class="flex items-center gap-2">
            <Trophy class="w-5 h-5 text-amber-400 shrink-0" />
            <h2 class="text-base sm:text-lg font-bold">学员练习榜单</h2>
          </div>
          <p class="text-xs text-slate-600 dark:text-slate-300/90 mt-1 leading-relaxed">
            各用户答题记录与错题数据独立隔离；榜单综合统计做对题数、模考最高分与连续学习天数。
          </p>
        </div>

        <div class="relative z-10 flex items-center gap-2.5 sm:gap-3 flex-wrap tabular-nums">
          <div class="countdown-box px-3.5 py-2 rounded-xl text-center">
            <div class="text-[11px] text-slate-500 dark:text-slate-300/80 font-medium">注册学员</div>
            <div class="text-base font-bold text-slate-900 dark:text-white font-mono">{{ leaderboardData.total_users || 0 }} 人</div>
          </div>
          <div class="countdown-box px-3.5 py-2 rounded-xl text-center">
            <div class="text-[11px] text-slate-500 dark:text-slate-300/80 font-medium">我的排名</div>
            <div class="text-base font-bold text-amber-600 dark:text-amber-300 font-mono">
              第 {{ leaderboardData.my_rank || '-' }} 名
            </div>
          </div>
          <button
            type="button"
            @click="vm.showShareModal = true"
            class="btn-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Share2 class="w-3.5 h-3.5" />
            <span>邀请好友</span>
          </button>
        </div>
      </div>

      <!-- 排行榜表格 -->
      <div class="exam-paper-card overflow-hidden">
        <div class="p-4 bg-slate-50 dark:bg-white/[0.03] border-b border-slate-200/70 dark:border-white/10 flex items-center justify-between">
          <div class="font-bold text-sm text-slate-800 dark:text-zinc-100">综合战力榜单</div>
          <button
            type="button"
            @click="vm.loadLeaderboard?.()"
            class="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-bold cursor-pointer"
          >
            刷新排名
          </button>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr class="border-b border-slate-200/70 dark:border-white/10 text-xs font-bold uppercase text-slate-500 dark:text-zinc-400 bg-slate-50/50 dark:bg-white/[0.02]">
                <th class="py-3 px-4">排名</th>
                <th class="py-3 px-4">学员昵称</th>
                <th class="py-3 px-4">综合战力分</th>
                <th class="py-3 px-4">刷题总量</th>
                <th class="py-3 px-4">综合正确率</th>
                <th class="py-3 px-4">模考最高分</th>
                <th class="py-3 px-4">连续打卡</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-white/[0.06] text-sm">
              <tr
                v-for="user in rankings"
                :key="user.user_id"
                :class="
                  user.is_current_user
                    ? 'bg-indigo-500/10 font-semibold text-indigo-900 dark:text-indigo-200'
                    : 'hover:bg-slate-50/60 dark:hover:bg-white/[0.03] text-slate-700 dark:text-zinc-200'
                "
              >
                <td class="py-3.5 px-4 font-bold">
                  <span
                    v-if="user.rank === 1"
                    class="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-amber-500/15 text-amber-500"
                  >
                    <Trophy class="w-4 h-4" />
                  </span>
                  <span
                    v-else-if="user.rank === 2"
                    class="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-slate-400/15 text-slate-400"
                  >
                    <Medal class="w-4 h-4" />
                  </span>
                  <span
                    v-else-if="user.rank === 3"
                    class="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-orange-500/15 text-orange-500"
                  >
                    <Award class="w-4 h-4" />
                  </span>
                  <span v-else class="text-slate-500 dark:text-slate-400 font-mono ml-1.5 tabular-nums">
                    #{{ user.rank }}
                  </span>
                </td>
                <td class="py-3.5 px-4 font-bold">
                  <div class="flex items-center gap-2">
                    <span>{{ user.username }}</span>
                    <span
                      v-if="user.is_current_user"
                      class="px-1.5 py-0.5 bg-indigo-600 text-white text-xs rounded-md font-bold"
                    >
                      我
                    </span>
                  </div>
                </td>
                <td class="py-3.5 px-4">
                  <span class="font-extrabold text-amber-600 dark:text-amber-400 font-mono">
                    {{ user.power_score }}
                  </span>
                  分
                </td>
                <td class="py-3.5 px-4 font-mono">{{ user.total_answered }} 题</td>
                <td class="py-3.5 px-4 font-mono">
                  <span
                    :class="
                      user.accuracy >= 60
                        ? 'text-emerald-600 dark:text-emerald-400 font-bold'
                        : 'text-slate-600 dark:text-zinc-300'
                    "
                  >
                    {{ Number(user.accuracy || 0).toFixed(1) }}%
                  </span>
                </td>
                <td class="py-3.5 px-4 font-mono">
                  <span
                    v-if="user.best_exam_score >= 45"
                    class="text-emerald-600 dark:text-emerald-400 font-bold"
                  >
                    {{ user.best_exam_score }}分 (及格)
                  </span>
                  <span
                    v-else-if="user.best_exam_score > 0"
                    class="text-amber-600 dark:text-amber-400 font-bold"
                  >
                    {{ user.best_exam_score }}分
                  </span>
                  <span v-else class="text-slate-400 dark:text-zinc-500">暂无</span>
                </td>
                <td class="py-3.5 px-4 font-mono text-orange-600 dark:text-orange-400 font-bold">
                  {{ user.streak_days }} 天
                </td>
              </tr>
              <tr v-if="rankings.length === 0">
                <td colspan="7" class="py-8 text-center text-slate-500 dark:text-zinc-400">
                  暂无学员上榜，快分享链接给好友一起刷题吧！
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.leaderboard-view {
  overflow-x: clip;
}
</style>
