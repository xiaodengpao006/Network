import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

export type DeviceBucket = 'desktop' | 'mobile';

export const useDeviceStore = defineStore('device', () => {
  const viewportWidth = ref<number>(typeof window !== 'undefined' ? window.innerWidth : 1280);
  const viewportHeight = ref<number>(typeof window !== 'undefined' ? window.innerHeight : 800);
  const isTouch = ref<boolean>(
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(hover: none) and (pointer: coarse)').matches
      : false
  );

  // < 1024px 归类为移动端交互态（与 Tailwind lg 断点完全对齐，支持复杂 UI 组件级动态切换）
  const isMobile = computed(() => viewportWidth.value < 1024);
  const isPhone = computed(() => viewportWidth.value < 768);
  const isDesktop = computed(() => viewportWidth.value >= 1024);
  const deviceBucket = computed<DeviceBucket>(() => (isPhone.value ? 'mobile' : 'desktop'));

  function applyRootAttributes() {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    root.dataset.device = deviceBucket.value;
    root.dataset.layout = isMobile.value ? 'compact' : 'wide';
    root.dataset.pointer = isTouch.value ? 'coarse' : 'fine';
  }

  function syncViewport() {
    if (typeof window === 'undefined') return;
    viewportWidth.value = window.innerWidth;
    viewportHeight.value = window.visualViewport?.height || window.innerHeight;
    if (typeof window.matchMedia === 'function') {
      isTouch.value = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
    }
    applyRootAttributes();
  }

  function deviceKVKey(baseKey: string): string {
    return `${baseKey}:${deviceBucket.value}`;
  }

  let initialized = false;
  function initListeners() {
    if (initialized || typeof window === 'undefined') return;
    initialized = true;
    syncViewport();
    window.addEventListener('resize', syncViewport, { passive: true });
    window.addEventListener('orientationchange', syncViewport, { passive: true });
    window.visualViewport?.addEventListener('resize', syncViewport, { passive: true });
  }

  return {
    viewportWidth,
    viewportHeight,
    isTouch,
    isMobile,
    isPhone,
    isDesktop,
    deviceBucket,
    deviceKVKey,
    syncViewport,
    initListeners,
  };
});
