<script setup lang="ts">
import { computed } from 'vue';
import {
  FileText,
  BookOpen,
  Search,
  Library,
  Volume2,
  Star,
  Lightbulb,
  PenLine,
} from 'lucide-vue-next';

const props = defineProps<{
  vm: Record<string, any>;
}>();

const englishTerms = computed<any[]>(() => props.vm.englishTerms || []);
const filteredEnglishTerms = computed<any[]>(() => props.vm.filteredEnglishTerms || []);
const englishClozePassages = computed<any[]>(() => props.vm.englishClozePassages || []);
const activePassage = computed<any>(
  () => englishClozePassages.value[props.vm.activeClozeIdx || 0] || null
);

const clozeScore = computed(() => {
  if (!activePassage.value?.blanks) return 0;
  const answers = props.vm.clozeAnswers || {};
  return activePassage.value.blanks.filter((b: any) => answers[b.num] === b.ans).length;
});

function selectPassage(idx: number) {
  props.vm.activeClozeIdx = idx;
  props.vm.clozeAnswers = {};
  props.vm.clozeSubmitted = false;
}

function pickClozeOption(num: string | number, key: string) {
  if (props.vm.clozeSubmitted) return;
  if (!props.vm.clozeAnswers) props.vm.clozeAnswers = {};
  props.vm.clozeAnswers[num] = key;
}

function resetCloze() {
  props.vm.clozeAnswers = {};
  props.vm.clozeSubmitted = false;
}
</script>

<template>
  <div class="english-view w-full px-3 sm:px-6 pt-4 sm:pt-5">
    <div class="max-w-[1360px] mx-auto space-y-4 pb-20 md:pb-8">
      <!-- 顶部自适应标题条 -->
      <div class="bg-white dark:bg-slate-900 text-slate-900 dark:text-white px-4 py-3 rounded-xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-2.5">
        <div class="flex items-center gap-2.5 flex-wrap">
          <span class="px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-semibold text-[11px] border border-indigo-200/70 dark:border-indigo-500/40">
            71~75 题突破
          </span>
          <h2 class="text-[15px] font-bold text-slate-900 dark:text-white">网络工程专业英语 · RFC 与真题完形</h2>
        </div>
        <div class="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200/80 dark:border-slate-700 shrink-0 self-start md:self-auto">
          <button
            type="button"
            @click="vm.englishSubTab = 'terms'"
            :class="
              vm.englishSubTab === 'terms'
                ? 'bg-indigo-600 text-white font-bold shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            "
            class="px-3 sm:px-3.5 py-1.5 rounded-lg text-xs transition inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <FileText class="w-3.5 h-3.5" />
            <span>核心高频术语词库</span>
          </button>
          <button
            type="button"
            @click="vm.englishSubTab = 'cloze'"
            :class="
              vm.englishSubTab === 'cloze'
                ? 'bg-indigo-600 text-white font-bold shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            "
            class="px-3 sm:px-3.5 py-1.5 rounded-lg text-xs transition inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <BookOpen class="w-3.5 h-3.5" />
            <span>历年 71~75 真题完形</span>
          </button>
        </div>
      </div>

      <!-- 模式一：核心高频专业词汇对照库 -->
      <div v-if="vm.englishSubTab === 'terms'" class="space-y-4">
        <div class="bg-white dark:bg-white/[0.03] p-4 rounded-2xl border border-slate-200/80 dark:border-white/10 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex items-center gap-1.5 flex-wrap py-0.5">
            <button
              type="button"
              @click="vm.englishSelectedCat = ''"
              :class="
                vm.englishSelectedCat === ''
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-white/10'
              "
              class="px-3 py-1.5 rounded-xl text-xs transition shrink-0 cursor-pointer"
            >
              全部术语 ({{ englishTerms.length }})
            </button>
            <button
              v-for="cat in vm.englishCategories || []"
              :key="cat"
              type="button"
              @click="vm.englishSelectedCat = cat"
              :class="
                vm.englishSelectedCat === cat
                  ? 'bg-indigo-600 text-white font-bold'
                  : 'bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-white/10'
              "
              class="px-3 py-1.5 rounded-xl text-xs transition shrink-0 cursor-pointer"
            >
              {{ cat }}
            </button>
          </div>

          <div class="flex items-center gap-2 flex-wrap">
            <div class="relative flex-1 sm:flex-none sm:w-56">
              <input
                v-model="vm.englishSearchTerm"
                type="text"
                placeholder="搜索术语、中文释义或考点..."
                class="w-full pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-zinc-200 rounded-xl text-base sm:text-xs focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-slate-900 focus:outline-none transition"
              />
              <Search class="w-3.5 h-3.5 absolute left-2.5 top-2.5 sm:top-2 text-slate-400" />
            </div>
            <div class="flex items-center gap-1.5 flex-wrap text-xs">
              <button
                type="button"
                @click="vm.toggleClickSpeak?.()"
                :class="
                  vm.isClickSpeakEnabled
                    ? 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/25 font-bold'
                    : 'text-slate-500 dark:text-slate-400 bg-slate-900/5 dark:bg-white/10 border-transparent'
                "
                class="px-2 py-1 rounded-lg border transition cursor-pointer"
              >
                {{ vm.isClickSpeakEnabled ? '点词发音开' : '点词已关' }}
              </button>
              <button
                v-if="vm.isClickSpeakEnabled"
                type="button"
                @click="vm.toggleSpeechRate?.()"
                class="px-2 py-1 rounded-lg bg-slate-900/5 dark:bg-white/10 hover:bg-slate-900/10 dark:hover:bg-white/20 text-indigo-700 dark:text-indigo-300 font-mono font-bold transition cursor-pointer"
                title="切换朗读语速"
              >
                {{ (vm.speechRate || 0.9) < 0.85 ? '0.75x慢' : '0.9x' }}
              </button>
              <button
                v-if="vm.isClickSpeakEnabled"
                type="button"
                @click="vm.toggleSpeakFullName?.()"
                :class="
                  vm.isSpeakFullName
                    ? 'bg-indigo-500/15 dark:bg-indigo-500/30 text-indigo-700 dark:text-indigo-200 border-indigo-400/40'
                    : 'bg-slate-900/5 dark:bg-white/10 text-slate-600 dark:text-slate-400 border-transparent'
                "
                class="px-2 py-1 rounded-lg border font-bold transition cursor-pointer inline-flex items-center gap-1"
                title="开启后，点缩写词会先读缩写，再连读它的英文全称"
              >
                <BookOpen class="w-3.5 h-3.5" />
                <span>{{ vm.isSpeakFullName ? '连读全称' : '仅读词' }}</span>
              </button>
              <button
                type="button"
                @click="vm.openVocabQuiz?.()"
                class="px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 font-bold transition cursor-pointer inline-flex items-center gap-1"
                title="打开生词本与1分钟闪卡复测"
              >
                <Library class="w-3.5 h-3.5" />
                <span>生词本 ({{ (vm.vocabBook || []).length }})</span>
              </button>
            </div>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          <div
            v-for="term in filteredEnglishTerms"
            :key="term.id"
            class="perf-auto-vis bg-white dark:bg-white/[0.03] rounded-2xl border border-slate-200 dark:border-white/10 p-4 shadow-2xs hover:shadow-sm hover:border-indigo-300 dark:hover:border-indigo-500/40 transition flex flex-col justify-between space-y-2.5"
          >
            <div>
              <div class="flex items-center justify-between gap-2">
                <span class="px-2 py-0.5 rounded text-xs font-bold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-500/30">
                  {{ term.category }}
                </span>
                <span class="text-xs text-amber-600 dark:text-amber-400 font-mono font-bold">
                  {{ term.frequency }}
                </span>
              </div>
              <div class="flex items-baseline gap-2 mt-2 flex-wrap">
                <h4 class="text-base font-black text-slate-900 dark:text-zinc-100 tracking-tight font-sans break-words">
                  {{ term.term }}
                </h4>
                <span v-if="term.phonetic" class="text-xs font-mono text-slate-400">{{ term.phonetic }}</span>
                <button
                  type="button"
                  @click="vm.speakText?.(term.term)"
                  title="朗读发音"
                  class="text-slate-400 hover:text-indigo-600 transition cursor-pointer"
                >
                  <Volume2 class="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  @click="vm.toggleVocabBook?.(term.term, term.translation)"
                  :class="vm.isInVocabBook?.(term.term) ? 'text-amber-500 font-bold' : 'text-slate-400 hover:text-amber-500'"
                  class="ml-auto text-xs transition cursor-pointer inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                  :title="vm.isInVocabBook?.(term.term) ? '移出生词本' : '加入生词本'"
                >
                  <Star class="w-3.5 h-3.5" />
                  <span>{{ vm.isInVocabBook?.(term.term) ? '已藏' : '收藏' }}</span>
                </button>
              </div>
              <div class="text-sm font-bold text-slate-800 dark:text-zinc-100 mt-1.5 leading-relaxed break-words">
                {{ term.translation }}
              </div>
              <div
                v-if="term.exam_point"
                class="text-sm text-slate-700 dark:text-zinc-200 mt-2 bg-slate-50 dark:bg-white/[0.04] p-3 rounded-xl border border-slate-200/70 dark:border-white/10 leading-relaxed break-words"
              >
                <strong class="text-slate-900 dark:text-zinc-100">【真题考法】：</strong>{{ term.exam_point }}
              </div>
            </div>

            <div
              v-if="term.example_usage || term.example_sentence"
              class="text-sm font-mono text-slate-600 dark:text-zinc-300 border-t border-slate-200/70 dark:border-white/10 pt-2.5 leading-relaxed break-words"
            >
              <span class="text-indigo-600 dark:text-indigo-400 font-bold">RFC 例句：</span>
              {{ term.example_usage || term.example_sentence }}
            </div>
          </div>
        </div>

        <div
          v-if="filteredEnglishTerms.length === 0 && (englishTerms.length > 0 || (vm.englishSearchTerm || '').trim())"
          class="exam-paper-card p-8 text-center text-sm text-slate-500 dark:text-zinc-400"
        >
          未匹配到相关术语，可尝试更换关键词搜索。
        </div>
      </div>

      <!-- 模式二：历年 71~75 真题完形精练 -->
      <div v-if="vm.englishSubTab === 'cloze'" class="space-y-5">
        <div class="bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-500/30 rounded-2xl p-5 text-sm text-indigo-950 dark:text-indigo-200 space-y-2">
          <div class="font-bold text-sm text-indigo-900 dark:text-indigo-100 flex items-center gap-2">
            <Lightbulb class="w-4 h-4 text-amber-500 shrink-0" />
            <span>20年软考名师指路：上午场 71~75 题拿满 5 分的独门秘籍</span>
          </div>
          <p class="leading-relaxed">
            软考英语题从不考英文语法或拼写，而是直接节选
            <strong>IETF RFC 官方标准规范、IEEE 802.3 协议白皮书或著名计算机教材原版段落</strong>。题型固定为 5 处完形填空。
            考查的核心就是两点：<strong>① 协议专业术语（如 convergence, throughput, latency）</strong>；
            <strong>② 协议工作机制（如 connection-oriented, handshaking）</strong>。只要掌握核心 300 词，这 5 分就是白送！
          </p>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <button
            type="button"
            @click="vm.loadEnglishDomain?.('核心高频词汇')"
            class="p-4 exam-paper-card hover:border-indigo-500 text-left transition cursor-pointer"
          >
            <div class="text-sm font-bold text-slate-800 dark:text-zinc-100">核心高频词汇</div>
            <div class="text-xs text-slate-500 dark:text-zinc-400 mt-1">吞吐量、抖动、收敛...</div>
          </button>
          <button
            type="button"
            @click="vm.loadEnglishDomain?.('固定搭配与介词')"
            class="p-4 exam-paper-card hover:border-indigo-500 text-left transition cursor-pointer"
          >
            <div class="text-sm font-bold text-slate-800 dark:text-zinc-100">固定搭配与介词</div>
            <div class="text-xs text-slate-500 dark:text-zinc-400 mt-1">compliant with, adhere to...</div>
          </button>
          <button
            type="button"
            @click="vm.loadEnglishDomain?.('长难句语法')"
            class="p-4 exam-paper-card hover:border-indigo-500 text-left transition cursor-pointer"
          >
            <div class="text-sm font-bold text-slate-800 dark:text-zinc-100">长难句语法拆解</div>
            <div class="text-xs text-slate-500 dark:text-zinc-400 mt-1">BGP/OSPF 标准原版句子分析</div>
          </button>
          <button
            type="button"
            @click="vm.loadEnglishDomain?.('历年真题英文专项')"
            class="p-4 exam-paper-card hover:border-indigo-500 text-left transition cursor-pointer"
          >
            <div class="text-sm font-bold text-slate-800 dark:text-zinc-100">历年真题英文专项</div>
            <div class="text-xs text-slate-500 dark:text-zinc-400 mt-1">软考上午场第 71~75 题</div>
          </button>
        </div>

        <div class="exam-paper-card p-6 text-center space-y-3">
          <h4 class="font-bold text-slate-900 dark:text-zinc-100 text-base">一键开启 71~75 题全真专项真题练习</h4>
          <p class="text-sm text-slate-600 dark:text-zinc-400">
            直接调取近 5 年全国真题第 71~75 题，进行浸入式真题完形填空对标训练。
          </p>
          <button
            type="button"
            @click="vm.loadEnglishDomain?.('历年真题英文专项')"
            class="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-bold transition cursor-pointer"
          >
            进入真题专项刷题模式
          </button>
        </div>

        <!-- 整篇英文完形填空实战 -->
        <div class="rc-card p-4 sm:p-5 space-y-4">
          <div class="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-slate-200 dark:border-white/10">
            <div>
              <h4 class="font-bold text-slate-900 dark:text-zinc-100 text-sm inline-flex items-center gap-1.5">
                <PenLine class="w-4 h-4 text-indigo-500" />
                <span>整篇英文完形填空实战（真实考场 71~75 题型）</span>
              </h4>
              <p class="text-xs text-slate-400 mt-0.5">
                结合上下文协议语义完成 5 个空位选择，提交后立即核对双语精解
              </p>
            </div>
            <div class="flex items-center gap-1.5 flex-wrap">
              <button
                v-for="(p, pIdx) in englishClozePassages"
                :key="p.id"
                type="button"
                @click="selectPassage(pIdx)"
                :class="
                  vm.activeClozeIdx === pIdx
                    ? 'bg-indigo-600 text-white font-bold'
                    : 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300'
                "
                class="px-3 py-1 rounded-lg text-xs cursor-pointer transition"
              >
                {{ p.label }}
              </button>
            </div>
          </div>

          <div v-if="activePassage" class="space-y-4">
            <div class="p-4 rounded-xl bg-slate-50 dark:bg-zinc-900/70 border border-slate-200 dark:border-white/10 text-sm leading-8 font-serif text-slate-800 dark:text-zinc-200 break-words">
              {{ activePassage.passage }}
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              <div
                v-for="blank in activePassage.blanks || []"
                :key="blank.num"
                class="p-3.5 rounded-xl border border-slate-200 dark:border-white/10 space-y-2 text-xs"
              >
                <div class="font-bold text-indigo-600 dark:text-indigo-400">第 ({{ blank.num }}) 空</div>
                <div class="space-y-1.5">
                  <button
                    v-for="opt in blank.options || []"
                    :key="opt.k"
                    type="button"
                    @click="pickClozeOption(blank.num, opt.k)"
                    :class="
                      vm.clozeSubmitted
                        ? opt.k === blank.ans
                          ? 'bg-emerald-500/20 border-emerald-500 text-emerald-600 dark:text-emerald-300 font-bold'
                          : vm.clozeAnswers?.[blank.num] === opt.k
                            ? 'bg-rose-500/20 border-rose-500 text-rose-500'
                            : 'border-slate-200 dark:border-white/10 opacity-60'
                        : vm.clozeAnswers?.[blank.num] === opt.k
                          ? 'bg-indigo-600 text-white border-indigo-600 font-bold'
                          : 'border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/[0.04]'
                    "
                    class="w-full text-left px-2.5 py-1.5 rounded-lg border transition cursor-pointer"
                  >
                    {{ opt.k }}. {{ opt.t }}
                  </button>
                </div>
                <div v-if="vm.clozeSubmitted" class="pt-1 text-xs text-slate-500 dark:text-zinc-400 leading-relaxed break-words">
                  <strong>解析：</strong>{{ blank.exp }}
                </div>
              </div>
            </div>

            <div class="flex items-center justify-between pt-2">
              <button
                v-if="!vm.clozeSubmitted"
                type="button"
                @click="vm.clozeSubmitted = true"
                class="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold cursor-pointer transition"
              >
                提交本篇完形评分
              </button>
              <div v-else class="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                得分：{{ clozeScore }} / 5 分
              </div>
              <button
                type="button"
                @click="resetCloze"
                class="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-xs font-bold cursor-pointer"
              >
                清空重做
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.english-view {
  overflow-x: clip;
}
</style>
