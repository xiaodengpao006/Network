<script setup lang="ts">
import { computed } from 'vue';
import {
  FolderKanban,
  Plus,
  Upload,
  Database,
  KeyRound,
  Calendar,
  Power,
} from 'lucide-vue-next';

const props = defineProps<{
  vm: Record<string, any>;
}>();

const subjects = computed<any[]>(() => props.vm.subjects || []);
</script>

<template>
  <div class="manage-view w-full px-3 sm:px-6 pt-4 sm:pt-5">
    <div class="max-w-[1040px] mx-auto space-y-5 pb-20 md:pb-8">
      <div class="glass-card p-5 sm:p-7 space-y-5">
        <div class="flex items-center justify-between flex-wrap gap-3 pb-4 border-b border-slate-200/70 dark:border-white/[0.08]">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-10 h-10 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0">
              <FolderKanban class="w-5 h-5" />
            </div>
            <div class="min-w-0">
              <h3 class="text-[16px] font-bold text-slate-900 dark:text-white">题库与数据维护中心</h3>
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                支持手工单题录入、批量 JSON/CSV 导入、富文本截图上传与数据库热备份
              </p>
            </div>
          </div>

          <div class="flex gap-2 flex-wrap">
            <button
              type="button"
              @click="vm.openAddModal?.()"
              class="btn-primary h-9 px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus class="w-3.5 h-3.5" />
              <span>手工录入单题</span>
            </button>
            <button
              type="button"
              @click="vm.showImportModal = true"
              class="h-9 px-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer shadow-sm"
            >
              <Upload class="w-3.5 h-3.5" />
              <span>AI 批量 JSON 导入</span>
            </button>
            <button
              v-if="vm.isAdmin"
              type="button"
              @click="vm.downloadDBBackup?.()"
              class="btn-secondary h-9 px-3.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Database class="w-3.5 h-3.5 text-indigo-500" />
              <span>热备份 quiz.db</span>
            </button>
            <button
              type="button"
              @click="vm.showPasswordModal = true"
              class="btn-secondary h-9 px-3.5 rounded-xl text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
            >
              <KeyRound class="w-3.5 h-3.5 text-slate-500" />
              <span>修改密码</span>
            </button>
          </div>
        </div>

        <!-- 数据运维提示 -->
        <div class="inset-zone p-4 border-l-[3px] border-l-indigo-500 text-[13px] text-slate-700 dark:text-slate-200 space-y-1.5">
          <div class="font-semibold text-indigo-700 dark:text-indigo-300 inline-flex items-center gap-1.5">
            <Database class="w-4 h-4" />
            <span>服务器热备份与安全性指南</span>
          </div>
          <p class="leading-relaxed">
            • 数据库采用纯 Go 编译嵌入式 SQLite（WAL 模式），支持优雅停机自动刷盘，数据全部保存在
            <code class="bg-slate-200/80 dark:bg-slate-800 px-1.5 py-0.5 rounded font-mono text-xs">quiz.db</code> 中。
          </p>
          <p class="leading-relaxed">
            • 点击「热备份 quiz.db」通过认证请求头拉取最新全量快照（不在 URL 暴露 Token），也可配合
            <code class="bg-slate-200/80 dark:bg-slate-800 px-1.5 py-0.5 rounded font-mono text-xs">deploy/</code> 定时脚本冷备。
          </p>
        </div>

        <!-- 考期规划与备考科目调度 -->
        <div class="pt-2 space-y-3">
          <div class="flex items-center justify-between flex-wrap gap-2">
            <h4 class="font-semibold text-slate-900 dark:text-white text-sm inline-flex items-center gap-2">
              <Calendar class="w-4 h-4 text-indigo-500" />
              <span>软考考期与备考科目调度中心</span>
            </h4>
            <span class="text-xs text-slate-400">支持独立控制各科目的启动与休眠状态</span>
          </div>

          <div class="space-y-2.5">
            <div
              v-for="sub in subjects"
              :key="sub.name"
              class="inset-zone p-4 rounded-2xl flex items-center justify-between flex-wrap gap-3 hover:border-indigo-400/45 transition"
            >
              <div class="min-w-0">
                <div class="font-semibold text-sm text-slate-900 dark:text-white flex items-center gap-2 flex-wrap">
                  <span>{{ sub.display_name }}</span>
                  <span
                    :class="
                      sub.is_active
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-200/70 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                    "
                    class="text-[11px] px-2 py-0.5 rounded-full font-semibold inline-flex items-center gap-1"
                  >
                    <span
                      class="w-1.5 h-1.5 rounded-full"
                      :class="sub.is_active ? 'bg-emerald-500' : 'bg-slate-400'"
                    ></span>
                    {{ sub.is_active ? '运行中' : '休眠中' }}
                  </span>
                </div>
                <div class="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  目标考试时间：
                  <span class="font-mono text-slate-800 dark:text-slate-200 font-semibold tabular-nums">
                    {{ sub.exam_date || '无特定考期' }}
                  </span>
                  <span v-if="sub.exam_date" class="ml-2 text-indigo-600 dark:text-indigo-400 font-semibold tabular-nums">
                    (倒计时约 {{ sub.remaining_days }} 天)
                  </span>
                </div>
                <div class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{{ sub.description }}</div>
              </div>

              <div class="flex items-center gap-2 shrink-0">
                <button
                  v-if="sub.exam_date"
                  type="button"
                  @click="vm.openExamDateModal?.(sub.name, sub.exam_date)"
                  class="btn-secondary h-8 px-3 rounded-xl text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                >
                  <Calendar class="w-3.5 h-3.5" />
                  <span>修改考期</span>
                </button>
                <button
                  type="button"
                  @click="vm.handleToggleSubject?.(sub.name, !sub.is_active)"
                  :class="
                    sub.is_active
                      ? 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-800 dark:text-amber-300 border border-amber-500/30'
                      : 'btn-primary'
                  "
                  class="h-8 px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 transition cursor-pointer"
                >
                  <Power class="w-3.5 h-3.5" />
                  <span>{{ sub.is_active ? '暂停/休眠' : '手动启动' }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.manage-view {
  overflow-x: clip;
}
</style>
