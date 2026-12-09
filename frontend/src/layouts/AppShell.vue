<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import {
  LayoutDashboard,
  BookOpen,
  AlertCircle,
  ClipboardCheck,
  FileCode2,
  Terminal,
  Calculator,
  Languages,
  GraduationCap,
  Trophy,
  Settings,
  Search,
  Sun,
  Moon,
  LogOut,
  Eye,
  PenLine,
  Maximize2,
  KeyRound,
  Download,
  Upload,
  ChevronDown,
  Shield,
  Network,
  Sparkles,
  Menu,
  X,
  GitBranch,
  Command,
  Printer,
  Brain,
  Keyboard,
  Share2,
  FileText,
  Timer,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-vue-next';
import { useDeviceStore } from '@/stores/device';

export type ExamTrack = 'network' | 'security';

const props = withDefaults(
  defineProps<{
    currentTab: string;
    activeExamTrack: ExamTrack;
    username: string;
    isAdmin?: boolean;
    isZenMode?: boolean;
    isImagePreviewOpen?: boolean;
    isMobileKeyboardOpen?: boolean;
    wrongCount?: number;
    dueCount?: number;
    themeMode?: string;
    appVersion?: string;
    eyeWarmth?: number;
    eyeBrightness?: number;
    kbFontSize?: string;
    isReduceMotion?: boolean;
    isTrackStrict?: boolean;
  }>(),
  {
    isAdmin: false,
    isZenMode: false,
    isImagePreviewOpen: false,
    isMobileKeyboardOpen: false,
    wrongCount: 0,
    dueCount: 0,
    themeMode: 'dark',
    appVersion: 'v2.0.8',
    eyeWarmth: 0,
    eyeBrightness: 100,
    kbFontSize: 'base',
    isReduceMotion: false,
    isTrackStrict: false,
  }
);

const emit = defineEmits<{
  (e: 'navigate', tab: string): void;
  (e: 'switch-track', track: ExamTrack): void;
  (e: 'toggle-theme'): void;
  (e: 'open-search'): void;
  (e: 'toggle-scratchpad'): void;
  (e: 'toggle-zen'): void;
  (e: 'set-eyecare', preset: 'off' | 'read' | 'night'): void;
  (e: 'update-eye-warmth', val: number): void;
  (e: 'update-eye-brightness', val: number): void;
  (e: 'set-font-size', size: 'sm' | 'base' | 'lg'): void;
  (e: 'toggle-reduce-motion'): void;
  (e: 'toggle-track-isolation'): void;
  (e: 'open-password-modal'): void;
  (e: 'open-ai-settings'): void;
  (e: 'open-ai-memory'): void;
  (e: 'open-shortcuts'): void;
  (e: 'open-share'): void;
  (e: 'export-weekly-report'): void;
  (e: 'export-markdown'): void;
  (e: 'trigger-a4-print'): void;
  (e: 'export-archive'): void;
  (e: 'import-archive'): void;
  (e: 'logout'): void;
}>();

const device = useDeviceStore();
const showQuickPanel = ref(false);
const showMobileDrawer = ref(false);

// 内置轻量番茄专注钟（侧边栏常驻，25分钟倒计时）
const pomoTotalSec = 25 * 60;
const pomoLeftSec = ref(pomoTotalSec);
const pomoRunning = ref(false);
let pomoTimerId: number | null = null;

const pomoFormatted = computed(() => {
  const m = Math.floor(pomoLeftSec.value / 60);
  const s = pomoLeftSec.value % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
});

function togglePomodoro() {
  if (pomoRunning.value) {
    if (pomoTimerId !== null) window.clearInterval(pomoTimerId);
    pomoTimerId = null;
    pomoRunning.value = false;
    return;
  }
  if (pomoLeftSec.value <= 0) pomoLeftSec.value = pomoTotalSec;
  pomoRunning.value = true;
  pomoTimerId = window.setInterval(() => {
    if (pomoLeftSec.value > 1) {
      pomoLeftSec.value -= 1;
    } else {
      pomoLeftSec.value = 0;
      if (pomoTimerId !== null) window.clearInterval(pomoTimerId);
      pomoTimerId = null;
      pomoRunning.value = false;
    }
  }, 1000);
}

function resetPomodoro() {
  if (pomoTimerId !== null) window.clearInterval(pomoTimerId);
  pomoTimerId = null;
  pomoRunning.value = false;
  pomoLeftSec.value = pomoTotalSec;
}

const totalAlertCount = computed(() => (props.wrongCount || 0) + (props.dueCount || 0));
const formattedAlertCount = computed(() =>
  totalAlertCount.value > 99 ? '99+' : String(totalAlertCount.value)
);

const isPracticeGroupActive = computed(() =>
  ['practice', 'case', 'exam', 'review'].includes(props.currentTab)
);
const isLabGroupActive = computed(() =>
  ['lab', 'huawei-cli', 'calc', 'visual-lab', 'english', 'sec-lab', 'sec-crypto'].includes(props.currentTab)
);
const isKnowledgeGroupActive = computed(() =>
  ['knowledge', 'leaderboard', 'manage'].includes(props.currentTab)
);

const coreNavItems = computed(() => [
  { id: 'dashboard', label: '学习看板', icon: LayoutDashboard },
  {
    id: 'practice',
    label: '题库刷题',
    icon: BookOpen,
    badge: totalAlertCount.value > 0 ? formattedAlertCount.value : '',
  },
  {
    id: 'review',
    label: '错题攻坚',
    icon: AlertCircle,
    badge: (props.wrongCount || 0) > 0 ? String(props.wrongCount) : '',
  },
  { id: 'exam', label: '全真模考', icon: ClipboardCheck },
  { id: 'case', label: '下午案例', icon: FileCode2 },
]);

const labNavItems = computed(() => {
  if (props.activeExamTrack === 'security') {
    return [
      { id: 'sec-lab', label: '信安实操靶场', icon: Terminal },
      { id: 'sec-crypto', label: '密码算法实验室', icon: Calculator },
      { id: 'visual-lab', label: '协议可视化实验室', icon: GitBranch },
      { id: 'english', label: '软考专业英语', icon: Languages },
    ];
  }
  return [
    { id: 'lab', label: '华为 CLI 靶场', icon: Terminal },
    { id: 'huawei-cli', label: 'VRP 命令速查', icon: Command },
    { id: 'calc', label: '子网与进制计算', icon: Calculator },
    { id: 'visual-lab', label: '协议可视化实验室', icon: GitBranch },
    { id: 'english', label: '软考专业英语', icon: Languages },
  ];
});

const extraNavItems = computed(() => {
  const items = [
    { id: 'knowledge', label: '考点精讲 & 公式', icon: GraduationCap },
    { id: 'leaderboard', label: '战力排行榜', icon: Trophy },
  ];
  if (props.isAdmin) {
    items.push({ id: 'manage', label: '题库与系统管理', icon: Settings });
  }
  return items;
});

function navigateTo(tab: string) {
  showMobileDrawer.value = false;
  showQuickPanel.value = false;
  emit('navigate', tab);
}

function handleDocumentClick(e: MouseEvent) {
  const target = e.target as HTMLElement | null;
  if (!target?.closest('.shell-popover-anchor')) {
    showQuickPanel.value = false;
  }
}

onMounted(() => {
  document.addEventListener('click', handleDocumentClick);
});

onBeforeUnmount(() => {
  document.removeEventListener('click', handleDocumentClick);
  if (pomoTimerId !== null) window.clearInterval(pomoTimerId);
});
</script>

<template>
  <div
    class="app-shell min-h-[100dvh] w-full overflow-x-hidden flex flex-col md:flex-row transition-colors"
    :data-device="device.deviceBucket"
  >
    <!-- ==================== 桌面端固定左侧边栏 (>= md) ==================== -->
    <aside
      v-show="!isZenMode"
      aria-label="桌面主导航"
      class="shell-sidebar hidden md:flex md:flex-col md:fixed md:inset-y-0 md:left-0 md:w-60 z-40 no-print select-none"
    >
      <!-- 品牌标识 -->
      <div class="h-[60px] px-4 flex items-center justify-between border-b border-slate-200/70 dark:border-white/[0.07]">
        <button
          type="button"
          @click="navigateTo('dashboard')"
          class="flex items-center gap-2.5 text-left group cursor-pointer min-w-0"
        >
          <div
            class="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/20 shrink-0"
          >
            <GraduationCap class="w-4 h-4" />
          </div>
          <div class="min-w-0">
            <div class="text-sm font-extrabold tracking-tight text-slate-900 dark:text-slate-100 truncate">
              峰的练习系统
            </div>
            <div class="text-[10px] font-mono text-slate-500 dark:text-slate-400 leading-none mt-0.5">
              {{ appVersion }} · 双端协同
            </div>
          </div>
        </button>
      </div>

      <!-- 考试赛道切换 -->
      <div class="px-3 pt-3 pb-2">
        <div class="grid grid-cols-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-900/80 border border-slate-200/70 dark:border-white/[0.06]">
          <button
            type="button"
            @click="emit('switch-track', 'network')"
            class="flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer"
            :class="
              activeExamTrack === 'network'
                ? 'bg-white dark:bg-indigo-600 text-indigo-600 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            "
          >
            <Network class="w-3.5 h-3.5" />
            <span>网工</span>
          </button>
          <button
            type="button"
            @click="emit('switch-track', 'security')"
            class="flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer"
            :class="
              activeExamTrack === 'security'
                ? 'bg-white dark:bg-indigo-600 text-indigo-600 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            "
          >
            <Shield class="w-3.5 h-3.5" />
            <span>信安</span>
          </button>
        </div>
      </div>

      <!-- 全局搜索快捷入口 -->
      <div class="px-3 pb-2">
        <button
          type="button"
          @click="emit('open-search')"
          class="w-full px-3 py-2 rounded-xl border border-slate-200/80 dark:border-white/[0.08] bg-white/70 dark:bg-slate-900/50 hover:border-indigo-400/50 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between transition cursor-pointer"
        >
          <span class="inline-flex items-center gap-2">
            <Search class="w-3.5 h-3.5" />
            <span>全局搜题 / 考点</span>
          </span>
          <kbd class="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-400">
            Ctrl+K
          </kbd>
        </button>
      </div>

      <!-- 导航菜单滚动区 -->
      <nav class="flex-1 overflow-y-auto px-3 py-2 space-y-4">
        <div>
          <div class="px-2.5 mb-1.5 text-[10.5px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            核心刷题
          </div>
          <div class="space-y-0.5">
            <button
              v-for="item in coreNavItems"
              :key="item.id"
              type="button"
              @click="navigateTo(item.id)"
              class="shell-nav-btn w-full px-2.5 py-2 rounded-xl flex items-center justify-between text-[13px] font-medium transition cursor-pointer"
              :class="currentTab === item.id ? 'shell-nav-active' : 'shell-nav-idle'"
            >
              <span class="inline-flex items-center gap-2.5 min-w-0">
                <component :is="item.icon" class="w-4 h-4 shrink-0" />
                <span class="truncate">{{ item.label }}</span>
              </span>
              <span
                v-if="item.badge"
                class="px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-500/15 text-rose-600 dark:text-rose-300 tabular-nums"
              >
                {{ item.badge }}
              </span>
            </button>
          </div>
        </div>

        <div>
          <div class="px-2.5 mb-1.5 text-[10.5px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            实操靶场
          </div>
          <div class="space-y-0.5">
            <button
              v-for="item in labNavItems"
              :key="item.id"
              type="button"
              @click="navigateTo(item.id)"
              class="shell-nav-btn w-full px-2.5 py-2 rounded-xl flex items-center gap-2.5 text-[13px] font-medium transition cursor-pointer"
              :class="currentTab === item.id ? 'shell-nav-active' : 'shell-nav-idle'"
            >
              <component :is="item.icon" class="w-4 h-4 shrink-0" />
              <span class="truncate">{{ item.label }}</span>
            </button>
          </div>
        </div>

        <div>
          <div class="px-2.5 mb-1.5 text-[10.5px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            知识与排行
          </div>
          <div class="space-y-0.5">
            <button
              v-for="item in extraNavItems"
              :key="item.id"
              type="button"
              @click="navigateTo(item.id)"
              class="shell-nav-btn w-full px-2.5 py-2 rounded-xl flex items-center gap-2.5 text-[13px] font-medium transition cursor-pointer"
              :class="currentTab === item.id ? 'shell-nav-active' : 'shell-nav-idle'"
            >
              <component :is="item.icon" class="w-4 h-4 shrink-0" />
              <span class="truncate">{{ item.label }}</span>
            </button>
          </div>
        </div>
      </nav>

      <!-- 侧边栏底部工具与用户区 -->
      <div class="p-3 border-t border-slate-200/70 dark:border-white/[0.07] space-y-2 relative shell-popover-anchor">
        <!-- 轻量番茄专注钟 -->
        <div class="flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100/80 dark:bg-slate-900/60 border border-slate-200/60 dark:border-white/[0.06] text-xs">
          <span class="inline-flex items-center gap-1.5 font-mono font-bold tabular-nums"
            :class="pomoRunning ? 'text-rose-600 dark:text-rose-400' : 'text-slate-600 dark:text-slate-300'">
            <Timer class="w-3.5 h-3.5 shrink-0" />
            <span>{{ pomoFormatted }}</span>
          </span>
          <div class="flex items-center gap-1">
            <button
              type="button"
              @click="togglePomodoro"
              :title="pomoRunning ? '暂停专注钟' : '开始 25 分钟番茄专注'"
              class="p-1 rounded-lg hover:bg-slate-200/80 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition cursor-pointer"
            >
              <Pause v-if="pomoRunning" class="w-3 h-3" />
              <Play v-else class="w-3 h-3" />
            </button>
            <button
              type="button"
              @click="resetPomodoro"
              title="重置专注钟"
              class="p-1 rounded-lg hover:bg-slate-200/80 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition cursor-pointer"
            >
              <RotateCcw class="w-3 h-3" />
            </button>
          </div>
        </div>

        <div class="flex items-center gap-1.5">
          <button
            type="button"
            @click="emit('toggle-theme')"
            :title="themeMode === 'dark' ? '切换晨曦浅色' : '切换暗夜模式'"
            class="flex-1 py-1.5 px-2.5 rounded-xl bg-slate-100/90 dark:bg-slate-900/70 hover:bg-slate-200/80 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center justify-center gap-1.5 transition cursor-pointer"
          >
            <Sun v-if="themeMode === 'dark'" class="w-3.5 h-3.5 text-amber-400" />
            <Moon v-else class="w-3.5 h-3.5 text-indigo-500" />
            <span>{{ themeMode === 'dark' ? '浅色' : '暗夜' }}</span>
          </button>
          <button
            type="button"
            @click="emit('toggle-scratchpad')"
            title="考场草稿纸 (Ctrl+J)"
            class="py-1.5 px-2.5 rounded-xl bg-slate-100/90 dark:bg-slate-900/70 hover:bg-slate-200/80 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition cursor-pointer"
          >
            <PenLine class="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            @click.stop="showQuickPanel = !showQuickPanel"
            title="护眼与账号菜单"
            class="py-1.5 px-2.5 rounded-xl bg-slate-100/90 dark:bg-slate-900/70 hover:bg-slate-200/80 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition cursor-pointer"
          >
            <Eye class="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          type="button"
          @click.stop="showQuickPanel = !showQuickPanel"
          class="w-full px-2.5 py-2 rounded-xl bg-slate-100/70 dark:bg-slate-900/50 hover:bg-slate-200/70 dark:hover:bg-slate-800/80 flex items-center justify-between transition cursor-pointer"
        >
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
            <span class="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
              {{ username || '学习者' }}
            </span>
          </div>
          <ChevronDown class="w-3.5 h-3.5 text-slate-400 shrink-0" />
        </button>

        <!-- 桌面侧边栏弹出面板（护眼 / 字号 / 账号操作） -->
        <div
          v-if="showQuickPanel"
          class="shell-popover absolute left-3 right-3 bottom-full mb-2 rounded-2xl p-3 shadow-2xl space-y-3 z-50 text-xs max-h-[75dvh] overflow-y-auto"
        >
          <div>
            <div class="font-semibold text-slate-500 dark:text-slate-400 mb-1.5">防蓝光护眼预设</div>
            <div class="grid grid-cols-3 gap-1">
              <button
                type="button"
                @click="emit('set-eyecare', 'off')"
                class="py-1 rounded-lg text-[11px] transition cursor-pointer"
                :class="
                  eyeWarmth === 0 && eyeBrightness === 100
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                "
              >
                原色
              </button>
              <button
                type="button"
                @click="emit('set-eyecare', 'read')"
                class="py-1 rounded-lg text-[11px] transition cursor-pointer"
                :class="
                  eyeWarmth === 22
                    ? 'bg-amber-600 text-white font-semibold'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                "
              >
                阅读
              </button>
              <button
                type="button"
                @click="emit('set-eyecare', 'night')"
                class="py-1 rounded-lg text-[11px] transition cursor-pointer"
                :class="
                  eyeWarmth === 38
                    ? 'bg-amber-700 text-white font-semibold'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                "
              >
                极柔
              </button>
            </div>
            <!-- 光学色温 & 亮度细调滑块 -->
            <div class="mt-2 space-y-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <label class="flex items-center justify-between gap-2">
                <span>暖色滤蓝 {{ eyeWarmth }}%</span>
                <input
                  type="range"
                  min="0"
                  max="50"
                  :value="eyeWarmth"
                  @input="emit('update-eye-warmth', Number(($event.target as HTMLInputElement).value))"
                  class="w-24 accent-amber-500 cursor-pointer"
                />
              </label>
              <label class="flex items-center justify-between gap-2">
                <span>屏幕亮度 {{ eyeBrightness }}%</span>
                <input
                  type="range"
                  min="65"
                  max="100"
                  :value="eyeBrightness"
                  @input="emit('update-eye-brightness', Number(($event.target as HTMLInputElement).value))"
                  class="w-24 accent-indigo-500 cursor-pointer"
                />
              </label>
            </div>
          </div>

          <div>
            <div class="font-semibold text-slate-500 dark:text-slate-400 mb-1.5">全站字号</div>
            <div class="grid grid-cols-3 gap-1">
              <button
                type="button"
                @click="emit('set-font-size', 'sm')"
                class="py-1 rounded-lg text-[11px] transition cursor-pointer"
                :class="
                  kbFontSize === 'sm'
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                "
              >
                紧凑
              </button>
              <button
                type="button"
                @click="emit('set-font-size', 'base')"
                class="py-1 rounded-lg text-[11px] transition cursor-pointer"
                :class="
                  kbFontSize === 'base'
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                "
              >
                标准
              </button>
              <button
                type="button"
                @click="emit('set-font-size', 'lg')"
                class="py-1 rounded-lg text-[11px] transition cursor-pointer"
                :class="
                  kbFontSize === 'lg'
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                "
              >
                护眼大字
              </button>
            </div>
            <div class="grid grid-cols-2 gap-1 mt-1.5">
              <button
                type="button"
                @click="emit('toggle-reduce-motion')"
                class="py-1 rounded-lg text-[11px] transition cursor-pointer"
                :class="isReduceMotion ? 'bg-indigo-600 text-white font-semibold' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'"
              >
                减弱动画{{ isReduceMotion ? '·开' : '' }}
              </button>
              <button
                type="button"
                @click="emit('toggle-track-isolation')"
                class="py-1 rounded-lg text-[11px] transition cursor-pointer"
                :class="isTrackStrict ? 'bg-indigo-600 text-white font-semibold' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'"
              >
                分轨隔离{{ isTrackStrict ? '·开' : '' }}
              </button>
            </div>
          </div>

          <div class="pt-2 border-t border-slate-200/70 dark:border-white/[0.08] space-y-1">
            <button
              type="button"
              @click="emit('toggle-zen'); showQuickPanel = false"
              class="w-full px-2 py-1.5 rounded-lg flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 cursor-pointer"
            >
              <Maximize2 class="w-3.5 h-3.5" />
              <span>沉浸专注模式</span>
            </button>
            <button
              type="button"
              @click="emit('open-ai-memory'); showQuickPanel = false"
              class="w-full px-2 py-1.5 rounded-lg flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 cursor-pointer"
            >
              <Brain class="w-3.5 h-3.5" />
              <span>AI 学习记忆</span>
            </button>
            <button
              type="button"
              @click="emit('export-weekly-report'); showQuickPanel = false"
              class="w-full px-2 py-1.5 rounded-lg flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 cursor-pointer"
            >
              <FileText class="w-3.5 h-3.5" />
              <span>生成学习周报</span>
            </button>
            <button
              type="button"
              @click="emit('trigger-a4-print'); showQuickPanel = false"
              class="w-full px-2 py-1.5 rounded-lg flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 cursor-pointer"
            >
              <Printer class="w-3.5 h-3.5" />
              <span>A4 错题小抄打印</span>
            </button>
            <button
              type="button"
              @click="emit('export-markdown'); showQuickPanel = false"
              class="w-full px-2 py-1.5 rounded-lg flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 cursor-pointer"
            >
              <Download class="w-3.5 h-3.5" />
              <span>导出 Markdown 笔记</span>
            </button>
            <button
              type="button"
              @click="emit('export-archive'); showQuickPanel = false"
              class="w-full px-2 py-1.5 rounded-lg flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 cursor-pointer"
            >
              <Download class="w-3.5 h-3.5" />
              <span>导出学习档案 (JSON)</span>
            </button>
            <button
              type="button"
              @click="emit('import-archive'); showQuickPanel = false"
              class="w-full px-2 py-1.5 rounded-lg flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 cursor-pointer"
            >
              <Upload class="w-3.5 h-3.5" />
              <span>导入恢复档案</span>
            </button>
            <button
              type="button"
              @click="emit('open-shortcuts'); showQuickPanel = false"
              class="w-full px-2 py-1.5 rounded-lg flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 cursor-pointer"
            >
              <Keyboard class="w-3.5 h-3.5" />
              <span>键盘快捷键指南</span>
            </button>
            <button
              type="button"
              @click="emit('open-share'); showQuickPanel = false"
              class="w-full px-2 py-1.5 rounded-lg flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 cursor-pointer"
            >
              <Share2 class="w-3.5 h-3.5" />
              <span>分享备考链接</span>
            </button>
            <button
              v-if="isAdmin"
              type="button"
              @click="emit('open-ai-settings'); showQuickPanel = false"
              class="w-full px-2 py-1.5 rounded-lg flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 cursor-pointer"
            >
              <Sparkles class="w-3.5 h-3.5" />
              <span>AI 引擎配置</span>
            </button>
            <button
              type="button"
              @click="emit('open-password-modal'); showQuickPanel = false"
              class="w-full px-2 py-1.5 rounded-lg flex items-center gap-2 text-slate-700 dark:text-slate-200 hover:bg-indigo-500/10 cursor-pointer"
            >
              <KeyRound class="w-3.5 h-3.5" />
              <span>修改登录密码</span>
            </button>
            <button
              type="button"
              @click="emit('logout'); showQuickPanel = false"
              class="w-full px-2 py-1.5 rounded-lg flex items-center gap-2 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 font-semibold cursor-pointer"
            >
              <LogOut class="w-3.5 h-3.5" />
              <span>退出当前账号</span>
            </button>
          </div>
        </div>
      </div>
    </aside>

    <!-- ==================== 主内容工作区 ==================== -->
    <div
      class="flex-1 min-w-0 flex flex-col min-h-[100dvh]"
      :class="isZenMode ? '' : 'md:pl-60'"
    >
      <!-- 手机端精简吸顶顶栏 (< md) -->
      <header
        v-show="!isZenMode"
        class="shell-mobile-header md:hidden sticky top-0 z-40 h-14 px-3 flex items-center justify-between gap-2 no-print"
      >
        <div class="flex items-center gap-2 min-w-0">
          <button
            type="button"
            @click="showMobileDrawer = true"
            aria-label="打开导航抽屉"
            class="p-2 -ml-1 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/70 transition cursor-pointer"
          >
            <Menu class="w-5 h-5" />
          </button>
          <span class="text-sm font-extrabold text-slate-900 dark:text-slate-100 truncate">
            峰的练习系统
          </span>
        </div>

        <div class="flex items-center gap-1.5 shrink-0">
          <!-- 赛道切换胶囊 -->
          <div class="flex items-center p-0.5 rounded-lg bg-slate-200/70 dark:bg-slate-800/90 text-[11px] font-bold">
            <button
              type="button"
              @click="emit('switch-track', 'network')"
              class="px-2 py-1 rounded-md transition cursor-pointer"
              :class="
                activeExamTrack === 'network'
                  ? 'bg-white dark:bg-indigo-600 text-indigo-600 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              "
            >
              网工
            </button>
            <button
              type="button"
              @click="emit('switch-track', 'security')"
              class="px-2 py-1 rounded-md transition cursor-pointer"
              :class="
                activeExamTrack === 'security'
                  ? 'bg-white dark:bg-indigo-600 text-indigo-600 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              "
            >
              信安
            </button>
          </div>

          <button
            type="button"
            @click="emit('open-search')"
            aria-label="全局搜索"
            class="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/70 transition cursor-pointer"
          >
            <Search class="w-4 h-4" />
          </button>
          <button
            type="button"
            @click="emit('toggle-theme')"
            aria-label="切换主题"
            class="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/70 transition cursor-pointer"
          >
            <Sun v-if="themeMode === 'dark'" class="w-4 h-4 text-amber-400" />
            <Moon v-else class="w-4 h-4 text-indigo-500" />
          </button>
        </div>
      </header>

      <!-- 主内容插槽（承载已拆分的 Vue 视图与未拆分的 legacy 页面） -->
      <div
        class="flex-1 min-w-0 w-full"
        :class="
          isZenMode
            ? ''
            : 'pb-[calc(4.75rem+env(safe-area-inset-bottom,0px))] md:pb-6'
        "
      >
        <slot />
      </div>
    </div>

    <!-- ==================== 手机端底部 Tab 栏 (< md) ==================== -->
    <nav
      v-show="!isZenMode && !isImagePreviewOpen && !isMobileKeyboardOpen"
      aria-label="手机底部导航"
      class="shell-bottom-nav md:hidden fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around px-2 pt-1.5 pb-[max(0.55rem,env(safe-area-inset-bottom))] select-none no-print"
    >
      <button
        type="button"
        @click="navigateTo('dashboard')"
        :class="currentTab === 'dashboard' ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-500 dark:text-slate-400'"
        class="flex-1 flex flex-col items-center justify-center py-1 transition active:scale-95 cursor-pointer relative"
      >
        <div class="p-1 rounded-xl transition" :class="currentTab === 'dashboard' ? 'bg-indigo-500/15' : ''">
          <LayoutDashboard class="w-5 h-5" />
        </div>
        <span class="text-[11px] mt-0.5 tracking-tight">看板</span>
      </button>

      <button
        type="button"
        @click="navigateTo('practice')"
        :class="isPracticeGroupActive ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-500 dark:text-slate-400'"
        class="flex-1 flex flex-col items-center justify-center py-1 transition active:scale-95 cursor-pointer relative"
      >
        <div class="relative p-1 rounded-xl transition" :class="isPracticeGroupActive ? 'bg-indigo-500/15' : ''">
          <BookOpen class="w-5 h-5" />
          <span
            v-if="totalAlertCount > 0"
            class="absolute -top-1 -right-1 px-1 min-w-[14px] h-[14px] rounded-full bg-rose-500 text-white text-[10px] font-mono font-bold flex items-center justify-center leading-none tabular-nums"
          >
            {{ formattedAlertCount }}
          </span>
        </div>
        <span class="text-[11px] mt-0.5 tracking-tight">刷题</span>
      </button>

      <button
        type="button"
        @click="navigateTo(activeExamTrack === 'security' ? 'sec-lab' : 'lab')"
        :class="isLabGroupActive ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-500 dark:text-slate-400'"
        class="flex-1 flex flex-col items-center justify-center py-1 transition active:scale-95 cursor-pointer relative"
      >
        <div class="p-1 rounded-xl transition" :class="isLabGroupActive ? 'bg-indigo-500/15' : ''">
          <Terminal class="w-5 h-5" />
        </div>
        <span class="text-[11px] mt-0.5 tracking-tight">实操</span>
      </button>

      <button
        type="button"
        @click="navigateTo('knowledge')"
        :class="isKnowledgeGroupActive ? 'text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-500 dark:text-slate-400'"
        class="flex-1 flex flex-col items-center justify-center py-1 transition active:scale-95 cursor-pointer relative"
      >
        <div class="p-1 rounded-xl transition" :class="isKnowledgeGroupActive ? 'bg-indigo-500/15' : ''">
          <GraduationCap class="w-5 h-5" />
        </div>
        <span class="text-[11px] mt-0.5 tracking-tight">知识库</span>
      </button>
    </nav>

    <!-- ==================== 手机端全功能抽屉 (< md) ==================== -->
    <div
      v-if="showMobileDrawer"
      class="md:hidden fixed inset-0 z-[90] flex no-print"
      role="dialog"
      aria-modal="true"
    >
      <div
        class="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
        @click="showMobileDrawer = false"
      ></div>
      <div
        class="shell-drawer relative z-10 w-[280px] max-w-[82vw] h-[100dvh] flex flex-col pb-[max(1rem,env(safe-area-inset-bottom))]"
      >
        <div class="h-14 px-4 flex items-center justify-between border-b border-slate-200/70 dark:border-white/[0.07]">
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
            <span class="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
              {{ username || '学习者' }}
            </span>
          </div>
          <button
            type="button"
            @click="showMobileDrawer = false"
            aria-label="关闭抽屉"
            class="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 cursor-pointer"
          >
            <X class="w-4 h-4" />
          </button>
        </div>

        <div class="flex-1 overflow-y-auto px-3 py-3 space-y-4">
          <div class="space-y-1">
            <button
              v-for="item in [...coreNavItems, ...labNavItems, ...extraNavItems]"
              :key="'mob-' + item.id"
              type="button"
              @click="navigateTo(item.id)"
              class="shell-nav-btn w-full px-3 py-2.5 rounded-xl flex items-center justify-between text-xs font-medium transition cursor-pointer"
              :class="currentTab === item.id ? 'shell-nav-active' : 'shell-nav-idle'"
            >
              <span class="inline-flex items-center gap-2.5">
                <component :is="item.icon" class="w-4 h-4 shrink-0" />
                <span>{{ item.label }}</span>
              </span>
            </button>
          </div>

          <div class="pt-3 border-t border-slate-200/70 dark:border-white/[0.08] space-y-1">
            <button
              type="button"
              @click="emit('toggle-scratchpad'); showMobileDrawer = false"
              class="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <PenLine class="w-4 h-4" />
              <span>考场草稿纸</span>
            </button>
            <button
              type="button"
              @click="emit('export-archive'); showMobileDrawer = false"
              class="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <Download class="w-4 h-4" />
              <span>导出学习档案</span>
            </button>
            <button
              type="button"
              @click="emit('open-password-modal'); showMobileDrawer = false"
              class="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <KeyRound class="w-4 h-4" />
              <span>修改登录密码</span>
            </button>
            <button
              type="button"
              @click="emit('logout'); showMobileDrawer = false"
              class="w-full px-3 py-2 rounded-xl flex items-center gap-2.5 text-xs font-semibold text-rose-600 dark:text-rose-400 cursor-pointer"
            >
              <LogOut class="w-4 h-4" />
              <span>退出登录</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.shell-sidebar {
  background: rgba(255, 255, 255, 0.9);
  border-right: 1px solid rgba(15, 23, 42, 0.08);
  backdrop-filter: blur(18px);
}

.shell-mobile-header,
.shell-bottom-nav {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(18px);
}

.shell-mobile-header {
  border-bottom: 1px solid rgba(15, 23, 42, 0.08);
}

.shell-bottom-nav {
  border-top: 1px solid rgba(15, 23, 42, 0.08);
}

.shell-popover,
.shell-drawer {
  background: rgba(255, 255, 255, 0.96);
  border: 1px solid rgba(15, 23, 42, 0.1);
  backdrop-filter: blur(20px);
}

.shell-nav-active {
  background: rgba(79, 70, 229, 0.12);
  color: #4f46e5;
  font-weight: 700;
}

.shell-nav-idle {
  color: #475569;
}

.shell-nav-idle:hover {
  background: rgba(148, 163, 184, 0.12);
  color: #0f172a;
}
</style>

<style>
html.dark .shell-sidebar {
  background: rgba(11, 16, 29, 0.94);
  border-right-color: rgba(255, 255, 255, 0.08);
}

html.dark .shell-mobile-header,
html.dark .shell-bottom-nav {
  background: rgba(11, 16, 29, 0.94);
  border-color: rgba(255, 255, 255, 0.08);
}

html.dark .shell-popover,
html.dark .shell-drawer {
  background: rgba(15, 23, 42, 0.97);
  border-color: rgba(255, 255, 255, 0.1);
}

html.dark .shell-nav-active {
  background: rgba(99, 102, 241, 0.22);
  color: #a5b4fc;
}

html.dark .shell-nav-idle {
  color: #94a3b8;
}

html.dark .shell-nav-idle:hover {
  background: rgba(255, 255, 255, 0.07);
  color: #f1f5f9;
}
</style>
