import { defineStore } from 'pinia';
import { ref } from 'vue';
import { putKVLocal } from '@/db';

export type ThemeMode = 'light' | 'dark';
export type FontScale = 'sm' | 'base' | 'lg';

export const useSettingsStore = defineStore('settings', () => {
  const theme = ref<ThemeMode>((localStorage.getItem('rk_theme') === 'dark' ? 'dark' : 'light'));
  const eyeWarmth = ref<number>(
    Math.max(0, Math.min(50, Number.parseInt(localStorage.getItem('rk_eye_warmth') || '0', 10) || 0))
  );
  const eyeBrightness = ref<number>(
    Math.max(65, Math.min(100, Number.parseInt(localStorage.getItem('rk_eye_brightness') || '100', 10) || 100))
  );
  const fontScale = ref<FontScale>(
    (['sm', 'base', 'lg'].includes(localStorage.getItem('rk_kb_font') || '')
      ? (localStorage.getItem('rk_kb_font') as FontScale)
      : 'base')
  );

  function applyDomSettings() {
    const root = document.documentElement;
    const meta = document.querySelector('meta[name="theme-color"]');

    if (theme.value === 'dark') {
      root.classList.add('dark');
      root.setAttribute('data-theme', 'dark');
      if (meta) meta.setAttribute('content', '#131720');
    } else {
      root.classList.remove('dark');
      root.setAttribute('data-theme', 'light');
      if (meta) meta.setAttribute('content', '#F5F7FC');
    }

    root.style.setProperty('--rk-warm-alpha', (eyeWarmth.value * 0.005).toFixed(3));
    root.style.setProperty('--rk-dim-alpha', ((100 - eyeBrightness.value) * 0.008).toFixed(3));
    root.classList.remove('rk-scale-sm', 'rk-scale-base', 'rk-scale-lg');
    root.classList.add(`rk-scale-${fontScale.value}`);
  }

  function setTheme(mode: ThemeMode) {
    theme.value = mode;
    localStorage.setItem('rk_theme', mode);
    applyDomSettings();
    void putKVLocal('rk_theme', mode, 1);
  }

  function toggleTheme() {
    setTheme(theme.value === 'dark' ? 'light' : 'dark');
  }

  function setEyeWarmth(val: number) {
    const clamped = Math.max(0, Math.min(50, Math.round(val)));
    eyeWarmth.value = clamped;
    localStorage.setItem('rk_eye_warmth', String(clamped));
    applyDomSettings();
  }

  function setEyeBrightness(val: number) {
    const clamped = Math.max(65, Math.min(100, Math.round(val)));
    eyeBrightness.value = clamped;
    localStorage.setItem('rk_eye_brightness', String(clamped));
    applyDomSettings();
  }

  function setFontScale(scale: FontScale) {
    fontScale.value = scale;
    localStorage.setItem('rk_kb_font', scale);
    applyDomSettings();
  }

  return {
    theme,
    eyeWarmth,
    eyeBrightness,
    fontScale,
    applyDomSettings,
    setTheme,
    toggleTheme,
    setEyeWarmth,
    setEyeBrightness,
    setFontScale,
  };
});
