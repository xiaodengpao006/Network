<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { Brain, KeyRound, Loader2, Plus, Sliders, Trash2 } from 'lucide-vue-next';
import { ApiError, api } from '@/api/client';
import { useSettingsStore, type FontScale } from '@/stores/settings';
import type { UserMemory } from '@/types/api';

const settings = useSettingsStore();

// AI 三层记忆档案
const memories = ref<UserMemory[]>([]);
const memLoading = ref(false);
const newMemCategory = ref('weakness');
const newMemDomain = ref('路由与交换技术');
const newMemSummary = ref('');
const memSaving = ref(false);

// 修改密码
const oldPassword = ref('');
const newPassword = ref('');
const pwdMsg = ref('');
const pwdErr = ref('');
const pwdSaving = ref(false);

async function loadMemories() {
  memLoading.value = true;
  try {
    const list = await api.get<UserMemory[]>('/ai/memories');
    memories.value = Array.isArray(list) ? list : [];
  } finally {
    memLoading.value = false;
  }
}

async function addMemory() {
  if (!newMemSummary.value.trim() || memSaving.value) return;
  memSaving.value = true;
  try {
    await api.post('/ai/memories', {
      category: newMemCategory.value,
      domain: newMemDomain.value,
      summary: newMemSummary.value.trim(),
    });
    newMemSummary.value = '';
    await loadMemories();
  } finally {
    memSaving.value = false;
  }
}

async function deleteMemory(id: number) {
  await api.del(`/ai/memories/${id}`);
  memories.value = memories.value.filter((m) => m.id !== id);
}

async function changePassword() {
  pwdMsg.value = '';
  pwdErr.value = '';
  if (newPassword.value.trim().length < 6) {
    pwdErr.value = '新密码长度至少 6 位';
    return;
  }
  pwdSaving.value = true;
  try {
    await api.post('/change-password', {
      old_password: oldPassword.value,
      new_password: newPassword.value,
    });
    oldPassword.value = '';
    newPassword.value = '';
    pwdMsg.value = '密码已修改成功';
  } catch (err) {
    pwdErr.value = err instanceof ApiError ? err.message : '修改密码失败';
  } finally {
    pwdSaving.value = false;
  }
}

onMounted(() => {
  void loadMemories();
});
</script>

<template>
  <div class="space-y-5 max-w-4xl">
    <!-- 1. 护眼光学滤镜与阅读排版微调 -->
    <section class="rounded-2xl p-5 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 space-y-4">
      <h1 class="text-base font-bold flex items-center gap-2">
        <Sliders class="w-4 h-4 text-indigo-500" />
        <span>护眼光学滤镜与阅读设置</span>
      </h1>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div class="space-y-2">
          <div class="flex justify-between">
            <span class="font-medium">光学防蓝光暖度</span>
            <span class="font-mono text-indigo-600 dark:text-indigo-400">{{ settings.eyeWarmth }}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="50"
            :value="settings.eyeWarmth"
            @input="settings.setEyeWarmth(Number(($event.target as HTMLInputElement).value))"
            class="w-full accent-indigo-600"
          />
        </div>

        <div class="space-y-2">
          <div class="flex justify-between">
            <span class="font-medium">屏幕柔和亮度</span>
            <span class="font-mono text-indigo-600 dark:text-indigo-400">{{ settings.eyeBrightness }}%</span>
          </div>
          <input
            type="range"
            min="65"
            max="100"
            :value="settings.eyeBrightness"
            @input="settings.setEyeBrightness(Number(($event.target as HTMLInputElement).value))"
            class="w-full accent-indigo-600"
          />
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2 text-xs pt-1">
        <span class="text-slate-500 mr-1">全局阅读字号：</span>
        <button
          v-for="opt in (['sm', 'base', 'lg'] as FontScale[])"
          :key="opt"
          type="button"
          @click="settings.setFontScale(opt)"
          class="px-3 py-1.5 rounded-lg border transition"
          :class="
            settings.fontScale === opt
              ? 'border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-semibold'
              : 'border-slate-200 dark:border-slate-700'
          "
        >
          {{ opt === 'sm' ? '紧凑' : opt === 'base' ? '标准' : '护眼大字' }}
        </button>
      </div>
    </section>

    <!-- 2. AI 三层学习记忆档案（云端持久化） -->
    <section class="rounded-2xl p-5 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 space-y-4">
      <div class="flex items-center justify-between">
        <div>
          <h2 class="text-base font-bold flex items-center gap-2">
            <Brain class="w-4 h-4 text-sky-500" />
            <span>个人 AI 长期学习记忆档案</span>
          </h2>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            存储在云端 SQLite 数据库中，AI 架构师为你解析试题时会自动参考你的薄弱项与学习偏好。
          </p>
        </div>
      </div>

      <form @submit.prevent="addMemory" class="flex flex-wrap gap-2">
        <select
          v-model="newMemCategory"
          class="px-3 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
        >
          <option value="weakness">薄弱项</option>
          <option value="preference">讲解偏好</option>
          <option value="goal">备考目标</option>
        </select>
        <input
          v-model="newMemSummary"
          type="text"
          placeholder="例如：OSPF 虚链路与 NSSA 区域容易混淆，解析时请多举拓扑例子..."
          class="flex-1 min-w-[220px] px-3.5 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
        />
        <button
          type="submit"
          :disabled="memSaving || !newMemSummary.trim()"
          class="inline-flex items-center gap-1 px-4 py-2 rounded-xl text-xs font-medium bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white"
        >
          <Plus class="w-3.5 h-3.5" /> 写入档案
        </button>
      </form>

      <div v-if="memLoading" class="py-6 flex justify-center">
        <Loader2 class="w-5 h-5 animate-spin text-indigo-500" />
      </div>
      <div v-else-if="memories.length" class="space-y-2">
        <div
          v-for="m in memories"
          :key="m.id"
          class="flex items-start justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/70 dark:border-slate-800 text-xs"
        >
          <div class="space-y-1">
            <div class="flex items-center gap-2">
              <span class="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-medium">
                {{ m.category }}
              </span>
              <span v-if="m.domain" class="text-slate-400">{{ m.domain }}</span>
            </div>
            <p class="text-slate-700 dark:text-slate-200 leading-relaxed">{{ m.summary }}</p>
          </div>
          <button
            type="button"
            @click="deleteMemory(m.id)"
            class="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 shrink-0"
            title="删除该条记忆"
          >
            <Trash2 class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      <p v-else class="text-xs text-slate-400 py-3">暂无记忆条目，系统会在你刷题产生顽固错题时自动沉淀，也可手动添加。</p>
    </section>

    <!-- 3. 账号密码修改 -->
    <section class="rounded-2xl p-5 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 space-y-3">
      <h2 class="text-base font-bold flex items-center gap-2">
        <KeyRound class="w-4 h-4 text-emerald-500" />
        <span>修改登录密码</span>
      </h2>
      <form @submit.prevent="changePassword" class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <input
          v-model="oldPassword"
          type="password"
          required
          placeholder="当前密码"
          class="px-3.5 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
        />
        <input
          v-model="newPassword"
          type="password"
          required
          placeholder="新密码（至少 6 位）"
          class="px-3.5 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700"
        />
        <button
          type="submit"
          :disabled="pwdSaving"
          class="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white"
        >
          {{ pwdSaving ? '提交中...' : '更新密码' }}
        </button>
      </form>
      <p v-if="pwdMsg" class="text-xs text-emerald-600 dark:text-emerald-400">{{ pwdMsg }}</p>
      <p v-if="pwdErr" class="text-xs text-rose-500">{{ pwdErr }}</p>
    </section>
  </div>
</template>
