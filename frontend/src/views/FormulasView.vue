<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { CheckCircle2, ChevronDown, Eye, EyeOff, RotateCcw, Sigma, Zap } from 'lucide-vue-next';
import { presetData, type FormulaItem } from '@/data/presets';
import { getKVLocal, putKVLocal } from '@/db';

const formulas = ref<FormulaItem[]>(presetData.formulaList || []);
const masteredIds = ref<Set<string>>(new Set());
const expandedId = ref<string>(formulas.value[0]?.id || '');
const hideFormula = ref(false);
const filterTag = ref('');
const hideMastered = ref(false);

// 挖空记忆闯关状态
const clozeIdx = ref(0);
const clozePicked = ref('');
const clozeStreak = ref(0);

const tags = computed(() => {
  const s = new Set<string>();
  formulas.value.forEach((f) => {
    if (f.tag) s.add(f.tag);
  });
  return Array.from(s);
});

const filteredFormulas = computed(() =>
  formulas.value.filter((f) => {
    if (filterTag.value && f.tag !== filterTag.value) return false;
    if (hideMastered.value && masteredIds.value.has(f.id)) return false;
    return true;
  })
);

const masteredPercent = computed(() => {
  if (!formulas.value.length) return 0;
  return Math.round((masteredIds.value.size / formulas.value.length) * 100);
});

const currentCloze = computed<FormulaItem | null>(() => formulas.value[clozeIdx.value] ?? null);

function toggleMastered(id: string) {
  const next = new Set(masteredIds.value);
  if (next.has(id)) {
    next.delete(id);
  } else {
    next.add(id);
  }
  masteredIds.value = next;
  void putKVLocal('rk_mastered_formulas_v2', Array.from(next), 1);
}

function pickCloze(opt: string) {
  if (!currentCloze.value || clozePicked.value) return;
  clozePicked.value = opt;
  if (opt === currentCloze.value.clozeAns) {
    clozeStreak.value += 1;
    setTimeout(() => {
      nextCloze();
    }, 650);
  } else {
    clozeStreak.value = 0;
  }
}

function nextCloze() {
  clozePicked.value = '';
  if (!formulas.value.length) return;
  clozeIdx.value = (clozeIdx.value + 1) % formulas.value.length;
}

onMounted(async () => {
  const saved = await getKVLocal<string[]>('rk_mastered_formulas_v2', []);
  masteredIds.value = new Set(saved);
});
</script>

<template>
  <div class="space-y-5">
    <!-- 顶部通栏：公式挖空记忆闯关（沿用 v1.9.29 对称紧凑布局） -->
    <section
      v-if="currentCloze"
      class="rounded-2xl p-5 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4"
    >
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-2">
          <Zap class="w-4 h-4 text-amber-500" />
          <h1 class="text-sm sm:text-base font-bold">公式挖空记忆闯关</h1>
          <span class="text-xs text-slate-400 hidden sm:inline">每次花 1 分钟填几个空，记得比看十遍还牢</span>
        </div>
        <div class="flex items-center gap-2 text-xs">
          <span class="px-2.5 py-1 rounded-lg font-mono font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
            连胜 {{ clozeStreak }}
          </span>
          <button
            type="button"
            @click="nextCloze"
            class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700"
          >
            <RotateCcw class="w-3.5 h-3.5" /> 换一题
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-center">
        <div class="lg:col-span-6 rounded-xl p-4 bg-slate-50 dark:bg-[#0f1420] border border-slate-200/70 dark:border-slate-800">
          <div class="text-xs text-indigo-600 dark:text-indigo-400 font-medium">{{ currentCloze.name }}</div>
          <div class="text-lg sm:text-xl font-mono font-bold mt-1.5">{{ currentCloze.clozePrompt }}</div>
        </div>

        <div class="lg:col-span-6 grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            v-for="opt in currentCloze.clozeOpts"
            :key="opt"
            type="button"
            @click="pickCloze(opt)"
            class="py-3 px-3 rounded-xl border font-mono text-sm font-semibold transition"
            :class="
              !clozePicked
                ? 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:border-indigo-500'
                : opt === currentCloze.clozeAns
                  ? 'border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  : opt === clozePicked
                    ? 'border-rose-500 bg-rose-500/15 text-rose-500'
                    : 'border-slate-200/60 dark:border-slate-800 opacity-50'
            "
          >
            {{ opt }}
          </button>
        </div>
      </div>
    </section>

    <!-- 下方通栏：必考公式五步精讲手风琴 -->
    <section class="rounded-2xl p-5 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 shadow-sm space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-base font-bold flex items-center gap-2">
            <Sigma class="w-4 h-4 text-indigo-500" />
            <span>必考公式「零基础五步精讲」（手风琴聚焦版）</span>
          </h2>
          <p class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            已吃透 {{ masteredIds.size }} / {{ formulas.length }}（{{ masteredPercent }}%）
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            @click="hideMastered = !hideMastered"
            class="px-3 py-1.5 rounded-lg border transition"
            :class="hideMastered ? 'border-indigo-500 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400' : 'border-slate-200 dark:border-slate-700'"
          >
            {{ hideMastered ? '显示全部' : '过滤已吃透' }}
          </button>
          <button
            type="button"
            @click="hideFormula = !hideFormula"
            class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700"
          >
            <EyeOff v-if="hideFormula" class="w-3.5 h-3.5" />
            <Eye v-else class="w-3.5 h-3.5" />
            <span>{{ hideFormula ? '显示公式' : '遮住公式自测' }}</span>
          </button>
        </div>
      </div>

      <!-- 分类过滤 -->
      <div class="flex flex-wrap gap-1.5">
        <button
          type="button"
          @click="filterTag = ''"
          class="px-3 py-1 rounded-full text-xs font-medium transition"
          :class="!filterTag ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'"
        >
          全部 ({{ formulas.length }})
        </button>
        <button
          v-for="t in tags"
          :key="t"
          type="button"
          @click="filterTag = t"
          class="px-3 py-1 rounded-full text-xs font-medium transition"
          :class="filterTag === t ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'"
        >
          {{ t }}
        </button>
      </div>

      <!-- 公式手风琴列表 -->
      <div class="space-y-2">
        <div
          v-for="f in filteredFormulas"
          :key="f.id"
          class="rounded-xl border border-slate-200/80 dark:border-slate-800 overflow-hidden"
        >
          <div
            @click="expandedId = expandedId === f.id ? '' : f.id"
            class="flex flex-wrap items-center justify-between gap-2 px-4 py-3 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition"
          >
            <div class="flex flex-wrap items-center gap-2 min-w-0">
              <ChevronDown
                class="w-4 h-4 text-slate-400 transition-transform shrink-0"
                :class="{ 'rotate-180': expandedId === f.id }"
              />
              <span class="font-semibold text-sm">{{ f.name }}</span>
              <span class="px-2 py-0.5 rounded text-[11px] bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                {{ f.tag }}
              </span>
              <span
                class="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-900 text-emerald-600 dark:text-emerald-400"
                :class="{ 'blur-sm select-none': hideFormula }"
              >
                {{ f.formula }}
              </span>
            </div>

            <button
              type="button"
              @click.stop="toggleMastered(f.id)"
              class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition"
              :class="
                masteredIds.has(f.id)
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
              "
            >
              <CheckCircle2 class="w-3.5 h-3.5" />
              <span>{{ masteredIds.has(f.id) ? '已吃透' : '标记吃透' }}</span>
            </button>
          </div>

          <div
            v-if="expandedId === f.id"
            class="px-4 pb-4 pt-2 border-t border-slate-200/70 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40 text-xs sm:text-sm space-y-2 leading-relaxed"
          >
            <p v-if="f.plain"><strong>一句话白话：</strong>{{ f.plain }}</p>
            <p v-if="f.vars"><strong>变量拆解：</strong>{{ f.vars }}</p>
            <p v-if="f.logic"><strong>推导直觉：</strong>{{ f.logic }}</p>
            <p v-if="f.example" class="text-emerald-700 dark:text-emerald-300"><strong>真题秒算：</strong>{{ f.example }}</p>
            <p v-if="f.trap" class="text-rose-600 dark:text-rose-400"><strong>避坑提醒：</strong>{{ f.trap }}</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>
