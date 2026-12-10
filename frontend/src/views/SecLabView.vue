<script setup lang="ts">
import { computed } from 'vue';
import { Shield, CheckCircle2, BookOpen, Rocket } from 'lucide-vue-next';

const props = defineProps<{
  vm: Record<string, any>;
}>();

const scenarios = computed<any[]>(() => props.vm.secLabScenarios || []);
const activeScenario = computed<any>(
  () => scenarios.value[props.vm.activeSecLabIdx || 0] || null
);

function selectScenario(idx: number) {
  props.vm.activeSecLabIdx = idx;
  props.vm.secLabInput = '';
  props.vm.secLabResult = null;
  props.vm.showSecLabAnswer = false;
}
</script>

<template>
  <div class="sec-lab-view w-full px-3 sm:px-6 pt-4 sm:pt-5">
    <div class="max-w-[1360px] mx-auto space-y-4 pb-20 md:pb-8">
      <div class="rc-hero px-4 sm:px-5 py-3.5 text-slate-900 dark:text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div class="flex items-center gap-2.5 flex-wrap">
          <span class="px-2 py-0.5 rounded-full bg-emerald-500/15 dark:bg-emerald-500/20 border border-emerald-500/35 dark:border-emerald-400/30 text-[11px] font-bold text-emerald-700 dark:text-emerald-200 inline-flex items-center gap-1">
            <Shield class="w-3.5 h-3.5" />
            <span>信安靶场 · {{ vm.secLabPassedCount || 0 }}/{{ scenarios.length }} 关</span>
          </span>
          <h2 class="text-[15.5px] font-bold text-slate-900 dark:text-white">安全攻防、防火墙策略与合规命令实验台</h2>
        </div>
        <button
          type="button"
          @click="vm.currentTab = 'sec-crypto'"
          class="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition shrink-0 cursor-pointer self-start sm:self-auto"
        >
          切换密码学演练台 →
        </button>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <aside class="lg:col-span-4 rc-card p-4 space-y-2">
          <div class="text-xs font-bold text-slate-500 dark:text-zinc-400 pb-2 border-b border-slate-200 dark:border-white/10 flex items-center justify-between">
            <span>信安实操训练任务 ({{ scenarios.length }} 关)</span>
            <span class="text-emerald-600 dark:text-emerald-400 font-mono">
              {{ vm.secLabPassedCount || 0 }}/{{ scenarios.length }}
            </span>
          </div>
          <button
            v-for="(sc, idx) in scenarios"
            :key="sc.id"
            type="button"
            @click="selectScenario(idx)"
            :class="
              vm.activeSecLabIdx === idx
                ? 'bg-emerald-500/15 border-emerald-500 text-emerald-700 dark:text-emerald-300 font-bold'
                : 'border-transparent text-slate-700 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-white/[0.04]'
            "
            class="w-full text-left p-3 rounded-xl border-l-4 transition text-xs space-y-1 cursor-pointer"
          >
            <div class="flex items-center justify-between">
              <span class="font-mono text-emerald-500 font-bold">#{{ idx + 1 }} {{ sc.tag }}</span>
              <span
                v-if="vm.secLabPassed?.[sc.id]"
                class="text-emerald-500 font-bold inline-flex items-center gap-1"
              >
                <CheckCircle2 class="w-3.5 h-3.5" />
                <span>已通关</span>
              </span>
            </div>
            <div>{{ sc.title }}</div>
          </button>
        </aside>

        <div v-if="activeScenario" class="lg:col-span-8 rc-card p-5 space-y-4">
          <div class="space-y-2">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <span class="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 text-xs font-bold">
                {{ activeScenario.tag }}
              </span>
              <button
                type="button"
                @click="vm.openArticleFromCard?.(activeScenario)"
                class="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 text-xs font-bold transition inline-flex items-center gap-1 cursor-pointer"
              >
                <BookOpen class="w-3.5 h-3.5" />
                <span>看对应深度精讲 →</span>
              </button>
            </div>
            <h3 class="text-base font-bold text-slate-900 dark:text-white">{{ activeScenario.title }}</h3>
            <p class="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed break-words">
              {{ activeScenario.prompt }}
            </p>
          </div>

          <div class="obsidian-surface !rounded-2xl p-3">
            <textarea
              v-model="vm.secLabInput"
              rows="4"
              :placeholder="activeScenario.placeholder"
              class="relative z-10 w-full bg-transparent text-emerald-300 font-mono text-base sm:text-xs leading-relaxed placeholder:text-slate-500 focus:outline-none resize-y"
            ></textarea>
          </div>

          <div class="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              @click="vm.checkSecLabAnswer?.()"
              class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Rocket class="w-3.5 h-3.5" />
              <span>提交策略校验</span>
            </button>
            <button
              type="button"
              @click="vm.showSecLabAnswer = !vm.showSecLabAnswer"
              class="px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-300 text-xs font-bold cursor-pointer"
            >
              {{ vm.showSecLabAnswer ? '隐藏参考答案与解析' : '查看参考配置与解析' }}
            </button>
          </div>

          <div
            v-if="vm.secLabResult"
            :class="
              vm.secLabResult.ok
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
            "
            class="p-3 rounded-xl border text-xs font-bold"
          >
            {{ vm.secLabResult.msg }}
          </div>

          <pre
            v-if="vm.showSecLabAnswer"
            class="p-3.5 rounded-xl obsidian-surface text-sky-300 font-mono text-xs overflow-x-auto border border-white/10 max-w-full"
          >{{ activeScenario.solution }}</pre>

          <div
            v-if="(vm.showSecLabAnswer || vm.secLabResult?.ok) && activeScenario.explanation"
            class="p-4 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-500/30 text-xs text-amber-950 dark:text-amber-100 leading-relaxed whitespace-pre-line space-y-1"
          >
            <div class="font-extrabold text-amber-800 dark:text-amber-300 inline-flex items-center gap-1">
              <BookOpen class="w-3.5 h-3.5" />
              <span>逐行原理解析与考场易错坑</span>
            </div>
            <div class="break-words">{{ activeScenario.explanation }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sec-lab-view {
  overflow-x: clip;
}
</style>
