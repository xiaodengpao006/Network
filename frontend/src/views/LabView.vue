<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import {
  ClipboardCheck,
  Terminal,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  BookOpen,
  Check,
  Sparkles,
  Copy,
  Maximize2,
  Trash2,
  X,
  CheckCircle2,
} from 'lucide-vue-next';
import { useDeviceStore } from '@/stores/device';
import AiExplainDrawer from '@/components/AiExplainDrawer.vue';

const props = defineProps<{
  vm: Record<string, any>;
}>();

const device = useDeviceStore();
const terminalScreenEl = ref<HTMLElement | null>(null);
const labInputEl = ref<HTMLInputElement | null>(null);
const showLabAiPanel = ref(false);

const activeLab = computed<Record<string, any>>(() => props.vm.activeLab || {});
const labs = computed<any[]>(() => props.vm.labs || []);
const checkpoints = computed<any[]>(() => activeLab.value.checkpoints || []);
const referenceSolution = computed<string[]>(() => activeLab.value.reference_solution || []);

const labCustomQuestion = computed({
  get: () => props.vm.labCustomQuestion || '',
  set: (v: string) => {
    props.vm.labCustomQuestion = v;
  },
});

const cleanLabTitle = computed(() => {
  const raw = String(activeLab.value.title || '');
  const part = raw.split('：')[1] || raw || '加载实验关卡中...';
  return typeof props.vm.stripUiEmoji === 'function' ? props.vm.stripUiEmoji(part) : part;
});

function formatLabTitle(title: string): string {
  const part = String(title || '').split('：')[1] || title || '';
  return typeof props.vm.stripUiEmoji === 'function' ? props.vm.stripUiEmoji(part) : part;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function openCliGuide() {
  props.vm.currentTab = 'huawei-cli';
  props.vm.scrollToTop?.();
}

function triggerLabDiagnose() {
  showLabAiPanel.value = true;
  props.vm.callLabAI?.('diagnose');
}

function handleLabAiSubmit(text: string) {
  props.vm.callLabAI?.('custom', text);
}

function handleLabAiClear() {
  props.vm.clearAIConversation?.('lab', activeLab.value?.id);
}

function fillHint(hint: string) {
  if (props.vm.showLabCommandHints) {
    props.vm.labCommandInput = hint;
  }
}

function selectLab(id: string | number) {
  props.vm.switchLab?.(id);
  props.vm.showLabSelectorModal = false;
}

function safeHighlightCli(line: string): string {
  if (typeof props.vm.highlightHuaweiCli === 'function') {
    return props.vm.highlightHuaweiCli(line || '');
  }
  return line || '';
}

function safeRenderMarkdown(md: string): string {
  if (typeof props.vm.renderMarkdown === 'function') {
    return props.vm.renderMarkdown(md || '');
  }
  return md || '';
}

watch(
  terminalScreenEl,
  (el) => {
    props.vm.terminalScreenRef = el;
  },
  { immediate: true }
);

watch(
  labInputEl,
  (el) => {
    props.vm.labInputRef = el;
  },
  { immediate: true }
);

onMounted(() => {
  if (terminalScreenEl.value) props.vm.terminalScreenRef = terminalScreenEl.value;
  if (labInputEl.value) props.vm.labInputRef = labInputEl.value;
});

onBeforeUnmount(() => {
  if (props.vm.terminalScreenRef === terminalScreenEl.value) props.vm.terminalScreenRef = null;
  if (props.vm.labInputRef === labInputEl.value) props.vm.labInputRef = null;
});
</script>

<template>
  <div class="lab-view w-full px-3 sm:px-6 pt-4 sm:pt-5">
    <div class="max-w-[1440px] mx-auto space-y-4 pb-20 md:pb-8">
      <!-- 手机/平板窄屏专属：任务目标与终端一键切换 -->
      <div v-if="device.isMobile" class="glass-card p-1.5 grid grid-cols-2 gap-1.5 text-xs font-semibold">
        <button
          type="button"
          @click="vm.labMobilePane = 'tasks'"
          :class="
            vm.labMobilePane === 'tasks'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300'
          "
          class="mobile-touch-target py-2 px-3 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <ClipboardCheck class="w-4 h-4 shrink-0" />
          <span>任务清单 ({{ vm.completedCheckpointCount || 0 }}/{{ checkpoints.length }})</span>
        </button>
        <button
          type="button"
          @click="vm.labMobilePane = 'terminal'"
          :class="
            vm.labMobilePane === 'terminal'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300'
          "
          class="mobile-touch-target py-2 px-3 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Terminal class="w-4 h-4 shrink-0" />
          <span>VRP 终端 ({{ vm.labScore || 0 }}%)</span>
        </button>
      </div>

      <div class="flex flex-col lg:flex-row gap-4 lg:gap-2 items-stretch">
        <!-- 左侧：任务清单 / 拓扑图 / 参考配置 -->
        <div
          v-show="device.isMobile ? vm.labMobilePane === 'tasks' : !vm.isLabTerminalFullscreen"
          :style="device.isDesktop ? { width: (vm.labLeftWidth || 440) + 'px' } : undefined"
          class="w-full lg:shrink-0 glass-card p-4 sm:p-6 flex flex-col justify-between gap-5"
        >
          <div class="space-y-4 min-w-0">
            <!-- 顶部关卡胶囊与进度 -->
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <div class="flex items-center gap-1 flex-wrap">
                <button
                  type="button"
                  @click="vm.goToAdjacentLab?.(-1)"
                  title="上一关"
                  class="w-7 h-7 rounded-full border border-slate-200/80 dark:border-white/10 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-indigo-500/10 inline-flex items-center justify-center transition cursor-pointer"
                >
                  <ChevronLeft class="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  @click="vm.showLabSelectorModal = true"
                  title="点击切换全部 20 大 VRP 必考实操关卡"
                  class="px-3 py-1 rounded-full text-[11.5px] font-mono font-semibold bg-sky-500/10 hover:bg-sky-500/20 text-sky-700 dark:text-sky-300 border border-sky-500/20 inline-flex items-center gap-1.5 transition cursor-pointer"
                >
                  <span>VRP 实操 · {{ pad2(vm.activeLabIndex || 1) }}/{{ labs.length || 20 }}</span>
                  <ChevronDown class="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  @click="vm.goToAdjacentLab?.(1)"
                  title="下一关"
                  class="w-7 h-7 rounded-full border border-slate-200/80 dark:border-white/10 text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-indigo-500/10 inline-flex items-center justify-center transition cursor-pointer"
                >
                  <ChevronRight class="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  @click="openCliGuide"
                  title="打开华为 CLI 视图层级、逐行注释与挖空默写教学宝典"
                  class="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-indigo-500/12 hover:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-500/25 inline-flex items-center gap-1 transition cursor-pointer"
                >
                  <BookOpen class="w-3 h-3" />
                  <span>CLI 宝典</span>
                </button>
              </div>
              <span
                class="text-[12.5px] font-mono font-semibold tabular-nums"
                :class="
                  vm.labScore === 100
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-amber-600 dark:text-amber-400'
                "
              >
                进度 {{ vm.completedCheckpointCount || 0 }}/{{ checkpoints.length }}
              </span>
            </div>

            <!-- 关卡标题与描述 -->
            <div>
              <h2 class="text-[17px] sm:text-[18px] font-bold text-slate-900 dark:text-white leading-snug break-words">
                {{ cleanLabTitle }}
              </h2>
              <p class="text-[13px] text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed whitespace-pre-line break-words">
                {{ activeLab.description }}
              </p>
            </div>

            <!-- 三切条与盲打开关 -->
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <div class="inline-flex p-0.5 rounded-xl bg-slate-200/60 dark:bg-slate-800/80 text-[12px]">
                <button
                  type="button"
                  @click="vm.labLeftTab = 'checklist'"
                  :class="
                    vm.labLeftTab === 'checklist'
                      ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 font-semibold shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 font-medium'
                  "
                  class="px-3 py-1 rounded-lg transition cursor-pointer"
                >
                  任务清单
                </button>
                <button
                  type="button"
                  @click="vm.labLeftTab = 'topology'"
                  :class="
                    vm.labLeftTab === 'topology'
                      ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 font-semibold shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 font-medium'
                  "
                  class="px-3 py-1 rounded-lg transition cursor-pointer"
                >
                  拓扑与需求
                </button>
                <button
                  type="button"
                  @click="vm.labLeftTab = 'solution'"
                  :class="
                    vm.labLeftTab === 'solution'
                      ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 font-semibold shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 font-medium'
                  "
                  class="px-3 py-1 rounded-lg transition cursor-pointer"
                >
                  参考配置
                </button>
              </div>
              <button
                v-if="vm.labLeftTab === 'checklist'"
                type="button"
                @click="vm.toggleLabCommandHints?.()"
                :class="
                  vm.showLabCommandHints
                    ? 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-300 border-indigo-500/25'
                    : 'bg-slate-100 dark:bg-white/[0.05] text-slate-500 dark:text-slate-400 border-slate-200/80 dark:border-white/10'
                "
                class="px-2.5 py-1 rounded-lg border text-[11.5px] font-medium transition cursor-pointer"
                title="关闭提示可进行考场盲打训练，开启后显示参考命令并支持点击填入"
              >
                {{ vm.showLabCommandHints ? '命令提示: 开' : '考场盲打' }}
              </button>
            </div>

            <!-- 1. 任务检查点清单 -->
            <div v-if="vm.labLeftTab === 'checklist'" class="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
              <div
                v-for="(cp, cpIdx) in checkpoints"
                :key="cp.id"
                @click="fillHint(cp.command_hint)"
                :title="vm.showLabCommandHints ? '点击将提示命令填入终端输入框' : '在右侧终端独立完成该配置步骤'"
                :class="[
                  vm.isCpDone?.(cp.id) ? '!bg-emerald-500/10 !border-emerald-500/35' : 'hover:border-indigo-400/45',
                  vm.showLabCommandHints ? 'cursor-pointer' : '',
                ]"
                class="inset-zone p-3.5 rounded-2xl flex items-start gap-3 transition"
              >
                <div
                  class="w-5 h-5 rounded-full mt-0.5 flex items-center justify-center shrink-0 transition-colors"
                  :class="
                    vm.isCpDone?.(cp.id)
                      ? 'bg-emerald-500 text-white'
                      : 'border border-slate-300 dark:border-slate-600 bg-white/70 dark:bg-slate-900/50'
                  "
                >
                  <Check v-if="vm.isCpDone?.(cp.id)" class="w-3 h-3" />
                </div>
                <div class="min-w-0 space-y-0.5">
                  <div
                    class="text-[13.5px] font-semibold leading-snug break-words"
                    :class="
                      vm.isCpDone?.(cp.id)
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-slate-800 dark:text-slate-100'
                    "
                  >
                    {{ cpIdx + 1 }}. {{ cp.title }}
                  </div>
                  <div v-if="vm.showLabCommandHints" class="text-[12px] text-slate-500 dark:text-slate-400 font-mono truncate">
                    命令: {{ cp.command_hint }}
                  </div>
                </div>
              </div>
            </div>

            <!-- 2. 拓扑图 -->
            <div v-else-if="vm.labLeftTab === 'topology'" class="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
              <div class="obsidian-surface !rounded-2xl text-emerald-300 p-3 font-mono text-[10.5px] leading-[1.35] overflow-x-auto whitespace-pre">
                <div class="relative z-10">{{ activeLab.topology_text }}</div>
              </div>
            </div>

            <!-- 3. 参考配置脚本 -->
            <div v-else class="space-y-3 max-h-[340px] overflow-y-auto pr-1">
              <div class="obsidian-surface !rounded-2xl text-slate-200 p-3.5 font-mono text-xs leading-relaxed overflow-x-auto">
                <div class="relative z-10">
                  <div class="flex items-center justify-between flex-wrap mb-1.5 gap-2">
                    <span class="text-indigo-300 font-semibold whitespace-nowrap">标准配置脚本</span>
                    <div class="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        @click="vm.copyCliText?.(referenceSolution.join('\n'), '参考配置脚本')"
                        class="px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 text-slate-200 font-sans text-[11px] font-semibold cursor-pointer transition whitespace-nowrap"
                      >
                        复制脚本
                      </button>
                      <button
                        type="button"
                        @click="vm.autoApplyLabSolution?.()"
                        class="px-2 py-0.5 rounded-md bg-indigo-500/30 hover:bg-indigo-500/50 text-indigo-100 font-sans text-[11px] font-semibold cursor-pointer transition whitespace-nowrap"
                      >
                        一键载入
                      </button>
                    </div>
                  </div>
                  <div
                    v-for="(line, lIdx) in referenceSolution"
                    :key="lIdx"
                    class="rk-cli-code whitespace-pre-wrap break-all"
                    v-html="safeHighlightCli(line)"
                  ></div>
                </div>
              </div>
              <div
                v-if="activeLab.exam_analysis"
                class="inset-zone p-3.5 border-l-[3px] border-l-amber-500 text-xs text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed"
              >
                {{ activeLab.exam_analysis }}
              </div>
            </div>
          </div>

          <!-- 底部操作栏 -->
          <div class="pt-4 border-t border-slate-200/75 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2.5">
            <div class="flex items-center gap-2">
              <button
                type="button"
                @click="vm.resetLabDevice?.()"
                class="btn-secondary h-9 px-3.5 rounded-xl text-[12.5px] font-medium cursor-pointer"
              >
                重置设备
              </button>
              <button
                type="button"
                @click="triggerLabDiagnose"
                :disabled="vm.isLabAILoading"
                class="btn-secondary h-9 px-3 rounded-xl text-[12.5px] font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Sparkles class="w-3.5 h-3.5 text-indigo-500" />
                <span>{{ vm.isLabAILoading ? '排查中...' : 'AI 排查' }}</span>
              </button>
            </div>
            <button
              type="button"
              @click="vm.verifyLabMission?.()"
              class="btn-primary h-9 px-4 rounded-xl text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Check class="w-4 h-4" />
              <span>提交实操验证</span>
            </button>
          </div>
        </div>

        <!-- 左右自由拖拽分割线 -->
        <div
          v-if="!vm.isLabTerminalFullscreen"
          @pointerdown="vm.startSplitResize?.('labLeft', $event)"
          @dblclick="vm.resetSplitWidth?.('labLeft')"
          title="左右拖动调整实操清单与终端比例 · 双击还原默认"
          class="rk-hero-resize-handle hidden lg:flex w-2.5 self-stretch items-center justify-center cursor-col-resize group select-none shrink-0 touch-none"
        >
          <div class="w-1 h-16 rounded-full bg-slate-300/60 dark:bg-white/10 group-hover:bg-sky-500 group-hover:h-28 transition-all"></div>
        </div>

        <!-- 右侧：华为 VRP 命令行仿真终端 -->
        <div
          v-show="!device.isMobile || vm.labMobilePane === 'terminal'"
          class="flex-1 w-full min-w-0 obsidian-surface vrp-terminal-box flex flex-col min-h-[480px] sm:min-h-[540px] text-slate-200"
        >
          <div class="relative z-10 obsidian-terminal-bar px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-[12px] font-mono">
            <div class="flex items-center gap-2.5 min-w-0">
              <span class="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)] shrink-0"></span>
              <span class="text-slate-100 font-semibold truncate">
                Huawei VRPv8 · {{ vm.currentDeviceHostname }}
              </span>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <span class="text-slate-400 hidden sm:inline">输入 help 查看可用命令</span>
              <button
                type="button"
                @click="vm.copyLabTerminalLog?.()"
                title="复制终端日志"
                class="px-2 py-1 rounded-lg bg-white/[0.07] hover:bg-white/[0.15] text-slate-200 border border-white/10 font-sans text-[11px] inline-flex items-center gap-1 cursor-pointer transition"
              >
                <Copy class="w-3 h-3" />
                <span>复制日志</span>
              </button>
              <button
                type="button"
                @click="vm.toggleLabTerminalFocus?.()"
                :title="vm.isLabTerminalFullscreen ? '退出全屏' : '专注终端'"
                class="hidden lg:inline-flex p-1.5 rounded-lg bg-white/[0.07] hover:bg-indigo-500/35 text-slate-200 border border-white/10 cursor-pointer transition"
              >
                <Maximize2 class="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                @click="vm.clearTerminal?.()"
                title="清空输出"
                class="p-1.5 rounded-lg bg-white/[0.07] hover:bg-white/[0.15] text-slate-300 border border-white/10 cursor-pointer transition"
              >
                <Trash2 class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div
            ref="terminalScreenEl"
            :class="vm.isLabTerminalFullscreen ? 'h-[520px]' : 'min-h-[300px] sm:min-h-[340px]'"
            class="relative z-10 flex-1 min-h-0 obsidian-terminal-body p-4 font-mono text-[12.5px] leading-[1.68] overflow-y-auto space-y-1 selection:bg-indigo-500/40 selection:text-white"
          >
            <div
              v-if="!vm.labTerminalLines || vm.labTerminalLines.length === 0"
              class="h-full flex flex-col items-center justify-center text-slate-400 gap-2 text-center"
            >
              <Terminal class="w-7 h-7 opacity-40" />
              <p class="text-xs font-sans">直接点击下方快捷命令芯片，或手动输入华为 VRP 命令</p>
            </div>
            <div v-for="(line, idx) in vm.labTerminalLines || []" :key="idx">
              <template v-if="line.type === 'cmd'">
                <span class="text-emerald-400 font-semibold select-none">{{ line.prompt }}</span>
                <span class="text-white font-semibold ml-1">{{ line.text }}</span>
              </template>
              <template v-else-if="line.type === 'info'">
                <div class="text-slate-400 break-words">{{ line.text }}</div>
              </template>
              <template v-else-if="line.type === 'success'">
                <div class="text-[#34D399] font-semibold break-words">{{ line.text }}</div>
              </template>
              <template v-else-if="line.type === 'error'">
                <div class="text-[#F87171] break-words">{{ line.text }}</div>
              </template>
              <template v-else-if="line.type === 'output'">
                <div class="text-sky-200/90 whitespace-pre-wrap break-all sm:whitespace-pre overflow-x-auto">{{ line.text }}</div>
              </template>
            </div>
          </div>

          <!-- 快捷命令芯片 -->
          <div class="relative z-10 px-4 py-2.5 border-t border-white/10 bg-white/[0.025] flex flex-wrap items-center gap-1.5">
            <span class="text-[11px] font-mono text-slate-400 mr-1 select-none">快捷命令:</span>
            <button
              v-for="btn in vm.quickCmdButtons || []"
              :key="btn.cmd"
              type="button"
              @click="vm.runQuickCommand?.(btn.cmd)"
              class="px-2.5 py-1 rounded-lg bg-white/[0.07] hover:bg-indigo-500/30 border border-white/10 text-[11.5px] font-mono text-sky-300 transition-colors cursor-pointer"
            >
              {{ btn.label }}
            </button>
          </div>

          <!-- 命令行输入栏 -->
          <div class="relative z-10 obsidian-terminal-input px-3 sm:px-4 py-3 flex items-center gap-2 font-mono text-base sm:text-[13px] min-w-0">
            <span class="text-emerald-400 font-semibold whitespace-nowrap select-none max-w-[38vw] sm:max-w-none truncate shrink-0">
              {{ vm.currentPrompt }}
            </span>
            <input
              ref="labInputEl"
              v-model="vm.labCommandInput"
              @keydown.enter="vm.handleLabCommandSubmit?.()"
              @keydown.tab.prevent="vm.handleLabTabComplete?.()"
              @keydown.up.prevent="vm.handleLabHistoryUp?.()"
              @keydown.down.prevent="vm.handleLabHistoryDown?.()"
              type="text"
              autocomplete="off"
              autocapitalize="none"
              autocorrect="off"
              spellcheck="false"
              enterkeyhint="send"
              placeholder="键入华为 VRP 命令后按 Enter 执行..."
              class="flex-1 min-w-0 bg-transparent border-0 outline-none text-white placeholder:text-slate-500"
            />
            <button
              type="button"
              @click="vm.handleLabCommandSubmit?.()"
              class="px-3 py-1 rounded-lg bg-indigo-500/35 hover:bg-indigo-500/55 text-indigo-100 text-[12px] font-sans font-semibold shrink-0 transition-colors cursor-pointer"
            >
              执行
            </button>
          </div>
        </div>
      </div>

      <!-- 复用双端统一 AI 排错教练抽屉/面板 -->
      <AiExplainDrawer
        v-model:open="showLabAiPanel"
        v-model="labCustomQuestion"
        title="华为 VRP 实操 AI 排错教练"
        :result="vm.labAIResult || ''"
        :loading="!!vm.isLabAILoading"
        :history-count="(vm.labAIChatHistory || []).length"
        placeholder="向 AI 教练追问命令细节（如：为什么端口没 UP？vlan batch 怎么写？）"
        loading-text="AI 正在检查设备内存配置与终端命令..."
        :render-fn="safeRenderMarkdown"
        @stop="vm.stopLabAI?.()"
        @clear="handleLabAiClear"
        @submit="handleLabAiSubmit"
      />

      <!-- 20 关 VRP 实操选关弹窗 -->
      <Teleport to="body">
        <div
          v-if="vm.showLabSelectorModal"
          @click.self="vm.showLabSelectorModal = false"
          class="fixed inset-0 z-[95] bg-slate-900/45 dark:bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
        >
          <div class="glass-overlay modal-pop rounded-[24px] w-full max-w-4xl max-h-[84dvh] flex flex-col overflow-hidden">
            <div class="px-5 py-4 border-b border-slate-200/75 dark:border-white/[0.08] flex items-center justify-between gap-3">
              <div class="flex items-center gap-2.5">
                <span class="w-8 h-8 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-300 flex items-center justify-center">
                  <Terminal class="w-4 h-4" />
                </span>
                <div>
                  <h3 class="text-[15px] font-bold text-slate-900 dark:text-white">选择华为 VRP 实操关卡</h3>
                  <p class="text-[11.5px] text-slate-400">
                    已通关 {{ vm.vrpLabPassedCount || 0 }} / {{ labs.length || 20 }} 关 · 通关进度自动持久化
                  </p>
                </div>
              </div>
              <button
                type="button"
                @click="vm.showLabSelectorModal = false"
                aria-label="关闭选关弹窗"
                class="w-8 h-8 rounded-xl inline-flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/10 cursor-pointer"
              >
                <X class="w-4 h-4" />
              </button>
            </div>
            <div class="p-4 sm:p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <button
                v-for="(lab, lIdx) in labs"
                :key="lab.id"
                type="button"
                @click="selectLab(lab.id)"
                :class="
                  vm.activeLabId === lab.id
                    ? 'bg-indigo-600 text-white border-indigo-500 shadow-md'
                    : 'inset-zone hover:border-indigo-400/60 text-slate-800 dark:text-slate-100'
                "
                class="p-3.5 rounded-2xl border text-left transition flex flex-col justify-between gap-2 cursor-pointer"
              >
                <div class="flex items-center justify-between gap-2 text-[11px] font-mono opacity-80">
                  <span>关卡 {{ pad2(lIdx + 1) }} · {{ lab.category }}</span>
                  <span
                    v-if="
                      lab.checkpoints?.length > 0 &&
                      vm.getLabCompletedCount?.(lab.id) === lab.checkpoints.length
                    "
                    :class="
                      vm.activeLabId === lab.id
                        ? 'text-emerald-200'
                        : 'text-emerald-600 dark:text-emerald-400'
                    "
                    class="font-semibold inline-flex items-center gap-0.5"
                  >
                    <CheckCircle2 class="w-3 h-3" />通关
                  </span>
                </div>
                <div class="text-[13px] font-semibold leading-snug line-clamp-2">
                  {{ formatLabTitle(lab.title) }}
                </div>
                <div class="text-[11px] opacity-75 flex items-center justify-between tabular-nums">
                  <span>难度 {{ lab.difficulty }}</span>
                  <span>{{ vm.getLabCompletedCount?.(lab.id) || 0 }}/{{ (lab.checkpoints || []).length }} 项</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </Teleport>
    </div>
  </div>
</template>

<style scoped>
.lab-view {
  overflow-x: clip;
}
</style>
