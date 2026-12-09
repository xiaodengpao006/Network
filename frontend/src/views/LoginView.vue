<script setup lang="ts">
import { ref, computed } from 'vue';
import {
  GraduationCap,
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
  AlertCircle,
} from 'lucide-vue-next';
import { api, ApiError } from '@/api/client';

export interface AuthSuccessPayload {
  token: string;
  username: string;
  is_default_password?: boolean;
}

const props = withDefaults(
  defineProps<{
    countdownDays?: number | null;
  }>(),
  {
    countdownDays: null,
  }
);

const emit = defineEmits<{
  (e: 'authenticated', payload: AuthSuccessPayload): void;
}>();

const authMode = ref<'login' | 'register'>('login');
const username = ref('');
const password = ref('');
const confirmPassword = ref('');
const showPassword = ref(false);
const showConfirmPassword = ref(false);
const isCapsLockOn = ref(false);
const isSubmitting = ref(false);
const errorMessage = ref('');

const countdownText = computed(() => {
  if (props.countdownDays === null || props.countdownDays === undefined) return '';
  if (props.countdownDays > 0) return `距离软考开考还有 ${props.countdownDays} 天`;
  if (props.countdownDays === 0) return '今天就是软考开考日';
  return `考后复盘第 ${Math.abs(props.countdownDays)} 天`;
});

function switchMode(mode: 'login' | 'register') {
  authMode.value = mode;
  errorMessage.value = '';
}

function handleKeyState(e: KeyboardEvent) {
  if (typeof e.getModifierState === 'function') {
    isCapsLockOn.value = e.getModifierState('CapsLock');
  }
}

async function handleSubmit() {
  errorMessage.value = '';
  const trimmedUser = username.value.trim();
  const trimmedPass = password.value.trim();

  if (!trimmedUser) {
    errorMessage.value = '请输入用户名';
    return;
  }
  if (!trimmedPass) {
    errorMessage.value = '请输入密码';
    return;
  }

  if (authMode.value === 'register') {
    if (trimmedUser.length < 2 || trimmedUser.length > 20) {
      errorMessage.value = '用户名长度需在 2 到 20 个字符之间';
      return;
    }
    if (trimmedPass.length < 6) {
      errorMessage.value = '为了保障公网部署安全，密码长度至少需要 6 位';
      return;
    }
    if (trimmedPass !== confirmPassword.value.trim()) {
      errorMessage.value = '两次输入的密码不一致，请核对';
      return;
    }
  }

  isSubmitting.value = true;
  try {
    const endpoint = authMode.value === 'login' ? '/auth/login' : '/auth/register';
    const res = await api.post<AuthSuccessPayload>(
      endpoint,
      { username: trimmedUser, password: trimmedPass },
      { skipAuth: true }
    );
    password.value = '';
    confirmPassword.value = '';
    emit('authenticated', {
      token: res.token,
      username: res.username || trimmedUser,
      is_default_password: !!res.is_default_password,
    });
  } catch (err: unknown) {
    if (err instanceof ApiError) {
      errorMessage.value = err.message;
    } else if (err instanceof Error) {
      errorMessage.value = err.message;
    } else {
      errorMessage.value = '登录失败，请稍后重试';
    }
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <div
    class="login-view relative min-h-[100dvh] w-full overflow-x-hidden flex items-center justify-center px-4 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
  >
    <!-- 极简线性微光底纹（无多余漂浮球体/装饰块） -->
    <div class="login-grid-bg pointer-events-none" aria-hidden="true"></div>

    <div class="relative z-10 w-full max-w-[400px]">
      <!-- 顶部精简品牌标识 -->
      <div class="text-center mb-6">
        <div
          class="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/25 mb-3.5"
        >
          <GraduationCap class="w-6 h-6" />
        </div>
        <h1 class="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-100">
          软考高分突破系统
        </h1>
        <p class="mt-1 text-xs text-slate-400">
          网络工程师 · 信息安全工程师 极简双端备考工作台
        </p>

        <div
          v-if="countdownText"
          class="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-400/20 text-[11px] font-medium text-indigo-300"
        >
          <ShieldCheck class="w-3.5 h-3.5 text-indigo-400" />
          <span class="tabular-nums">{{ countdownText }}</span>
        </div>
      </div>

      <!-- Aurora 极简线性卡片 -->
      <div class="login-card rounded-2xl p-6 sm:p-7">
        <!-- 登录 / 注册切换 -->
        <div class="grid grid-cols-2 p-1 rounded-xl bg-slate-950/70 border border-white/[0.06] mb-5">
          <button
            type="button"
            @click="switchMode('login')"
            class="py-2 rounded-lg text-xs font-bold transition cursor-pointer"
            :class="
              authMode === 'login'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            "
          >
            账号登录
          </button>
          <button
            type="button"
            @click="switchMode('register')"
            class="py-2 rounded-lg text-xs font-bold transition cursor-pointer"
            :class="
              authMode === 'register'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            "
          >
            注册账号
          </button>
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-4">
          <div>
            <label
              for="login-username"
              class="block text-xs font-semibold text-slate-300 mb-1.5"
            >
              用户名
            </label>
            <input
              id="login-username"
              v-model="username"
              type="text"
              autocomplete="username"
              placeholder="请输入用户名（2-20位）"
              class="login-input w-full px-3.5 py-2.5 rounded-xl text-base sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
            />
          </div>

          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label for="login-password" class="block text-xs font-semibold text-slate-300">
                密码
              </label>
              <span
                v-if="isCapsLockOn"
                class="inline-flex items-center gap-1 text-[11px] font-medium text-amber-400"
              >
                <Lock class="w-3 h-3" />
                大写锁定已开启
              </span>
            </div>
            <div class="relative">
              <input
                id="login-password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                :autocomplete="authMode === 'login' ? 'current-password' : 'new-password'"
                :placeholder="authMode === 'login' ? '请输入密码' : '至少 6 位密码'"
                @keydown="handleKeyState"
                @keyup="handleKeyState"
                class="login-input w-full pl-3.5 pr-10 py-2.5 rounded-xl text-base sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
              />
              <button
                type="button"
                @click="showPassword = !showPassword"
                :aria-label="showPassword ? '隐藏密码' : '显示密码'"
                class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-200 transition cursor-pointer"
              >
                <EyeOff v-if="showPassword" class="w-4 h-4" />
                <Eye v-else class="w-4 h-4" />
              </button>
            </div>
          </div>

          <div v-if="authMode === 'register'">
            <label
              for="login-confirm-password"
              class="block text-xs font-semibold text-slate-300 mb-1.5"
            >
              确认密码
            </label>
            <div class="relative">
              <input
                id="login-confirm-password"
                v-model="confirmPassword"
                :type="showConfirmPassword ? 'text' : 'password'"
                autocomplete="new-password"
                placeholder="请再次输入密码"
                @keydown="handleKeyState"
                @keyup="handleKeyState"
                class="login-input w-full pl-3.5 pr-10 py-2.5 rounded-xl text-base sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none"
              />
              <button
                type="button"
                @click="showConfirmPassword = !showConfirmPassword"
                :aria-label="showConfirmPassword ? '隐藏确认密码' : '显示确认密码'"
                class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-200 transition cursor-pointer"
              >
                <EyeOff v-if="showConfirmPassword" class="w-4 h-4" />
                <Eye v-else class="w-4 h-4" />
              </button>
            </div>
          </div>

          <!-- 错误提示 -->
          <div
            v-if="errorMessage"
            role="alert"
            class="flex items-start gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300 leading-relaxed"
          >
            <AlertCircle class="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{{ errorMessage }}</span>
          </div>

          <button
            type="submit"
            :disabled="isSubmitting"
            class="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-sm shadow-lg shadow-indigo-600/25 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Loader2 v-if="isSubmitting" class="w-4 h-4 animate-spin" />
            <span>{{
              isSubmitting
                ? authMode === 'login'
                  ? '正在登录...'
                  : '正在注册...'
                : authMode === 'login'
                  ? '进入学习工作台'
                  : '创建账号并进入'
            }}</span>
            <ArrowRight v-if="!isSubmitting" class="w-4 h-4" />
          </button>
        </form>
      </div>

      <p class="mt-4 text-center text-[11px] text-slate-500">
        本地离线缓存 · 云端进度自动同步
      </p>
    </div>
  </div>
</template>

<style scoped>
.login-view {
  background: radial-gradient(circle at 50% 0%, rgba(99, 102, 241, 0.16), transparent 55%),
    #070b14;
  color: #f8fafc;
}

.login-grid-bg {
  position: absolute;
  inset: 0;
  background-image: linear-gradient(rgba(148, 163, 184, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(148, 163, 184, 0.05) 1px, transparent 1px);
  background-size: 36px 36px;
  mask-image: radial-gradient(ellipse 70% 60% at 50% 35%, #000 30%, transparent 100%);
}

.login-card {
  background: rgba(15, 23, 42, 0.84);
  border: 1px solid rgba(255, 255, 255, 0.09);
  box-shadow: 0 24px 60px -15px rgba(2, 6, 23, 0.75),
    inset 0 1px 0 rgba(255, 255, 255, 0.06);
  backdrop-filter: blur(20px);
}

.login-input {
  background: rgba(2, 6, 23, 0.65);
  border: 1px solid rgba(148, 163, 184, 0.18);
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.login-input:focus {
  border-color: rgba(129, 140, 248, 0.75);
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.18);
}
</style>
