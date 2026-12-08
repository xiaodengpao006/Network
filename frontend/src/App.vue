<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue';
import { RouterView, useRouter } from 'vue-router';
import { setUnauthorizedHandler } from '@/api/client';
import { useAuthStore } from '@/stores/auth';
import { useQuizStore } from '@/stores/quiz';
import { useSettingsStore } from '@/stores/settings';

const router = useRouter();
const auth = useAuthStore();
const quiz = useQuizStore();
const settings = useSettingsStore();

function handleOnline() {
  auth.isOnline = true;
  if (auth.isLoggedIn) {
    void quiz.flushOfflineQueue();
  }
}

function handleOffline() {
  auth.isOnline = false;
}

onMounted(() => {
  settings.applyDomSettings();
  setUnauthorizedHandler(() => {
    auth.logout();
    void router.replace('/login');
  });
  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);
  void auth.fetchVersion();
});

onUnmounted(() => {
  window.removeEventListener('online', handleOnline);
  window.removeEventListener('offline', handleOffline);
});
</script>

<template>
  <RouterView />
</template>
