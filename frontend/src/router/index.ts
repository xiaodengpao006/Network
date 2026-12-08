import { watch } from 'vue';
import { createRouter, createWebHistory } from 'vue-router';

export const VALID_TABS = new Set([
  'dashboard',
  'practice',
  'review',
  'exam',
  'case',
  'lab',
  'knowledge',
  'calc',
  'huawei-cli',
  'english',
  'visual-lab',
  'sec-lab',
  'sec-crypto',
  'leaderboard',
  'manage',
]);

const EmptyView = { template: '<span />' };

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'root', component: EmptyView },
    { path: '/:tab', name: 'tab', component: EmptyView },
  ],
});

export function bindTabHistorySync(vm: { currentTab?: string }) {
  // 1. 初始 URL 恢复对应 Tab
  const initialPathTab = window.location.pathname.replace(/^\/+/, '').split('/')[0];
  if (initialPathTab && VALID_TABS.has(initialPathTab) && vm.currentTab !== initialPathTab) {
    vm.currentTab = initialPathTab;
  }

  let syncingFromRouter = false;

  // 2. 点击界面 Tab -> 同步更新浏览器 History URL
  watch(
    () => vm.currentTab,
    (nextTab) => {
      if (syncingFromRouter || !nextTab || !VALID_TABS.has(nextTab)) return;
      const targetPath = nextTab === 'dashboard' ? '/' : `/${nextTab}`;
      if (router.currentRoute.value.path !== targetPath) {
        void router.push(targetPath).catch(() => {});
      }
    }
  );

  // 3. 浏览器前进/后退/移动端右滑返回 -> 同步切回对应 Tab
  watch(
    () => router.currentRoute.value.path,
    (path) => {
      const seg = path.replace(/^\/+/, '').split('/')[0] || 'dashboard';
      const resolved = VALID_TABS.has(seg) ? seg : 'dashboard';
      if (vm.currentTab !== resolved) {
        syncingFromRouter = true;
        vm.currentTab = resolved;
        queueMicrotask(() => {
          syncingFromRouter = false;
        });
      }
    }
  );
}
