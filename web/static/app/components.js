/* 峰的练习系统 v1.6 - Vue 3 全局复用组件与自定义指令模块 (Aurora Bento + Lucide SVG) */
(function (global) {
  global.RKQuiz = global.RKQuiz || {};

  global.RKQuiz.registerComponents = function registerComponents(app) {
    // 优先注册离线全站 Lucide SVG 图标组件
    if (typeof global.RKQuiz.registerLucideIcons === 'function') {
      global.RKQuiz.registerLucideIcons(app);
    }

    // 全站统一复用组件 1：AI 助手流式交互面板
    app.component('ai-assistant-panel', {
      props: {
        title: { type: String, default: 'AI 智能助手' },
        result: { type: String, default: '' },
        loading: { type: Boolean, default: false },
        historyCount: { type: Number, default: 0 },
        modelValue: { type: String, default: '' },
        placeholder: { type: String, default: '向 AI 导师深度追问...' },
        submitText: { type: String, default: '追问' },
        bodyClass: { type: String, default: '' },
        loadingText: { type: String, default: 'AI 正在思考并推导考点原理...' },
        renderFn: { type: Function, required: true }
      },
      emits: ['update:modelValue', 'stop', 'clear', 'submit'],
      computed: {
        cleanTitle() {
          return String(this.title || 'AI 智能助手').replace(/^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\s]+/u, '').trim() || 'AI 智能助手';
        }
      },
      template: `
        <div v-if="loading || result" class="rc-ai-panel p-4 sm:p-5 space-y-3 transition-all">
          <div class="flex items-center justify-between flex-wrap gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <span class="w-6 h-6 rounded-lg bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 inline-flex items-center justify-center shrink-0">
                <lucide-icon name="sparkles" class="w-3.5 h-3.5" :class="loading ? 'animate-pulse' : ''"></lucide-icon>
              </span>
              <span class="text-[13px] font-semibold text-indigo-700 dark:text-indigo-300 truncate">{{ cleanTitle }}</span>
              <span v-if="historyCount >= 2" class="text-[11px] px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 font-mono shrink-0 tabular-nums">
                多轮记忆 {{ Math.floor(historyCount / 2) }}轮
              </span>
              <span v-if="loading" class="text-[11.5px] text-slate-400 font-mono shrink-0">生成中...</span>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <slot name="actions"></slot>
              <button v-if="loading" @click="$emit('stop')"
                class="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition cursor-pointer inline-flex items-center gap-1">
                <lucide-icon name="square" class="w-3 h-3"></lucide-icon>
                <span>停止</span>
              </button>
              <button @click="$emit('clear')" :disabled="loading"
                class="px-2 py-1 rounded-lg text-xs text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/10 transition cursor-pointer disabled:opacity-40">
                {{ historyCount > 0 ? '清空对话' : '收起' }}
              </button>
            </div>
          </div>
          <div v-if="loading && !result" class="rc-ai-output p-3.5 rounded-xl text-xs text-indigo-600 dark:text-indigo-300 flex items-center gap-2.5">
            <span class="w-2 h-2 rounded-full bg-indigo-500 animate-ping shrink-0"></span>
            <span>{{ loadingText }}</span>
          </div>
          <div v-if="result" :class="bodyClass" class="rc-ai-output p-4 rounded-xl text-sm leading-relaxed kb-prose dark:prose-invert max-w-none">
            <div v-html="renderFn(result)"></div>
            <span v-if="loading" class="inline-block w-1.5 h-3.5 bg-indigo-500 animate-pulse ml-0.5 align-middle"></span>
          </div>
          <div class="flex items-center gap-2 pt-1">
            <input :value="modelValue"
              @input="$emit('update:modelValue', $event.target.value)"
              @keyup.enter="!loading && modelValue.trim() && $emit('submit')"
              type="text" :placeholder="placeholder"
              class="flex-1 bg-white/90 dark:bg-slate-900/80 border border-slate-200/85 dark:border-white/10 rounded-xl px-3.5 py-2 text-xs text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition">
            <button @click="$emit('submit')" :disabled="loading || !modelValue.trim()"
              class="btn-primary px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0 cursor-pointer">
              {{ submitText }}
            </button>
          </div>
        </div>
      `
    });

    // 全站统一复用组件 2：通用毛玻璃弹窗容器 (Aurora Bento Glass Modal)
    app.component('base-modal', {
      props: {
        show: { type: Boolean, default: false },
        title: { type: String, default: '' },
        subtitle: { type: String, default: '' },
        maxWidth: { type: String, default: 'max-w-md' }
      },
      emits: ['close'],
      computed: {
        cleanTitle() {
          return String(this.title || '').replace(/^[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F\s]+/u, '').trim();
        }
      },
      template: `
        <div v-if="show" @click.self="$emit('close')"
          class="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/35 dark:bg-black/65 backdrop-blur-sm p-3 sm:p-6 animate-fade-in">
          <div :class="maxWidth"
            class="rc-modal-box modal-pop rounded-[24px] w-full p-5 sm:p-6 space-y-4 relative overflow-hidden max-h-[92dvh] flex flex-col">
            <div class="pointer-events-none absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-indigo-500/80 to-violet-400/70"></div>
            <div class="flex items-center justify-between gap-3 pb-3.5 border-b border-slate-200/75 dark:border-white/[0.08] shrink-0">
              <div class="min-w-0">
                <h3 class="font-semibold text-[15.5px] text-slate-900 dark:text-white truncate">{{ cleanTitle }}</h3>
                <p v-if="subtitle" class="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">{{ subtitle }}</p>
              </div>
              <button @click="$emit('close')" aria-label="关闭弹窗"
                class="w-8 h-8 rounded-xl inline-flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0">
                <lucide-icon name="x" class="w-4 h-4"></lucide-icon>
              </button>
            </div>
            <div class="overflow-y-auto flex-1 space-y-4 pr-0.5">
              <slot></slot>
            </div>
            <div v-if="$slots.footer" class="pt-3.5 border-t border-slate-200/75 dark:border-white/[0.08] shrink-0">
              <slot name="footer"></slot>
            </div>
          </div>
        </div>
      `
    });

    // 全站统一复用组件 3：主从分栏与手机抽屉布局
    app.component('master-detail-layout', {
      props: {
        sidebarOpen: { type: Boolean, default: true },
        mobileDrawerOpen: { type: Boolean, default: false }
      },
      emits: ['close-mobile'],
      template: `
        <div class="relative">
          <slot name="floating-triggers"></slot>
          <div v-if="mobileDrawerOpen" @click="$emit('close-mobile')"
            class="lg:hidden fixed inset-0 z-50 bg-slate-950/50 dark:bg-black/70 backdrop-blur-xs transition-opacity animate-fade-in"></div>
          <aside v-if="mobileDrawerOpen"
            class="lg:hidden fixed inset-y-0 left-0 z-50 w-[85vw] max-w-[340px] bg-white/95 dark:bg-[#0F172A]/96 backdrop-blur-2xl border-r border-slate-200/80 dark:border-white/10 shadow-2xl p-4 flex flex-col pt-[calc(1rem+env(safe-area-inset-top,0px))] pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] animate-slide-right">
            <slot name="mobile-drawer"></slot>
          </aside>
          <div class="flex flex-col lg:flex-row gap-5 items-start">
            <aside v-if="sidebarOpen"
              class="hidden lg:flex lg:w-[300px] xl:w-[320px] shrink-0 glass-card p-4 space-y-3 lg:sticky lg:top-20 h-auto lg:h-[calc(100dvh-6.5rem)] flex-col overflow-hidden">
              <slot name="sidebar"></slot>
            </aside>
            <slot></slot>
            <slot name="right-sidebar"></slot>
          </div>
        </div>
      `
    });

    function getScopedComponentKey(base) {
      try {
        const u = String((typeof localStorage !== 'undefined' && localStorage.getItem('rk_username')) || 'guest').trim() || 'guest';
        return `${base}_${u}`;
      } catch {
        return `${base}_guest`;
      }
    }

    function readScopedComponentJson(base, fallback) {
      try {
        const sk = getScopedComponentKey(base);
        let raw = localStorage.getItem(sk);
        if (!raw) {
          const legacy = localStorage.getItem(base);
          if (legacy) raw = legacy;
        }
        return raw ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    }

    function writeScopedComponentJson(base, val) {
      try {
        localStorage.setItem(getScopedComponentKey(base), JSON.stringify(val));
      } catch {}
    }

    // 全站通用指令：v-resizable="'panel-id'" 让任意框体支持右下角自由拖拽调整宽高并按账号记忆/云同步
    app.directive('resizable', {
      mounted(el, binding) {
        const key = binding.value || ('panel-' + Math.random().toString(36).slice(2, 7));
        el.classList.add('rc-resize-host');
        const PANEL_BASE_KEY = 'rk_panel_sizes_v1';
        const readStore = () => {
          const parsed = readScopedComponentJson(PANEL_BASE_KEY, {});
          return (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : {};
        };
        const writeStore = (obj, notifyCloud = true) => {
          writeScopedComponentJson(PANEL_BASE_KEY, obj);
          if (notifyCloud) {
            try {
              window.dispatchEvent(new CustomEvent('rk-panel-sizes-changed', { detail: { key, store: obj } }));
            } catch {}
          }
        };
        const usesInnerScroll = () => (
          el.classList.contains('flex-col') ||
          el.classList.contains('rc-modal-box') ||
          Boolean(el.querySelector('.overflow-y-auto'))
        );
        const clearResizeStyles = () => {
          el.style.width = '';
          el.style.height = '';
          el.style.flex = '';
          el.style.minHeight = '';
          el.style.maxHeight = '';
          el.style.maxWidth = '';
          el.style.overflow = '';
          el.style.removeProperty('--rk-sx');
          el.style.removeProperty('--rk-sy');
          el.removeAttribute('data-resized');
        };
        const applyResizeDimensions = (wPx, hPx) => {
          if (wPx) el.style.width = Math.min(wPx, window.innerWidth - 32) + 'px';
          else el.style.width = '';
          if (hPx) el.style.height = hPx + 'px';
          else el.style.height = '';
          el.style.flex = '0 0 auto';
          el.style.minHeight = '0px';
          el.style.maxHeight = 'none';
          el.style.maxWidth = '100%';
          el.style.overflow = usesInnerScroll() ? 'hidden' : 'auto';
          el.setAttribute('data-resized', 'true');
        };
        let scrollRaf = 0;
        const syncGripScrollOffset = () => {
          scrollRaf = 0;
          el.style.setProperty('--rk-sx', (el.scrollLeft || 0) + 'px');
          el.style.setProperty('--rk-sy', (el.scrollTop || 0) + 'px');
        };
        const onHostScroll = () => {
          if (!scrollRaf) scrollRaf = requestAnimationFrame(syncGripScrollOffset);
        };
        el.addEventListener('scroll', onHostScroll, { passive: true });
        el._rkOnHostScroll = onHostScroll;
        el._rkCancelScrollRaf = () => {
          if (scrollRaf) {
            cancelAnimationFrame(scrollRaf);
            scrollRaf = 0;
          }
        };

        const applyStored = () => {
          if (window.innerWidth < 768) {
            clearResizeStyles();
            return;
          }
          const saved = readStore()[key];
          if (saved && (saved.w || saved.h)) {
            applyResizeDimensions(saved.w, saved.h);
          } else {
            clearResizeStyles();
          }
          syncGripScrollOffset();
          try {
            el.dispatchEvent(new CustomEvent('rk-resized', { detail: saved || null }));
          } catch {}
        };
        applyStored();
        el._rkApplyStoredResize = applyStored;
        window.addEventListener('rk-sync-panel-sizes', applyStored);
        window.addEventListener('resize', applyStored);

        const resetBtn = document.createElement('button');
        resetBtn.type = 'button';
        resetBtn.className = 'rc-resize-reset no-print';
        resetBtn.textContent = '还原尺寸';
        resetBtn.title = '还原此框默认大小';
        resetBtn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          clearResizeStyles();
          const s = readStore();
          delete s[key];
          writeStore(s, true);
          try {
            el.dispatchEvent(new CustomEvent('rk-resized', { detail: null }));
          } catch {}
        });
        el.appendChild(resetBtn);

        const grip = document.createElement('div');
        grip.className = 'rc-resize-grip no-print';
        grip.title = '拖动自由调整框体大小 · 双击还原';
        grip.innerHTML = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M11 3L3 11M11 7L7 11" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
        grip.addEventListener('dblclick', (ev) => {
          ev.stopPropagation();
          resetBtn.click();
        });
        grip.addEventListener('pointerdown', (ev) => {
          if (ev.button !== 0 && ev.pointerType === 'mouse') return;
          ev.preventDefault();
          ev.stopPropagation();
          const rect = el.getBoundingClientRect();
          const startX = ev.clientX;
          const startY = ev.clientY;
          const startW = rect.width;
          const startH = rect.height;
          let moved = false;
          document.body.style.userSelect = 'none';
          try { grip.setPointerCapture(ev.pointerId); } catch {}
          const onMove = (mEv) => {
            if (Math.abs(mEv.clientX - startX) <= 2 && Math.abs(mEv.clientY - startY) <= 2 && !moved) return;
            moved = true;
            const newW = Math.max(260, Math.min(window.innerWidth - 32, Math.round(startW + (mEv.clientX - startX))));
            const newH = Math.max(140, Math.round(startH + (mEv.clientY - startY)));
            applyResizeDimensions(newW, newH);
            syncGripScrollOffset();
            try {
              el.dispatchEvent(new CustomEvent('rk-resized', { detail: { w: newW, h: newH } }));
            } catch {}
          };
          const onUp = (uEv) => {
            document.body.style.userSelect = '';
            try { grip.releasePointerCapture(uEv.pointerId); } catch {}
            grip.removeEventListener('pointermove', onMove);
            grip.removeEventListener('pointerup', onUp);
            grip.removeEventListener('pointercancel', onUp);
            if (!moved) return;
            const r = el.getBoundingClientRect();
            const s = readStore();
            s[key] = { w: Math.round(r.width), h: Math.round(r.height) };
            writeStore(s, true);
            try {
              el.dispatchEvent(new CustomEvent('rk-resized', { detail: s[key] }));
            } catch {}
          };
          grip.addEventListener('pointermove', onMove);
          grip.addEventListener('pointerup', onUp);
          grip.addEventListener('pointercancel', onUp);
        });
        el.appendChild(grip);
      },
      unmounted(el) {
        if (el._rkApplyStoredResize) {
          window.removeEventListener('rk-sync-panel-sizes', el._rkApplyStoredResize);
          window.removeEventListener('resize', el._rkApplyStoredResize);
          delete el._rkApplyStoredResize;
        }
        if (el._rkOnHostScroll) {
          el.removeEventListener('scroll', el._rkOnHostScroll);
          delete el._rkOnHostScroll;
        }
        if (el._rkCancelScrollRaf) {
          el._rkCancelScrollRaf();
          delete el._rkCancelScrollRaf;
        }
      }
    });

    // 全站统一复用组件 4：独立番茄专注钟与护眼休息提醒胶囊 (Aurora Bento Pill · Lucide SVG)
    function localDateKey() {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    app.component('study-pomodoro-pill', {
      emits: ['notify'],
      data() {
        const todayKey = localDateKey();
        let saved = { date: todayKey, minutes: 0, sessions: 0, preset: 25 };
        try {
          const raw = readScopedComponentJson('rk_study_focus_v1', null);
          if (raw && typeof raw === 'object') {
            if (raw.date === todayKey) {
              saved = {
                date: todayKey,
                minutes: Number(raw.minutes) || 0,
                sessions: Number(raw.sessions) || 0,
                preset: (raw.preset === 45 ? 45 : 25)
              };
            } else {
              saved.preset = raw.preset === 45 ? 45 : 25;
            }
          }
        } catch {}
        return {
          todayKey,
          presetMinutes: saved.preset,
          remainingSeconds: saved.preset * 60,
          running: false,
          tickCount: 0,
          todayMinutes: saved.minutes,
          todaySessions: saved.sessions,
          panelOpen: false,
          timerId: null,
          onDocClick: null,
          onSyncFocus: null
        };
      },
      computed: {
        formattedTime() {
          const m = String(Math.floor(this.remainingSeconds / 60)).padStart(2, '0');
          const s = String(this.remainingSeconds % 60).padStart(2, '0');
          return `${m}:${s}`;
        }
      },
      mounted() {
        this.onDocClick = (e) => {
          if (this.panelOpen && this.$el && !this.$el.contains(e.target)) {
            this.panelOpen = false;
          }
        };
        document.addEventListener('click', this.onDocClick);
        this.onSyncFocus = () => {
          this.reloadFromStorage();
        };
        window.addEventListener('rk-sync-study-focus', this.onSyncFocus);
      },
      beforeUnmount() {
        if (this.timerId) clearInterval(this.timerId);
        if (this.onDocClick) document.removeEventListener('click', this.onDocClick);
        if (this.onSyncFocus) window.removeEventListener('rk-sync-study-focus', this.onSyncFocus);
      },
      methods: {
        reloadFromStorage() {
          this.pause();
          this.tickCount = 0;
          const cur = localDateKey();
          this.todayKey = cur;
          const raw = readScopedComponentJson('rk_study_focus_v1', null);
          if (raw && typeof raw === 'object') {
            const p = raw.preset === 45 ? 45 : 25;
            this.presetMinutes = p;
            this.remainingSeconds = p * 60;
            if (raw.date === cur) {
              this.todayMinutes = Number(raw.minutes) || 0;
              this.todaySessions = Number(raw.sessions) || 0;
            } else {
              this.todayMinutes = 0;
              this.todaySessions = 0;
            }
          } else {
            this.todayMinutes = 0;
            this.todaySessions = 0;
            this.presetMinutes = 25;
            this.remainingSeconds = 25 * 60;
          }
        },
        syncMidnightRollover() {
          const cur = localDateKey();
          if (cur !== this.todayKey) {
            this.todayKey = cur;
            this.todayMinutes = 0;
            this.todaySessions = 0;
            this.persist();
          }
        },
        persist() {
          const payload = {
            date: this.todayKey,
            minutes: this.todayMinutes,
            sessions: this.todaySessions,
            preset: this.presetMinutes
          };
          writeScopedComponentJson('rk_study_focus_v1', payload);
          try {
            window.dispatchEvent(new CustomEvent('rk-study-focus-changed', { detail: payload }));
          } catch {}
        },
        toggleRun() {
          if (this.running) {
            this.pause();
          } else {
            this.start();
          }
        },
        start() {
          if (this.running) return;
          this.syncMidnightRollover();
          this.running = true;
          this.timerId = setInterval(() => {
            this.syncMidnightRollover();
            if (this.remainingSeconds > 0) {
              this.remainingSeconds--;
              this.tickCount++;
              if (this.tickCount >= 60) {
                this.tickCount = 0;
                this.todayMinutes++;
                this.persist();
              }
            }
            if (this.remainingSeconds <= 0) {
              this.pause();
              this.todaySessions++;
              this.remainingSeconds = this.presetMinutes * 60;
              this.persist();
              this.$emit('notify', `已完成 ${this.presetMinutes} 分钟深度专注（今日累计 ${this.todayMinutes} 分钟），建议远眺 20 秒、喝口水放松双眸。`);
            }
          }, 1000);
        },
        pause() {
          this.running = false;
          if (this.timerId) {
            clearInterval(this.timerId);
            this.timerId = null;
          }
        },
        reset() {
          this.pause();
          this.tickCount = 0;
          this.remainingSeconds = this.presetMinutes * 60;
        },
        setPreset(mins) {
          this.presetMinutes = mins;
          this.reset();
          this.persist();
        }
      },
      template: `
        <div class="relative inline-flex items-center">
          <div class="inline-flex items-center h-8 rounded-xl border text-[12px] transition overflow-hidden"
            :class="running ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-700 dark:text-emerald-300' : 'bg-slate-100/85 dark:bg-slate-800/80 border-slate-200/85 dark:border-white/[0.08] text-slate-700 dark:text-slate-200'">
            <button type="button" @click.stop="toggleRun"
              :title="running ? '点击暂停专注计时（今日已专注 ' + todayMinutes + ' 分钟）' : '点击开始 / 暂停专注番茄钟（今日已专注 ' + todayMinutes + ' 分钟）'"
              class="h-full px-2.5 inline-flex items-center gap-1.5 font-mono font-semibold tabular-nums hover:bg-indigo-500/10 transition-colors cursor-pointer">
              <lucide-icon name="timer" class="w-3.5 h-3.5 shrink-0" :class="running ? 'text-emerald-500 animate-pulse' : 'text-rose-500'"></lucide-icon>
              <span>{{ formattedTime }}</span>
            </button>
            <button type="button" @click.stop="reset"
              title="重置番茄钟"
              aria-label="重置番茄钟"
              class="h-full px-1.5 border-l border-slate-200/80 dark:border-white/[0.08] text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors cursor-pointer inline-flex items-center justify-center">
              <lucide-icon name="rotate-ccw" class="w-3 h-3"></lucide-icon>
            </button>
            <button type="button" @click.stop="panelOpen = !panelOpen"
              title="番茄钟时长与护眼节律设置"
              aria-label="展开番茄钟设置"
              class="h-full px-1.5 border-l border-slate-200/80 dark:border-white/[0.08] text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors cursor-pointer inline-flex items-center justify-center">
              <lucide-icon name="chevron-down" class="w-3 h-3 transition-transform duration-200" :class="panelOpen ? 'rotate-180' : ''"></lucide-icon>
            </button>
          </div>

          <div v-if="panelOpen"
            class="absolute right-0 top-full mt-2 z-50 w-64 rounded-2xl glass-overlay p-3.5 space-y-3 text-xs modal-pop">
            <div class="flex items-center justify-between pb-2 border-b border-slate-200/70 dark:border-white/[0.08]">
              <span class="font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5">
                <lucide-icon name="timer" class="w-3.5 h-3.5 text-rose-500"></lucide-icon>
                <span>专注计时与护眼节律</span>
              </span>
              <span class="font-mono text-emerald-600 dark:text-emerald-400 font-semibold tabular-nums">{{ todayMinutes }} 分钟</span>
            </div>
            <div class="grid grid-cols-2 gap-1.5">
              <button type="button" @click="setPreset(25)"
                :class="presetMinutes === 25 ? 'bg-indigo-600 text-white font-semibold shadow-sm' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700'"
                class="py-1.5 rounded-xl transition cursor-pointer">25 分钟标准</button>
              <button type="button" @click="setPreset(45)"
                :class="presetMinutes === 45 ? 'bg-indigo-600 text-white font-semibold shadow-sm' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700'"
                class="py-1.5 rounded-xl transition cursor-pointer">45 分钟长学</button>
            </div>
            <div class="flex items-center gap-1.5">
              <button type="button" @click="toggleRun"
                class="flex-1 py-1.5 rounded-xl font-semibold text-white transition cursor-pointer inline-flex items-center justify-center gap-1.5"
                :class="running ? 'bg-amber-600 hover:bg-amber-500' : 'btn-primary'">
                <lucide-icon :name="running ? 'pause' : 'play'" class="w-3.5 h-3.5"></lucide-icon>
                <span>{{ running ? '暂停计时' : '开始专注' }}</span>
              </button>
              <button type="button" @click="reset"
                class="btn-secondary px-3 py-1.5 rounded-xl font-medium cursor-pointer">
                重置
              </button>
            </div>
            <div class="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-200 leading-relaxed flex items-start gap-2">
              <lucide-icon name="eye" class="w-3.5 h-3.5 text-amber-500 mt-0.5 shrink-0"></lucide-icon>
              <span><strong>20-20-20 护眼法</strong>：每完成一轮专注，远眺 6 米外 20 秒并喝口水。今日已完成 <strong class="font-mono tabular-nums">{{ todaySessions }}</strong> 轮。</span>
            </div>
          </div>
        </div>
      `
    });

    // 低频弹窗组件按需挂载 1：JSON 批量导入弹窗
    app.component('import-json-modal', {
      props: {
        show: { type: Boolean, default: false },
        importType: { type: String, default: 'morning' },
        importJsonText: { type: String, default: '' },
        importPlaceholder: { type: String, default: '' },
        isImporting: { type: Boolean, default: false }
      },
      emits: ['close', 'update:importType', 'update:importJsonText', 'submit'],
      template: `
        <div v-if="show" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 dark:bg-black/65 backdrop-blur-sm p-4" @click.self="$emit('close')">
          <div class="rc-modal-box modal-pop rounded-[24px] w-full max-w-xl p-5 sm:p-6 space-y-4 max-h-[90dvh] overflow-y-auto">
            <div class="flex items-center justify-between gap-2 pb-3 border-b border-slate-200/75 dark:border-white/[0.08]">
              <div class="flex items-center gap-3 flex-wrap">
                <h3 class="font-semibold text-slate-900 dark:text-white text-[15.5px]">题库批量 JSON 导入</h3>
                <div class="flex items-center p-0.5 bg-slate-200/70 dark:bg-slate-800 rounded-xl text-xs">
                  <button type="button" @click="$emit('update:importType', 'morning')"
                    :class="importType === 'morning' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 font-semibold shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-medium'"
                    class="px-3 py-1 rounded-lg transition cursor-pointer">
                    上午综合选择题
                  </button>
                  <button type="button" @click="$emit('update:importType', 'afternoon')"
                    :class="importType === 'afternoon' ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-300 font-semibold shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-medium'"
                    class="px-3 py-1 rounded-lg transition cursor-pointer">
                    下午案例大题
                  </button>
                </div>
              </div>
              <button type="button" @click="$emit('close')" aria-label="关闭弹窗" class="w-8 h-8 rounded-xl inline-flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/10 cursor-pointer">
                <lucide-icon name="x" class="w-4 h-4"></lucide-icon>
              </button>
            </div>
            <p class="text-xs text-slate-500 dark:text-slate-400">
              <span v-if="importType === 'morning'">导入上午选择题：支持单选题 JSON，系统自动根据题干查重并覆盖更新。</span>
              <span v-else>导入下午案例大题：包含背景、拓扑与分小问填空，自动存入案例大题库且即时生效（免重启服务端）。</span>
            </p>
            <textarea :value="importJsonText" @input="$emit('update:importJsonText', $event.target.value)" rows="11" :placeholder="importPlaceholder"
              class="w-full p-3.5 font-mono text-xs rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50 dark:bg-slate-950/75 text-slate-800 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 focus:outline-none"></textarea>
            <div class="flex justify-end gap-2">
              <button type="button" @click="$emit('close')" class="btn-secondary px-4 py-2 rounded-xl text-xs font-medium cursor-pointer">取消</button>
              <button type="button" @click="$emit('submit')" :disabled="isImporting"
                class="btn-primary px-5 py-2 rounded-xl text-xs font-semibold transition disabled:opacity-50 cursor-pointer inline-flex items-center gap-1.5">
                <lucide-icon name="upload" class="w-3.5 h-3.5"></lucide-icon>
                <span>{{ isImporting ? '导入中...' : '开始导入' }}</span>
              </button>
            </div>
          </div>
        </div>
      `
    });

    // 低频弹窗组件按需挂载 2：手工录入题目弹窗
    app.component('add-question-modal', {
      props: {
        show: { type: Boolean, default: false },
        newQuestion: { type: Object, required: true },
        optionsText: { type: String, default: '' }
      },
      emits: ['close', 'update:optionsText', 'paste-image', 'submit'],
      template: `
        <base-modal :show="show" title="录入新题目" max-width="max-w-2xl" @close="$emit('close')">
          <div class="space-y-3 text-xs">
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block font-bold mb-1">所属科目</label>
                <input v-model="newQuestion.subject" type="text" class="w-full p-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900">
              </div>
              <div>
                <label class="block font-bold mb-1">二级知识域</label>
                <input v-model="newQuestion.domain" type="text" class="w-full p-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900">
              </div>
            </div>
            <div>
              <label class="block font-bold mb-1">
                题干 (支持 Markdown 与网络拓扑图，在输入框按 <kbd class="bg-slate-200 dark:bg-zinc-800 px-1 rounded">Ctrl+V</kbd> 可直接粘贴图片上传)
              </label>
              <textarea v-model="newQuestion.title" @paste="$emit('paste-image', $event)" rows="4" placeholder="输入题目题干，支持截图粘贴..."
                class="w-full p-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 focus:ring-2 focus:ring-indigo-500 font-mono"></textarea>
            </div>
            <div>
              <label class="block font-bold mb-1">选项 (每行一个选项，如 A. xxx)</label>
              <textarea :value="optionsText" @input="$emit('update:optionsText', $event.target.value)" rows="4" placeholder="A. 选项A&#10;B. 选项B&#10;C. 选项C&#10;D. 选项D"
                class="w-full p-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 focus:ring-2 focus:ring-indigo-500"></textarea>
            </div>
            <div class="grid grid-cols-2 gap-3">
              <div>
                <label class="block font-bold mb-1">正确答案 (如 A、AB 或单词)</label>
                <input v-model="newQuestion.answer" type="text" class="w-full p-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900">
              </div>
              <div>
                <label class="block font-bold mb-1">难度等级 (1~5)</label>
                <input v-model.number="newQuestion.difficulty" type="number" min="1" max="5" class="w-full p-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900">
              </div>
            </div>
            <div>
              <label class="block font-bold mb-1">详细解析与解题技巧</label>
              <textarea v-model="newQuestion.explanation" rows="4" class="w-full p-2.5 rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900"></textarea>
            </div>
          </div>
          <template #footer>
            <div class="flex justify-end gap-2">
              <button @click="$emit('close')" class="px-4 py-2 border border-slate-300 dark:border-zinc-700 rounded-xl text-xs font-bold cursor-pointer">取消</button>
              <button @click="$emit('submit')" class="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition cursor-pointer">
                保存入库
              </button>
            </div>
          </template>
        </base-modal>
      `
    });
  };
})(window);
