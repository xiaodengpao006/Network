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

import { router, bindTabHistorySync } from '@/router';
import { useOfflineStore } from '@/stores/offline';
import { flushOfflineAnswerQueue, installOfflineFetchBridge } from '@/offline/bridge';
import appTemplate from './legacy/app-template.html?raw';

declare global {
  interface Window {
    __RK_MOUNT_APP__?: (onBeforeMount?: (app: Vue.App) => void) => {
      currentTab?: string;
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

// 3. 装配 Pinia + Dexie 离线桥接器
const pinia = createPinia();
const offlineStore = useOfflineStore(pinia);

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

  const mountEl = document.getElementById('app');
  if (mountEl) {
    mountEl.innerHTML = appTemplate;
  }

  const vm = window.__RK_MOUNT_APP__?.((app) => {
    app.use(pinia);
    app.use(router);
  });

  if (vm) {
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

  void offlineStore.refreshPending();
  if (navigator.onLine) {
    void syncNow();
  }
}

void bootstrap();
