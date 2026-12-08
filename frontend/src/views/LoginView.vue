<script setup lang="ts">
import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { Loader2, Lock, User } from 'lucide-vue-next';
import { ApiError } from '@/api/client';
import { useAuthStore } from '@/stores/auth';

const auth = useAuthStore();
const router = useRouter();
const route = useRoute();

const mode = ref<'login' | 'register'>('login');
const username = ref('');
const password = ref('');
const errorMsg = ref('');

async function onSubmit() {
  errorMsg.value = '';
  const u = username.value.trim();
  const p = password.value.trim();
  if (!u || !p) {
    errorMsg.value = '请输入用户名和密码';
    return;
  }
  try {
    if (mode.value === 'login') {
      await auth.login(u, p);
    } else {
      await auth.register(u, p);
    }
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/dashboard';
    await router.replace(redirect);
  } catch (err) {
    errorMsg.value = err instanceof ApiError ? err.message : '请求失败，请检查网络或 Go 后端是否已启动';
  }
}
</script>

<template>
  <div class="min-h-screen bg-[#07090e] text-slate-100 flex flex-col justify-center items-center p-4 sm:p-6 relative overflow-hidden">
    <div class="pointer-events-none absolute -top-32 -left-24 w-96 h-96 rounded-full bg-indigo-600/20 blur-3xl" />
    <div class="pointer-events-none absolute -bottom-32 -right-24 w-96 h-96 rounded-full bg-sky-500/15 blur-3xl" />

    <div class="w-full max-w-[400px] relative z-10 flex flex-col items-center">
      <div class="inline-flex items-center gap-2 px-3.5 py-1 mb-5 rounded-full bg-indigo-950/60 border border-indigo-500/25 text-indigo-300 text-xs font-mono">
        <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        <span>距离软考 · 还有 <strong class="text-white">{{ auth.examCountdownDays }}</strong> 天</span>
      </div>

      <div class="flex flex-col items-center text-center mb-6">
        <img
          src="/icons/icon.svg"
          alt="Logo"
          class="w-14 h-14 rounded-2xl shadow-xl shadow-indigo-500/25 ring-1 ring-indigo-500/30 mb-4"
        />
        <h1 class="text-3xl font-medium tracking-[0.16em] bg-gradient-to-r from-white via-sky-200 to-indigo-300 bg-clip-text text-transparent">
          峰的练习系统
        </h1>
        <p class="text-xs text-slate-400 mt-2 tracking-widest">软考网络工程师 · v2.0 现代工程架构</p>
      </div>

      <div class="w-full bg-slate-900/80 backdrop-blur-2xl border border-white/10 rounded-2xl p-6 sm:p-7 shadow-2xl shadow-black/80 relative overflow-hidden">
        <div class="absolute inset-x-10 -top-px h-px bg-gradient-to-r from-transparent via-sky-400/80 to-transparent" />

        <div class="flex p-1 bg-slate-950/70 border border-white/5 rounded-xl mb-5 text-xs font-medium">
          <button
            type="button"
            @click="mode = 'login'; errorMsg = ''"
            class="flex-1 py-1.5 rounded-lg transition-all text-center"
            :class="mode === 'login' ? 'bg-indigo-600/90 text-white shadow-sm font-semibold border border-indigo-400/50' : 'text-slate-400 hover:text-slate-200'"
          >
            学员登录
          </button>
          <button
            type="button"
            @click="mode = 'register'; errorMsg = ''"
            class="flex-1 py-1.5 rounded-lg transition-all text-center"
            :class="mode === 'register' ? 'bg-indigo-600/90 text-white shadow-sm font-semibold border border-indigo-400/50' : 'text-slate-400 hover:text-slate-200'"
          >
            新学员注册
          </button>
        </div>

        <form @submit.prevent="onSubmit" class="space-y-4">
          <div>
            <label class="block text-xs font-medium text-slate-300 mb-1.5">学员昵称 / 账号</label>
            <div class="relative">
              <User class="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                v-model="username"
                type="text"
                autocomplete="username"
                required
                placeholder="请输入您的用户名"
                class="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-white/10 bg-slate-950/60 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/80 focus:outline-none transition text-sm text-white placeholder-slate-500"
              />
            </div>
          </div>

          <div>
            <label class="block text-xs font-medium text-slate-300 mb-1.5">登录密码</label>
            <div class="relative">
              <Lock class="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                v-model="password"
                type="password"
                :autocomplete="mode === 'login' ? 'current-password' : 'new-password'"
                required
                placeholder="请输入密码（至少 6 位）"
                class="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-white/10 bg-slate-950/60 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/80 focus:outline-none transition text-sm text-white placeholder-slate-500"
              />
            </div>
          </div>

          <p v-if="errorMsg" class="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/25 rounded-lg px-3 py-2">
            {{ errorMsg }}
          </p>

          <button
            type="submit"
            :disabled="auth.loading"
            class="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-sm font-semibold shadow-lg shadow-indigo-500/25 transition flex items-center justify-center gap-2"
          >
            <Loader2 v-if="auth.loading" class="w-4 h-4 animate-spin" />
            <span>{{ mode === 'login' ? '登录备考工作台' : '创建账号并进入' }}</span>
          </button>
        </form>
      </div>
    </div>
  </div>
</template>
