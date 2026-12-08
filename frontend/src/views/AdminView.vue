<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { Calendar, CheckCircle2, Database, Loader2, ShieldCheck, Sparkles, Wifi } from 'lucide-vue-next';
import { ApiError, api, getAuthToken } from '@/api/client';
import { useAuthStore } from '@/stores/auth';
import type { AISettingsResp } from '@/types/api';

const auth = useAuthStore();

const baseUrl = ref('');
const model = ref('');
const apiKey = ref('');
const maskedKey = ref('');
const hasKey = ref(false);
const aiSaving = ref(false);
const aiTesting = ref(false);
const aiMsg = ref('');
const aiErr = ref('');

const backingUp = ref(false);
const subjectMsg = ref('');

async function loadAISettings() {
  try {
    const res = await api.get<AISettingsResp>('/admin/ai/settings');
    baseUrl.value = res.base_url || '';
    model.value = res.model || '';
    maskedKey.value = res.masked_key || '';
    hasKey.value = Boolean(res.has_key);
  } catch (err) {
    aiErr.value = err instanceof ApiError ? err.message : '加载 AI 配置失败（仅管理员可访问）';
  }
}

async function saveAISettings() {
  aiSaving.value = true;
  aiMsg.value = '';
  aiErr.value = '';
  try {
    await api.post('/admin/ai/settings', {
      base_url: baseUrl.value.trim(),
      model: model.value.trim(),
      api_key: apiKey.value.trim(),
    });
    apiKey.value = '';
    aiMsg.value = 'AI 配置已保存至云端数据库';
    await loadAISettings();
  } catch (err) {
    aiErr.value = err instanceof ApiError ? err.message : '保存 AI 配置失败';
  } finally {
    aiSaving.value = false;
  }
}

async function testAI() {
  aiTesting.value = true;
  aiMsg.value = '';
  aiErr.value = '';
  try {
    await api.post('/admin/ai/test', {
      base_url: baseUrl.value.trim(),
      model: model.value.trim(),
      api_key: apiKey.value.trim(),
    });
    aiMsg.value = 'AI 接口连通性测试通过！';
  } catch (err) {
    aiErr.value = err instanceof ApiError ? err.message : 'AI 接口连通性测试失败';
  } finally {
    aiTesting.value = false;
  }
}

async function updateExamDate(name: string, dateVal: string) {
  subjectMsg.value = '';
  await api.post('/subjects/exam-date', { name, exam_date: dateVal });
  subjectMsg.value = `已更新「${name}」考期为 ${dateVal}`;
  void auth.loadBootstrap();
}

async function downloadBackup() {
  backingUp.value = true;
  try {
    const resp = await fetch('/api/admin/backup/db', {
      headers: { Authorization: `Bearer ${getAuthToken()}` },
    });
    if (!resp.ok) throw new Error(`备份下载失败 (${resp.status})`);
    const blob = await resp.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rk-quiz-backup-${new Date().toISOString().slice(0, 10)}.db`;
    a.click();
    URL.revokeObjectURL(url);
  } finally {
    backingUp.value = false;
  }
}

onMounted(() => {
  if (auth.profile?.is_admin) {
    void loadAISettings();
  }
});
</script>

<template>
  <div v-if="!auth.profile?.is_admin" class="rounded-2xl p-10 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 text-center text-sm text-rose-500">
    当前账号非管理员，无权访问系统管控后台。
  </div>

  <div v-else class="space-y-5 max-w-4xl">
    <!-- 1. AI 服务全局配置 -->
    <section class="rounded-2xl p-5 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 space-y-4">
      <div class="flex items-center justify-between">
        <h1 class="text-base font-bold flex items-center gap-2">
          <Sparkles class="w-4 h-4 text-indigo-500" />
          <span>AI 助教服务全局配置</span>
        </h1>
        <span
          class="text-xs px-2.5 py-0.5 rounded-full"
          :class="hasKey ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-amber-500/15 text-amber-600'"
        >
          {{ hasKey ? `已配置密钥 (${maskedKey})` : '未配置 API Key' }}
        </span>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div>
          <label class="block text-slate-500 mb-1">API Base URL（OpenAI / DeepSeek / Gemini 兼容）</label>
          <input
            v-model="baseUrl"
            type="text"
            placeholder="https://api.deepseek.com/v1"
            class="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono"
          />
        </div>
        <div>
          <label class="block text-slate-500 mb-1">模型名称 (Model)</label>
          <input
            v-model="model"
            type="text"
            placeholder="deepseek-chat / gemini-2.5-flash"
            class="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono"
          />
        </div>
        <div class="sm:col-span-2">
          <label class="block text-slate-500 mb-1">API Key（留空则保持原有密钥不变）</label>
          <input
            v-model="apiKey"
            type="password"
            placeholder="输入新 API Key..."
            class="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-mono"
          />
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          :disabled="aiSaving"
          @click="saveAISettings"
          class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold"
        >
          <Loader2 v-if="aiSaving" class="w-3.5 h-3.5 animate-spin" />
          <ShieldCheck v-else class="w-3.5 h-3.5" />
          <span>保存配置</span>
        </button>
        <button
          type="button"
          :disabled="aiTesting"
          @click="testAI"
          class="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-xs font-medium"
        >
          <Loader2 v-if="aiTesting" class="w-3.5 h-3.5 animate-spin" />
          <Wifi v-else class="w-3.5 h-3.5 text-emerald-500" />
          <span>测试连通性</span>
        </button>
        <span v-if="aiMsg" class="text-xs text-emerald-600 dark:text-emerald-400 inline-flex items-center gap-1">
          <CheckCircle2 class="w-3.5 h-3.5" /> {{ aiMsg }}
        </span>
        <span v-if="aiErr" class="text-xs text-rose-500">{{ aiErr }}</span>
      </div>
    </section>

    <!-- 2. 科目与考期倒计时管理 -->
    <section class="rounded-2xl p-5 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 space-y-3">
      <h2 class="text-base font-bold flex items-center gap-2">
        <Calendar class="w-4 h-4 text-sky-500" />
        <span>备考科目与目标考期设置</span>
      </h2>
      <div class="space-y-2.5">
        <div
          v-for="s in auth.subjects"
          :key="s.name"
          class="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800 text-xs"
        >
          <div>
            <div class="font-semibold text-sm">{{ s.name }}</div>
            <div class="text-slate-400">当前考期：{{ s.exam_date || '未设置' }}</div>
          </div>
          <div class="flex items-center gap-2">
            <input
              :value="s.exam_date || ''"
              type="text"
              placeholder="2027-05-22 09:00:00"
              @change="updateExamDate(s.name, ($event.target as HTMLInputElement).value)"
              class="px-3 py-1.5 rounded-lg font-mono bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 w-44"
            />
          </div>
        </div>
      </div>
      <p v-if="subjectMsg" class="text-xs text-emerald-600 dark:text-emerald-400">{{ subjectMsg }}</p>
    </section>

    <!-- 3. SQLite 在线一致性热备份 -->
    <section class="rounded-2xl p-5 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h2 class="text-base font-bold flex items-center gap-2">
          <Database class="w-4 h-4 text-emerald-500" />
          <span>SQLite 数据库在线热备份</span>
        </h2>
        <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
          后端通过 <code>VACUUM INTO</code> 生成一致性快照，零锁库下载完整题库与全站学习档案。
        </p>
      </div>
      <button
        type="button"
        :disabled="backingUp"
        @click="downloadBackup"
        class="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold"
      >
        <Loader2 v-if="backingUp" class="w-4 h-4 animate-spin" />
        <Database v-else class="w-4 h-4" />
        <span>下载一致性快照 (.db)</span>
      </button>
    </section>
  </div>
</template>
