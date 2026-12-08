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
        component: () => import('@/views/QuizView.vue'),
        meta: { title: '智能刷题' },
      },
      {
        path: 'wrong-book',
        name: 'wrong-book',
        component: () => import('@/views/WrongBookView.vue'),
        meta: { title: '错题攻坚' },
      },
      {
        path: 'exam',
        name: 'exam',
        component: () => import('@/views/ExamView.vue'),
        meta: { title: '全真模考' },
      },
      {
        path: 'cases',
        name: 'cases',
        component: () => import('@/views/CasesView.vue'),
        meta: { title: '下午案例' },
      },
      {
        path: 'vrp',
        name: 'vrp',
        component: () => import('@/views/VrpLabView.vue'),
        meta: { title: 'VRP 实操' },
      },
      {
        path: 'kb',
        name: 'kb',
        component: () => import('@/views/KnowledgeView.vue'),
        meta: { title: '考点精讲' },
      },
      {
        path: 'formulas',
        name: 'formulas',
        component: () => import('@/views/FormulasView.vue'),
        meta: { title: '必考公式' },
      },
      {
        path: 'tools',
        name: 'tools',
        component: () => import('@/views/ToolsView.vue'),
        meta: { title: '网络工具' },
      },
      {
        path: 'leaderboard',
        name: 'leaderboard',
        component: () => import('@/views/LeaderboardView.vue'),
        meta: { title: '战力排行' },
      },
      {
        path: 'settings',
        name: 'settings',
        component: () => import('@/views/SettingsView.vue'),
        meta: { title: '护眼与档案' },
      },
      {
        path: 'admin',
        name: 'admin',
        component: () => import('@/views/AdminView.vue'),
        meta: { title: '管理后台' },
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
