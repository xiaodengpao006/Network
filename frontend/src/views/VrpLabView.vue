<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref } from 'vue';
import { CheckCircle2, Circle, Eye, EyeOff, Play, RotateCcw, Terminal, Trash2 } from 'lucide-vue-next';
import { apiRequest } from '@/api/client';
import { createVrpLabEngine, type VrpTerminalLine } from '@/engines/vrp-engine';
import { useAuthStore } from '@/stores/auth';
import type { LabScenario } from '@/types/api';

const auth = useAuthStore();

const labs = ref<LabScenario[]>([]);
const activeLabId = ref('');
const showLabSolution = ref(false);
const labTerminalLines = ref<VrpTerminalLine[]>([]);
const labCommandInput = ref('');
const labCommandHistory = ref<string[]>([]);
const labHistoryIndex = ref(-1);
const terminalScreenRef = ref<HTMLElement | null>(null);
const labCheckResults = reactive<Record<string, Record<string, boolean>>>({});
const currentDeviceHostname = ref('Huawei');
const currentDeviceMode = ref('user');
const currentSubViewParam = ref('');
const deviceConfig = reactive<Record<string, unknown>>({
  vlans: [],
  interfaces: {},
  subInterfaces: {},
  ethTrunks: {},
  vlanifs: {},
  staticRoutes: [],
  ospf: { processId: null, routerId: '', areas: {}, importStatic: false },
  ospfv3: { processId: null, routerId: '' },
  acls: {},
  dhcpEnabled: false,
  dhcpPools: {},
  stpMode: 'mstp',
  stpRootPrimary: false,
  vrrp: {},
  bfdEnabled: false,
  bgp: { asNumber: null, routerId: '', peers: [], networks: [] },
  firewallZones: {},
  securityPolicies: {},
  ipv6Enabled: false,
  saved: false,
});

const engine = createVrpLabEngine({
  computed,
  nextTick,
  api: (path, opts) => apiRequest(path, opts),
  labs,
  activeLabId,
  showLabSolution,
  labTerminalLines,
  labCommandInput,
  labCommandHistory,
  labHistoryIndex,
  terminalScreenRef,
  labCheckResults,
  currentDeviceHostname,
  currentDeviceMode,
  currentSubViewParam,
  deviceConfig,
  scopedKey: (k) => `${k}_${auth.profile?.username || 'guest'}`,
});

const activeLab = engine.activeLab;
const labScore = engine.labScore;
const currentPrompt = engine.currentPrompt;
const quickCmdButtons = engine.quickCmdButtons;

onMounted(() => {
  void engine.loadLabs();
});
</script>

<template>
  <div class="grid grid-cols-1 lg:grid-cols-12 gap-4">
    <!-- 左侧实验列表 -->
    <aside class="lg:col-span-4 rounded-2xl p-4 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 space-y-3 h-fit">
      <div class="flex items-center justify-between">
        <h1 class="text-sm font-bold flex items-center gap-2">
          <Terminal class="w-4 h-4 text-indigo-500" />
          <span>华为 VRP 实操实验台 ({{ labs.length }})</span>
        </h1>
        <span class="text-xs font-mono text-emerald-600 dark:text-emerald-400">
          已通关 {{ engine.vrpLabPassedCount.value }}/{{ labs.length }}
        </span>
      </div>

      <div class="space-y-1.5 max-h-[65vh] overflow-y-auto pr-1">
        <button
          v-for="lab in labs"
          :key="lab.id"
          type="button"
          @click="engine.switchLab(lab.id)"
          class="w-full text-left p-3 rounded-xl border transition"
          :class="
            activeLabId === lab.id
              ? 'border-indigo-500 bg-indigo-500/10'
              : 'border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/60'
          "
        >
          <div class="flex items-center justify-between text-[11px] text-slate-400">
            <span>{{ lab.category }}</span>
            <span class="font-mono">
              {{ engine.getLabCompletedCount(lab.id) }}/{{ lab.checkpoints?.length || 0 }}
            </span>
          </div>
          <div class="text-xs sm:text-sm font-medium mt-1">{{ lab.title }}</div>
        </button>
      </div>
    </aside>

    <!-- 右侧任务要求 + VRP 终端 -->
    <section class="lg:col-span-8 space-y-4">
      <div class="rounded-2xl p-5 bg-white dark:bg-[#131926] border border-slate-200/80 dark:border-slate-800/80 space-y-4">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div class="text-xs text-indigo-600 dark:text-indigo-400 font-medium">{{ activeLab?.category }}</div>
            <h2 class="text-lg font-bold mt-0.5">{{ activeLab?.title || '正在加载实验...' }}</h2>
            <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">{{ activeLab?.description }}</p>
          </div>
          <div class="text-right">
            <div class="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400">{{ labScore }}%</div>
            <div class="text-[11px] text-slate-400">得分达成率</div>
          </div>
        </div>

        <!-- 自动评分检查点 -->
        <div v-if="activeLab?.checkpoints?.length" class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div
            v-for="cp in activeLab.checkpoints"
            :key="cp.id"
            class="flex items-start gap-2 p-2.5 rounded-xl border text-xs"
            :class="
              engine.isCpDone(cp.id)
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-slate-600 dark:text-slate-300'
            "
          >
            <CheckCircle2 v-if="engine.isCpDone(cp.id)" class="w-4 h-4 shrink-0 text-emerald-500 mt-0.5" />
            <Circle v-else class="w-4 h-4 shrink-0 text-slate-400 mt-0.5" />
            <div>
              <div class="font-medium">{{ cp.title }}</div>
              <div class="text-[11px] font-mono opacity-75 mt-0.5">提示：{{ cp.command_hint }}</div>
            </div>
          </div>
        </div>

        <!-- 快捷命令栏 -->
        <div class="flex flex-wrap items-center gap-1.5">
          <button
            v-for="btn in quickCmdButtons"
            :key="btn.cmd"
            type="button"
            @click="engine.runQuickCommand(btn.cmd)"
            class="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-slate-100 dark:bg-slate-800 hover:bg-indigo-500/15 hover:text-indigo-600 dark:hover:text-indigo-300 transition"
          >
            {{ btn.label }}
          </button>
        </div>

        <!-- 护眼深灰 VRP CLI 交互终端 -->
        <div class="rounded-2xl bg-[#0f1420] border border-slate-700/60 overflow-hidden shadow-lg">
          <div class="flex items-center justify-between px-4 py-2 bg-[#161d2e] border-b border-slate-700/50 text-xs text-slate-400">
            <span class="font-mono">VRP Console · {{ currentDeviceHostname }}</span>
            <div class="flex items-center gap-2">
              <button
                type="button"
                @click="engine.autoApplyLabSolution()"
                class="inline-flex items-center gap-1 px-2 py-1 rounded bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
              >
                <Play class="w-3 h-3" /> 一键演练标答
              </button>
              <button
                type="button"
                @click="showLabSolution = !showLabSolution"
                class="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800 text-slate-300 hover:bg-slate-700"
              >
                <EyeOff v-if="showLabSolution" class="w-3 h-3" />
                <Eye v-else class="w-3 h-3" />
                {{ showLabSolution ? '隐藏标答' : '参考配置' }}
              </button>
              <button type="button" @click="engine.clearTerminal()" class="p-1 hover:text-white" title="清屏">
                <Trash2 class="w-3.5 h-3.5" />
              </button>
              <button type="button" @click="engine.resetLabDevice()" class="p-1 hover:text-white" title="重置设备">
                <RotateCcw class="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div
            ref="terminalScreenRef"
            class="h-80 overflow-y-auto p-4 font-mono text-xs sm:text-[13px] leading-relaxed space-y-1 text-[#dce4f0]"
          >
            <div v-for="(line, idx) in labTerminalLines" :key="idx" class="whitespace-pre-wrap break-all">
              <template v-if="line.type === 'cmd'">
                <span class="text-[#64748b]">{{ line.prompt }}</span>
                <span class="text-[#7dd3fc] ml-1">{{ line.text }}</span>
              </template>
              <span v-else-if="line.type === 'error'" class="text-rose-400">{{ line.text }}</span>
              <span v-else-if="line.type === 'success'" class="text-emerald-400">{{ line.text }}</span>
              <span v-else class="text-[#dce4f0]/90">{{ line.text }}</span>
            </div>
          </div>

          <form
            @submit.prevent="engine.handleLabCommandSubmit()"
            class="flex items-center gap-2 px-4 py-2.5 bg-[#0b0f18] border-t border-slate-700/50 font-mono text-xs sm:text-[13px]"
          >
            <span class="text-[#64748b] shrink-0">{{ currentPrompt }}</span>
            <input
              v-model="labCommandInput"
              type="text"
              autocomplete="off"
              spellcheck="false"
              placeholder="输入华为 VRP 命令（支持 Tab 补全与 ↑↓ 历史）..."
              @keydown.up.prevent="engine.handleLabHistoryUp()"
              @keydown.down.prevent="engine.handleLabHistoryDown()"
              @keydown.tab.prevent="engine.handleLabTabComplete()"
              class="flex-1 bg-transparent text-[#dce4f0] placeholder-slate-600 focus:outline-none"
            />
          </form>
        </div>

        <!-- 参考配置展开区 -->
        <div
          v-if="showLabSolution && activeLab?.reference_solution?.length"
          class="rounded-xl p-4 bg-[#0f1420] text-[#dce4f0] border border-slate-700/60 font-mono text-xs space-y-1"
        >
          <div class="text-slate-400 mb-2"># 考场标准参考配置</div>
          <div v-for="(cmd, idx) in activeLab.reference_solution" :key="idx">{{ cmd }}</div>
        </div>
      </div>
    </section>
  </div>
</template>
