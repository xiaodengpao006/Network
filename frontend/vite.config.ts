import { fileURLToPath, URL } from 'node:url';
import { defineConfig, type Plugin } from 'vite';
import vue from '@vitejs/plugin-vue';
import { VitePWA } from 'vite-plugin-pwa';

/** 仅保留现代浏览器通用的 .woff2 字体，剔除冗余 .woff / .ttf 以大幅缩减 dist 体积 */
function katexWoff2OnlyPlugin(): Plugin {
  return {
    name: 'katex-woff2-only',
    enforce: 'pre',
    transform(code, id) {
      if (id.replace(/\\/g, '/').endsWith('katex/dist/katex.min.css')) {
        return code.replace(/,url\([^)]+\.(?:woff|ttf)\)\s*format\("[^"]+"\)/g, '');
      }
      return null;
    },
  };
}

export default defineConfig({
  plugins: [
    katexWoff2OnlyPlugin(),
    vue(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['static/icons/icon.svg', 'static/icons/icon-192.png', 'static/icons/icon-512.png'],
      manifest: {
        name: '峰的练习系统 · 软考网络工程师备考平台',
        short_name: '软考网工',
        description: '软考中级网络工程师智能刷题、全真模考、下午案例与华为 VRP 实操平台',
        theme_color: '#131720',
        background_color: '#07090e',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        scope: '/',
        icons: [
          { src: '/static/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/static/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/static/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      workbox: {
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//, /^\/uploads\//],
        runtimeCaching: [
          {
            urlPattern: /^\/uploads\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'rk-uploads-cache',
              expiration: { maxEntries: 150, maxAgeSeconds: 60 * 60 * 24 * 30 },
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      vue: 'vue/dist/vue.esm-bundler.js',
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'http://127.0.0.1:8080', changeOrigin: true },
      '/uploads': { target: 'http://127.0.0.1:8080', changeOrigin: true },
    },
  },
  build: {
    outDir: '../web/dist',
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vue: ['vue', 'vue-router', 'pinia'],
          katex: ['katex'],
          chart: ['chart.js'],
          dexie: ['dexie'],
        },
      },
    },
  },
});
