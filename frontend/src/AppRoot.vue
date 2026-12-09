<script setup lang="ts">
import { ref, shallowRef, watchEffect, onMounted, onBeforeUnmount } from 'vue';
import LoginView, { type AuthSuccessPayload } from '@/views/LoginView.vue';
import DashboardView from '@/views/DashboardView.vue';
import QuizView from '@/views/QuizView.vue';
import CasesView from '@/views/CasesView.vue';
import WrongBookView from '@/views/WrongBookView.vue';
import ExamView from '@/views/ExamView.vue';
import KnowledgeView from '@/views/KnowledgeView.vue';
import EnglishView from '@/views/EnglishView.vue';
import LeaderboardView from '@/views/LeaderboardView.vue';
import ManageView from '@/views/ManageView.vue';
import LabView from '@/views/LabView.vue';
import HuaweiCliView from '@/views/HuaweiCliView.vue';
import SecCryptoView from '@/views/SecCryptoView.vue';
import SecLabView from '@/views/SecLabView.vue';
import CalcView from '@/views/CalcView.vue';
import VisualLabView from '@/views/VisualLabView.vue';
import AppShell, { type ExamTrack } from '@/layouts/AppShell.vue';
import { getAuthToken } from '@/api/client';

const legacyVm = shallowRef<any>(null);
const legacyHostRef = ref<HTMLElement | null>(null);

// 初始状态先同步读取 localStorage，防止刷新页面时登录页闪现
const isLoggedIn = ref(!!getAuthToken());
const currentTab = ref('dashboard');
const activeExamTrack = ref<ExamTrack>('network');
const username = ref('');
const isAdmin = ref(false);
const isZenMode = ref(false);
const isImagePreviewOpen = ref(false);
const isMobileKeyboardOpen = ref(false);
const wrongCount = ref(0);
const dueCount = ref(0);
const themeMode = ref('dark');
const eyeWarmth = ref(0);
const eyeBrightness = ref(100);
const kbFontSize = ref('base');
const isReduceMotion = ref(false);
const isTrackStrict = ref(false);
const appVersion = ref('v2.0.8');
const countdownDays = ref<number | null>(null);

let stopWatcher: (() => void) | null = null;

function attachLegacyVm(vm: any) {
  legacyVm.value = vm;
  if (stopWatcher) stopWatcher();
  stopWatcher = watchEffect(() => {
    const target = legacyVm.value;
    if (!target) return;
    isLoggedIn.value = !!target.isLoggedIn;
    currentTab.value = target.currentTab || 'dashboard';
    activeExamTrack.value = target.activeExamTrack === 'security' ? 'security' : 'network';
    username.value = target.currentUsername || '';
    isAdmin.value = !!target.isAdmin;
    isZenMode.value = !!target.isZenMode;
    isImagePreviewOpen.value = !!target.isImagePreviewOpen;
    isMobileKeyboardOpen.value = !!target.isMobileKeyboardOpen;
    wrongCount.value = Number(target.stats?.wrong_book_count || 0);
    dueCount.value = Number(target.stats?.due_reviews_count || 0);
    themeMode.value = target.themeMode || 'dark';
    eyeWarmth.value = Number(target.eyeWarmth || 0);
    eyeBrightness.value = Number(target.eyeBrightness ?? 100);
    kbFontSize.value = target.kbFontSize || 'base';
    isReduceMotion.value = !!target.isReduceMotion;
    isTrackStrict.value = !!target.isTrackStrict;
    if (target.appVersion) appVersion.value = String(target.appVersion);
    countdownDays.value =
      target.loginCountdownDays === null || target.loginCountdownDays === undefined
        ? null
        : Number(target.loginCountdownDays);
  });
}

async function handleAuthenticated(payload: AuthSuccessPayload) {
  if (legacyVm.value?.completeExternalAuth) {
    await legacyVm.value.completeExternalAuth(payload);
  }
}

function handleNavigate(tab: string) {
  if (!legacyVm.value) return;
  legacyVm.value.currentTab = tab;
  if (tab === 'knowledge' && typeof legacyVm.value.loadKnowledgeBase === 'function') {
    legacyVm.value.loadKnowledgeBase();
  }
}

function handleSwitchTrack(track: ExamTrack) {
  legacyVm.value?.switchExamTrack?.(track);
}

function handleToggleTheme() {
  legacyVm.value?.toggleDarkMode?.();
}

function handleOpenSearch() {
  legacyVm.value?.openCmdPalette?.();
}

function handleToggleScratchpad() {
  legacyVm.value?.toggleScratchpad?.();
}

function handleToggleZen() {
  legacyVm.value?.toggleZenMode?.();
}

function handleSetEyeCare(preset: 'off' | 'read' | 'night') {
  legacyVm.value?.setEyeCarePreset?.(preset);
}

function handleUpdateEyeWarmth(val: number) {
  legacyVm.value?.updateEyeWarmth?.(val);
}

function handleUpdateEyeBrightness(val: number) {
  legacyVm.value?.updateEyeBrightness?.(val);
}

function handleSetFontSize(size: 'sm' | 'base' | 'lg') {
  legacyVm.value?.setKbFontSize?.(size);
}

function handleToggleReduceMotion() {
  legacyVm.value?.toggleReduceMotion?.();
}

function handleToggleTrackIsolation() {
  legacyVm.value?.toggleTrackIsolation?.();
}

function handleOpenPasswordModal() {
  if (legacyVm.value) {
    legacyVm.value.showPasswordModal = true;
  }
}

function handleOpenAISettings() {
  legacyVm.value?.openAISettingsModal?.();
}

function handleOpenAIMemory() {
  legacyVm.value?.openAIMemoryModal?.();
}

function handleOpenShortcuts() {
  if (legacyVm.value) {
    legacyVm.value.showShortcutsModal = true;
  }
}

function handleOpenShare() {
  if (legacyVm.value) {
    legacyVm.value.showShareModal = true;
  }
}

function handleExportWeeklyReport() {
  legacyVm.value?.exportStudyWeeklyReport?.();
}

function handleExportMarkdown() {
  legacyVm.value?.exportPersonalStudyArchive?.('md');
}

function handleTriggerA4Print() {
  legacyVm.value?.triggerA4Print?.('wrong');
}

function handleExportArchive() {
  legacyVm.value?.exportPersonalStudyArchive?.('json');
}

function handleImportArchive() {
  legacyVm.value?.triggerImportStudyArchive?.();
}

function handleLogout() {
  legacyVm.value?.handleLogout?.();
}

function onGlobalUnauthorized() {
  if (legacyVm.value?.isLoggedIn) {
    legacyVm.value.handleLogout?.();
  }
}

onMounted(() => {
  window.addEventListener('rk:unauthorized', onGlobalUnauthorized);
});

onBeforeUnmount(() => {
  window.removeEventListener('rk:unauthorized', onGlobalUnauthorized);
  if (stopWatcher) stopWatcher();
});

defineExpose({
  attachLegacyVm,
  legacyHostRef,
});
</script>

<template>
  <LoginView
    v-if="!isLoggedIn"
    :countdown-days="countdownDays"
    @authenticated="handleAuthenticated"
  />
  <AppShell
    v-show="isLoggedIn"
    :current-tab="currentTab"
    :active-exam-track="activeExamTrack"
    :username="username"
    :is-admin="isAdmin"
    :is-zen-mode="isZenMode"
    :is-image-preview-open="isImagePreviewOpen"
    :is-mobile-keyboard-open="isMobileKeyboardOpen"
    :wrong-count="wrongCount"
    :due-count="dueCount"
    :theme-mode="themeMode"
    :app-version="appVersion"
    :eye-warmth="eyeWarmth"
    :eye-brightness="eyeBrightness"
    :kb-font-size="kbFontSize"
    :is-reduce-motion="isReduceMotion"
    :is-track-strict="isTrackStrict"
    @navigate="handleNavigate"
    @switch-track="handleSwitchTrack"
    @toggle-theme="handleToggleTheme"
    @open-search="handleOpenSearch"
    @toggle-scratchpad="handleToggleScratchpad"
    @toggle-zen="handleToggleZen"
    @set-eyecare="handleSetEyeCare"
    @update-eye-warmth="handleUpdateEyeWarmth"
    @update-eye-brightness="handleUpdateEyeBrightness"
    @set-font-size="handleSetFontSize"
    @toggle-reduce-motion="handleToggleReduceMotion"
    @toggle-track-isolation="handleToggleTrackIsolation"
    @open-password-modal="handleOpenPasswordModal"
    @open-ai-settings="handleOpenAISettings"
    @open-ai-memory="handleOpenAIMemory"
    @open-shortcuts="handleOpenShortcuts"
    @open-share="handleOpenShare"
    @export-weekly-report="handleExportWeeklyReport"
    @export-markdown="handleExportMarkdown"
    @trigger-a4-print="handleTriggerA4Print"
    @export-archive="handleExportArchive"
    @import-archive="handleImportArchive"
    @logout="handleLogout"
  >
    <DashboardView v-if="currentTab === 'dashboard' && legacyVm" :vm="legacyVm" />
    <QuizView v-else-if="currentTab === 'practice' && legacyVm" :vm="legacyVm" />
    <CasesView v-else-if="currentTab === 'case' && legacyVm" :vm="legacyVm" />
    <WrongBookView v-else-if="currentTab === 'review' && legacyVm" :vm="legacyVm" />
    <ExamView v-else-if="currentTab === 'exam' && legacyVm" :vm="legacyVm" />
    <KnowledgeView v-else-if="currentTab === 'knowledge' && legacyVm" :vm="legacyVm" />
    <EnglishView v-else-if="currentTab === 'english' && legacyVm" :vm="legacyVm" />
    <LeaderboardView v-else-if="currentTab === 'leaderboard' && legacyVm" :vm="legacyVm" />
    <ManageView v-else-if="currentTab === 'manage' && legacyVm" :vm="legacyVm" />
    <LabView v-else-if="currentTab === 'lab' && legacyVm" :vm="legacyVm" />
    <HuaweiCliView v-else-if="currentTab === 'huawei-cli' && legacyVm" :vm="legacyVm" />
    <SecCryptoView v-else-if="currentTab === 'sec-crypto' && legacyVm" :vm="legacyVm" />
    <SecLabView v-else-if="currentTab === 'sec-lab' && legacyVm" :vm="legacyVm" />
    <CalcView v-else-if="currentTab === 'calc' && legacyVm" :vm="legacyVm" />
    <VisualLabView v-else-if="currentTab === 'visual-lab' && legacyVm" :vm="legacyVm" />
    <div ref="legacyHostRef" id="legacy-app-host" class="w-full"></div>
  </AppShell>
</template>
