import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import { getAuthToken } from '@/api/client';

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
    meta: { public: true, title: '学员登录' },
  },
  {
    path: '/',
    component: () => import('@/components/AppShell.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'dashboard',
        component: () => import('@/views/DashboardView.vue'),
        meta: { title: '学习看板' },
      },
      {
        path: 'quiz',
        name: 'quiz',
        component: () => import('@/views/PlaceholderView.vue'),
        meta: { title: '智能刷题', phase: 'Phase 2', desc: '专项刷题、AI 流式解析与 Dexie 离线刷题工作台' },
      },
      {
        path: 'wrong-book',
        name: 'wrong-book',
        component: () => import('@/views/PlaceholderView.vue'),
        meta: { title: '错题攻坚', phase: 'Phase 2', desc: '间隔重复复习、连对移出与错题笔记' },
      },
      {
        path: 'exam',
        name: 'exam',
        component: () => import('@/views/PlaceholderView.vue'),
        meta: { title: '全真模考', phase: 'Phase 3', desc: '全真套卷计时机考、自动交卷与成绩趋势分析' },
      },
      {
        path: 'cases',
        name: 'cases',
        component: () => import('@/views/PlaceholderView.vue'),
        meta: { title: '下午案例', phase: 'Phase 3', desc: '软考网工下午案例真题机考与 AI 简答判分' },
      },
      {
        path: 'vrp',
        name: 'vrp',
        component: () => import('@/views/PlaceholderView.vue'),
        meta: { title: 'VRP 实操', phase: 'Phase 3', desc: '华为 AR/S 系列路由器与交换机 CLI 交互仿真台' },
      },
      {
        path: 'kb',
        name: 'kb',
        component: () => import('@/views/PlaceholderView.vue'),
        meta: { title: '考点精讲', phase: 'Phase 4', desc: '高频考点精讲、CLI 速查宝典与专业英语词库' },
      },
      {
        path: 'formulas',
        name: 'formulas',
        component: () => import('@/views/PlaceholderView.vue'),
        meta: { title: '必考公式', phase: 'Phase 4', desc: '必考公式五步精讲与公式挖空记忆闯关' },
      },
      {
        path: 'tools',
        name: 'tools',
        component: () => import('@/views/PlaceholderView.vue'),
        meta: { title: '网络工具', phase: 'Phase 4', desc: 'IP 子网/VLSM 划分与进制换算工具箱' },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/dashboard',
  },
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

router.beforeEach((to) => {
  const hasToken = Boolean(getAuthToken());
  if (!to.meta.public && !hasToken) {
    return { name: 'login', query: { redirect: to.fullPath } };
  }
  if (to.name === 'login' && hasToken) {
    return { name: 'dashboard' };
  }
  return true;
});

router.afterEach((to) => {
  const title = typeof to.meta.title === 'string' ? `${to.meta.title} · 峰的练习系统` : '峰的练习系统';
  document.title = title;
});
