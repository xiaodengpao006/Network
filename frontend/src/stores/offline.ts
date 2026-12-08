import { defineStore } from 'pinia';
import { ref } from 'vue';
import { offlineDb } from '@/db';

export const useOfflineStore = defineStore('offline', () => {
  const isOnline = ref<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const pendingCount = ref<number>(0);
  const lastSyncedAt = ref<number>(0);

  async function refreshPending() {
    pendingCount.value = await offlineDb.answerQueue.where('synced').equals(0).count().catch(() => 0);
  }

  return {
    isOnline,
    pendingCount,
    lastSyncedAt,
    refreshPending,
  };
});
