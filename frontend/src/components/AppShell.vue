<script setup lang="ts">
import { onMounted } from 'vue';
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router';
import {
  BookOpen,
  Calculator,
  ClipboardCheck,
  FileCode2,
  Flame,
  LayoutDashboard,
  LogOut,
  Moon,
  Settings,
  ShieldCheck,
  Sigma,
  Sun,
  Terminal,
  Trophy,
  Wifi,
  WifiOff,
  Wrench,
} from 'lucide-vue-next';
import { useAuthStore } from '@/stores/auth';
import { useSettingsStore } from '@/stores/settings';

const route = useRoute();
const router = useRouter();
const auth = useAuthStore();
const settings = useSettingsStore();

const navItems = [
  { to: '/dashboard', label: '学习看板', icon: LayoutDashboard },
  { to: '/quiz', label: '智能刷题', icon: Flame },
  { to: '/wrong-book', label: '错题攻坚', icon: ClipboardCheck },
  { to: '/exam', label: '全真模考', icon: FileCode2 },
  { to: '/cases', label: '下午案例', icon: BookOpen },
  { to: '/vrp', label: 'VRP 实操', icon: Terminal },
  { to: '/kb', label: '考点精讲', icon: BookOpen },
  { to: '/formulas', label: '必考公式', icon: Sigma },
  { to: '/tools', label: '网络工具', icon: Wrench },
  { to: '/leaderboard', label: '战力排行', icon: Trophy },
  { to: '/settings', label: '护眼与档案', icon: Settings },
];

const mobileNavItems = [
  { to: '/dashboard', label: '看板', icon: LayoutDashboard },
  { to: '/quiz', label: '刷题', icon: Flame },
  { to: '/wrong-book', label: '错题', icon: ClipboardCheck },
  { to: '/vrp', label: 'VRP', icon: Terminal },
  { to: '/formulas', label: '公式', icon: Calculator },
];

onMounted(() => {
  if (auth.isLoggedIn && !auth.bootstrapped) {
    void auth.loadBootstrap().catch(() => {});
  }
});

function handleLogout() {
  auth.logout();
  void router.replace('/login');
}
</script>

<template>
  <div class="min-h-screen flex bg-[#f5f7fc] dark:bg-[#0b0f19] text-slate-900 dark:text-slate-100">
    <!-- 桌面端左侧导航栏 -->
    <aside
      class="hidden lg:flex lg:flex-col w-60 shrink-0 border-r border-slate-200/80 dark:border-slate-800/80 bg-white/80 dark:bg-[#101522]/90 backdrop-blur-xl px-3.5 py-5"
    >
      <div class="flex items-center gap-3 px-2 mb-6">
        <img src="/icons/icon.svg" alt="Logo" class="w-9 h-9 rounded-xl shadow-md shadow-indigo-500/20" />
        <div class="min-w-0">
          <div class="text-sm font-semibold tracking-wide truncate">峰的练习系统</div>
          <div class="text-[11px] text-slate-500 dark:text-slate-400 truncate">
            v2.0 · {{ auth.currentSubject }}
          </div>
        </div>
      </div>

      <nav class="flex-1 space-y-1 overflow-y-auto">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors"
          :class="
            route.path === item.to
              ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
          "
        >
          <component :is="item.icon" class="w-4 h-4 shrink-0" />
          <span class="truncate">{{ item.label }}</span>
        </RouterLink>
        <RouterLink
          v-if="auth.profile?.is_admin"
          to="/admin"
          class="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors"
          :class="
            route.path === '/admin'
              ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30'
              : 'text-amber-600 dark:text-amber-400 hover:bg-amber-500/10'
          "
        >
          <ShieldCheck class="w-4 h-4 shrink-0" />
          <span class="truncate">管理后台</span>
        </RouterLink>
      </nav>

      <div class="pt-4 mt-4 border-t border-slate-200/80 dark:border-slate-800/80 space-y-2">
        <div class="flex items-center justify-between px-2 text-xs text-slate-500 dark:text-slate-400">
          <span class="truncate font-medium">{{ auth.profile?.username || '学员' }}</span>
          <span
            class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[11px]"
            :class="
              auth.isOnline
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
            "
          >
            <Wifi v-if="auth.isOnline" class="w-3 h-3" />
            <WifiOff v-else class="w-3 h-3" />
            {{ auth.isOnline ? '在线' : '离线' }}
          </span>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            @click="settings.toggleTheme()"
            class="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200/80 dark:hover:bg-slate-700/80 transition"
          >
            <Sun v-if="settings.theme === 'dark'" class="w-3.5 h-3.5 text-amber-400" />
            <Moon v-else class="w-3.5 h-3.5 text-indigo-600" />
            {{ settings.theme === 'dark' ? '浅色' : '深色' }}
          </button>
          <button
            type="button"
            @click="handleLogout"
            class="inline-flex items-center justify-center px-3 py-2 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 transition"
            title="退出登录"
          >
            <LogOut class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>

    <!-- 主内容区 -->
    <div class="flex-1 flex flex-col min-w-0">
      <!-- 移动端顶栏 -->
      <header
        class="lg:hidden sticky top-0 z-20 flex items-center justify-between px-4 h-14 bg-white/85 dark:bg-[#101522]/90 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80"
      >
        <div class="flex items-center gap-2.5 min-w-0">
          <img src="/icons/icon.svg" alt="Logo" class="w-7 h-7 rounded-lg" />
          <span class="text-sm font-semibold truncate">{{ (route.meta.title as string) || '峰的练习系统' }}</span>
        </div>
        <div class="flex items-center gap-2">
          <button
            type="button"
            @click="settings.toggleTheme()"
            class="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
            aria-label="切换主题"
          >
            <Sun v-if="settings.theme === 'dark'" class="w-4 h-4 text-amber-400" />
            <Moon v-else class="w-4 h-4 text-indigo-600" />
          </button>
          <button
            type="button"
            @click="handleLogout"
            class="p-2 rounded-lg bg-rose-500/10 text-rose-500"
            aria-label="退出登录"
          >
            <LogOut class="w-4 h-4" />
          </button>
        </div>
      </header>

      <main class="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 pb-24 lg:pb-8">
        <RouterView />
      </main>
    </div>

    <!-- 移动端底部单手操作导航栏（适配 env(safe-area-inset-bottom)） -->
    <nav
      class="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/90 dark:bg-[#101522]/95 backdrop-blur-xl border-t border-slate-200/80 dark:border-slate-800/80 pb-safe"
    >
      <div class="grid grid-cols-5 h-14">
        <RouterLink
          v-for="item in mobileNavItems"
          :key="item.to"
          :to="item.to"
          class="flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors"
          :class="
            route.path === item.to
              ? 'text-indigo-600 dark:text-indigo-400'
              : 'text-slate-500 dark:text-slate-400'
          "
        >
          <component :is="item.icon" class="w-4 h-4" />
          <span>{{ item.label }}</span>
        </RouterLink>
      </div>
    </nav>
  </div>
</template>
