<script setup lang="ts">
import { ref, computed, watch, nextTick } from 'vue';
import {
  Sparkles,
  Square,
  Trash2,
  PenLine,
  Send,
  X,
  Loader2,
  MessageSquare,
} from 'lucide-vue-next';
import { useDeviceStore } from '@/stores/device';

const props = withDefaults(
  defineProps<{
    open: boolean;
    title?: string;
    result: string;
    loading: boolean;
    historyCount?: number;
    modelValue: string;
    placeholder?: string;
    loadingText?: string;
    renderFn: (md: string) => string;
  }>(),
  {
    title: '架构师解析',
    historyCount: 0,
    placeholder: '继续追问 AI 导师（支持连续多轮上下文对话）...',
    loadingText: 'AI 正在研读题目、分析网络拓扑图并推导考点原理...',
  }
);

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'update:open', value: boolean): void;
  (e: 'stop'): void;
  (e: 'clear'): void;
  (e: 'submit', question: string): void;
  (e: 'save-note'): void;
}>();

const device = useDeviceStore();
const inputText = computed({
  get: () => props.modelValue,
  set: (v: string) => emit('update:modelValue', v),
});

const renderedHtml = computed(() => {
  if (!props.result) return '';
  try {
    return props.renderFn(props.result);
  } catch {
    return props.result;
  }
});

const turnCount = computed(() => Math.floor((props.historyCount || 0) / 2));

const isMobileDrawer = computed(() => device.isPhone && props.open);
const containerRef = ref<HTMLElement | null>(null);
const bodyRef = ref<HTMLElement | null>(null);

watch(
  () => props.open,
  async (val) => {
    if (val && !device.isPhone) {
      await nextTick();
      containerRef.value?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }
);

watch(
  () => props.result,
  () => {
    if (props.loading && bodyRef.value) {
      bodyRef.value.scrollTop = bodyRef.value.scrollHeight;
    }
  }
);

function handleSubmit() {
  const q = inputText.value.trim();
  if (!q || props.loading) return;
  emit('submit', q);
}

function closeDrawer() {
  emit('update:open', false);
}
</script>

<template>
  <!-- 手机端底部抽屉模式 (< md) -->
  <Teleport to="body" :disabled="!isMobileDrawer">
    <div
      v-if="open"
      ref="containerRef"
      :class="
        isMobileDrawer
          ? 'ai-drawer-backdrop fixed inset-0 z-[85] flex items-end justify-center md:static md:inset-auto md:z-auto md:block'
          : 'w-full'
      "
    >
      <!-- 手机端遮罩层 -->
      <div
        v-if="isMobileDrawer"
        class="fixed inset-0 bg-slate-950/60 backdrop-blur-xs md:hidden"
        @click="closeDrawer"
      ></div>

      <!-- 主体面板：PC 端为内嵌圆角卡片，手机端为底部上拉抽屉 -->
      <section
        :class="
          isMobileDrawer
            ? 'ai-drawer-sheet relative z-10 w-full max-h-[82dvh] rounded-t-3xl flex flex-col overflow-hidden pb-[max(0.75rem,env(safe-area-inset-bottom))] md:rounded-2xl md:max-h-none'
            : 'ai-inline-card rounded-2xl overflow-hidden flex flex-col'
        "
      >
        <!-- 手机端顶部拖拽指示条 -->
        <div v-if="isMobileDrawer" class="md:hidden pt-2 pb-1 flex justify-center shrink-0">
          <span class="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600"></span>
        </div>

        <!-- 头部操作栏 -->
        <header
          class="px-4 py-3 border-b border-slate-200/75 dark:border-white/[0.08] flex items-center justify-between gap-2 shrink-0"
        >
          <div class="flex items-center gap-2 min-w-0">
            <span
              class="w-6 h-6 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 inline-flex items-center justify-center shrink-0"
            >
              <Sparkles class="w-3.5 h-3.5" />
            </span>
            <h3 class="text-[13px] font-bold text-slate-800 dark:text-slate-100 whitespace-nowrap">
              {{ title }}
            </h3>
            <span
              v-if="turnCount > 0"
              class="hidden sm:inline-flex px-1.5 py-0.5 rounded-full bg-indigo-500/12 text-indigo-600 dark:text-indigo-300 font-mono text-[10.5px] font-semibold shrink-0"
            >
              {{ turnCount }} 轮对话
            </span>
          </div>

          <div class="flex items-center gap-1.5 shrink-0">
            <button
              v-if="loading"
              type="button"
              @click="emit('stop')"
              class="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition"
            >
              <Square class="w-3 h-3" />
              <span>停止</span>
            </button>
            <button
              v-if="!loading && result"
              type="button"
              @click="emit('save-note')"
              class="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition"
            >
              <PenLine class="w-3 h-3" />
              <span>存为笔记</span>
            </button>
            <button
              v-if="result || historyCount > 0"
              type="button"
              @click="emit('clear')"
              title="清空对话上下文"
              class="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition cursor-pointer"
            >
              <Trash2 class="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              @click="closeDrawer"
              aria-label="收起 AI 面板"
              class="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/10 transition cursor-pointer"
            >
              <X class="w-4 h-4" />
            </button>
          </div>
        </header>

        <!-- 内容展示区 -->
        <div
          ref="bodyRef"
          class="px-4 py-3.5 overflow-y-auto flex-1 min-h-0 space-y-3"
          :class="isMobileDrawer ? 'max-h-[56dvh]' : 'max-h-[460px]'"
        >
          <div
            v-if="loading && !result"
            class="flex items-center gap-2.5 py-4 text-xs text-indigo-600 dark:text-indigo-300"
          >
            <Loader2 class="w-4 h-4 animate-spin shrink-0" />
            <span>{{ loadingText }}</span>
          </div>

          <div
            v-else-if="result"
            class="prose dark:prose-invert prose-sm max-w-none text-[13.5px] leading-relaxed text-slate-700 dark:text-slate-200 break-words"
            v-html="renderedHtml"
          ></div>

          <div
            v-else
            class="py-3 text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2"
          >
            <MessageSquare class="w-4 h-4 text-indigo-400 shrink-0" />
            <span>在下方输入问题，向 AI 导师发起针对本题的深度追问与原理推导。</span>
          </div>
        </div>

        <!-- 底部追问输入条 -->
        <form
          @submit.prevent="handleSubmit"
          class="px-3.5 py-2.5 border-t border-slate-200/75 dark:border-white/[0.08] flex items-center gap-2 shrink-0"
        >
          <input
            v-model="inputText"
            type="text"
            :disabled="loading"
            :placeholder="placeholder"
            class="ai-input flex-1 min-w-0 px-3 py-2 rounded-xl text-base sm:text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none"
          />
          <button
            type="submit"
            :disabled="loading || !inputText.trim()"
            class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition cursor-pointer"
          >
            <Send class="w-3.5 h-3.5" />
            <span>追问</span>
          </button>
        </form>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.ai-inline-card,
.ai-drawer-sheet {
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid rgba(99, 102, 241, 0.22);
  box-shadow: 0 12px 32px -12px rgba(15, 23, 42, 0.14);
}

.ai-input {
  background: rgba(248, 250, 252, 0.95);
  border: 1px solid rgba(148, 163, 184, 0.35);
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}

.ai-input:focus {
  border-color: rgba(99, 102, 241, 0.75);
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.15);
}
</style>

<style>
html.dark .ai-inline-card,
html.dark .ai-drawer-sheet {
  background: rgba(15, 23, 42, 0.95);
  border-color: rgba(129, 140, 248, 0.25);
  box-shadow: 0 18px 42px -12px rgba(2, 6, 23, 0.72);
}

html.dark .ai-input {
  background: rgba(2, 6, 23, 0.72);
  border-color: rgba(255, 255, 255, 0.12);
}
</style>
