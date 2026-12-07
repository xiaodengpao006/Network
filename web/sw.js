// 峰的练习系统 - PWA 极速离线与安装支持 Service Worker (Aurora Bento v1.9.19)
const CACHE_NAME = 'rk-quiz-v1.9.19';
const ASSETS_TO_CACHE = [
  '/',
  '/manifest.json',
  '/static/icons/icon-192.png',
  '/static/icons/icon-512.png',
  '/static/icons/icon.svg',
  '/static/vendor/vue.global.prod.js',
  '/static/vendor/marked.min.js',
  '/static/vendor/katex.min.js',
  '/static/vendor/katex.min.css',
  '/static/vendor/chart.umd.js',
  '/static/app/styles.css?v=1.9.19',
  '/static/app/tailwind-built.css?v=1.9.19',
  '/static/app/data-presets.js?v=1.9.19',
  '/static/app/quiz-case-utils.js?v=1.9.19',
  '/static/app/markdown-utils.js?v=1.9.19',
  '/static/app/kv-sync.js?v=1.9.19',
  '/static/app/exam-engine.js?v=1.9.19',
  '/static/app/vrp-engine.js?v=1.9.19',
  '/static/app/lucide-icons.js?v=1.9.19',
  '/static/app/components.js?v=1.9.19',
  '/static/app/app.js?v=1.9.19'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // 逐项缓存：单个资源失败不影响其他资源
      return Promise.all(ASSETS_TO_CACHE.map((url) => cache.add(url).catch((err) => {
        console.warn('[PWA] Cache pre-fetch non-fatal warning:', url, err);
      })));
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // 仅接管同源静态/页面 GET 请求；跳过跨域外链与动态 API/认证请求
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api') || url.pathname.startsWith('/auth') || event.request.method !== 'GET') {
    return;
  }

  // 不可变第三方库、图标与字体：Cache-First 零网络往返秒开
  if (
    url.pathname.startsWith('/static/vendor/') ||
    url.pathname.startsWith('/static/icons/') ||
    url.pathname.startsWith('/static/app/fonts/')
  ) {
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }
        return fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseToCache = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, responseToCache));
          }
          return networkResponse;
        });
      })
    );
    return;
  }

  // 页面与 /static/app/* 业务模块：网络优先（配合服务端 ETag 304 零传输），离线时回退缓存
  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      })
      .catch(() => {
        return caches.match(event.request).then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }
          if (event.request.mode === 'navigate') {
            return caches.match('/').then((home) => {
              return home || new Response('离线状态下暂无缓存页面', {
                status: 503,
                statusText: 'Service Unavailable',
                headers: { 'Content-Type': 'text/plain; charset=utf-8' }
              });
            });
          }
          return new Response('Offline', {
            status: 503,
            statusText: 'Service Unavailable',
            headers: { 'Content-Type': 'text/plain; charset=utf-8' }
          });
        });
      })
  );
});
