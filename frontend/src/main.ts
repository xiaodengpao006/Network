import * as Vue from 'vue';
import { createPinia } from 'pinia';
import { marked } from 'marked';
import katex from 'katex';
import Chart from 'chart.js/auto';
import confetti from 'canvas-confetti';
import { registerSW } from 'virtual:pwa-register';

import 'katex/dist/katex.min.css';
import '@/styles/original.css';
import '@/styles/tailwind.css';
import '@/styles/light-overrides.css';
import '@/styles/responsive-hardening.css';

import { router, bindTabHistorySync } from '@/router';
import AppRoot from '@/AppRoot.vue';
import { useOfflineStore } from '@/stores/offline';
import { useDeviceStore } from '@/stores/device';
import { flushOfflineAnswerQueue, installOfflineFetchBridge } from '@/offline/bridge';
import appTemplate from './legacy/app-template.html?raw';

declare global {
  interface Window {
    __RK_DEVICE__?: ReturnType<typeof useDeviceStore>;
    __RK_MOUNT_APP__?: (
      onBeforeMount?: (app: Vue.App) => void,
      targetSelector?: string
    ) => {
      currentTab?: string;
      isLoggedIn?: boolean;
      examState?: { isStarted?: boolean };
      paperExamState?: { isStarted?: boolean };
      loadDashboard?: () => void;
      showToast?: (msg: string, type?: string) => void;
    };
  }
}

// 1. 将 npm 打包的现代核心库注入全局，供 1:1 保留的原版引擎无缝调用
const g = window as unknown as Record<string, unknown>;
g.Vue = Vue;
g.marked = marked;
g.katex = katex;
g.Chart = Chart;
g.confetti = confetti;

// 2. 注册 vite-plugin-pwa (Workbox) 离线 Service Worker
registerSW({ immediate: true });

// 3. 装配 Pinia（离线同步 + 响应式设备感知引擎）+ Dexie 离线桥接器
const pinia = createPinia();
const offlineStore = useOfflineStore(pinia);
const deviceStore = useDeviceStore(pinia);
deviceStore.initListeners();
window.__RK_DEVICE__ = deviceStore;

installOfflineFetchBridge(() => {
  void offlineStore.refreshPending();
});

async function bootstrap() {
  // 4. 按严格顺序加载 1:1 保留的原版核心业务模块（全部由 Vite 打包与哈希缓存）
  await import('./legacy/data-presets.js');
  await import('./legacy/quiz-case-utils.js');
  await import('./legacy/markdown-utils.js');
  await import('./legacy/kv-sync.js');
  await import('./legacy/exam-engine.js');
  await import('./legacy/vrp-engine.js');
  await import('./legacy/lucide-icons.js');
  await import('./legacy/components.js');
  await import('./legacy/app.js');

  // 4.5 挂载双端统一外壳 AppRoot (LoginView + AppShell)
  const rootApp = Vue.createApp(AppRoot);
  rootApp.use(pinia);
  rootApp.use(router);
  rootApp.config.globalProperties.$device = deviceStore;
  (window as any).RKQuiz?.registerComponents?.(rootApp);
  const rootVm = rootApp.mount('#app') as unknown as {
    attachLegacyVm?: (vm: unknown) => void;
  };
  await Vue.nextTick();

  const legacyHost = document.getElementById('legacy-app-host');
  if (legacyHost) {
    legacyHost.innerHTML = appTemplate;
  }

  const vm = window.__RK_MOUNT_APP__?.((app) => {
    app.use(pinia);
    app.use(router);
    // 注入全局响应式 $device，支持全站任意页面做「复杂 UI 组件级动态切换」
    app.config.globalProperties.$device = deviceStore;
  }, '#legacy-app-host');

  if (vm) {
    rootVm.attachLegacyVm?.(vm);
    bindTabHistorySync(vm);
  }

  // 5. 联网自动同步 Dexie 离线刷题队列
  const syncNow = async () => {
    const count = await flushOfflineAnswerQueue((synced) => {
      vm?.showToast?.(`已自动将 ${synced} 条离线刷题记录同步至云端`, 'success');
    });
    if (count > 0) {
      offlineStore.lastSyncedAt = Date.now();
    }
    await offlineStore.refreshPending();
  };

  window.addEventListener('online', () => {
    offlineStore.isOnline = true;
    void syncNow();
  });
  window.addEventListener('offline', () => {
    offlineStore.isOnline = false;
  });

  // 6. 跨端防冲突：电脑/手机切回前台时静默同步最新云端学习进度（15秒节流，模考中不打扰）
  let lastForegroundSync = Date.now();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (!navigator.onLine || !vm?.isLoggedIn) return;
    if (vm.examState?.isStarted || vm.paperExamState?.isStarted) return;
    const now = Date.now();
    if (now - lastForegroundSync < 15000) return;
    lastForegroundSync = now;
    void syncNow().then(() => {
      if (vm.currentTab === 'dashboard' && typeof vm.loadDashboard === 'function') {
        vm.loadDashboard();
      }
    });
  });

  void offlineStore.refreshPending();
  if (navigator.onLine) {
    void syncNow();
  }
}

void bootstrap();
