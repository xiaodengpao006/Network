import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { api, getAuthToken, setAuthToken } from '@/api/client';
import { db } from '@/db';
import type {
  AppVersionInfo,
  BootstrapResp,
  DashboardStatsResp,
  ExamRecord,
  LoginResp,
  SubjectConfig,
  UserProfile,
} from '@/types/api';

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string>(getAuthToken());
  const profile = ref<UserProfile | null>(null);
  const subjects = ref<SubjectConfig[]>([]);
  const currentSubject = ref<string>(localStorage.getItem('rk_subject') || '软考网络工程师');
  const dashboard = ref<DashboardStatsResp | null>(null);
  const examHistory = ref<ExamRecord[]>([]);
  const versionInfo = ref<AppVersionInfo | null>(null);
  const bootstrapped = ref(false);
  const loading = ref(false);
  const isOnline = ref<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);

  const isLoggedIn = computed(() => Boolean(token.value));

  const examCountdownDays = computed(() => {
    const active = subjects.value.find((s) => s.name === currentSubject.value);
    if (typeof active?.remaining_days === 'number' && Number.isFinite(active.remaining_days)) {
      return Math.max(0, active.remaining_days);
    }
    const raw = (active?.exam_date || '2027-05-22').trim();
    const normalized = raw.includes(' ') ? raw.replace(' ', 'T') + '+08:00' : `${raw}T09:00:00+08:00`;
    const target = new Date(normalized).getTime();
    if (Number.isNaN(target)) return 0;
    const diff = Math.ceil((target - Date.now()) / (1000 * 60 * 60 * 24));
    return Math.max(0, diff);
  });

  async function fetchVersion() {
    try {
      versionInfo.value = await api.get<AppVersionInfo>('/version', true);
    } catch {
      // ignore offline version fetch
    }
  }

  async function login(username: string, password: string) {
    loading.value = true;
    try {
      const resp = await api.post<LoginResp>('/auth/login', { username, password }, true);
      token.value = resp.token;
      setAuthToken(resp.token);
      await loadBootstrap();
      return resp;
    } finally {
      loading.value = false;
    }
  }

  async function register(username: string, password: string) {
    loading.value = true;
    try {
      const resp = await api.post<LoginResp>('/auth/register', { username, password }, true);
      token.value = resp.token;
      setAuthToken(resp.token);
      await loadBootstrap();
      return resp;
    } finally {
      loading.value = false;
    }
  }

  async function loadBootstrap() {
    if (!token.value) return;
    loading.value = true;
    try {
      const data = await api.get<BootstrapResp>(
        `/bootstrap?subject=${encodeURIComponent(currentSubject.value)}`
      );
      profile.value = data.profile;
      subjects.value = data.subjects || [];
      dashboard.value = data.dashboard || null;
      examHistory.value = data.exam_history || [];
      bootstrapped.value = true;

      if (data.exam_history?.length) {
        await db.examRecords.bulkPut(data.exam_history).catch(() => {});
      }
    } finally {
      loading.value = false;
    }
  }

  function logout() {
    token.value = '';
    profile.value = null;
    dashboard.value = null;
    examHistory.value = [];
    bootstrapped.value = false;
    setAuthToken('');
  }

  return {
    token,
    profile,
    subjects,
    currentSubject,
    dashboard,
    examHistory,
    versionInfo,
    bootstrapped,
    loading,
    isOnline,
    isLoggedIn,
    examCountdownDays,
    fetchVersion,
    login,
    register,
    loadBootstrap,
    logout,
  };
});
