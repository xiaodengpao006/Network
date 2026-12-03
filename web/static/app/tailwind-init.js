// Tailwind Play CDN Runtime Configuration (deferred immediately after tailwind.js)
if (typeof tailwind !== 'undefined') {
  tailwind.config = {
    darkMode: 'class',
    corePlugins: {
      // 避免 Tailwind 自动生成 .sepia { filter: sepia(100%) } 误伤暖纸护眼主题
      sepia: false
    },
    theme: {
      extend: {
        fontFamily: {
          sans: ['var(--font-sans)'],
          mono: ['var(--font-mono)']
        },
        colors: {
          brand: {
            50: '#eef2ff',
            100: '#e0e7ff',
            500: '#6366f1',
            600: '#4f46e5',
            700: '#4338ca',
          }
        },
        transitionTimingFunction: {
          aurora: 'cubic-bezier(0.22, 1, 0.36, 1)'
        }
      }
    }
  };
}
