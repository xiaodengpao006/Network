/* 峰的练习系统 - Vue 3 主应用逻辑模块 (Composition API) */
const { createApp, ref, shallowRef, triggerRef, reactive, computed, onMounted, onUnmounted, nextTick, watch } = Vue;

const app = createApp({
  setup() {
    // 顶部解构注入已拆分的纯数据与无状态工具模块，消除函数提升顺序隐患
    const { secLabScenarios, englishClozePassages, formulaList, netCheatTips, secCheatTips, netFlashcards, secFlashcards } = window.RKQuiz.data;
    const { difficultyLabel, difficultyBadgeClass, isChineseEssayBlank, getSubIndexFromBlankKey, gradeEssayLocallyFallback, isLocalBlankMatch, getCleanOptionText, cleanExplanation, prepareQuestionOptions, formatFormulaHtml } = window.RKQuiz.utils;
    const token = ref(localStorage.getItem('rk_token') || '');
    const currentUsername = ref(localStorage.getItem('rk_username') || '');
    const isAdmin = ref(!!localStorage.getItem('rk_token') && localStorage.getItem('rk_is_admin') === '1');
    const isLoggedIn = computed(() => !!token.value);
    const currentTab = ref('dashboard');
    const labMobilePane = ref('tasks'); // 手机端 VRP 复杂页面组件级动态切换：'tasks' | 'terminal'
    function deviceKVKey(baseKey) {
      if (typeof window !== 'undefined' && window.__RK_DEVICE__ && typeof window.__RK_DEVICE__.deviceKVKey === 'function') {
        return window.__RK_DEVICE__.deviceKVKey(baseKey);
      }
      const bucket = (typeof window !== 'undefined' && window.innerWidth < 768) ? 'mobile' : 'desktop';
      return baseKey + ':' + bucket;
    }
    function isDesktopBucket() {
      if (typeof window !== 'undefined' && window.__RK_DEVICE__) {
        return window.__RK_DEVICE__.deviceBucket === 'desktop';
      }
      return typeof window === 'undefined' || window.innerWidth >= 768;
    }
    const isMobileKeyboardOpen = ref(false);

    // 按当前登录用户隔离本地持久化草稿与断点键，防止同浏览器多账号串号
    function scopedKey(base) {
      const u = String(currentUsername.value || 'guest').trim() || 'guest';
      return `${base}_${u}`;
    }

    function readScopedJson(base, fallback) {
      try {
        const raw = localStorage.getItem(scopedKey(base));
        if (raw) return JSON.parse(raw);
      } catch (e) {}
      return fallback;
    }

    function writeScopedJson(base, val) {
      try {
        localStorage.setItem(scopedKey(base), JSON.stringify(val));
      } catch (e) {}
    }

    function readScopedStr(base, fallback = '') {
      try {
        const v = localStorage.getItem(scopedKey(base));
        return v !== null ? v : fallback;
      } catch (e) {
        return fallback;
      }
    }

    function writeScopedStr(base, val) {
      try {
        localStorage.setItem(scopedKey(base), String(val));
      } catch (e) {}
    }

    // 首次升级迁移旧版未分账号的本地缓存：归属当前首次登录/激活用户并清除旧全局脏键，避免串号给第二个账号
    function migrateLegacyLocalKeys() {
      const user = String(currentUsername.value || '').trim();
      if (!user) return;
      const migFlag = `rk_legacy_migrated_v2_${user}`;
      try {
        if (localStorage.getItem(migFlag) === '1') return;
        const jsonKeys = [
          'rk_vocab_book',
          'rk_fc_mastery_v1',
          'rk_panel_sizes_v1',
          'rk_split_widths_v1',
          'ruankao_hero_layout_memory_v2',
          'ruankao_bottom_layout_memory_v2',
          'rk_mastered_articles',
          'rk_mastered_formulas',
          'rk_study_focus_v1',
          'rk_scratchpad_btn_pos'
        ];
        jsonKeys.forEach((base) => {
          const oldVal = localStorage.getItem(base);
          if (oldVal !== null && localStorage.getItem(scopedKey(base)) === null) {
            localStorage.setItem(scopedKey(base), oldVal);
            localStorage.removeItem(base);
          }
        });
        const strKeys = ['rk_scratchpad', 'rk_scratchpad_btn_hidden'];
        strKeys.forEach((base) => {
          const oldVal = localStorage.getItem(base);
          if (oldVal !== null && localStorage.getItem(scopedKey(base)) === null) {
            localStorage.setItem(scopedKey(base), oldVal);
            localStorage.removeItem(base);
          }
        });
        localStorage.setItem(migFlag, '1');
      } catch (e) {}
    }
    if (currentUsername.value) migrateLegacyLocalKeys();

    function collectUiPrefs() {
      return {
        theme: themeMode.value,
        kbFont: kbFontSize.value,
        eyeWarmth: Number(eyeWarmth.value) || 0,
        eyeBrightness: Number(eyeBrightness.value) || 100,
        reduceMotion: !!isReduceMotion.value,
        allowResize: !!isCustomResizeEnabled.value,
        dashDeep: !!showDashboardDeepPanel.value,
        practiceSheetSidebar: !!showPracticeSheetSidebar.value,
        autoNext: !!autoNextOnCorrect.value,
        kbSidebarOpen: !!isKbSidebarOpen.value,
        caseSidebarOpen: !!isCaseSidebarOpen.value,
        sound: !!isSoundEnabled.value,
        clickSpeak: !!isClickSpeakEnabled.value,
        speechRate: Number(speechRate.value) || 0.9,
        speakFullName: !!isSpeakFullName.value,
        examTrack: activeExamTrack.value === 'security' ? 'security' : 'network',
        trackStrict: !!isTrackStrict.value,
        kbCollapse: !!isKbCollapseMode.value,
        kbRecite: !!isKbReciteMode.value,
        kbFocus: !!isKbFocusMode.value
      };
    }

    function applyUiPrefsObj(prefs) {
      if (!prefs || typeof prefs !== 'object') return;
      if (prefs.theme === 'light' || prefs.theme === 'dark' || prefs.theme === 'sepia' || prefs.theme === 'green') {
        const normalized = prefs.theme === 'dark' ? 'dark' : 'light';
        themeMode.value = normalized;
        document.documentElement.classList.remove('dark', 'sepia', 'rk-sepia', 'green', 'rk-green');
        if (normalized === 'dark') document.documentElement.classList.add('dark');
        document.documentElement.setAttribute('data-theme', normalized);
        try { localStorage.setItem('rk_theme', normalized); } catch (_) {}
        syncMetaThemeColor(normalized);
      }
      if (typeof prefs.eyeWarmth === 'number') {
        const w = Math.max(0, Math.min(50, Math.round(prefs.eyeWarmth)));
        eyeWarmth.value = w;
        try { localStorage.setItem('rk_eye_warmth', String(w)); } catch (_) {}
      }
      if (typeof prefs.eyeBrightness === 'number') {
        const b = Math.max(65, Math.min(100, Math.round(prefs.eyeBrightness)));
        eyeBrightness.value = b;
        try { localStorage.setItem('rk_eye_brightness', String(b)); } catch (_) {}
      }
      applyEyeCareVars(eyeWarmth.value, eyeBrightness.value);
      if (prefs.kbFont === 'sm' || prefs.kbFont === 'base' || prefs.kbFont === 'lg') {
        kbFontSize.value = prefs.kbFont;
        applyGlobalFontScale(prefs.kbFont);
        try { localStorage.setItem('rk_kb_font', prefs.kbFont); } catch (_) {}
      }
      if (typeof prefs.reduceMotion === 'boolean') {
        isReduceMotion.value = prefs.reduceMotion;
        document.documentElement.classList.toggle('rk-reduce-motion', prefs.reduceMotion);
        try { localStorage.setItem('rk_reduce_motion', prefs.reduceMotion ? 'true' : 'false'); } catch (_) {}
      }
      if (typeof prefs.allowResize === 'boolean') {
        isCustomResizeEnabled.value = prefs.allowResize;
        document.documentElement.classList.toggle('rk-allow-resize', prefs.allowResize);
        try { localStorage.setItem('rk_allow_resize', prefs.allowResize ? 'true' : 'false'); } catch (_) {}
      }
      if (typeof prefs.dashDeep === 'boolean') {
        showDashboardDeepPanel.value = prefs.dashDeep;
        try { localStorage.setItem('rk_dash_deep', prefs.dashDeep ? 'true' : 'false'); } catch (_) {}
      }
      if (typeof prefs.practiceSheetSidebar === 'boolean') {
        showPracticeSheetSidebar.value = prefs.practiceSheetSidebar;
        try { localStorage.setItem('rk_practice_sheet_sidebar', prefs.practiceSheetSidebar ? 'true' : 'false'); } catch (_) {}
      }
      if (typeof prefs.autoNext === 'boolean') {
        autoNextOnCorrect.value = prefs.autoNext;
        try { localStorage.setItem('rk_auto_next', prefs.autoNext ? 'true' : 'false'); } catch (_) {}
      }
      if (typeof prefs.kbSidebarOpen === 'boolean') {
        isKbSidebarOpen.value = prefs.kbSidebarOpen;
        try { localStorage.setItem('rk_kb_sidebar_open', String(prefs.kbSidebarOpen)); } catch (_) {}
      }
      if (typeof prefs.caseSidebarOpen === 'boolean') {
        isCaseSidebarOpen.value = prefs.caseSidebarOpen;
        try { localStorage.setItem('rk_case_sidebar_open', String(prefs.caseSidebarOpen)); } catch (_) {}
      }
      if (typeof prefs.sound === 'boolean') {
        isSoundEnabled.value = prefs.sound;
        try { localStorage.setItem('rk_sound', prefs.sound ? 'true' : 'false'); } catch (_) {}
      }
      if (typeof prefs.clickSpeak === 'boolean') {
        isClickSpeakEnabled.value = prefs.clickSpeak;
        try { localStorage.setItem('rk_click_speak', prefs.clickSpeak ? 'true' : 'false'); } catch (_) {}
      }
      if (typeof prefs.speechRate === 'number' && prefs.speechRate >= 0.5 && prefs.speechRate <= 1.5) {
        speechRate.value = prefs.speechRate;
        try { localStorage.setItem('rk_speech_rate', String(prefs.speechRate)); } catch (_) {}
      }
      if (typeof prefs.speakFullName === 'boolean') {
        isSpeakFullName.value = prefs.speakFullName;
        try { localStorage.setItem('rk_speak_fullname', prefs.speakFullName ? 'true' : 'false'); } catch (_) {}
      }
      if (prefs.examTrack === 'network' || prefs.examTrack === 'security') {
        activeExamTrack.value = prefs.examTrack;
        try { localStorage.setItem('rk_exam_track', prefs.examTrack); } catch (_) {}
        const targetSubj = prefs.examTrack === 'security' ? '信息安全工程师' : '软考网络工程师';
        selectedSubject.value = targetSubj;
        selectedExamSubject.value = targetSubj;
        knowledgeSubjectFilter.value = prefs.examTrack === 'security' ? 'sec' : 'net';
      }
      if (typeof prefs.trackStrict === 'boolean') {
        isTrackStrict.value = prefs.trackStrict;
        try { localStorage.setItem('rk_track_strict', prefs.trackStrict ? 'true' : 'false'); } catch (_) {}
      }
      if (typeof prefs.kbCollapse === 'boolean') {
        isKbCollapseMode.value = prefs.kbCollapse;
        try { localStorage.setItem('rk_kb_collapse', prefs.kbCollapse ? 'true' : 'false'); } catch (_) {}
        if (currentTab.value === 'knowledge') {
          nextTick(() => enhanceKbProseDom());
        }
      }
      if (typeof prefs.kbRecite === 'boolean') {
        isKbReciteMode.value = prefs.kbRecite;
        try { localStorage.setItem('rk_kb_recite', prefs.kbRecite ? 'true' : 'false'); } catch (_) {}
      }
      if (typeof prefs.kbFocus === 'boolean') {
        isKbFocusMode.value = prefs.kbFocus;
        try { localStorage.setItem('rk_kb_focus', prefs.kbFocus ? 'true' : 'false'); } catch (_) {}
      }
    }

    function pushUiPrefsToCloud() {
      const snap = collectUiPrefs();
      writeScopedJson('rk_ui_prefs_v1', snap);
      pushUserKVState(deviceKVKey('ui_prefs'), snap, 500);
    }

    function hydrateUserScopedStateAfterLogin() {
      migrateLegacyLocalKeys();
      kbLastArticleState = normalizeKbLastArticleState(readScopedJson('rk_kb_last_article_v1', null));
      modulePositionsState = normalizeModulePositions(readScopedJson('rk_module_positions_v1', null));
      applyModulePositionsToUI(modulePositionsState);
      const ma = readScopedJson('rk_mastered_articles', []);
      masteredArticleIds.value = Array.isArray(ma) ? ma : [];
      const mf = readScopedJson('rk_mastered_formulas', []);
      masteredFormulaIds.value = Array.isArray(mf) ? mf : [];
      const vb = readScopedJson('rk_vocab_book', []);
      vocabBook.value = Array.isArray(vb) ? vb : [];
      const fm = readScopedJson('rk_fc_mastery_v1', {});
      flashcardMastery.value = (fm && typeof fm === 'object' && !Array.isArray(fm)) ? fm : {};

      scratchpadNote.value = readScopedStr('rk_scratchpad', '');
      const strokes = readScopedJson('rk_scratchpad_strokes_v1', []);
      scratchStrokes = Array.isArray(strokes) ? strokes : [];

      const sp = readScopedJson('rk_scratchpad_panel_v1', null);
      if (sp && typeof sp === 'object') {
        if (sp.pos && typeof sp.pos.x === 'number' && typeof sp.pos.y === 'number') {
          scratchpadPanelPos.value = clampScratchpadPanelPos(sp.pos.x, sp.pos.y, sp.size?.w || 460, sp.size?.h || 460);
        } else {
          scratchpadPanelPos.value = null;
        }
        if (sp.size && typeof sp.size.w === 'number' && typeof sp.size.h === 'number') {
          scratchpadPanelSize.value = clampScratchpadPanelSize(sp.size.w, sp.size.h);
        }
        if (typeof sp.btnHidden === 'boolean') {
          isScratchpadBtnHidden.value = sp.btnHidden;
        }
      } else {
        scratchpadPanelPos.value = null;
        scratchpadPanelSize.value = { w: 460, h: 460 };
        isScratchpadBtnHidden.value = readScopedStr('rk_scratchpad_btn_hidden', 'false') === 'true';
      }

      loadHeroLayoutMemory();
      loadSplitWidths();
      const savedUi = readScopedJson('rk_ui_prefs_v1', null);
      if (savedUi) applyUiPrefsObj(savedUi);

      nextTick(() => {
        loadScratchpadBtnPos();
        if (showScratchpad.value && scratchpadTab.value === 'canvas') {
          requestAnimationFrame(resizeScratchCanvas);
        }
      });
      try {
        window.dispatchEvent(new Event('rk-sync-panel-sizes'));
        window.dispatchEvent(new Event('rk-sync-study-focus'));
      } catch (_) {}
    }

    // [已模块化] 云端 KV 同步器已从 /static/app/kv-sync.js 注入
    let cloudPaperExamDraftCache = null;
    let getExamFlushDraftFn = null;
    const {
      isKVSyncSuppressed, setSuppressKVSync,
      getLocalKVTimestamp, setLocalKVTimestamp, wrapTimedKV, unwrapTimedKV, parseJsonSafe,
      pushUserKVState, flushPendingKVStates, deleteCloudKVState, clearPendingKVStates
    } = window.RKQuiz.createKvSync({
      API_BASE: '/api',
      getToken: () => token.value,
      readScopedJson,
      writeScopedJson,
      api,
      getExamFlushDraft: () => (typeof getExamFlushDraftFn === 'function' ? getExamFlushDraftFn() : null)
    });
    function applyKVStatesObject(remote) {
      if (!remote || typeof remote !== 'object') return;
      setSuppressKVSync(true);
      let shouldSyncPanels = false;
      let shouldSyncFocus = false;
      try {
        // 1. 集合/进度类状态：一旦云端存在该 Key，严格以云端快照为准，避免旧设备缓存导致已删除/取消项“复活”
        if (remote.mastered_articles) {
          try {
            const rArr = JSON.parse(remote.mastered_articles);
            if (Array.isArray(rArr)) {
              masteredArticleIds.value = rArr;
              writeScopedJson('rk_mastered_articles', rArr);
            }
          } catch (_) {}
        }
        if (remote.mastered_formulas) {
          try {
            const rArr = JSON.parse(remote.mastered_formulas);
            if (Array.isArray(rArr)) {
              masteredFormulaIds.value = rArr;
              writeScopedJson('rk_mastered_formulas', rArr);
            }
          } catch (_) {}
        }
        if (remote.sec_lab_passed) {
          try {
            const rObj = JSON.parse(remote.sec_lab_passed);
            if (rObj && typeof rObj === 'object' && !Array.isArray(rObj)) {
              secLabPassed.value = rObj;
              localStorage.setItem(scopedKey('rk_sec_lab_passed_v1'), JSON.stringify(rObj));
            }
          } catch (_) {}
        }
        if (remote.vrp_lab_progress) {
          try {
            const rObj = JSON.parse(remote.vrp_lab_progress);
            if (rObj && typeof rObj === 'object' && !Array.isArray(rObj)) {
              Object.keys(labCheckResults).forEach(k => delete labCheckResults[k]);
              Object.assign(labCheckResults, rObj);
              localStorage.setItem(scopedKey('rk_lab_progress_v1'), JSON.stringify(labCheckResults));
            }
          } catch (_) {}
        }
        if (remote.vocab_book) {
          try {
            const rArr = JSON.parse(remote.vocab_book);
            if (Array.isArray(rArr)) {
              vocabBook.value = rArr;
              writeScopedJson('rk_vocab_book', rArr);
            }
          } catch (_) {}
        }
        if (remote.fc_mastery) {
          try {
            const rObj = JSON.parse(remote.fc_mastery);
            if (rObj && typeof rObj === 'object' && !Array.isArray(rObj)) {
              flashcardMastery.value = rObj;
              writeScopedJson('rk_fc_mastery_v1', rObj);
            }
          } catch (_) {}
        }

        // 2. 草稿纸 / 分栏 / 案例草稿：按 updatedAt 时间戳比较，云端更新时覆盖本地（兼容旧无时间戳格式与清空同步）
        if (typeof remote.scratchpad_note === 'string') {
          const parsedNote = parseJsonSafe(remote.scratchpad_note);
          const { data: rText, updatedAt: rTs } = unwrapTimedKV(parsedNote, remote.scratchpad_note);
          const lTs = getLocalKVTimestamp('scratchpad_note');
          const safeText = typeof rText === 'string' ? rText : String(rText || '');
          if (rTs > lTs || (rTs === 0 && lTs === 0 && !scratchpadNote.value && safeText)) {
            scratchpadNote.value = safeText;
            writeScopedStr('rk_scratchpad', safeText);
            if (rTs > 0) setLocalKVTimestamp('scratchpad_note', rTs);
          }
        }
        if (remote.scratchpad_strokes) {
          try {
            const parsedStrokes = JSON.parse(remote.scratchpad_strokes);
            const { data: rArr, updatedAt: rTs } = unwrapTimedKV(parsedStrokes, parsedStrokes);
            const lTs = getLocalKVTimestamp('scratchpad_strokes');
            if (Array.isArray(rArr) && (rTs > lTs || (rTs === 0 && lTs === 0 && scratchStrokes.length === 0 && rArr.length > 0))) {
              scratchStrokes = rArr;
              writeScopedJson('rk_scratchpad_strokes_v1', scratchStrokes);
              if (rTs > 0) setLocalKVTimestamp('scratchpad_strokes', rTs);
              if (showScratchpad.value && scratchpadTab.value === 'canvas') {
                nextTick(() => requestAnimationFrame(resizeScratchCanvas));
              }
            }
          } catch (_) {}
        }
        if (remote.scratchpad_panel) {
          try {
            const rSp = JSON.parse(remote.scratchpad_panel);
            if (rSp && typeof rSp === 'object') {
              const rTs = Number(rSp.updatedAt || 0);
              const lSp = readScopedJson('rk_scratchpad_panel_v1', null);
              const lTs = Number(lSp?.updatedAt || getLocalKVTimestamp('scratchpad_panel') || 0);
              if (rTs > lTs || (lTs === 0 && !lSp)) {
                writeScopedJson('rk_scratchpad_panel_v1', rSp);
                if (rTs > 0) setLocalKVTimestamp('scratchpad_panel', rTs);
                if (rSp.pos && typeof rSp.pos.x === 'number' && typeof rSp.pos.y === 'number') {
                  scratchpadPanelPos.value = clampScratchpadPanelPos(rSp.pos.x, rSp.pos.y, rSp.size?.w || 460, rSp.size?.h || 460);
                } else {
                  scratchpadPanelPos.value = null;
                }
                if (rSp.size && typeof rSp.size.w === 'number' && typeof rSp.size.h === 'number') {
                  scratchpadPanelSize.value = clampScratchpadPanelSize(rSp.size.w, rSp.size.h);
                }
                if (typeof rSp.btnHidden === 'boolean') {
                  isScratchpadBtnHidden.value = rSp.btnHidden;
                  writeScopedStr('rk_scratchpad_btn_hidden', rSp.btnHidden ? 'true' : 'false');
                }
                if (rSp.btnPos && typeof rSp.btnPos === 'object') {
                  writeScopedJson('rk_scratchpad_btn_pos', rSp.btnPos);
                  nextTick(() => loadScratchpadBtnPos());
                }
              }
            }
          } catch (_) {}
        }
        if (remote.study_focus) {
          try {
            const rFocus = JSON.parse(remote.study_focus);
            if (rFocus && typeof rFocus === 'object' && rFocus.date) {
              const lFocus = readScopedJson('rk_study_focus_v1', null);
              const d = new Date();
              const todayKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
              if (!lFocus || (rFocus.date === todayKey && (lFocus.date !== todayKey || Number(rFocus.minutes || 0) > Number(lFocus.minutes || 0)))) {
                writeScopedJson('rk_study_focus_v1', rFocus);
                shouldSyncFocus = true;
              }
            }
          } catch (_) {}
        }
        const rawPanelSizes = remote[deviceKVKey('panel_sizes')] || (isDesktopBucket() ? remote.panel_sizes : null);
        if (rawPanelSizes) {
          try {
            const rPanels = JSON.parse(rawPanelSizes);
            if (rPanels && typeof rPanels === 'object' && !Array.isArray(rPanels)) {
              const lPanels = readScopedJson('rk_panel_sizes_v1', {});
              const merged = { ...(lPanels && typeof lPanels === 'object' ? lPanels : {}), ...rPanels };
              writeScopedJson('rk_panel_sizes_v1', merged);
              shouldSyncPanels = true;
            }
          } catch (_) {}
        }
        const rawSplitWidths = remote[deviceKVKey('split_widths')] || (isDesktopBucket() ? remote.split_widths : null);
        if (rawSplitWidths) {
          try {
            const rSplits = JSON.parse(rawSplitWidths);
            if (rSplits && typeof rSplits === 'object') {
              const rTs = Number(rSplits.updatedAt || 0);
              const lSplits = readScopedJson('rk_split_widths_v1', null);
              const lTs = Number(lSplits?.updatedAt || getLocalKVTimestamp('split_widths') || 0);
              if (rTs > lTs || (lTs === 0 && (!lSplits || Object.keys(lSplits).length === 0))) {
                if (typeof rSplits.kbLeft === 'number') kbLeftWidth.value = rSplits.kbLeft;
                if (typeof rSplits.kbRight === 'number') kbRightWidth.value = rSplits.kbRight;
                if (typeof rSplits.caseLeft === 'number') caseLeftWidth.value = rSplits.caseLeft;
                if (typeof rSplits.labLeft === 'number') labLeftWidth.value = rSplits.labLeft;
                if (typeof rSplits.practiceSheet === 'number') practiceSheetWidth.value = rSplits.practiceSheet;
                writeScopedJson('rk_split_widths_v1', {
                  kbLeft: kbLeftWidth.value,
                  kbRight: kbRightWidth.value,
                  caseLeft: caseLeftWidth.value,
                  labLeft: labLeftWidth.value,
                  practiceSheet: practiceSheetWidth.value,
                  updatedAt: rTs || Date.now()
                });
                if (rTs > 0) setLocalKVTimestamp('split_widths', rTs);
              }
            }
          } catch (_) {}
        }
        const rawHeroLayout = remote[deviceKVKey('hero_layout')] || (isDesktopBucket() ? remote.hero_layout : null);
        if (rawHeroLayout) {
          try {
            const rHero = JSON.parse(rawHeroLayout);
            if (rHero && typeof rHero === 'object') {
              if (typeof rHero.widthRatio === 'number' && rHero.widthRatio >= 0.38 && rHero.widthRatio <= 0.88) {
                heroWidthRatio.value = rHero.widthRatio;
              }
              if (rHero.height === null || (typeof rHero.height === 'number' && rHero.height >= 180 && rHero.height <= 750)) {
                heroHeight.value = rHero.height;
              }
              if (typeof rHero.bottomRatio === 'number' && rHero.bottomRatio >= 0.25 && rHero.bottomRatio <= 0.75) {
                bottomSplitRatio.value = rHero.bottomRatio;
              }
              writeScopedJson('ruankao_hero_layout_memory_v2', { widthRatio: heroWidthRatio.value, height: heroHeight.value });
              writeScopedJson('ruankao_bottom_layout_memory_v2', { ratio: bottomSplitRatio.value });
            }
          } catch (_) {}
        }
        const rawUiPrefs = remote[deviceKVKey('ui_prefs')] || (isDesktopBucket() ? remote.ui_prefs : null);
        if (rawUiPrefs) {
          try {
            const rPrefs = JSON.parse(rawUiPrefs);
            if (rPrefs && typeof rPrefs === 'object') {
              applyUiPrefsObj(rPrefs);
              writeScopedJson('rk_ui_prefs_v1', rPrefs);
            }
          } catch (_) {}
        }
        if (remote.last_study) {
          try {
            const rRec = JSON.parse(remote.last_study);
            if (rRec && rRec.type && rRec.title) {
              const curTs = lastStudyRecord.value ? Number(lastStudyRecord.value.ts || 0) : 0;
              if (Number(rRec.ts || 0) > curTs) {
                lastStudyRecord.value = rRec;
                localStorage.setItem(scopedKey('rk_last_study_v1'), JSON.stringify(rRec));
              }
            }
          } catch (_) {}
        }
        if (remote.paper_exam_draft) {
          try {
            const pCloud = JSON.parse(remote.paper_exam_draft);
            if (pCloud && pCloud.year && Number(pCloud.remainingSeconds || 0) > 0) {
              cloudPaperExamDraftCache = pCloud;
            }
          } catch (_) {}
        }
        if (remote.kb_last_article) {
          try {
            const rKb = JSON.parse(remote.kb_last_article);
            if (rKb && typeof rKb === 'object') {
              const rTs = Number(rKb.updatedAt || 0);
              const lKb = readScopedJson('rk_kb_last_article_v1', null);
              const lTs = Number(lKb?.updatedAt || getLocalKVTimestamp('kb_last_article') || 0);
              if (rTs > lTs || (lTs === 0 && !lKb)) {
                kbLastArticleState = normalizeKbLastArticleState(rKb);
                writeScopedJson('rk_kb_last_article_v1', kbLastArticleState);
                if (rTs > 0) setLocalKVTimestamp('kb_last_article', rTs);
                if (knowledgeArticles.value.length > 0) {
                  const preferred = getPreferredKbArticleId(filteredKnowledgeArticles.value);
                  if (preferred) activeArticleID.value = preferred;
                }
              }
            }
          } catch (_) {}
        }
        if (remote.module_positions) {
          try {
            const rPos = JSON.parse(remote.module_positions);
            if (rPos && typeof rPos === 'object') {
              const rTs = Number(rPos.updatedAt || 0);
              const lPos = readScopedJson('rk_module_positions_v1', null);
              const lTs = Number(lPos?.updatedAt || getLocalKVTimestamp('module_positions') || 0);
              if (rTs > lTs || (lTs === 0 && !lPos)) {
                modulePositionsState = normalizeModulePositions(rPos);
                writeScopedJson('rk_module_positions_v1', modulePositionsState);
                if (rTs > 0) setLocalKVTimestamp('module_positions', rTs);
                applyModulePositionsToUI(modulePositionsState);
              }
            }
          } catch (_) {}
        }
        Object.keys(remote).forEach(k => {
          if (k.startsWith('case_draft:')) {
            const cid = k.slice('case_draft:'.length);
            if (!cid) return;
            try {
              const parsedRemote = JSON.parse(remote[k]);
              const { updatedAt: rTs } = unwrapTimedKV(parsedRemote, parsedRemote);
              const lRaw = localStorage.getItem(scopedKey('rk_case_draft_' + cid));
              let lTs = getLocalKVTimestamp(k);
              if (lRaw) {
                try {
                  const lParsed = JSON.parse(lRaw);
                  const lWrapped = unwrapTimedKV(lParsed, lParsed);
                  if (lWrapped.updatedAt > lTs) lTs = lWrapped.updatedAt;
                } catch (_) {}
              }
              if (rTs > lTs || (lTs === 0 && !lRaw)) {
                localStorage.setItem(scopedKey('rk_case_draft_' + cid), remote[k]);
                if (rTs > 0) setLocalKVTimestamp(k, rTs);
                if (activeCaseId.value === cid) {
                  restoreCaseDraft(cid);
                }
              }
            } catch (_) {}
          }
        });
      } finally {
        setSuppressKVSync(false);
      }
      if (shouldSyncPanels) {
        try { window.dispatchEvent(new Event('rk-sync-panel-sizes')); } catch (_) {}
      }
      if (shouldSyncFocus) {
        try { window.dispatchEvent(new Event('rk-sync-study-focus')); } catch (_) {}
      }
      // 首次登录若云端为空且本地已有进度/布局，顺手反向备份到云端
      if (!remote.mastered_articles && masteredArticleIds.value.length > 0) {
        pushUserKVState('mastered_articles', masteredArticleIds.value, 200);
      }
      if (!remote.mastered_formulas && masteredFormulaIds.value.length > 0) {
        pushUserKVState('mastered_formulas', masteredFormulaIds.value, 300);
      }
      if (!remote.vrp_lab_progress && Object.keys(labCheckResults).length > 0) {
        pushUserKVState('vrp_lab_progress', labCheckResults, 400);
      }
      if (!remote.vocab_book && vocabBook.value.length > 0) {
        pushUserKVState('vocab_book', vocabBook.value, 450);
      }
      if (!remote.fc_mastery && Object.keys(flashcardMastery.value || {}).length > 0) {
        pushUserKVState('fc_mastery', flashcardMastery.value, 500);
      }
      if (!remote.scratchpad_strokes && scratchStrokes.length > 0) {
        pushUserKVState('scratchpad_strokes', scratchStrokes, 550);
      }
      const localPanelSizes = readScopedJson('rk_panel_sizes_v1', null);
      if (!remote.panel_sizes && localPanelSizes && Object.keys(localPanelSizes).length > 0) {
        pushUserKVState(deviceKVKey('panel_sizes'), localPanelSizes, 600);
      }
      const localSplits = readScopedJson('rk_split_widths_v1', null);
      if (!remote.split_widths && localSplits && Object.keys(localSplits).length > 0) {
        pushUserKVState(deviceKVKey('split_widths'), localSplits, 650);
      }
      if (!remote.ui_prefs) {
        const localPrefs = readScopedJson('rk_ui_prefs_v1', null);
        if (localPrefs) pushUserKVState(deviceKVKey('ui_prefs'), localPrefs, 700);
      }
    }

    async function syncAllKVStatesFromServer() {
      if (!token.value) return;
      try {
        const remote = await api('/user/states');
        applyKVStatesObject(remote);
      } catch (e) {}
    }

    // 彩带礼花按需懒加载触发器：首屏完全不下载 confetti.browser.min.js，仅在首次高分/通关庆祝时动态拉取
    let confettiScriptLoading = null;
    function fireConfetti(opts) {
      if (isReduceMotion.value || typeof document === 'undefined') return;
      if (typeof window.confetti === 'function') {
        window.confetti(opts);
        return;
      }
      if (!confettiScriptLoading) {
        confettiScriptLoading = new Promise((resolve) => {
          const s = document.createElement('script');
          s.src = '/static/vendor/confetti.browser.min.js';
          s.async = true;
          s.onload = () => resolve(true);
          s.onerror = () => resolve(false);
          document.head.appendChild(s);
        });
      }
      confettiScriptLoading.then((ok) => {
        if (ok && typeof window.confetti === 'function') {
          window.confetti(opts);
        }
      });
    }

    function syncMetaThemeColor(mode) {
      try {
        const meta = document.querySelector('meta[name="theme-color"]');
        if (!meta) return;
        const map = { dark: '#131720', light: '#F5F7FC' };
        meta.setAttribute('content', map[mode] || '#F5F7FC');
      } catch (e) {}
    }

    // 统一安全剪贴板复制：HTTPS 优先走 Clipboard API，局域网 HTTP 降级为只读无键盘弹窗文本域
    function copyTextSafely(text, onSuccess, onFail) {
      const value = String(text || '');
      if (!value) return;
      const fallbackCopy = () => {
        try {
          const ta = document.createElement('textarea');
          ta.value = value;
          ta.setAttribute('readonly', '');
          ta.setAttribute('inputmode', 'none');
          ta.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0;pointer-events:none;font-size:16px;';
          document.body.appendChild(ta);
          ta.focus({ preventScroll: true });
          ta.select();
          ta.setSelectionRange(0, value.length);
          const ok = document.execCommand('copy');
          document.body.removeChild(ta);
          if (ok) {
            if (onSuccess) onSuccess();
          } else if (onFail) {
            onFail();
          }
        } catch (err) {
          if (onFail) onFail();
        }
      };
      if (window.isSecureContext && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(() => {
          if (onSuccess) onSuccess();
        }).catch(() => fallbackCopy());
      } else {
        fallbackCopy();
      }
    }

    // 全局 Toast 轻提示系统
    const toasts = ref([]);
    let toastIdCounter = 0;
    function showToast(message, type = 'success', duration = 3200) {
      const id = ++toastIdCounter;
      toasts.value.push({ id, message: String(message || ''), type });
      setTimeout(() => dismissToast(id), duration);
    }
    function dismissToast(id) {
      toasts.value = toasts.value.filter(t => t.id !== id);
    }

    // ====== 自由拉伸、边框自适应与记忆系统 (Hero 卡片与 Bento 布局) ======
    const bentoRowRef = ref(null);
    const heroWidthRatio = ref(0.667); // 默认 66.7% (即原 8/12 列)
    const heroHeight = ref(null); // 默认 null (自适应高度)
    const isDraggingHeroWidth = ref(false);
    const isDraggingHeroHeight = ref(false);
    const isDraggingHeroCorner = ref(false);

    // 下排六大知识域与考点锦囊自由拉伸
    const bottomBentoRowRef = ref(null);
    const bottomSplitRatio = ref(0.417); // 默认 5/12 列 (41.7%)
    const isDraggingBottomSplit = ref(false);

    const viewportWidth = ref(typeof window !== 'undefined' ? window.innerWidth : 1280);
    const isHeroCustomSized = computed(() => {
      return Math.abs(heroWidthRatio.value - 0.667) > 0.02 || heroHeight.value !== null;
    });

    const heroCardStyle = computed(() => {
      const style = {};
      const isDesktop = viewportWidth.value >= 1024;
      if (isDesktop) {
        const pct = Math.max(0.40, Math.min(0.85, heroWidthRatio.value));
        style.width = `calc(${pct * 100}% - 8px)`;
        style.flexShrink = '0';
        if (heroHeight.value && heroHeight.value > 160) {
          style.height = `${heroHeight.value}px`;
        }
      } else {
        style.width = '100%';
      }
      return style;
    });

    const bottomLeftCardStyle = computed(() => {
      const style = {};
      if (viewportWidth.value >= 1024) {
        const pct = Math.max(0.28, Math.min(0.70, bottomSplitRatio.value));
        style.width = `calc(${pct * 100}% - 8px)`;
        style.flexShrink = '0';
      } else {
        style.width = '100%';
      }
      return style;
    });

    function loadHeroLayoutMemory() {
      try {
        heroWidthRatio.value = 0.667;
        heroHeight.value = null;
        bottomSplitRatio.value = 0.417;
        const data = readScopedJson('ruankao_hero_layout_memory_v2', null);
        if (data && typeof data === 'object') {
          if (typeof data.widthRatio === 'number' && data.widthRatio >= 0.38 && data.widthRatio <= 0.88) {
            heroWidthRatio.value = data.widthRatio;
          }
          if (typeof data.height === 'number' && data.height >= 180 && data.height <= 750) {
            heroHeight.value = data.height;
          }
        }
        const dataB = readScopedJson('ruankao_bottom_layout_memory_v2', null);
        if (dataB && typeof dataB === 'object') {
          if (typeof dataB.ratio === 'number' && dataB.ratio >= 0.25 && dataB.ratio <= 0.75) {
            bottomSplitRatio.value = dataB.ratio;
          }
        }
      } catch (e) {}
    }

    function pushHeroLayoutCloud() {
      pushUserKVState(deviceKVKey('hero_layout'), {
        widthRatio: heroWidthRatio.value,
        height: heroHeight.value,
        bottomRatio: bottomSplitRatio.value
      }, 500);
    }

    function saveHeroLayoutMemory() {
      writeScopedJson('ruankao_hero_layout_memory_v2', {
        widthRatio: heroWidthRatio.value,
        height: heroHeight.value
      });
      pushHeroLayoutCloud();
    }

    function saveBottomLayoutMemory() {
      writeScopedJson('ruankao_bottom_layout_memory_v2', {
        ratio: bottomSplitRatio.value
      });
      pushHeroLayoutCloud();
    }

    function resetHeroWidth() {
      heroWidthRatio.value = 0.667;
      saveHeroLayoutMemory();
    }

    function resetHeroHeight() {
      heroHeight.value = null;
      saveHeroLayoutMemory();
    }

    function resetHeroLayout() {
      heroWidthRatio.value = 0.667;
      heroHeight.value = null;
      saveHeroLayoutMemory();
    }

    function resetBottomSplit() {
      bottomSplitRatio.value = 0.417;
      saveBottomLayoutMemory();
    }

    function startDragHeroWidth(e) {
      if (!bentoRowRef.value || (e.button && e.button !== 0 && e.pointerType === 'mouse')) return;
      isDraggingHeroWidth.value = true;
      document.body.style.userSelect = 'none';
      document.body.style.cursor = 'col-resize';
      try { e.currentTarget?.setPointerCapture?.(e.pointerId); } catch (_) {}

      const containerRect = bentoRowRef.value.getBoundingClientRect();
      const onPointerMove = (moveEvent) => {
        const newWidth = moveEvent.clientX - containerRect.left;
        let newRatio = newWidth / containerRect.width;
        newRatio = Math.max(0.40, Math.min(0.85, newRatio));
        heroWidthRatio.value = newRatio;
      };

      const onPointerUp = (upEvent) => {
        isDraggingHeroWidth.value = false;
        document.body.style.userSelect = '';
        document.body.style.cursor = '';
        try { upEvent?.currentTarget?.releasePointerCapture?.(upEvent.pointerId); } catch (_) {}
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);
        saveHeroLayoutMemory();
      };

      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerUp);
    }

    function startDragHeroHeight(e) {
      if (e.button && e.button !== 0 && e.pointerType === 'mouse') return;
      isDraggingHeroHeight.value = true;
      document.body.style.userSelect = 'none';
      document.body.style.cursor = 'row-resize';
      try { e.currentTarget?.setPointerCapture?.(e.pointerId); } catch (_) {}

      const startY = e.clientY;
      const cardEl = e.target.closest('.rc-hero');
      const startHeight = cardEl ? cardEl.offsetHeight : (heroHeight.value || 220);

      const onPointerMove = (moveEvent) => {
        const deltaY = moveEvent.clientY - startY;
        const newH = Math.max(180, Math.min(680, startHeight + deltaY));
        heroHeight.value = newH;
      };

      const onPointerUp = () => {
        isDraggingHeroHeight.value = false;
        document.body.style.userSelect = '';
        document.body.style.cursor = '';
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);
        saveHeroLayoutMemory();
      };

      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerUp);
    }

    function startDragHeroCorner(e) {
      if (!bentoRowRef.value || (e.button && e.button !== 0 && e.pointerType === 'mouse')) return;
      isDraggingHeroCorner.value = true;
      document.body.style.userSelect = 'none';
      document.body.style.cursor = 'nwse-resize';
      try { e.currentTarget?.setPointerCapture?.(e.pointerId); } catch (_) {}

      const containerRect = bentoRowRef.value.getBoundingClientRect();
      const startY = e.clientY;
      const cardEl = e.target.closest('.rc-hero');
      const startHeight = cardEl ? cardEl.offsetHeight : (heroHeight.value || 220);

      const onPointerMove = (moveEvent) => {
        const newWidth = moveEvent.clientX - containerRect.left;
        let newRatio = newWidth / containerRect.width;
        newRatio = Math.max(0.40, Math.min(0.85, newRatio));
        heroWidthRatio.value = newRatio;

        const deltaY = moveEvent.clientY - startY;
        const newH = Math.max(180, Math.min(680, startHeight + deltaY));
        heroHeight.value = newH;
      };

      const onPointerUp = () => {
        isDraggingHeroCorner.value = false;
        document.body.style.userSelect = '';
        document.body.style.cursor = '';
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);
        saveHeroLayoutMemory();
      };

      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerUp);
    }

    function startDragBottomSplit(e) {
      if (!bottomBentoRowRef.value || (e.button && e.button !== 0 && e.pointerType === 'mouse')) return;
      isDraggingBottomSplit.value = true;
      document.body.style.userSelect = 'none';
      document.body.style.cursor = 'col-resize';
      try { e.currentTarget?.setPointerCapture?.(e.pointerId); } catch (_) {}

      const containerRect = bottomBentoRowRef.value.getBoundingClientRect();
      const onPointerMove = (moveEvent) => {
        const newWidth = moveEvent.clientX - containerRect.left;
        let newRatio = newWidth / containerRect.width;
        newRatio = Math.max(0.28, Math.min(0.70, newRatio));
        bottomSplitRatio.value = newRatio;
      };

      const onPointerUp = () => {
        isDraggingBottomSplit.value = false;
        document.body.style.userSelect = '';
        document.body.style.cursor = '';
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);
        saveBottomLayoutMemory();
      };

      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
      window.addEventListener('pointercancel', onPointerUp);
    }

    loadHeroLayoutMemory();

    // 登录认证与多用户注册
    const authMode = ref('login'); // 'login' or 'register'
    const loginForm = reactive({ username: '', password: '' });
    const isLoggingIn = ref(false);
    const loginError = ref('');
    const isDefaultPassword = ref(false);
    const showPassword = ref(false);
    const regConfirmPassword = ref('');
    const showConfirmPassword = ref(false);
    const isCapsLockOn = ref(false);

    function checkCapsLock(e) {
      if (e && typeof e.getModifierState === 'function') {
        isCapsLockOn.value = e.getModifierState('CapsLock');
      }
    }

    function fillDefaultAdmin() {
      loginForm.username = 'admin';
      loginForm.password = 'admin123';
      loginError.value = '';
    }

    // 导航栏多级分类下拉菜单控制 (双向防抖延时 + 点击展开，防滑过误触)
    const activeNavDropdown = ref(null);
    let navHoverTimer = null;
    function setNavDropdown(menu) {
      if (navHoverTimer) clearTimeout(navHoverTimer);
      navHoverTimer = setTimeout(() => {
        activeNavDropdown.value = menu;
      }, 120);
    }
    function clearNavDropdown() {
      if (navHoverTimer) clearTimeout(navHoverTimer);
      navHoverTimer = setTimeout(() => {
        activeNavDropdown.value = null;
      }, 180);
    }
    function toggleNavDropdown(menu) {
      if (navHoverTimer) clearTimeout(navHoverTimer);
      activeNavDropdown.value = activeNavDropdown.value === menu ? null : menu;
    }

    // 1. 双态外观引擎（晨曦 light / 柔暗夜 dark）+ 光学蓝光色温/亮度过滤
    const initialTheme = (() => {
      const cl = document.documentElement.classList;
      const dt = document.documentElement.getAttribute('data-theme');
      if (cl.contains('dark') || dt === 'dark') return 'dark';
      return 'light';
    })();
    const themeMode = ref(initialTheme);
    const isDarkMode = computed(() => themeMode.value === 'dark');
    const themeModeLabel = computed(() => (themeMode.value === 'dark' ? '柔暗夜' : '晨曦'));

    const eyeWarmth = ref(Math.max(0, Math.min(50, parseInt(localStorage.getItem('rk_eye_warmth') || '0', 10) || 0)));
    const eyeBrightness = ref(Math.max(65, Math.min(100, parseInt(localStorage.getItem('rk_eye_brightness') || '100', 10) || 100)));
    const isOpticalEyeCareActive = computed(() => eyeWarmth.value > 0 || eyeBrightness.value < 100);
    function applyEyeCareVars(warmth = eyeWarmth.value, brightness = eyeBrightness.value) {
      if (typeof document === 'undefined' || !document.documentElement) return;
      const w = Math.max(0, Math.min(50, Number(warmth) || 0));
      const b = Math.max(65, Math.min(100, Number(brightness) || 100));
      document.documentElement.style.setProperty('--rk-warm-alpha', (w * 0.005).toFixed(3));
      document.documentElement.style.setProperty('--rk-dim-alpha', ((100 - b) * 0.008).toFixed(3));
    }
    applyEyeCareVars();
    function updateEyeWarmth(val) {
      const n = Math.max(0, Math.min(50, Math.round(Number(val) || 0)));
      eyeWarmth.value = n;
      localStorage.setItem('rk_eye_warmth', String(n));
      applyEyeCareVars(n, eyeBrightness.value);
      pushUiPrefsToCloud();
    }
    function updateEyeBrightness(val) {
      const n = Math.max(65, Math.min(100, Math.round(Number(val) || 100)));
      eyeBrightness.value = n;
      localStorage.setItem('rk_eye_brightness', String(n));
      applyEyeCareVars(eyeWarmth.value, n);
      pushUiPrefsToCloud();
    }
    function setEyeCarePreset(preset) {
      if (preset === 'read') {
        eyeWarmth.value = 22;
        eyeBrightness.value = 92;
      } else if (preset === 'night') {
        eyeWarmth.value = 38;
        eyeBrightness.value = 80;
      } else {
        eyeWarmth.value = 0;
        eyeBrightness.value = 100;
      }
      localStorage.setItem('rk_eye_warmth', String(eyeWarmth.value));
      localStorage.setItem('rk_eye_brightness', String(eyeBrightness.value));
      applyEyeCareVars();
      pushUiPrefsToCloud();
      playMechanicalClick('click');
    }

    function setThemeMode(mode) {
      const valid = mode === 'dark' ? 'dark' : 'light';
      themeMode.value = valid;
      document.documentElement.classList.remove('dark', 'sepia', 'rk-sepia', 'green', 'rk-green');
      if (valid === 'dark') document.documentElement.classList.add('dark');
      document.documentElement.setAttribute('data-theme', valid);
      localStorage.setItem('rk_theme', valid);
      pushUiPrefsToCloud();
      syncMetaThemeColor(valid);
      playMechanicalClick('click');
      nextTick(() => {
        if (currentTab.value === 'dashboard') {
          renderDashboardChart();
          renderExamTrendChart();
        }
        if (currentTab.value === 'exam' && examState.isSubmitted) {
          renderExamRadarChart(examResult.domain_stats);
        }
      });
    }
    function toggleDarkMode() {
      const next = themeMode.value === 'dark' ? 'light' : 'dark';
      setThemeMode(next);
      showToast(next === 'dark' ? '已开启柔暗夜护眼模式' : '已切换至晨曦日间模式', 'info', 1800);
    }

    const isReduceMotion = ref(document.documentElement.classList.contains('rk-reduce-motion'));
    function toggleReduceMotion() {
      isReduceMotion.value = !isReduceMotion.value;
      document.documentElement.classList.toggle('rk-reduce-motion', isReduceMotion.value);
      localStorage.setItem('rk_reduce_motion', isReduceMotion.value ? 'true' : 'false');
      pushUiPrefsToCloud();
      showToast(isReduceMotion.value ? '已开启静谧无动效模式（关闭闪烁与位移，更耐看）' : '已恢复标准过渡动效', 'info', 1800);
    }

    const isCustomResizeEnabled = ref(document.documentElement.classList.contains('rk-allow-resize'));
    function toggleCustomResize() {
      isCustomResizeEnabled.value = !isCustomResizeEnabled.value;
      document.documentElement.classList.toggle('rk-allow-resize', isCustomResizeEnabled.value);
      localStorage.setItem('rk_allow_resize', isCustomResizeEnabled.value ? 'true' : 'false');
      pushUiPrefsToCloud();
      showToast(isCustomResizeEnabled.value ? '已开启全站卡片与分栏自由拖拽调窗' : '已隐藏拖拽手柄，保持纯净无噪界面', 'info', 1800);
    }

    const showDashboardDeepPanel = ref(localStorage.getItem('rk_dash_deep') === 'true');
    function toggleDashboardDeepPanel() {
      showDashboardDeepPanel.value = !showDashboardDeepPanel.value;
      localStorage.setItem('rk_dash_deep', showDashboardDeepPanel.value ? 'true' : 'false');
      pushUiPrefsToCloud();
      if (showDashboardDeepPanel.value) {
        nextTick(() => {
          renderDashboardChart();
          renderExamTrendChart();
        });
      }
    }

    const knowledgeSubTab = ref('articles'); // 'articles' | 'flashcards' | 'tips' | 'formulas'
    const showKbMoreMenu = ref(false);
    function openKnowledgeSubTab(sub = 'articles') {
      knowledgeSubTab.value = sub;
      currentTab.value = 'knowledge';
      activeNavDropdown.value = null;
      showKbMoreMenu.value = false;
      if (sub === 'articles' && knowledgeArticles.value.length === 0) {
        loadKnowledgeBase();
      }
    }

    function handlePomodoroNotify(msg) {
      playMechanicalClick('correct');
      showToast(msg, 'success', 6500);
    }

    // 刷题心流辅助状态（默认居中单栏，支持按需展开右侧答题卡与筛选浮层）
    const practiceSessionStreak = ref(0);
    const practiceSessionAnswered = ref(0);
    const showPracticeNotePanel = ref(false);
    const showPracticeAiPanel = ref(false);
    const showPracticeSheetSidebar = ref(localStorage.getItem('rk_practice_sheet_sidebar') === 'true');
    function togglePracticeSheetSidebar() {
      showPracticeSheetSidebar.value = !showPracticeSheetSidebar.value;
      localStorage.setItem('rk_practice_sheet_sidebar', showPracticeSheetSidebar.value ? 'true' : 'false');
      pushUiPrefsToCloud();
    }

    // 华为 VRP 实操工作区轻量状态（左卡片内嵌任务清单/拓扑图/参考配置，零首屏拥挤）
    const labLeftTab = ref('checklist'); // 'checklist' | 'topology' | 'solution'
    const showLabSelectorModal = ref(false);

    // 「一键续学」最近学习记录持久化（按用户隔离）
    function loadLastStudyRecord() {
      try {
        const raw = localStorage.getItem(scopedKey('rk_last_study_v1'));
        return raw ? JSON.parse(raw) : null;
      } catch (e) { return null; }
    }
    const lastStudyRecord = ref(loadLastStudyRecord());
    function recordLastStudy(entry) {
      if (!entry || !entry.type || !entry.title) return;
      const rec = { ...entry, ts: Date.now() };
      lastStudyRecord.value = rec;
      try { localStorage.setItem(scopedKey('rk_last_study_v1'), JSON.stringify(rec)); } catch (e) {}
      pushUserKVState('last_study', rec, 1200);
    }
    function dismissLastStudy() {
      lastStudyRecord.value = null;
      try { localStorage.removeItem(scopedKey('rk_last_study_v1')); } catch (e) {}
      deleteCloudKVState('last_study');
    }
    function formatRelativeStudyTime(ts) {
      if (!ts) return '';
      const diffMin = Math.max(0, Math.floor((Date.now() - ts) / 60000));
      if (diffMin < 1) return '刚刚';
      if (diffMin < 60) return `${diffMin} 分钟前`;
      const diffHr = Math.floor(diffMin / 60);
      if (diffHr < 24) return `${diffHr} 小时前`;
      const diffDay = Math.floor(diffHr / 24);
      return diffDay === 1 ? '昨天' : `${diffDay} 天前`;
    }
    async function resumeLastStudy() {
      const rec = lastStudyRecord.value;
      if (!rec) return;
      if (rec.type === 'practice') {
        practiceMode.value = 'normal';
        if (rec.subject) selectedSubject.value = rec.subject;
        selectedDomain.value = rec.domain || '';
        currentTab.value = 'practice';
        await loadQuestions();
        if (typeof rec.index === 'number' && rec.index >= 0 && rec.index < questions.value.length) {
          currentIndex.value = rec.index;
          resetQuestionState();
        }
      } else if (rec.type === 'knowledge' && rec.articleId) {
        jumpToKnowledgeArticle(rec.articleId);
      } else if (rec.type === 'case' && rec.caseId) {
        currentTab.value = 'case';
        selectCase(rec.caseId);
      } else if (rec.type === 'lab' && rec.labId) {
        currentTab.value = 'lab';
        switchLab(rec.labId);
      } else if (rec.type === 'sec-lab' && typeof rec.idx === 'number') {
        activeSecLabIdx.value = rec.idx;
        secLabInput.value = '';
        secLabResult.value = null;
        showSecLabAnswer.value = false;
        currentTab.value = 'sec-lab';
      }
    }

    // 2. Web Audio API 机械按键音效合成器 (零外部音频依赖 · 超低延迟)
    const isSoundEnabled = ref(localStorage.getItem('rk_sound') === 'true');
    let audioCtxInstance = null;
    function getAudioCtx() {
      if (!audioCtxInstance) {
        const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
        if (AudioCtxClass) {
          audioCtxInstance = new AudioCtxClass();
        }
      }
      if (audioCtxInstance && audioCtxInstance.state === 'suspended') {
        audioCtxInstance.resume();
      }
      return audioCtxInstance;
    }

    function playClickOscillator(ctx, type) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      const now = ctx.currentTime;

      if (type === 'correct') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.12);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
      } else if (type === 'wrong') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(95, now + 0.15);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        osc.start(now);
        osc.stop(now + 0.15);
      } else {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1400, now);
        osc.frequency.exponentialRampToValueAtTime(250, now + 0.035);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
        osc.start(now);
        osc.stop(now + 0.035);
      }
    }

    function playMechanicalClick(type = 'click') {
      if (!isSoundEnabled.value) return;
      try {
        const ctx = getAudioCtx();
        if (!ctx) return;
        if (ctx.state === 'suspended') {
          ctx.resume().then(() => {
            try { playClickOscillator(ctx, type); } catch (e) {}
          }).catch(() => {});
          return;
        }
        playClickOscillator(ctx, type);
      } catch (e) {}
    }

    function toggleSound() {
      isSoundEnabled.value = !isSoundEnabled.value;
      localStorage.setItem('rk_sound', isSoundEnabled.value ? 'true' : 'false');
      pushUiPrefsToCloud();
      if (isSoundEnabled.value) {
        playMechanicalClick('correct');
      }
    }

    // 3. 考场沉浸免打扰专注模式
    const isZenMode = ref(false);
    function toggleZenMode() {
      isZenMode.value = !isZenMode.value;
      playMechanicalClick('click');
    }

    // 3.5 双轨备战轨道切换与配置驱动注册表（支持严格分轨 / 双轨互通）
    const activeExamTrack = ref(localStorage.getItem('rk_exam_track') || 'network');
    const isTrackStrict = ref(localStorage.getItem('rk_track_strict') !== 'false');
    const labToolRegistry = [
      { tab: 'sec-lab', track: 'security', icon: 'shield', title: '安全攻防与防火墙策略台', desc: 'USG/iptables · Snort · 漏洞 Payload 实操' },
      { tab: 'sec-crypto', track: 'security', icon: 'lock', title: '密码学与编码演练台', desc: 'RSA 手算推导 · 凯撒/Base64/SHA-256/雪崩' },
      { tab: 'lab', track: 'network', icon: 'terminal', title: '华为 VRP 实操实验台', desc: '20关交换机/路由器/防火墙/WLAN CLI · 检查点评分' },
      { tab: 'huawei-cli', track: 'network', icon: 'book-open', title: '华为 CLI 教学宝典', desc: '视图层级 · 逐行注释 · 挖空默写 · 排错速查', badge: '教学' },
      { tab: 'calc', track: 'network', icon: 'calculator', title: '进制与子网演练场', desc: 'VLSM掩码计算 · 算术教练 · 公式闯关 · 随机自测' },
      { tab: 'visual-lab', track: 'shared', icon: 'film', title: '协议可视化实验室', desc: '27大核心模型 · 封装/OSPF/防火墙/TLS1.3/SDN/IPv4分片', badge: '动画' },
      { tab: 'english', track: 'shared', icon: 'globe', title: '71~75 专业英语词库', desc: '历年最后5道大题完形填空 · 考点术语' }
    ];
    const visibleLabTools = computed(() => {
      if (!isTrackStrict.value) return labToolRegistry;
      return labToolRegistry.filter(t => t.track === 'shared' || t.track === activeExamTrack.value);
    });
    const coreLabTools = computed(() => visibleLabTools.value.filter(t => t.track !== 'shared'));
    const auxLabTools = computed(() => visibleLabTools.value.filter(t => t.track === 'shared'));
    function toggleTrackIsolation() {
      isTrackStrict.value = !isTrackStrict.value;
      localStorage.setItem('rk_track_strict', isTrackStrict.value ? 'true' : 'false');
      pushUiPrefsToCloud();
      showToast(isTrackStrict.value ? '已开启「严格分轨隔离」（仅显示当前考试方向专属工具）' : '已开启「双轨互通」（无需切换即可同时使用网工与信安工具）', 'info', 2400);
    }
    function switchExamTrack(track) {
      activeExamTrack.value = track === 'security' ? 'security' : 'network';
      localStorage.setItem('rk_exam_track', activeExamTrack.value);
      pushUiPrefsToCloud();
      playMechanicalClick('click');
      const targetSubj = activeExamTrack.value === 'security' ? '信息安全工程师' : '软考网络工程师';
      selectedSubject.value = targetSubj;
      selectedExamSubject.value = targetSubj;
      knowledgeSubjectFilter.value = activeExamTrack.value === 'security' ? 'sec' : 'net';
      selectedKnowledgeCategory.value = '';
      selectedTipCategory.value = '全部';
      flashcardIdx.value = 0;
      isFlashcardFlipped.value = false;
      loadDomainsAndQuestions();
      loadDashboard();
      loadWrongBook();
      loadSRSList();
      if (isTrackStrict.value) {
        const cur = labToolRegistry.find(t => t.tab === currentTab.value);
        if (cur && cur.track !== 'shared' && cur.track !== activeExamTrack.value) {
          currentTab.value = activeExamTrack.value === 'security' ? 'sec-lab' : 'lab';
        }
      }
      showToast(`已切换至「${targetSubj}」专属备战空间`, 'success', 2000);
    }

    // 3.6 信息安全专属工具状态（密码学与编码演练台 + 安全攻防实验台）
    const rsaP = ref(3);
    const rsaQ = ref(11);
    const rsaE = ref(7);
    const rsaM = ref(5);
    const rsaResult = ref(null);
    function modPow(base, exp, mod) {
      let res = 1n, b = BigInt(base) % BigInt(mod), e = BigInt(exp), m = BigInt(mod);
      while (e > 0n) {
        if (e & 1n) res = (res * b) % m;
        e >>= 1n;
        b = (b * b) % m;
      }
      return res;
    }
    function modInverse(e, phi) {
      let t = 0n, newt = 1n, r = BigInt(phi), newr = BigInt(e);
      while (newr !== 0n) {
        const q = r / newr;
        [t, newt] = [newt, t - q * newt];
        [r, newr] = [newr, r - q * newr];
      }
      if (r > 1n) return null;
      if (t < 0n) t += BigInt(phi);
      return t;
    }
    function isPrimeBigInt(num) {
      if (num < 2n) return false;
      if (num === 2n || num === 3n) return true;
      if (num % 2n === 0n || num % 3n === 0n) return false;
      for (let i = 5n; i * i <= num; i += 6n) {
        if (num % i === 0n || num % (i + 2n) === 0n) return false;
      }
      return true;
    }
    function computeRSA() {
      const p = BigInt(rsaP.value || 0), q = BigInt(rsaQ.value || 0), e = BigInt(rsaE.value || 0), m = BigInt(rsaM.value || 0);
      if (!isPrimeBigInt(p) || !isPrimeBigInt(q)) { rsaResult.value = { error: 'p 和 q 必须都是素数（质数），合数会导致 φ(n)≠(p-1)(q-1)' }; return; }
      if (p === q) { rsaResult.value = { error: 'p 和 q 必须为两个不同的素数（p=q 时 φ(p²)=p(p-1)）' }; return; }
      const n = p * q, phi = (p - 1n) * (q - 1n);
      if (m < 0n || m >= n) { rsaResult.value = { error: '明文数值 m 必须满足 0 ≤ m < n（当前 n=' + n + '），否则解密取模无法还原原明文' }; return; }
      const d = modInverse(e, phi);
      if (d === null) { rsaResult.value = { error: 'e 与 φ(n)=' + phi + ' 不互素，无法求私钥 d' }; return; }
      const cipher = modPow(m, e, n);
      const plain = modPow(cipher, d, n);
      rsaResult.value = { n: n.toString(), phi: phi.toString(), d: d.toString(), cipher: cipher.toString(), plain: plain.toString() };
    }
    const cryptoInput = ref('Hello InfoSec');
    const caesarShift = ref(3);
    const cryptoResult = ref('');
    async function runCryptoTool(mode) {
      const s = cryptoInput.value || '';
      try {
        if (mode === 'b64_enc') cryptoResult.value = btoa(unescape(encodeURIComponent(s)));
        else if (mode === 'b64_dec') cryptoResult.value = decodeURIComponent(escape(atob(s.trim())));
        else if (mode === 'hex_enc') cryptoResult.value = Array.from(new TextEncoder().encode(s)).map(b => b.toString(16).padStart(2, '0')).join(' ');
        else if (mode === 'caesar_enc' || mode === 'caesar_dec') {
          const k = ((mode === 'caesar_enc' ? caesarShift.value : -caesarShift.value) % 26 + 26) % 26;
          cryptoResult.value = s.replace(/[a-zA-Z]/g, ch => {
            const base = ch <= 'Z' ? 65 : 97;
            return String.fromCharCode(((ch.charCodeAt(0) - base + k) % 26) + base);
          });
        } else if (mode === 'sha256') {
          if (window.crypto && window.crypto.subtle) {
            const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
            cryptoResult.value = Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
          } else {
            cryptoResult.value = '当前环境不支持 WebCrypto subtle（请使用 localhost 或 HTTPS 访问）';
          }
        }
      } catch (e) {
        cryptoResult.value = '转换失败：' + e.message;
      }
    }
    const avalancheA = ref('Hello InfoSec');
    const avalancheB = ref('Hello InfoSed');
    const avalancheResult = ref(null);
    async function computeAvalanche() {
      if (!(window.crypto && window.crypto.subtle)) return;
      const enc = new TextEncoder();
      const [bA, bB] = await Promise.all([
        window.crypto.subtle.digest('SHA-256', enc.encode(avalancheA.value || '')),
        window.crypto.subtle.digest('SHA-256', enc.encode(avalancheB.value || ''))
      ]);
      const toHex = (buf) => Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
      const hashA = toHex(bA);
      const hashB = toHex(bB);
      let diffHex = 0;
      const hashBChars = hashB.split('').map((c, i) => {
        const diff = c !== hashA[i];
        if (diff) diffHex++;
        return { c, diff };
      });
      avalancheResult.value = { hashA, hashB, hashBChars, diffHex, diffPct: Math.round((diffHex / 64) * 100) };
    }
    computeAvalanche();

    // 计算练习模块：随机计算题自测
    const calcQuiz = ref(null);
    const calcQuizInput = ref('');
    const calcQuizResult = ref(null);
    const calcQuizStreak = ref(0);
    function genCalcQuiz() {
      calcQuizInput.value = '';
      calcQuizResult.value = null;
      const generators = [
        () => {
          const w = [3000, 4000, 6000][Math.floor(Math.random() * 3)];
          const mPow = [2, 3, 4][Math.floor(Math.random() * 3)];
          const m = Math.pow(2, mPow);
          const ans = (2 * w * mPow) / 1000;
          return { cat: '奈奎斯特定理', prompt: `某无噪理想信道带宽为 ${w}Hz，采用 ${m} 相位调制，极限数据速率是多少？`, unit: 'kbps', answer: ans, explain: `R = 2W·log₂(N) = 2×${w}×${mPow} = ${2 * w * mPow} bps = ${ans} kbps` };
        },
        () => {
          const w = [3, 4, 8, 10][Math.floor(Math.random() * 4)];
          const snrPair = [[10, 10], [20, 100], [30, 1000]][Math.floor(Math.random() * 3)];
          const logExact = Math.log2(1 + snrPair[1]);
          const ans = +(w * logExact).toFixed(1);
          return { cat: '香农定理', prompt: `高斯白噪声信道带宽为 ${w}kHz，信噪比为 ${snrPair[0]}dB，香农极限信道容量约为多少（保留 1 位小数）？`, unit: 'kbps', answer: ans, explain: `${snrPair[0]}dB → S/N=${snrPair[1]}；log₂(1+${snrPair[1]}) ≈ ${logExact.toFixed(2)}；C = ${w}×${logExact.toFixed(2)} ≈ ${ans} kbps` };
        },
        () => {
          const k = [3, 4][Math.floor(Math.random() * 2)];
          const dt = [2, 3, 4][Math.floor(Math.random() * 3)];
          const n = [50, 100, 200][Math.floor(Math.random() * 3)];
          const ans = (k + n - 1) * dt;
          return { cat: 'CPU 流水线', prompt: `某 ${k} 段等长流水线，每段周期 Δt=${dt}ns，连续执行 ${n} 条指令需要多少时间？`, unit: 'ns', answer: ans, explain: `T = (k + n - 1)×Δt = (${k} + ${n} - 1)×${dt} = ${ans} ns` };
        },
        () => {
          const hPct = [90, 95, 98][Math.floor(Math.random() * 3)];
          const tc = 5, tm = 105;
          const ans = +( (hPct / 100) * tc + (1 - hPct / 100) * tm ).toFixed(2);
          return { cat: 'Cache 访存', prompt: `CPU 并行（同时）访问 Cache 与主存，Cache 命中率 h=${hPct}%，Cache 周期 ${tc}ns，主存周期 ${tm}ns，平均访存时间是多少？`, unit: 'ns', answer: ans, explain: `t = ${hPct / 100}×${tc} + ${(1 - hPct / 100).toFixed(2)}×${tm} = ${ans} ns` };
        },
        () => {
          const prefix = [25, 26, 27, 28, 29][Math.floor(Math.random() * 5)];
          const h = 32 - prefix;
          const ans = Math.pow(2, h) - 2;
          return { cat: '子网划分', prompt: `子网掩码前缀为 /${prefix} 时，每个子网最多有多少个可用主机 IP 地址？`, unit: '台', answer: ans, explain: `主机位 h = 32 - ${prefix} = ${h}，可用主机数 = 2^${h} - 2 = ${ans}` };
        }
      ];
      calcQuiz.value = generators[Math.floor(Math.random() * generators.length)]();
    }
    function submitCalcQuiz() {
      if (!calcQuiz.value) return;
      const userVal = parseFloat(String(calcQuizInput.value || '').trim());
      if (isNaN(userVal)) { showToast('请输入数字答案', 'info'); return; }
      const ok = Math.abs(userVal - calcQuiz.value.answer) < 0.05;
      calcQuizResult.value = { ok };
      if (ok) { calcQuizStreak.value++; playMechanicalClick('correct'); }
      else { calcQuizStreak.value = 0; playMechanicalClick('wrong'); }
    }
    // [已模块化] secLabScenarios 已从 /static/app/data-presets.js 注入
    function loadLocalJsonSafe(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') return parsed;
        }
      } catch (e) {}
      return fallback;
    }
    const activeSecLabIdx = ref(0);
    const secLabInput = ref('');
    const secLabResult = ref(null);
    const showSecLabAnswer = ref(false);
    const secLabPassed = ref(loadLocalJsonSafe(scopedKey('rk_sec_lab_passed_v1'), {}));
    const secLabPassedCount = computed(() => secLabScenarios.filter(s => !!secLabPassed.value[s.id]).length);
    function checkSecLabAnswer() {
      const sc = secLabScenarios[activeSecLabIdx.value];
      if (!sc) return;
      const val = (secLabInput.value || '').toLowerCase().replace(/\s+/g, ' ');
      const missing = sc.keywords.filter(k => {
        if (Array.isArray(k)) {
          return !k.some(alt => val.includes(String(alt).toLowerCase()));
        }
        return !val.includes(String(k).toLowerCase());
      });
      if (missing.length === 0) {
        secLabPassed.value = { ...secLabPassed.value, [sc.id]: true };
        try { localStorage.setItem(scopedKey('rk_sec_lab_passed_v1'), JSON.stringify(secLabPassed.value)); } catch (e) {}
        pushUserKVState('sec_lab_passed', secLabPassed.value, 400);
        secLabResult.value = { ok: true, msg: '校验通过！核心策略与关键词全部命中（通关进度已自动保存）。' };
        markDailyLabDone();
        playMechanicalClick('correct');
      } else {
        const missingLabels = missing.map(k => Array.isArray(k) ? k[0] : k);
        secLabResult.value = { ok: false, msg: '尚缺少关键要素：' + missingLabels.join('、') };
        playMechanicalClick('wrong');
      }
    }

    // 3.7 手机端沉浸式刷题与阅读增强状态
    // 下午案例 120 分钟考场倒计时器（含每 25 分钟节奏提醒）
    const caseExamSeconds = ref(7200);
    const isCaseTimerRunning = ref(false);
    let caseTimerInterval = null;
    function toggleCaseTimer() {
      if (isCaseTimerRunning.value) {
        clearInterval(caseTimerInterval);
        caseTimerInterval = null;
        isCaseTimerRunning.value = false;
      } else {
        isCaseTimerRunning.value = true;
        caseTimerInterval = setInterval(() => {
          if (caseExamSeconds.value > 0) {
            caseExamSeconds.value--;
            const elapsed = 7200 - caseExamSeconds.value;
            if (elapsed > 0 && elapsed % 1500 === 0) {
              showToast(`下午场已用时 ${elapsed / 60} 分钟，建议控制每道大题不超过 25 分钟`, 'warning', 4000);
            }
          } else {
            clearInterval(caseTimerInterval);
            caseTimerInterval = null;
            isCaseTimerRunning.value = false;
            showToast('下午案例 120 分钟模拟时间到！', 'error', 5000);
          }
        }, 1000);
      }
    }
    function resetCaseTimer() {
      if (caseTimerInterval) { clearInterval(caseTimerInterval); caseTimerInterval = null; }
      isCaseTimerRunning.value = false;
      caseExamSeconds.value = 7200;
    }

    // 71~75 整篇英文完形填空实战真题库
    // [已模块化] englishClozePassages 已从 /static/app/data-presets.js 注入
    const activeClozeIdx = ref(0);
    const clozeAnswers = ref({});
    const clozeSubmitted = ref(false);

    // 当前预估考分 & 今日备考 4 件套打卡（SRS 优先 + 云端跨端同步，使用本地自然日避免 UTC+8 凌晨偏差）
    const todayKey = () => {
      const n = new Date();
      return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0');
    };
    const dailyStateStoreKey = () => scopedKey('rk_daily_tasks_' + todayKey());
    const savedDaily = (() => {
      try { return JSON.parse(localStorage.getItem(dailyStateStoreKey()) || '{}'); } catch { return {}; }
    })();
    const dailyFlashcardCount = ref(Number(savedDaily.fc || 0));
    const dailyLabDone = ref(Boolean(savedDaily.lab || false));
    const dailyCloudSynced = ref(false);
    function saveDailyTasks() {
      try {
        localStorage.setItem(dailyStateStoreKey(), JSON.stringify({ fc: dailyFlashcardCount.value, lab: dailyLabDone.value }));
      } catch {}
    }
    async function pushDailyCheckinToServer(payload) {
      if (!token.value) return;
      try {
        const res = await api('/stats/daily-checkin', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        if (res && typeof res === 'object') {
          dailyCloudSynced.value = true;
        }
      } catch (e) {
        // 兼容旧版后端二进制未更新时静默回退本地
      }
    }
    function applyDailyCheckinData(res) {
      if (!res || typeof res !== 'object') return;
      const srvFc = Number(res.flashcard_count || 0);
      const srvLab = Boolean(res.lab_done || false);
      let needPush = false;
      if (srvFc > dailyFlashcardCount.value) {
        dailyFlashcardCount.value = srvFc;
      } else if (dailyFlashcardCount.value > srvFc) {
        needPush = true;
      }
      if (srvLab && !dailyLabDone.value) {
        dailyLabDone.value = true;
      } else if (dailyLabDone.value && !srvLab) {
        needPush = true;
      }
      saveDailyTasks();
      dailyCloudSynced.value = true;
      if (needPush) {
        pushDailyCheckinToServer({ flashcard_count: dailyFlashcardCount.value, lab_done: dailyLabDone.value });
      }
    }
    async function syncDailyCheckinFromServer() {
      if (!token.value) return;
      try {
        const res = await api('/stats/daily-checkin');
        applyDailyCheckinData(res);
      } catch (e) {}
    }
    function incDailyFlashcard() {
      dailyFlashcardCount.value++;
      saveDailyTasks();
      pushDailyCheckinToServer({ flashcard_count: dailyFlashcardCount.value });
    }
    function markDailyLabDone() {
      dailyLabDone.value = true;
      saveDailyTasks();
      pushDailyCheckinToServer({ lab_done: true });
    }
    const dailyChecklistDoneCount = computed(() => {
      let c = 0;
      if ((stats.due_reviews_count || 0) === 0) c++;
      if ((stats.today_answered || 0) >= 15) c++;
      if (dailyFlashcardCount.value >= 5) c++;
      if (dailyLabDone.value) c++;
      return c;
    });

    // 20年软考名师 4 阶段备考路线图（根据距考试天数动态下发今日作战处方）
    const coachRoadmapInfo = computed(() => {
      const sub = activeExamTrack.value === 'security' ? securityExamSubject.value : networkExamSubject.value;
      const daysLeft = (sub && sub.exam_date) ? getCountdown(sub).days : 180;
      const stages = [
        { name: '阶段一 · 基础扫盲期', window: '> 90 天', focus: '吃透核心考点 + 分域刷单选 + 敲熟基础 VRP' },
        { name: '阶段二 · 专题攻坚期', window: '45~90 天', focus: '12大计算变式 + 排错/VLSM 秘籍 + 清顽固错题' },
        { name: '阶段三 · 真题套卷期', window: '15~45 天', focus: '240 分钟上下午连考全真仿真，死守双科 45+' },
        { name: '阶段四 · 冲刺保命期', window: '≤ 15 天', focus: 'SRS 清零 + 只刷错题本 + 默写 17 大 VRP 与口诀' }
      ];
      let stageIdx = 0;
      let prescription = '每天 1 篇知识精讲 + 15 道分域单选 + 1 个基础 VRP 实验，先把计算机网络与路由交换底子打牢，不急着死磕整套真题。';
      if (daysLeft <= 15) {
        stageIdx = 3;
        prescription = '考前最后 15 天严禁盲目刷陌生新题！每天先清零 SRS 到期错题，重练顽固错题本，重点背熟「排错 display 秘籍」与 13 个 VRP 高频配置口诀。';
      } else if (daysLeft <= 45) {
        stageIdx = 2;
        prescription = '已进入全真拉练黄金期！每周至少完成 1~2 套「240 分钟上下午连考」，严格控制科目一 90~100 分钟交卷，把省下的 20~30 分钟结转给下午 4 道大题！';
      } else if (daysLeft <= 90) {
        stageIdx = 1;
        prescription = '重点击穿提分大户：刷通「12 大动态计算变式」（子网/汇总/分片/内存/流水线），并精读「下午排错 display」与「VLSM 查表法」两篇实战秘籍！';
      }
      return {
        daysLeft,
        stageIdx,
        stageName: stages[stageIdx].name,
        prescription,
        stages
      };
    });
    const morningExamHistory = computed(() => {
      const trackSubj = activeExamTrack.value === 'security' ? '信息安全工程师' : '软考网络工程师';
      return (examHistory.value || []).filter(h => !h.subject ? activeExamTrack.value === 'network' : h.subject === trackSubj);
    });
    const morningExamCount = computed(() => morningExamHistory.value.length);

    const estimatedExamScore = computed(() => {
      const hist = morningExamHistory.value;
      const accRatio = Math.max(0, Math.min(1, Number(stats.overall_accuracy || 0) / 100));
      const total = Number(stats.total_answered || 0);

      // 软考网工按六大知识域考纲配额加权 + 贝叶斯向 0.35 先验收缩；未刷到的知识域仅按四选一随机蒙题期望 25% 估算
      const smoothedOverall = total > 0 ? ((accRatio * total + 3.5) / (total + 10)) : 0;
      let practiceScore75 = smoothedOverall * 75;
      if (activeExamTrack.value === 'network' && Array.isArray(stats.domain_accuracy) && stats.domain_accuracy.length > 0) {
        const weights = [
          { keys: ['计算机硬件基础', '计算机系统'], w: 6 },
          { keys: ['知识产权与法规', '知识产权'], w: 3 },
          { keys: ['计算机网络基础', '局域网与城域网', '历年真题套卷'], w: 36 },
          { keys: ['路由与交换技术', '路由与交换', '华为VRP配置命令'], w: 15 },
          { keys: ['网络安全与防范', '网络安全'], w: 10 },
          { keys: ['历年真题英文专项'], w: 5 }
        ];
        let weightedSum = 0;
        let weightCovered = 0;
        for (const item of weights) {
          const matched = stats.domain_accuracy.filter(d => item.keys.some(k => d.domain && d.domain.includes(k)) && d.total > 0);
          if (matched.length > 0) {
            const subTotal = matched.reduce((s, d) => s + Number(d.total || 0), 0);
            const subCorrect = matched.reduce((s, d) => s + Number(d.correct || 0), 0);
            if (subTotal > 0) {
              const bayesianAcc = Math.min(1, (subCorrect + 1.4) / (subTotal + 4));
              weightedSum += bayesianAcc * item.w;
              weightCovered += item.w;
            }
          }
        }
        if (weightCovered > 0) {
          practiceScore75 = weightedSum + 0.25 * (75 - weightCovered);
        }
      }

      if (hist.length > 0) {
        const normScore = (h) => {
          const t = Number(h.total_questions || 75);
          const sc = Number(h.score || 0);
          return t > 0 ? Math.min(75, (sc / t) * 75) : sc;
        };
        // 最近 5 次全真模考时间衰减加权（越近权重越高）
        const decayWeights = [0.45, 0.25, 0.15, 0.10, 0.05];
        const recent = hist.slice(0, 5);
        let wSum = 0;
        let sSum = 0;
        recent.forEach((h, i) => {
          const w = decayWeights[i] || 0.05;
          sSum += normScore(h) * w;
          wSum += w;
        });
        const examPart = wSum > 0 ? (sSum / wSum) : normScore(hist[0]);
        return Math.min(75, Math.max(0, Math.round(examPart * 0.80 + practiceScore75 * 0.20)));
      }
      if (total === 0) return 0;
      const coverageFactor = Math.min(0.90, 0.45 + total / 200);
      return Math.min(75, Math.max(1, Math.round(practiceScore75 * coverageFactor)));
    });

    // 软考 6 大必考算术分步教练 & 公式白话口诀与挖空记忆
    const mathCoachTab = ref('hamming');
    const coachK = ref(8);
    const coachPipeStages = ref('2, 2, 1');
    const coachPipeN = ref(100);
    const coachHit = ref(95);
    const coachTc = ref(10);
    const coachTm = ref(200);
    const coachBwMhz = ref(4);
    const coachSnrDb = ref(30);
    const coachDistKm = ref(2);
    const coachRateMbps = ref(10);
    const coachRel1 = ref(0.9);
    const coachRel2 = ref(0.9);
    const coachRel3 = ref(0.8);
    const reliabilityStepResult = computed(() => {
      const r1 = Math.max(0, Math.min(1, Number(coachRel1.value) || 0));
      const r2 = Math.max(0, Math.min(1, Number(coachRel2.value) || 0));
      const r3 = Math.max(0, Math.min(1, Number(coachRel3.value) || 0));
      const parallel = +(1 - (1 - r1) * (1 - r2)).toFixed(4);
      const total = +(parallel * r3).toFixed(4);
      return { parallel, total };
    });

    const hammingSteps = computed(() => {
      const k = Math.max(1, Number(coachK.value) || 8);
      const rows = [];
      let ans = 0;
      for (let r = 2; r <= 10; r++) {
        const left = Math.pow(2, r);
        const right = k + r + 1;
        const ok = left >= right;
        rows.push({ r, left, right, ok });
        if (ok) { ans = r; break; }
      }
      const totalSlots = Math.min(20, k + ans);
      const slots = [];
      let pIdx = 0, dIdx = 1;
      for (let pos = 1; pos <= totalSlots; pos++) {
        const isCheck = (pos & (pos - 1)) === 0;
        if (isCheck) {
          slots.push({ pos, isCheck: true, label: 'P' + pos });
          pIdx++;
        } else {
          slots.push({ pos, isCheck: false, label: 'D' + dIdx });
          dIdx++;
        }
      }
      return { rows, ans, slots };
    });

    const pipelineStepResult = computed(() => {
      const arr = String(coachPipeStages.value || '2,2,1').split(/[,，\s]+/).map(Number).filter(n => !isNaN(n) && n > 0);
      const stages = arr.length ? arr : [2, 2, 1];
      const dt = Math.max(...stages);
      const firstSum = stages.reduce((a, b) => a + b, 0);
      const n = Math.max(1, Number(coachPipeN.value) || 1);
      const total = firstSum + (n - 1) * dt;
      return { stages, dt, firstSum, sumStr: stages.join(' + '), total, tp: (n / total).toFixed(3) };
    });

    const cacheStepResult = computed(() => {
      const h = Math.max(0, Math.min(100, Number(coachHit.value) || 0)) / 100;
      const tc = Number(coachTc.value) || 10;
      const tm = Number(coachTm.value) || 200;
      const hitPart = +(h * tc).toFixed(2);
      const missPart = +((1 - h) * tm).toFixed(2);
      return { hitPart, missPart, total: +(hitPart + missPart).toFixed(2) };
    });

    const shannonStepResult = computed(() => {
      const db = Number(coachSnrDb.value);
      const safeDb = Number.isFinite(db) ? db : 0;
      const bw = Number(coachBwMhz.value) || 1;
      const snRaw = Math.pow(10, safeDb / 10);
      const sn = snRaw >= 100 || Math.abs(snRaw - Math.round(snRaw)) < 1e-6 ? +snRaw.toFixed(2) : +snRaw.toFixed(3);
      const logExact = Math.log2(1 + snRaw);
      const logVal = +logExact.toFixed(2);
      return { sn, logVal, cap: +(bw * logExact).toFixed(2) };
    });

    const minFrameStepResult = computed(() => {
      const sKm = Math.max(0.01, Number(coachDistKm.value) || 1);
      const rMbps = Math.max(1, Number(coachRateMbps.value) || 10);
      const tauSec = (sKm * 1000) / 2e8;
      const tauUs = +(tauSec * 1e6).toFixed(2);
      const rttUs = +(tauUs * 2).toFixed(2);
      const bits = Math.round(tauSec * 2 * rMbps * 1e6);
      const bytes = Math.ceil(bits / 8);
      return { tauUs, rttUs, bits, bytes };
    });

    // [已模块化] formulaList 已从 /static/app/data-presets.js 注入
    const isFormulaBeginnerMode = ref(true);
    const expandedFormulaIds = ref({});
    const formulaCategoryFilter = ref('all');
    const filteredFormulaList = computed(() => {
      const cat = formulaCategoryFilter.value;
      if (!cat || cat === 'all') return formulaList;
      const groups = {
        net: ['物理层', '链路层', '传输层', '网络时延', '通信基础'],
        route: ['IP子网', '网络层', '路由计算'],
        hw: ['硬件计算', '硬件基础', '存储计算', '存储阵列', '存储系统'],
        sec: ['信安风评', '密码计算', '软件工程']
      };
      const allow = groups[cat] || [];
      return formulaList.filter(f => allow.includes(f.tag));
    });
    const isFormulaReciteMode = ref(false);
    const formulaWallSubTab = ref('wall');
    const revealedFormulaIds = ref({});
    const formulaClozeIdx = ref(0);
    const formulaClozePicked = ref('');
    const formulaClozeStreak = ref(0);
    function pickFormulaCloze(opt) {
      if (formulaClozePicked.value) return;
      formulaClozePicked.value = opt;
      if (opt === formulaList[formulaClozeIdx.value].clozeAns) {
        formulaClozeStreak.value++;
        playMechanicalClick('correct');
      } else {
        formulaClozeStreak.value = 0;
        playMechanicalClick('wrong');
      }
    }
    function nextFormulaCloze() {
      formulaClozePicked.value = '';
      formulaClozeIdx.value = (formulaClozeIdx.value + 1) % formulaList.length;
    }

    // 协议可视化与互动实验室 (visual-lab)
    const calcSubTab = ref('calc');
    const visualLabGroup = ref('all');
    const visualLabModels = [
      {k:'encap', g:'base', l:'报文封装'},
      {k:'forward', g:'base', l:'跨网段转发'},
      {k:'wave', g:'base', l:'编码波形'},
      {k:'crc', g:'base', l:'CRC与海明码'},
      {k:'tcp', g:'tcp', l:'TCP握手/挥手'},
      {k:'congestion', g:'tcp', l:'TCP拥塞控制'},
      {k:'swnd', g:'tcp', l:'滑动窗口'},
      {k:'vlsm', g:'route', l:'VLSM切蛋糕'},
      {k:'lpm', g:'route', l:'二进制LPM'},
      {k:'vlan', g:'route', l:'VLAN 802.1Q'},
      {k:'csmacd', g:'route', l:'CSMA/CD'},
      {k:'routing', g:'route', l:'STP与OSPF'},
      {k:'bgp', g:'route', l:'BGP选路PK'},
      {k:'dhcp', g:'app', l:'DHCP四步曲'},
      {k:'dns', g:'app', l:'DNS递归/迭代'},
      {k:'nat', g:'app', l:'NAT/PAT'},
      {k:'games', g:'app', l:'动手配对'},
      {k:'ospf_fsm', g:'flow', l:'OSPF状态机'},
      {k:'fw_flow', g:'flow', l:'防火墙转发决策'},
      {k:'tls_flow', g:'flow', l:'HTTPS/TLS握手'},
      {k:'ipsec_flow', g:'flow', l:'IPsec VPN封装'},
      {k:'ipv6_slaac', g:'flow', l:'IPv6 SLAAC与M/O'},
      {k:'capwap_flow', g:'flow', l:'WLAN CAPWAP上线'},
      {k:'stp_tree', g:'flow', l:'STP/RSTP选举树'},
      {k:'ipv4_frag', g:'flow', l:'IPv4分片与重组'},
      {k:'sdn_vxlan', g:'flow', l:'SDN与VxLAN封装'},
      {k:'arp_route', g:'flow', l:'ARP与转发决策树'}
    ];
    const filteredVisualLabModels = computed(() => {
      if (visualLabGroup.value === 'all') return visualLabModels;
      return visualLabModels.filter(m => m.g === visualLabGroup.value);
    });
    const visualLabTab = ref('encap');
    const visualAutoTimer = ref(null);
    const encapStep = ref(0);
    const encapPayload = ref('GET /index.html');
    const fwdStep = ref(0);
    const tcpMode = ref('handshake');
    const tcpStep = ref(1);
    const swndProto = ref('gbn');
    const swndCustomSize = ref(4);
    const swndBase = ref(0);
    const swndNext = ref(2);
    const swndLostIdx = ref(-1);
    const swndLog = ref('窗口大小 W=4：帧 0、1 已发送等待 ACK，帧 2、3 在窗口内待发送。');
    const swndSize = computed(() => swndProto.value === 'saw' ? 1 : swndCustomSize.value);
    function resetSwnd() {
      swndBase.value = 0;
      swndNext.value = swndProto.value === 'saw' ? 1 : Math.min(2, swndCustomSize.value);
      swndLostIdx.value = -1;
      swndLog.value = swndProto.value === 'saw'
        ? '停等协议 (W=1)：每次只能发 1 帧，收到 ACK 后才能发下一帧。'
        : `窗口大小 W=${swndCustomSize.value}：${swndProto.value === 'gbn' ? 'GBN 回退N帧' : 'SR 选择重传'}，可连续发送多帧提高信道利用率。`;
    }
    function swndStepNext(simulateLoss) {
      if (simulateLoss) {
        if (swndNext.value <= swndBase.value) swndNext.value = Math.min(10, swndBase.value + swndSize.value);
        const lost = swndBase.value;
        swndLostIdx.value = lost;
        if (swndProto.value === 'gbn') {
          swndLog.value = `[超时] 帧 ${lost} 丢失！GBN 必须回退并重传从帧 ${lost} 开始的后续全部已发帧（帧 ${lost}~${Math.max(lost, swndNext.value - 1)}）。`;
          swndNext.value = lost + 1;
        } else if (swndProto.value === 'sr') {
          swndLog.value = `[超时] 帧 ${lost} 丢失！SR 仅单独重传帧 ${lost}，接收方会先缓存后续正确到达的帧，无需全部重传。`;
        } else {
          swndLog.value = `[超时] 帧 ${lost} 丢失！停等协议重传帧 ${lost}。`;
        }
        return;
      }
      swndLostIdx.value = -1;
      if (swndBase.value >= 9) { resetSwnd(); return; }
      if (swndNext.value < Math.min(10, swndBase.value + swndSize.value)) {
        swndNext.value++;
        swndLog.value = `[发送] 帧 ${swndNext.value - 1}，当前已发未确认范围：[${swndBase.value}, ${swndNext.value - 1}]。`;
      } else {
        swndBase.value++;
        if (swndNext.value < swndBase.value) swndNext.value = swndBase.value;
        swndLog.value = `[确认] 收到帧 ${swndBase.value - 1} 的 ACK，发送窗口向右滑动 1 格。`;
      }
    }
    function stopVisualAutoPlay() {
      if (visualAutoTimer.value) {
        clearInterval(visualAutoTimer.value);
        visualAutoTimer.value = null;
      }
    }
    function switchVisualLabTab(k) {
      stopVisualAutoPlay();
      visualLabTab.value = k;
    }
    function toggleVisualAutoPlay() {
      if (visualAutoTimer.value) { stopVisualAutoPlay(); return; }
      visualAutoTimer.value = setInterval(() => {
        if (visualLabTab.value === 'encap') encapStep.value = encapStep.value >= 4 ? 0 : encapStep.value + 1;
        else if (visualLabTab.value === 'forward') fwdStep.value = fwdStep.value >= 4 ? 0 : fwdStep.value + 1;
        else if (visualLabTab.value === 'tcp') {
          const maxS = tcpMode.value === 'handshake' ? 3 : 4;
          tcpStep.value = tcpStep.value >= maxS ? 0 : tcpStep.value + 1;
        } else if (visualLabTab.value === 'swnd') swndStepNext(false);
        else if (visualLabTab.value === 'lpm') lpmStep.value = lpmStep.value >= lpmRows.value.length ? 1 : lpmStep.value + 1;
        else if (visualLabTab.value === 'vlan') vlanStep.value = vlanStep.value >= 3 ? 0 : vlanStep.value + 1;
        else if (visualLabTab.value === 'nat') natStep.value = natStep.value >= 3 ? 0 : natStep.value + 1;
        else if (visualLabTab.value === 'csmacd') csmacdStep.value = csmacdStep.value >= 4 ? 0 : csmacdStep.value + 1;
        else if (visualLabTab.value === 'dhcp') dhcpStep.value = (dhcpStep.value + 1) % 4;
        else if (visualLabTab.value === 'dns') dnsStep.value = (dnsStep.value + 1) % 6;
        else if (visualLabTab.value === 'bgp') bgpStep.value = bgpStep.value >= 7 ? 1 : bgpStep.value + 1;
        else if (visualLabTab.value === 'congestion') congNextRound('ok');
        else if (visualLabTab.value === 'routing') stpStep.value = (stpStep.value + 1) % 4;
        else if (visualLabTab.value === 'ospf_fsm') ospfFsmStep.value = (ospfFsmStep.value + 1) % 7;
        else if (visualLabTab.value === 'fw_flow') fwFlowStep.value = (fwFlowStep.value + 1) % 6;
        else if (visualLabTab.value === 'tls_flow') tlsFlowStep.value = (tlsFlowStep.value + 1) % 5;
        else if (visualLabTab.value === 'ipsec_flow') ipsecStep.value = (ipsecStep.value + 1) % 3;
        else if (visualLabTab.value === 'ipv6_slaac') ipv6FlowStep.value = (ipv6FlowStep.value + 1) % 5;
        else if (visualLabTab.value === 'capwap_flow') capwapStep.value = (capwapStep.value + 1) % 7;
        else if (visualLabTab.value === 'stp_tree') stpTreeStep.value = (stpTreeStep.value + 1) % 4;
        else if (visualLabTab.value === 'arp_route') arpRouteStep.value = (arpRouteStep.value + 1) % 4;
        else stopVisualAutoPlay();
      }, 1600);
    }

    // 18~23 新增 6 大高频知识流程图模型（OSPF状态机 / 防火墙转发 / TLS握手 / IPsec / IPv6 SLAAC / WLAN CAPWAP）
    const ospfFsmStep = ref(0);
    const ospfFsmStates = [
      { code: 'Down', label: '1. Down（初始关闭 · NBMA含Attempt）', pkt: '尚未收到任何 Hello 报文（组播 224.0.0.5）', desc: '接口刚启用 OSPF，向组播地址 224.0.0.5 发送首个 Hello。【第6版补充】在 NBMA 网络中，向单播邻居发送 Hello 后等待回复时还会经过第 8 个状态 Attempt！', trap: '卡在 Down：检查接口是否 UP、network 宣告网段/反掩码是否正确、是否误配 silent-interface。' },
      { code: 'Init', label: '2. Init（单向发现）', pkt: '收到对方 Hello（但 Neighbor 字段尚无自己 Router-ID）', desc: '已收到对端 Hello，知道对方存在，但对方还未确认收到自己的 Hello（单向通信状态）。', trap: '卡在 Init（高频排错）：单向链路故障、ACL 拦截协议号 89、认证密码或认证类型不一致、Hello/Dead 时间不匹配。' },
      { code: '2-Way', label: '3. 2-Way（双向邻居 + DR/BDR 选举）', pkt: '收到含自己 Router-ID 的 Hello 报文', desc: '双方建立正式邻居关系（Neighbor）！广播/NBMA 网络中此时选举 DR/BDR（先比优先级 0~255，0 不参选；再比 Router-ID 大者胜，非抢占）。此后 DROther 仅向 224.0.0.6（DR/BDR组播）发更新，DR 向 224.0.0.5 泛洪！', trap: '卡在 2-Way：在广播网中，两个 DROther 之间永久停留在 2-Way 是【完全正常】的！无需建立邻接。' },
      { code: 'ExStart', label: '4. ExStart（准启动 + 主从选举）', pkt: '交互空 DD 报文（I=1, M=1, MS=1）', desc: '协商 DD 报文初始序列号并选举主从关系（Master/Slave）：Router-ID 较大的一方成为 Master，主导后续 DD 序号递增。', trap: '卡在 ExStart（下午案例必考）：两端接口 MTU 不一致（华为默认不开启 MTU 检查，若配置 ospf mtu-enable 且两端不相等必卡此态）或 Router-ID 冲突。' },
      { code: 'Exchange', label: '5. Exchange（目录交换）', pkt: '互发携带 LSA 头摘要的 DD 报文', desc: '双方交换 LSDB 目录摘要（仅 LSA 头部，非完整 LSA），通过对比目录找出本地缺失或更旧的 LSA 列表。', trap: '卡在 Exchange：同样常由 MTU 不匹配或 DD 报文分片丢失引起。' },
      { code: 'Loading', label: '6. Loading（请求与同步）', pkt: 'LSR 请求 → LSU 更新(224.0.0.6/5) → LSAck 确认', desc: '向邻居发送 LSR 请求缺失的完整 LSA，对端回复 LSU 携带详细链路状态，收到后回 LSAck 可靠确认。', trap: '卡在 Loading：LSU 报文过大被中间设备丢弃、内存不足或 LSA 校验和异常。' },
      { code: 'Full', label: '7. Full（完全邻接 · 收敛完成）', pkt: 'LSDB 完全一致，运行 SPF 算法算路', desc: '双方 LSDB 同步完毕，建立正式邻接关系（Adjacency），各自运行 Dijkstra SPF 算法计算无环最短路径并写入路由表！', trap: '考试结论：广播网中 DR/BDR 与所有路由器均达 Full；DROther 与 DROther 停留在 2-Way；NBMA 网络共 8 个状态（含 Attempt）。' }
    ];

    const fwFlowScenario = ref('outbound');
    const fwFlowStep = ref(0);
    const fwFlowSteps = computed(() => {
      if (fwFlowScenario.value === 'inbound_dmz') {
        return [
          { title: '1. 收到公网首包', tag: 'Untrust → DMZ', detail: '外部客户端访问公网映射地址 202.100.1.10:80（目标为内网 DMZ Web 服务器 172.16.1.10:80）。', highlight: '首包进入防火墙，先查现有会话表。' },
          { title: '2. 查会话表（未命中）', tag: 'Session Miss', detail: '首包尚未建立会话，必须走完整安全检查流程（若是后续回包命中会话表，则直接快速转发，不再重查安全策略）。', highlight: '状态检测防火墙核心：首包严查，后续包直通。' },
          { title: '3. 目的 NAT（NAT Server）转换', tag: 'Server-Map 命中', detail: '命中预先配置的 nat server 规则，将目的 IP 从公网 202.100.1.10 转换为私网 172.16.1.10！', highlight: '考场高频坑：华为防火墙中，NAT Server 目的地址转换发生在【查路由之前】，因此安全策略的目的地址应写转换后的私网地址或 DMZ 区域！' },
          { title: '4. 查路由确定出接口与安全区域', tag: 'Zone: Untrust → DMZ', detail: '按转换后的目的 IP 172.16.1.10 查路由表，确定出接口属于 DMZ 区域（优先级 50），入接口为 Untrust（优先级 5）。', highlight: '方向判定：Untrust(5) → DMZ(50) 为入方向（Inbound）。' },
          { title: '5. 匹配安全策略（Security Policy）', tag: 'Action: Permit', detail: '匹配规则：source-zone untrust → destination-zone dmz → destination-address 172.16.1.10 → service http → action permit。', highlight: '默认策略 default-action 为 deny，不放行则首包直接丢弃！' },
          { title: '6. 建立会话表并转发至 DMZ', tag: 'Session Created', detail: '防火墙写入五元组会话表项，并将报文转发至 DMZ 服务器；服务器回包自动命中会话表原路返回。', highlight: '记住华为 USG 顺序：NAT Server → 查路由定区域 → 安全策略 → 源 NAT → 建会话。' }
        ];
      }
      if (fwFlowScenario.value === 'local_ping') {
        return [
          { title: '1. 内网主机 Ping 防火墙接口', tag: 'Trust → Local', detail: '内网 PC（192.168.10.10）向防火墙 Trust 接口（192.168.10.1）发起 ICMP Echo Request。', highlight: '目的地址是防火墙自身接口 IP！' },
          { title: '2. 查会话表（未命中）', tag: 'Session Miss', detail: '首包无会话记录，进入首包控制面检查流程。', highlight: '首包必经安全策略与接口服务管理检查。' },
          { title: '3. 查路由确定目的区域为 Local', tag: 'Zone: Trust → Local', detail: '目的 IP 属于防火墙本机直连地址，因此目的安全区域判定为 Local（最高优先级 100）！', highlight: '高频必考：任何访问防火墙自身的流量（Ping/SSH/Web网管/OSPF），目的区域都是 Local！' },
          { title: '4. 检查接口 service-manage 开关', tag: 'service-manage ping permit', detail: '华为 USG6000 接口默认禁止 Ping/SSH/HTTP，必须在对应接口下开启 service-manage ping permit。', highlight: '只配安全策略不开 service-manage 依然 Ping 不通！' },
          { title: '5. 匹配 Trust → Local 安全策略', tag: 'Action: Permit', detail: '匹配 source-zone trust → destination-zone local → service icmp → action permit。', highlight: '缺一不可：接口 service-manage + Trust→Local 安全策略同时放行。' },
          { title: '6. 防火墙回复 ICMP Echo Reply', tag: 'Session Created', detail: '建立会话表，防火墙本机构造 ICMP 回包返回内网 PC，测试连通成功。', highlight: '排错口诀：Ping 不通防火墙，一查 service-manage，二查 Local 安全策略！' }
        ];
      }
      return [
        { title: '1. 收到内网访问公网首包', tag: 'Trust → Untrust', detail: '内网 PC（192.168.10.10:52001）访问公网网站（114.114.114.114:443）。', highlight: '首包进入防火墙 Trust 区域接口。' },
        { title: '2. 查会话表（未命中）', tag: 'Session Miss', detail: '状态检测防火墙先查五元组会话表，首包未命中，转入慢速首包检查流程。', highlight: '后续同连接数据包（含公网回包）命中会话表后直接硬件快转！' },
        { title: '3. 查路由确定出接口与安全区域', tag: 'Zone: Trust → Untrust', detail: '查默认路由指向公网出口，确定入区域 Trust（优先级 85）→ 出区域 Untrust（优先级 5）。', highlight: '高优先级 → 低优先级为出方向（Outbound）。' },
        { title: '4. 匹配安全策略（Security Policy）', tag: 'Action: Permit', detail: '匹配规则：source-zone trust → destination-zone untrust → source-address 192.168.10.0/24 → action permit。', highlight: '安全策略匹配在【源 NAT 之前】，因此源地址应写转换前的内网私网网段！' },
        { title: '5. 执行源 NAT（Easy-IP / 地址池）', tag: 'PAT 源地址转换', detail: '命中 nat-policy（trust → untrust），将私网源 IP 192.168.10.10:52001 转换为公网出口 IP 202.100.1.2:10245。', highlight: '若未配置源 NAT，私网报文发到公网后将无法路由回包！' },
        { title: '6. 建立会话表并转发至公网', tag: 'Session Created', detail: '同时记录转换前后的五元组会话表，将报文发出；公网回包到达时自动反向还原目的 IP 并直通放行。', highlight: '华为 USG 黄金顺序：查路由定区域 → 安全策略(匹配私网IP) → 源 NAT → 建会话转发。' }
      ];
    });

    const tlsFlowStep = ref(0);
    const tlsFlowSteps = [
      { phase: '1. ClientHello', dir: '客户端 → 服务器', crypto: '明文协商', detail: '客户端发送支持的 TLS 版本（如 TLS 1.2/1.3）、加密套件列表及客户端随机数 Random_C。', keyPoint: '此时尚未加密，仅协商双方共同支持的密码算法组合。' },
      { phase: '2. ServerHello + 数字证书', dir: '服务器 → 客户端', crypto: 'CA 私钥签名', detail: '服务器选定加密套件，发送服务器随机数 Random_S 及由权威 CA 签发的数字证书（内含服务器公钥 + CA 数字签名）。', keyPoint: '防中间人冒充：证书绑定了“域名 ↔ 服务器公钥”，由 CA 用私钥对证书摘要签名。' },
      { phase: '3. 客户端验证证书真伪', dir: '客户端本地验签', crypto: 'CA 公钥验签 + 哈希比对', detail: '浏览器用内置的受信任 CA 公钥解密证书签名得到摘要 H1，同时对证书明文重新计算哈希 H2，若 H1 == H2 且域名/有效期匹配则证书可信！', keyPoint: '高频必考：数字签名 = 【私钥签名，公钥验签】，保证完整性与抗抵赖性！' },
      { phase: '4. 密钥交换（协商会话密钥）', dir: '客户端 ↔ 服务器', crypto: 'TLS 1.2 (2-RTT) vs TLS 1.3 (1-RTT ECDHE)', detail: 'TLS 1.2 中客户端用【服务器公钥】加密预主密钥（或 ECDHE）发送，完成 2-RTT 握手；【第6版新增重点】TLS 1.3 彻底废弃静态 RSA 密钥交换，强制使用 ECDHE 临时密钥交换实现完美前向安全（PFS），并将握手压缩至 1-RTT！', keyPoint: '高频必考：加密传密钥 = 公钥加密/私钥解密；TLS 1.3 仅需 1-RTT 且具备前向安全性！' },
      { phase: '5. 对称加密安全通信', dir: '客户端 ⇄ 服务器', crypto: 'AES-GCM 对称加密 + MAC', detail: '握手结束（Finished），后续全部 HTTP 业务数据使用刚协商好的对称会话密钥（如 AES-256-GCM）进行高速加密传输与完整性校验。', keyPoint: '核心原则：非对称加密只用于握手传密钥（慢），对称加密用于实际业务传数据（快）！' }
    ];

    const ipsecProto = ref('esp');
    const ipsecMode = ref('tunnel');
    const ipsecStep = ref(0);
    const ipsecFlowStages = [
      { stage: '阶段 1：IKE Phase 1（建立 ISAKMP SA）', port: 'UDP 500（NAT-T 为 UDP 4500）', desc: '两端 VPN 网关通过主模式（6包）或野蛮模式（3包）完成身份认证（预共享密钥 PSK / 数字证书）并协商出一个安全的加密控制通道（IKE SA），保护阶段 2 的协商过程。' },
      { stage: '阶段 2：IKE Phase 2（快速模式协商 IPsec SA）', port: '在 IKE SA 加密保护下进行', desc: '通过 3 个报文协商保护实际业务数据的单向 IPsec SA（安全联盟）：确定安全协议（AH 或 ESP）、封装模式（传输或隧道）、加密算法（AES）与认证算法（SHA-256）。' },
      { stage: '阶段 3：IPsec 数据面封装与加密转发', port: 'ESP 协议号 50 / AH 协议号 51', desc: '命中 ACL 感兴趣流的业务报文按协商好的 IPsec SA 进行封装加密后发往对端网关，对端解封装还原原始 IP 包转发至内网。' }
    ];
    const ipsecPacketDiagram = computed(() => {
      const isEsp = ipsecProto.value === 'esp';
      const isTunnel = ipsecMode.value === 'tunnel';
      if (isEsp && isTunnel) {
        return {
          title: 'ESP 隧道模式（站点到站点 VPN 最常用！）',
          blocks: [
            { label: '新 IP 头（公网网关IP）', cls: 'bg-sky-500/20 border-sky-400 text-sky-200', scope: '公网路由' },
            { label: 'ESP 头 (SPI/Seq)', cls: 'bg-indigo-500/25 border-indigo-400 text-indigo-200', scope: '认证范围' },
            { label: '原 IP 头 + TCP/UDP + 业务数据', cls: 'bg-emerald-500/25 border-emerald-400 text-emerald-200', scope: '加密 + 认证' },
            { label: 'ESP 尾', cls: 'bg-emerald-500/20 border-emerald-400 text-emerald-200', scope: '加密 + 认证' },
            { label: 'ESP 认证尾(ICV)', cls: 'bg-amber-500/25 border-amber-400 text-amber-200', scope: '校验摘要' }
          ],
          enc: '原 IP 头 + 负载 + ESP 尾（隐藏内网真实 IP！）',
          auth: 'ESP 头 + 原 IP 头 + 负载 + ESP 尾（不含新 IP 头）',
          nat: '支持 NAT 穿越（NAT-T，外层加 UDP 4500 封装）'
        };
      }
      if (isEsp && !isTunnel) {
        return {
          title: 'ESP 传输模式（端到端主机通信）',
          blocks: [
            { label: '原 IP 头', cls: 'bg-sky-500/20 border-sky-400 text-sky-200', scope: '明文路由' },
            { label: 'ESP 头 (SPI/Seq)', cls: 'bg-indigo-500/25 border-indigo-400 text-indigo-200', scope: '认证范围' },
            { label: 'TCP/UDP + 业务数据', cls: 'bg-emerald-500/25 border-emerald-400 text-emerald-200', scope: '加密 + 认证' },
            { label: 'ESP 尾', cls: 'bg-emerald-500/20 border-emerald-400 text-emerald-200', scope: '加密 + 认证' },
            { label: 'ESP 认证尾(ICV)', cls: 'bg-amber-500/25 border-amber-400 text-amber-200', scope: '校验摘要' }
          ],
          enc: '仅加密传输层负载（TCP/UDP + 数据）+ ESP 尾，不隐藏原 IP 头',
          auth: 'ESP 头 + 负载 + ESP 尾（不含原 IP 头）',
          nat: '支持 NAT 穿越（UDP 4500）'
        };
      }
      if (!isEsp && isTunnel) {
        return {
          title: 'AH 隧道模式（只认证防篡改，不加密！）',
          blocks: [
            { label: '新 IP 头', cls: 'bg-amber-500/25 border-amber-400 text-amber-200', scope: '纳入认证' },
            { label: 'AH 头 (ICV摘要)', cls: 'bg-indigo-500/25 border-indigo-400 text-indigo-200', scope: '认证范围' },
            { label: '原 IP 头 + TCP/UDP + 明文数据', cls: 'bg-rose-500/20 border-rose-400 text-rose-200', scope: '明文传输·仅认证' }
          ],
          enc: '无加密！AH 协议仅提供数据源认证、完整性与抗重放，不提供机密性',
          auth: '整个报文（含新 IP 头中不变字段 + AH 头 + 原 IP 头 + 负载）',
          nat: '不支持 NAT！因为 NAT 修改外层 IP 头会破坏 AH 完整性校验'
        };
      }
      return {
        title: 'AH 传输模式（端到端纯认证，不加密）',
        blocks: [
          { label: '原 IP 头', cls: 'bg-amber-500/25 border-amber-400 text-amber-200', scope: '纳入认证' },
          { label: 'AH 头 (ICV摘要)', cls: 'bg-indigo-500/25 border-indigo-400 text-indigo-200', scope: '认证范围' },
          { label: 'TCP/UDP + 明文数据', cls: 'bg-rose-500/20 border-rose-400 text-rose-200', scope: '明文传输·仅认证' }
        ],
        enc: '无加密！业务数据明文传输',
        auth: '原 IP 头（不变字段）+ AH 头 + 传输层数据',
        nat: '不支持 NAT！修改原 IP 头即导致 AH 校验失败丢包'
      };
    });

    const ipv6FlagM = ref(0);
    const ipv6FlagO = ref(0);
    const ipv6FlowStep = ref(0);
    const ipv6FlowSteps = [
      { title: '1. 生成链路本地地址（Link-Local）', pkt: 'FE80::/10 + EUI-64（或随机接口ID）', desc: '主机网卡启动后立即自动生成 FE80:: 开头的链路本地地址（EUI-64：在 48 位 MAC 中间插入 FFFE，并将第 7 位 U/L 比特取反），此时状态为 Tentative（试验态）。' },
      { title: '2. DAD 重复地址检测', pkt: '发送 NS（ICMPv6 Type 135）→ 等待 NA（Type 136）', desc: '主机以源地址 :: 向自己的被请求节点组播地址（FF02::1:FFxx:xxxx）发送 NS 报文。若无人回复 NA，则确认地址唯一，链路本地地址正式生效！' },
      { title: '3. 发送路由器请求（RS）', pkt: 'RS（ICMPv6 Type 133）→ FF02::2（所有路由器组播）', desc: '主机主动向链路内所有 IPv6 路由器组播发送 RS 报文，询问当前网段的 IPv6 前缀与网关信息。' },
      { title: '4. 接收路由器通告（RA）并检查 M / O 标志位', pkt: 'RA（ICMPv6 Type 134）携带 64 位前缀 + M/O 标志', desc: '网关路由器回复 RA 报文，通告 64 位网络前缀（如 2001:DB8:10::/64）、默认网关（路由器 FE80:: 地址）以及关键的 M 标志和 O 标志。' },
      { title: '5. 按 M / O 标志位决策最终地址与 DNS 获取方式', pkt: 'M=0/1 与 O=0/1 决定 SLAAC vs DHCPv6', desc: '主机严格按 RA 报文中的 M（Managed）与 O（Other）标志位执行对应分支，生成全球单播地址并再做一次 DAD 检测即可上网。' }
    ];
    const ipv6DecisionSummary = computed(() => {
      if (ipv6FlagM.value === 1) {
        return {
          mode: '有状态 DHCPv6（Stateful DHCPv6）',
          badge: 'M = 1（无论 O 为 0 或 1）',
          ipFrom: '由 DHCPv6 服务器集中分配 IPv6 地址（并记录租约）',
          otherFrom: '由 DHCPv6 服务器同步下发 DNS / 域名等其他参数',
          note: '默认网关依然来自 RA 报文的源链路本地地址！DHCPv6 本身不下发默认网关。'
        };
      }
      if (ipv6FlagO.value === 1) {
        return {
          mode: '无状态 DHCPv6（SLAAC + Stateless DHCPv6）',
          badge: 'M = 0, O = 1',
          ipFrom: '由 RA 64 位前缀 + 本地接口 ID 通过 SLAAC 自动拼出 IPv6 地址',
          otherFrom: '向 DHCPv6 服务器仅请求 DNS 服务器地址等其他配置参数',
          note: '企业园区最常用组合：既免去了维护地址租约的负担，又能稳定下发内网 DNS！'
        };
      }
      return {
        mode: '纯无状态自动配置（Pure SLAAC）',
        badge: 'M = 0, O = 0（默认）',
        ipFrom: '完全由 RA 64 位前缀 + EUI-64/随机接口 ID 自动生成全球单播地址',
        otherFrom: '不联系 DHCPv6 服务器（DNS 可通过 RA 中的 RDNSS 选项下发）',
        note: '零配置即插即用，完全不依赖 DHCPv6 服务器。'
      };
    });

    const capwapForwardMode = ref('direct');
    const capwapStep = ref(0);
    const capwapStages = [
      { stage: '1. AP 获取 IP 与 AC 地址', proto: 'DHCP + Option 43', desc: 'Fit AP 上电后通过管理 VLAN 发送 DHCP 请求，获取自身 IP 地址；若 AP 与 AC 跨三层网段，DHCP 服务器通过 Option 43 告知 AP 无线控制器 AC 的 IP 地址。' },
      { stage: '2. Discovery（发现 AC）', proto: 'UDP 5246（CAPWAP 控制端口）', desc: 'AP 发送 Discovery Request 报文（同网段广播 / 跨网段单播给 Option 43 指定的 AC），AC 回复 Discovery Response。' },
      { stage: '3. Join（建立 CAPWAP 控制隧道）', proto: 'UDP 5246 + DTLS（可选加密）', desc: 'AP 向选定的 AC 发起 Join Request，AC 校验 AP 的 MAC/SN 认证（白名单/不认证）并检查 License 额度，通过后建立 CAPWAP 控制隧道。' },
      { stage: '4. Image Data（版本检查与升级）', proto: 'CAPWAP 控制隧道', desc: 'AC 比对 AP 当前软件版本与期望版本，若不一致则自动向 AP 推送最新固件并触发 AP 重启升级。' },
      { stage: '5. Configure（下发业务配置）', proto: 'CAPWAP 控制隧道', desc: 'AC 将提前规划好的 SSID、射频信道/功率、安全模板（WPA2/WPA3）、业务 VLAN 与转发模式全部下发给 AP。' },
      { stage: '6. Data Check（建立 CAPWAP 数据隧道）', proto: 'UDP 5247（CAPWAP 数据端口）', desc: '双方建立 UDP 5247 数据隧道并开启 Keepalive 保活探测（同时控制隧道使用 Echo 报文保活）。' },
      { stage: '7. Run（正常上线提供 Wi-Fi 服务）', proto: '管理面 UDP 5246 / 数据面按转发模式分流', desc: 'AP 状态变为 normal，向外发射无线 SSID 信号！此后无线用户的业务数据按「直接转发」或「隧道转发」路径转发。' }
    ];

    // 24~27 第6版新增 4 大流程图（STP/RSTP 选举树 / IPv4 分片计算 / SDN & VxLAN / ARP 与转发决策树）+ 10 秒真题即时自测
    const stpTreeStep = ref(0);
    const stpTreeMode = ref('rstp');
    const stpTreeSteps = [
      { title: '第 1 步：选全网唯一根桥（Root Bridge）', rule: '比较桥 ID（BID = 2字节优先级 + 6字节 MAC），越小越优！', detail: '默认优先级 32768（步长 4096）。优先级最小者当选根桥；若优先级相同，则 MAC 地址最小者胜出。根桥上所有端口都是指定端口（DP）！' },
      { title: '第 2 步：每台非根桥选 1 个根端口（RP）', rule: '比较去往根桥的累计根路径开销（RPC），越小越优！', detail: '每台非根桥有且仅有 1 个根端口（离根桥最近）。若两条路径 RPC 相同，依次比：上游发送者 BID 越小越优 → 上游发送者 PID 越小越优 → 本端 PID 越小越优。' },
      { title: '第 3 步：每条物理链路选 1 个指定端口（DP）', rule: '比较该网段两端转发给对方的 RPC，越小越优！', detail: '每个共享网段有且仅有 1 个指定端口负责向下游转发 BPDU。RPC 相同则比两端设备 BID 越小越优，再比端口 PID 越小越优。' },
      { title: '第 4 步：阻塞剩余端口（AP / BP）破除二层环路', rule: '既不是 RP 也不是 DP 的端口进入阻塞态！', detail: '逻辑上断开环路（不转发业务帧，但仍监听 BPDU）；一旦主链路故障，备用端口（Alternate Port）快速切换转发。' }
    ];

    const ipv4FragTotalLen = ref(4000);
    const ipv4FragMtu = ref(1500);
    const ipv4FragList = computed(() => {
      const hdr = 20;
      const total = Math.max(40, Math.min(65535, Number(ipv4FragTotalLen.value) || 4000));
      const mtu = Math.max(68, Math.min(9000, Number(ipv4FragMtu.value) || 1500));
      const payloadTotal = total - hdr;
      const maxPayloadPerFrag = Math.floor((mtu - hdr) / 8) * 8;
      if (maxPayloadPerFrag <= 0) return [];
      const frags = [];
      let offsetBytes = 0;
      let idx = 1;
      while (offsetBytes < payloadTotal && idx <= 20) {
        const remain = payloadTotal - offsetBytes;
        const dataLen = remain > maxPayloadPerFrag ? maxPayloadPerFrag : remain;
        const mf = offsetBytes + dataLen < payloadTotal ? 1 : 0;
        frags.push({
          idx,
          totalLen: hdr + dataLen,
          dataLen,
          mf,
          offsetBytes,
          fragOffset: offsetBytes / 8
        });
        offsetBytes += dataLen;
        idx++;
      }
      return frags;
    });

    const sdnVxlanMode = ref('sdn');
    const arpRouteScenario = ref('cross');
    const arpRouteStep = ref(0);
    const arpRouteSteps = computed(() => {
      if (arpRouteScenario.value === 'same') {
        return [
          { title: '1. 目的 IP 与本机掩码相与', badge: '同网段判定 = 是', detail: '主机 A (192.168.1.10/24) 计算 192.168.1.20 & 255.255.255.0 == 192.168.1.0，与自己网络号相同！', macIp: '决策：直接二层通信，无需找默认网关。' },
          { title: '2. 查本地 ARP 缓存表', badge: '查 MAC_B', detail: '若缓存未命中，主机 A 发送广播 ARP Request（目的 MAC = FF:FF:FF:FF:FF:FF），询问“谁是 192.168.1.20？”。', macIp: 'ARP 请求 = 广播；ARP 应答 = 单播！' },
          { title: '3. 主机 B 单播回复 ARP Reply', badge: '学习 MAC_B', detail: '主机 B 收到广播后，单播回复自己的 MAC_B，双方更新各自 ARP 缓存表。', macIp: '源 MAC: MAC_B → 目的 MAC: MAC_A' },
          { title: '4. 封装数据帧直接送达主机 B', badge: '直达完成', detail: '交换机按目的 MAC 表直接将帧转发给主机 B，全程不经过路由器。', macIp: '源IP: A / 目IP: B | 源MAC: MAC_A / 目MAC: MAC_B' }
        ];
      }
      if (arpRouteScenario.value === 'proxy') {
        return [
          { title: '1. 主机 A 未配默认网关（或掩码配大误判同网段）', badge: '直接发 ARP', detail: '主机 A 误以为远端 IP 与自己同网段，直接向链路广播 ARP Request 询问远端目标 IP 的 MAC。', macIp: '正常情况下广播无法穿透路由器！' },
          { title: '2. 路由器开启 Proxy ARP 并查路由表', badge: 'arp-proxy enable', detail: '网关路由器收到该 ARP 请求，查路由表发现自己有去往目标网段的路由。', macIp: '路由器决定“冒充”目标主机代为回复！' },
          { title: '3. 路由器用自身接口 MAC 回复 ARP Reply', badge: '返回 MAC_R1', detail: '路由器单播回复主机 A：“10.2.2.2 的 MAC 是我（MAC_R1）”。', macIp: '主机 A 的 ARP 表把远端 IP 映射成了路由器 MAC！' },
          { title: '4. 主机 A 将帧发给路由器由其三层代转', badge: '跨网段通达', detail: '主机 A 把封装了目的 MAC = MAC_R1 的帧发给路由器，路由器拆帧查路由再转发至真正目标。', macIp: '第6版考点：Proxy ARP 隐藏了物理网络拓扑，但会增大主机 ARP 表项！' }
        ];
      }
      return [
        { title: '1. 目的 IP 与本机掩码相与', badge: '同网段判定 = 否', detail: '主机 A (192.168.1.10/24) 访问主机 B (10.0.0.20/24)，网络号不同！', macIp: '铁律：跨网段通信时，主机必须把帧发给【默认网关】！' },
        { title: '2. ARP 解析默认网关 IP（而非目标 B！）', badge: 'ARP 问网关', detail: '主机 A 广播 ARP 请求询问默认网关 192.168.1.1 的 MAC（MAC_G1），绝不会直接 ARP 询问 10.0.0.20！', macIp: '源IP: A / 目IP: B | 源MAC: MAC_A / 目MAC: MAC_G1' },
        { title: '3. 路由器拆二层帧、查路由表、重新封装二层', badge: 'TTL-1 · 换 MAC', detail: '路由器收到帧后剥掉旧 MAC 头，按目的 IP 10.0.0.20 查路由表，将 TTL 减 1，再用出接口 MAC_G2 和下一跳 MAC 重新封装二层帧头！', macIp: '源IP: A / 目IP: B（不变！）| 源MAC: MAC_G2 / 目MAC: MAC_B（已变！）' },
        { title: '4. 送达目标主机 B', badge: '跨网段完成', detail: '全程经过 N 台路由器：每跳源/目 MAC 地址必然重新封装变化，而源/目 IP 地址（无 NAT 时）始终保持不变！', macIp: '口诀：IP 管端到端（不变），MAC 管点到点（每跳必变）！' }
      ];
    });

    const flowQuizPicked = reactive({});
    const flowQuickQuizzes = {
      ospf_fsm: { q: '【真题秒测】在广播型网络中，两台均为 DROther 的 OSPF 路由器稳定后处于什么状态？', opts: ['A. Full', 'B. 2-Way', 'C. ExStart', 'D. Attempt'], ans: 1, exp: '广播网中 DROther 只与 DR/BDR 建立 Full 邻接关系，两个 DROther 之间永久停留在 2-Way 是完全正常的！' },
      fw_flow: { q: '【真题秒测】内网主机 Ping 华为 USG 防火墙 Trust 接口自身 IP 时，目的安全区域是？', opts: ['A. Trust', 'B. DMZ', 'C. Untrust', 'D. Local'], ans: 3, exp: '任何访问防火墙设备自身的流量（Ping/SSH/Web管理/OSPF），目的安全区域均为最高优先级 100 的 Local 域！' },
      tls_flow: { q: '【真题秒测】相比 TLS 1.2，第 6 版强调的 TLS 1.3 将完整握手时延优化为？', opts: ['A. 1-RTT 且强制 ECDHE 前向安全', 'B. 3-RTT 且强制静态 RSA', 'C. 2-RTT 且取消证书验签', 'D. 无需对称加密'], ans: 0, exp: 'TLS 1.3 废弃不具前向安全的静态 RSA，强制 ECDHE 并将握手缩减至 1-RTT！' },
      ipsec_flow: { q: '【真题秒测】以下哪种 IPsec 协议在经过 NAT 设备时会因外层 IP 头被修改而校验失败？', opts: ['A. ESP 隧道模式', 'B. ESP 传输模式', 'C. AH 协议', 'D. IKE NAT-T'], ans: 2, exp: 'AH 协议把外层 IP 头纳入完整性校验范围，因此不支持 NAT；ESP 支持 NAT-T（UDP 4500）穿越！' },
      ipv6_slaac: { q: '【真题秒测】当路由器发送的 RA 报文中 M=0、O=1 时，IPv6 主机将如何获取配置？', opts: ['A. 纯 SLAAC，不联系 DHCPv6', 'B. SLAAC 生成 IP + DHCPv6 获取 DNS 等参数', 'C. 全部由 DHCPv6 分配 IP 和默认网关', 'D. 无法获取地址'], ans: 1, exp: 'M=0, O=1 为无状态 DHCPv6：IP 由 RA 前缀 SLAAC 生成，DNS 等其他参数向 DHCPv6 服务器请求！' },
      capwap_flow: { q: '【真题秒测】Fit AP 上线时，CAPWAP 控制隧道与数据隧道默认使用的 UDP 端口分别是？', opts: ['A. 5246 和 5247', 'B. 500 和 4500', 'C. 67 和 68', 'D. 161 和 162'], ans: 0, exp: 'CAPWAP 控制隧道为 UDP 5246，数据隧道为 UDP 5247；跨三层发现 AC 依赖 DHCP Option 43！' },
      stp_tree: { q: '【真题秒测】RSTP（802.1w）将传统 STP 的 5 种端口状态精简为哪 3 种？', opts: ['A. Blocking / Listening / Forwarding', 'B. Discarding / Learning / Forwarding', 'C. Disabled / Learning / Forwarding', 'D. Down / Init / Full'], ans: 1, exp: 'RSTP 将 Disabled、Blocking、Listening 合并为 Discarding，保留 Learning 与 Forwarding 共 3 种状态！' },
      ipv4_frag: { q: '【真题秒测】总长 4000B（首部 20B）的 IPv4 包经 MTU=1500B 链路分片，第 2 片的片偏移字段值是多少？', opts: ['A. 1480', 'B. 185', 'C. 370', 'D. 1500'], ans: 1, exp: '第 1 片携带数据 1480B，第 2 片起始字节偏移为 1480，片偏移以 8 字节为单位：1480 ÷ 8 = 185！' },
      sdn_vxlan: { q: '【真题秒测】第 6 版重点考察的 VxLAN 大二层 Overlay 隧道默认封装的 UDP 目的端口与 VNI 长度是？', opts: ['A. UDP 4789，24 位 VNI（支持 1600 万租户）', 'B. TCP 179，12 位 VLAN ID', 'C. UDP 5247，16 位 VNI', 'D. UDP 500，32 位 SPI'], ans: 0, exp: 'VxLAN 采用 MAC-in-UDP 封装，默认目的端口 UDP 4789，24 位 VNI 突破了传统 12 位 VLAN（4094）上限！' },
      arp_route: { q: '【真题秒测】主机 A 跨三层路由器访问另一网段主机 B（无 NAT），报文经过路由器后什么会改变？', opts: ['A. 源 IP 和目的 IP 都变', 'B. 源 MAC 和目的 MAC 都变，源/目 IP 不变', 'C. 源 MAC 不变，目的 IP 变', 'D. MAC 和 IP 都不变'], ans: 1, exp: '每经过一台三层路由器，二层源/目 MAC 必重新封装（点到点），而三层源/目 IP 在无 NAT 时全程不变（端到端）！' }
    };
    function pickFlowQuiz(tabKey, idx) {
      flowQuizPicked[tabKey] = idx;
    }

    // ================= 华为 CLI 教学宝典（视图树 + 逐行注释 + 考场挖空默写 + display 12 黄金排错） =================
    const huaweiCliSubTab = ref('templates');
    const huaweiCliActiveIdx = ref(0);
    const huaweiCliClozeMode = ref(false);
    const huaweiCliClozeAnswers = reactive({});
    const huaweiCliClozeChecked = ref(false);

    const huaweiCliViews = [
      { prompt: '<Huawei>', name: '用户视图（User View）', enter: '登录设备默认进入', exit: 'quit 退出登录', desc: '仅用于查看设备运行状态、测试连通性与保存配置，不能修改配置！', cmds: ['display current-configuration (dis cur)', 'ping / tracert', 'save（保存配置防重启丢失）', 'system-view (sys) → 进入系统视图'] },
      { prompt: '[Huawei]', name: '系统视图（System View）', enter: '在用户视图输入 system-view (sys)', exit: 'quit 返回用户视图', desc: '全局配置总入口：命名、批量建 VLAN、开 DHCP/STP/IPv6/SSH、进接口或协议视图。', cmds: ['sysname SW1（改设备名）', 'vlan batch 10 20（批量建 VLAN）', 'ip route-static ...（配静态路由）', 'dhcp enable / stp mode mstp / stelnet server enable'] },
      { prompt: '[Huawei-GigabitEthernet0/0/1]', name: '接口视图（Interface View）', enter: 'interface G0/0/1 或 interface Vlanif 10', exit: 'quit 返回系统视图 / return 直回用户视图', desc: '配置接口 IP、Access/Trunk 模式、NAT 出接口、VRRP、DHCP 中继、子接口 Dot1Q。', cmds: ['ip address 192.168.10.1 24', 'port link-type access / trunk', 'port default vlan 10 / port trunk allow-pass vlan 10 20', 'nat outbound 2000 / arp broadcast enable'] },
      { prompt: '[Huawei-ospf-1-area-0.0.0.0]', name: '路由协议视图（OSPF / BGP）', enter: 'ospf 1 → area 0 或 bgp 65001', exit: 'quit 逐级返回', desc: '动态路由协议核心配置区：宣告网段（OSPF 用反掩码！）、配置区域类型、引入路由。', cmds: ['network 192.168.10.0 0.0.0.255（OSPF反掩码）', 'nssa / stub（特殊区域）', 'peer 2.2.2.2 as-number 65001（BGP建邻）', 'import-route static / ospf 1'] },
      { prompt: '[USG-policy-security]', name: '防火墙安全域与策略视图', enter: 'firewall zone trust / security-policy', exit: 'quit 返回系统视图', desc: '华为 USG 防火墙专属：先划接口入安全区域，再配 security-policy 放行流量，最后配 NAT。', cmds: ['add interface GigabitEthernet 1/0/1', 'rule name Permit_Out → source-zone trust → destination-zone untrust', 'action permit', 'nat server protocol tcp global ... inside ...'] },
      { prompt: '[AC-wlan-view] / [SW-ui-vty0-4]', name: 'WLAN 与远程管理视图', enter: 'wlan / aaa / user-interface vty 0 4', exit: 'quit 返回上级视图', desc: '集中管理 Fit AP 的三大模板（安全/SSID/VAP）以及 VTY 远程 SSH + AAA 账号加固。', cmds: ['capwap source interface vlanif 100', 'security-profile / ssid-profile / vap-profile', 'local-user admin password cipher ... / service-type ssh', 'authentication-mode aaa / protocol inbound ssh'] }
    ];

    const huaweiCliTemplates = [
      {
        title: '1. 交换机基础与 VLAN / Access / Trunk 干道',
        device: '二层/三层交换机 (S5700)',
        examFreq: '下午必考 · ★★★★★',
        labId: 'lab-vlan-trunk',
        whyFail: '如果不划 VLAN，全公司电脑都在同一个广播域，一台主机发 ARP 广播全网泛洪卡顿；如果 Trunk 漏配 allow-pass，华为默认只放行 VLAN 1，跨交换机的 VLAN 10/20 流量会被直接丢弃！',
        lines: [
          { view: '<SW>', cmd: 'system-view', alias: 'sys', note: '从用户视图进入系统视图（所有配置第一步）' },
          { view: '[SW]', cmd: 'vlan batch 10 20', alias: 'v b 10 20', note: '一次性批量创建 VLAN 10 和 VLAN 20', clozeAns: 'vlan batch 10 20', clozeHint: '批量创建 VLAN 10 和 20' },
          { view: '[SW]', cmd: 'interface Ethernet 0/0/1', alias: 'int e0/0/1', note: '进入连接终端 PC 的接入接口' },
          { view: '[SW-E0/0/1]', cmd: 'port link-type access', alias: 'p l a', note: '将端口设为 Access 接入模式（仅属于一个 VLAN）', clozeAns: 'port link-type access', clozeHint: '设为 Access 接入模式' },
          { view: '[SW-E0/0/1]', cmd: 'port default vlan 10', alias: 'p d v 10', note: '将该接口划入 VLAN 10（收包打 Tag 10，发包剥 Tag）', clozeAns: 'port default vlan 10', clozeHint: '划入默认 VLAN 10' },
          { view: '[SW]', cmd: 'interface GigabitEthernet 0/0/1', alias: 'int g0/0/1', note: '进入交换机互联上行干道口' },
          { view: '[SW-G0/0/1]', cmd: 'port link-type trunk', alias: 'p l t', note: '将端口设为 Trunk 干道模式（可同时承载多个 VLAN）' },
          { view: '[SW-G0/0/1]', cmd: 'port trunk allow-pass vlan 10 20', alias: 'p t a v 10 20', note: '显式放行 VLAN 10 和 20（华为默认只放行 VLAN 1！）', clozeAns: 'port trunk allow-pass vlan 10 20', clozeHint: 'Trunk 放行 VLAN 10 和 20' }
        ]
      },
      {
        title: '2. 三层交换机 Vlanif 网关 & 路由器单臂路由',
        device: '核心三层交换机 / 出口路由器',
        examFreq: '下午高频 · ★★★★★',
        labId: 'lab-svi-routing',
        whyFail: '不同 VLAN 之间二层完全隔离，必须靠三层网关（Vlanif 或单臂子接口）转发；华为子接口若漏敲 arp broadcast enable，路由器无法发送 ARP 广播解析终端 MAC，跨网段必 ping 不通！',
        lines: [
          { view: '[Core-SW]', cmd: 'interface Vlanif 10', alias: 'int vlan 10', note: '创建并进入 VLAN 10 的三层逻辑网关接口（SVI）', clozeAns: 'interface Vlanif 10', clozeHint: '进入 VLAN 10 三层逻辑接口' },
          { view: '[Core-Vlanif10]', cmd: 'ip address 192.168.10.1 24', alias: 'ip add 192.168.10.1 24', note: '配置 VLAN 10 的默认网关 IP（可用 /24 或 255.255.255.0）' },
          { view: '[Router]', cmd: 'interface GigabitEthernet 0/0/1.10', alias: 'int g0/0/1.10', note: '单臂路由：创建物理接口的子接口 .10' },
          { view: '[R-G0/0/1.10]', cmd: 'dot1q termination vid 10', alias: 'dot1q t v 10', note: '识别并终结 802.1Q VLAN 10 标签', clozeAns: 'dot1q termination vid 10', clozeHint: '子接口终结 VLAN 10 标签' },
          { view: '[R-G0/0/1.10]', cmd: 'ip address 192.168.10.1 255.255.255.0', alias: 'ip add ...', note: '为该子接口配置网关地址' },
          { view: '[R-G0/0/1.10]', cmd: 'arp broadcast enable', alias: 'arp b e', note: '【下午必考大坑】华为子接口默认关闭 ARP 广播，不敲此句必不通！', clozeAns: 'arp broadcast enable', clozeHint: '华为子接口必敲的 ARP 开关' }
        ]
      },
      {
        title: '3. OSPF 动态路由、反掩码宣告与 NSSA 汇总',
        device: '企业路由器 (AR2220) / 三层交换机',
        examFreq: '下午压轴 · ★★★★★',
        labId: 'lab-ospf-area',
        whyFail: 'OSPF 若把反掩码 0.0.0.255 错写成正掩码 255.255.255.0，接口将无法被正确匹配进 OSPF，邻居关系根本建不起来；Router-ID 冲突则会直接卡死在 ExStart 状态！',
        lines: [
          { view: '[R1]', cmd: 'ospf 1 router-id 1.1.1.1', alias: 'ospf 1 rou 1.1.1.1', note: '启动 OSPF 进程 1 并手工指定唯一 Router-ID', clozeAns: 'ospf 1 router-id 1.1.1.1', clozeHint: '启动进程 1 并配 Router-ID' },
          { view: '[R1-ospf-1]', cmd: 'area 0', alias: 'a 0', note: '进入骨干区域 Area 0（多区域必连 Area 0）' },
          { view: '[R1-ospf-1-area-0]', cmd: 'network 192.168.10.0 0.0.0.255', alias: 'net 192.168.10.0 0.0.0.255', note: '【铁律】OSPF 必须用反掩码（255.255.255.255 - 正掩码）！', clozeAns: 'network 192.168.10.0 0.0.0.255', clozeHint: '用反掩码宣告 192.168.10.0/24' },
          { view: '[R1-ospf-1-area-1]', cmd: 'nssa', alias: 'nssa', note: '将非骨干区域配置为 NSSA（拒绝 4/5 类 LSA，允许本区引入 7 类 LSA）', clozeAns: 'nssa', clozeHint: '配置为次末节区域' },
          { view: '[R1-ospf-1-area-1]', cmd: 'abr-summary 172.16.0.0 255.255.252.0', alias: 'abr-s ...', note: '在 ABR 上对区域内路由做聚合（注意：汇总用正掩码！）' },
          { view: '[R1-ospf-1]', cmd: 'import-route static', alias: 'imp static', note: '在 OSPF 进程视图下引入静态路由（缺省为 Type 2 外部路由）' }
        ]
      },
      {
        title: '4. ACL 访问控制列表 & Easy-IP NAT 互联网出口',
        device: '出口网关路由器',
        examFreq: '下午必考 · ★★★★★',
        labId: 'lab-acl-nat',
        whyFail: '内网 192.168.x.x 是私网地址，运营商公网路由器直接丢弃！不配 nat outbound 2000，数据包出得去回不来；浮动备用路由若不调大 preference（>60），会和主路由等价负载分担而不是主备切换！',
        lines: [
          { view: '[GW]', cmd: 'acl 2000', alias: 'acl 2000', note: '创建基本 ACL（2000~2999 仅匹配源 IP；3000~3999 高级 ACL 匹配五元组）' },
          { view: '[GW-acl-2000]', cmd: 'rule 5 permit source 192.168.1.0 0.0.0.255', alias: 'ru 5 p s ...', note: '允许内网网段做 NAT（注意 ACL 同样使用反掩码！）', clozeAns: 'rule 5 permit source 192.168.1.0 0.0.0.255', clozeHint: 'ACL 2000 允许 192.168.1.0/24' },
          { view: '[GW]', cmd: 'interface GigabitEthernet 0/0/2', alias: 'int g0/0/2', note: '进入连接运营商公网的出口接口' },
          { view: '[GW-G0/0/2]', cmd: 'nat outbound 2000', alias: 'nat out 2000', note: 'Easy-IP：直接使用出接口公网 IP 对匹配 ACL 2000 的内网流量做源地址端口复用', clozeAns: 'nat outbound 2000', clozeHint: '出接口应用 Easy-IP NAT' },
          { view: '[GW]', cmd: 'ip route-static 0.0.0.0 0.0.0.0 202.100.1.1', alias: 'ip route-s 0.0.0.0 0 202.100.1.1', note: '配置指向电信公网网关的默认路由（主出口默认优先级 60）' },
          { view: '[GW]', cmd: 'ip route-static 0.0.0.0 0.0.0.0 211.90.1.1 preference 100', alias: 'ip route-s ... pre 100', note: '配置联通浮动备用路由（数值越大优先级越低，主断时自动切换）', clozeAns: 'preference 100', clozeHint: '设置备用路由优先级为 100' }
        ]
      },
      {
        title: '5. 园区高可用铁三角：Eth-Trunk + MSTP + VRRP Track',
        device: '双核心三层交换机',
        examFreq: '下午高频 · ★★★★★',
        labId: 'lab-dhcp-relay-vrrp-track',
        whyFail: '双核心拉两根线若不配 Eth-Trunk 或 STP 会瞬间引发二层广播风暴瘫痪全网；VRRP 若不配 Track 降权 30（120-30=90<100），上行光纤断了主网关仍霸占 Master，全网照样断网！',
        lines: [
          { view: '[Core]', cmd: 'interface Eth-Trunk 1', alias: 'int eth-t 1', note: '创建链路聚合逻辑接口 Eth-Trunk 1' },
          { view: '[Core-Eth-Trunk1]', cmd: 'mode lacp-static', alias: 'mode lacp', note: '配置为静态 LACP 聚合模式（支持链路状态自动检测与 M:N 备份）', clozeAns: 'mode lacp-static', clozeHint: '设为静态 LACP 模式' },
          { view: '[Core]', cmd: 'stp mode mstp', alias: 'stp m m', note: '将生成树模式设为 MSTP（多实例负载分担）' },
          { view: '[Core]', cmd: 'stp instance 1 root primary', alias: 'stp ins 1 r p', note: '指定本核心交换机为实例 1 的主根桥（优先级自动降为 0）', clozeAns: 'stp instance 1 root primary', clozeHint: '指定实例 1 主根桥' },
          { view: '[Core-Vlanif10]', cmd: 'vrrp vrid 10 virtual-ip 192.168.10.254', alias: 'vrrp v 10 v 192.168.10.254', note: '配置 VRRP 备份组 10 的虚拟网关地址' },
          { view: '[Core-Vlanif10]', cmd: 'vrrp vrid 10 priority 120', alias: 'vrrp v 10 p 120', note: '将主网关优先级调高为 120（默认 100，越大越优先）' },
          { view: '[Core-Vlanif10]', cmd: 'vrrp vrid 10 track interface G0/0/2 reduced 30', alias: 'vrrp ... track ...', note: '监控上行口 G0/0/2，故障时降权 30（120-30=90 < 100 触发无缝切主！）', clozeAns: 'reduced 30', clozeHint: '上行故障降权 30' }
        ]
      },
      {
        title: '6. 华为 USG6000 防火墙：安全域 + 安全策略 + NAT Server',
        device: '华为 USG6000E 防火墙',
        examFreq: '下午压轴 · ★★★★★',
        labId: 'lab-usg-firewall',
        whyFail: '防火墙默认一切流量拒绝（default deny）：接口不加安全域直接丢包；访问防火墙自身漏放行 Local 域或漏开 service-manage 必 Ping 不通；外网访问 DMZ 服务器不配 nat server 则无法映射到内网！',
        lines: [
          { view: '[USG]', cmd: 'firewall zone trust', alias: 'fw z t', note: '进入 Trust 内网安全区域（默认优先级 85）' },
          { view: '[USG-zone-trust]', cmd: 'add interface GigabitEthernet 1/0/1', alias: 'add int g1/0/1', note: '将内网接口加入 Trust 区域（接口未入域则丢弃一切流量！）', clozeAns: 'add interface GigabitEthernet 1/0/1', clozeHint: '将 G1/0/1 加入 Trust 域' },
          { view: '[USG]', cmd: 'security-policy', alias: 'sec-p', note: '进入全局安全策略视图' },
          { view: '[USG-policy-sec]', cmd: 'rule name Permit_Internet', alias: 'ru n Permit_Internet', note: '新建一条安全策略规则' },
          { view: '[USG-rule]', cmd: 'source-zone trust / destination-zone untrust', alias: 's-z / d-z', note: '指定源区域与目的区域（访问防火墙自身目的域为 local！）' },
          { view: '[USG-rule]', cmd: 'action permit', alias: 'act p', note: '显式放行流量（防火墙默认缺省策略为 deny）', clozeAns: 'action permit', clozeHint: '安全策略动作为允许' },
          { view: '[USG]', cmd: 'nat server Web protocol tcp global 202.100.1.10 80 inside 172.16.1.10 80', alias: 'nat ser ...', note: '公网端口映射：将公网 80 映射到 DMZ 内网服务器 172.16.1.10:80', clozeAns: 'nat server', clozeHint: '服务器端口映射关键字' }
        ]
      },
      {
        title: '7. WLAN 旁挂式 AC + Fit AP（CAPWAP 与业务模板）',
        device: '华为 AC6605 无线控制器',
        examFreq: '下午试题二高频 · ★★★★☆',
        labId: 'lab-wlan-capwap',
        whyFail: '不配 capwap source interface，AP 无法与 AC 建立 UDP 5246 控制隧道，AP 永远无法上线；直接转发模式下交换机接 AP 的端口若漏放行生业务 VLAN，手机连上 Wi-Fi 也拿不到 IP！',
        lines: [
          { view: '[AC]', cmd: 'capwap source interface vlanif 100', alias: 'capwap s i vlanif 100', note: '指定建立 CAPWAP 隧道（UDP 5246/5247）的 AC 源接口', clozeAns: 'capwap source interface vlanif 100', clozeHint: '指定 CAPWAP 源接口 Vlanif 100' },
          { view: '[AC]', cmd: 'wlan', alias: 'wlan', note: '进入无线业务配置总视图' },
          { view: '[AC-wlan]', cmd: 'security-profile name sec-office', alias: 'sec-p n sec-office', note: '创建安全模板（定义 Wi-Fi 认证加密方式）' },
          { view: '[AC-wlan-sec]', cmd: 'security wpa2 psk pass-phrase Admin@123 aes', alias: 'sec wpa2 ...', note: '配置 WPA2-PSK 预共享密钥 + AES 加密', clozeAns: 'security wpa2 psk pass-phrase Admin@123 aes', clozeHint: '配置 WPA2-PSK AES 加密' },
          { view: '[AC-wlan]', cmd: 'ssid-profile name ssid-office → ssid Office-WiFi', alias: 'ssid Office-WiFi', note: '创建 SSID 模板并指定广播的 Wi-Fi 名称' },
          { view: '[AC-wlan-vap]', cmd: 'forward-mode direct-forward', alias: 'for d', note: '配置为直接转发（本地转发，业务流量不绕行 AC）', clozeAns: 'forward-mode direct-forward', clozeHint: '配置直接转发模式' },
          { view: '[AC-wlan-vap]', cmd: 'service-vlan vlan-id 20', alias: 'ser v 20', note: '绑定无线用户的业务 VLAN 20' }
        ]
      },
      {
        title: '8. SSH (STelnet) 安全加固 & IPsec VPN 站点隧道',
        device: '网关路由器 / 核心交换机',
        examFreq: '网工+信安双轨必考 · ★★★★☆',
        labId: 'lab-ssh-aaa',
        whyFail: '不禁用明文 Telnet（TCP 23），管理员密码在网内抓包直接裸奔（等保必不通过）；IPsec VPN 漏在出接口挂载 ipsec policy 或两端 ACL 感兴趣流不镜像，隧道永远协商不起来！',
        lines: [
          { view: '[SW]', cmd: 'stelnet server enable', alias: 'stelnet s e', note: '全局开启华为 SSH（STelnet）服务端', clozeAns: 'stelnet server enable', clozeHint: '开启 STelnet 服务' },
          { view: '[SW-aaa]', cmd: 'local-user admin service-type ssh', alias: 'local-u ... ssh', note: '在 AAA 视图下授权账号允许通过 SSH 登录' },
          { view: '[SW-ui-vty0-4]', cmd: 'authentication-mode aaa', alias: 'auth aaa', note: 'VTY 虚拟终端启用 AAA 账号密码认证', clozeAns: 'authentication-mode aaa', clozeHint: 'VTY 认证模式设为 AAA' },
          { view: '[SW-ui-vty0-4]', cmd: 'protocol inbound ssh', alias: 'pro in ssh', note: '仅放行加密 SSH，彻底封堵明文 Telnet（TCP 23）', clozeAns: 'protocol inbound ssh', clozeHint: 'VTY 仅允许 SSH 接入' },
          { view: '[GW]', cmd: 'ipsec proposal p1 → esp encryption-algorithm aes-128', alias: 'ipsec pro p1', note: '创建 IPsec 安全提议，指定 ESP + AES-128 加密' },
          { view: '[GW-ike-peer]', cmd: 'ike peer peer1 → remote-address 202.100.2.2', alias: 'ike p peer1', note: '创建 IKE 对等体指向分部公网网关 IP' },
          { view: '[GW-G0/0/1]', cmd: 'ipsec policy map1', alias: 'ipsec pol map1', note: '在公网出接口挂载 IPsec 安全策略，正式触发隧道保护', clozeAns: 'ipsec policy map1', clozeHint: '出接口应用 IPsec 策略' }
        ]
      }
    ];

    const huaweiCliDisplayCmds = [
      { cmd: 'display current-configuration', alias: 'dis cur', scene: '查看当前生效的全部配置（排错第一步！）', focus: '检查漏配命令、反掩码写错、接口未放行 VLAN' },
      { cmd: 'display ip interface brief', alias: 'dis ip int b', scene: '一屏看全所有接口 IP 与物理/协议 UP/DOWN 状态', focus: 'Physical=DOWN 查网线/光模块；Protocol=DOWN 查封装/PPP/VLAN' },
      { cmd: 'display ip routing-table', alias: 'dis ip rou', scene: '查看三层路由表（Proto / Pre / Cost / NextHop）', focus: '查是否学到 OSPF/BGP 路由、默认路由指向及优先级' },
      { cmd: 'display ospf peer brief', alias: 'dis ospf p b', scene: '查看 OSPF 邻居状态机', focus: '确认状态是否达到 Full（卡 Init 查单向/ACL，卡 ExStart 查 MTU）' },
      { cmd: 'display vlan', alias: 'dis vlan', scene: '查看已创建的 VLAN 及每个端口的 Access/Trunk 归属', focus: '确认交换机互联 Trunk 口是否放行了目标业务 VLAN' },
      { cmd: 'display eth-trunk 1', alias: 'dis eth 1', scene: '查看链路聚合状态与成员口 Selected/Unselected', focus: '确认 LACP 协商成功且两端聚合模式一致' },
      { cmd: 'display stp brief', alias: 'dis stp b', scene: '查看生成树端口角色（ROOT/DESI/ALTE）与转发状态', focus: '排查二层环路或非预期端口被 Blocking' },
      { cmd: 'display vrrp brief', alias: 'dis vrrp b', scene: '查看 VRRP 主备状态（Master/Backup）与虚拟 IP', focus: '确认双机热备优先级与 Track 降权切换是否生效' },
      { cmd: 'display nat session all', alias: 'dis nat s a', scene: '查看实时 NAT 转换会话表', focus: '核对内网私网 IP 是否已成功转换为公网 IP 发出' },
      { cmd: 'display firewall session table', alias: 'dis fw s t', scene: '查看华为 USG 防火墙会话表', focus: '定位流量是否被安全策略放行以及命中了哪条 Zone 策略' },
      { cmd: 'display ap all', alias: 'dis ap a', scene: '查看 AC 下所有 Fit AP 的上线状态', focus: '确认 State 为 nor(normal)；若为 fault/idle 查 Option 43 与 CAPWAP' },
      { cmd: 'display ike sa / display ipsec sa', alias: 'dis ike sa', scene: '查看 IPsec VPN 阶段 1 与阶段 2 隧道协商状态', focus: '确认双方感兴趣流 ACL 镜像一致且加密/认证算法匹配' }
    ];

    function checkHuaweiCliCloze() {
      huaweiCliClozeChecked.value = true;
    }
    function resetHuaweiCliCloze() {
      Object.keys(huaweiCliClozeAnswers).forEach(k => delete huaweiCliClozeAnswers[k]);
      huaweiCliClozeChecked.value = false;
    }
    function isHuaweiCliBlankCorrect(tplIdx, lineIdx, expected) {
      const key = `${tplIdx}_${lineIdx}`;
      const userVal = String(huaweiCliClozeAnswers[key] || '').trim().toLowerCase().replace(/\s+/g, ' ');
      const expVal = String(expected || '').trim().toLowerCase().replace(/\s+/g, ' ');
      return userVal !== '' && userVal === expVal;
    }
    function jumpFromCliToLab(labId) {
      currentTab.value = 'lab';
      if (labId) {
        switchLab(labId);
      }
      scrollToTop();
    }

    function highlightHuaweiCli(raw) {
      if (!raw) return '';
      const s = String(raw).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      if (/^\s*#/.test(s)) return `<span class="cli-cmt">${s}</span>`;
      let prefix = '';
      let body = s;
      const pm = s.match(/^(\s*(?:\[[^\]\n]{1,48}\]|&lt;[^&\n]{1,48}&gt;)\s*)(.*)$/);
      if (pm) {
        prefix = `<span class="cli-prompt">${pm[1]}</span>`;
        body = pm[2];
      }
      const tokenRe = /(\b\d{1,3}(?:\.\d{1,3}){3}(?:\/\d{1,2})?\b)|(\b(?:permit|deny|enable|disable|primary|secondary|direct-forward|tunnel-forward|lacp-static|isakmp|cipher|aes-128|aes|wpa2|psk|ssh|aaa|nssa|stub)\b)|(\b(?:system-view|interface|vlan|batch|port|link-type|access|trunk|hybrid|default|allow-pass|ip|address|pool|mask|gateway-list|dns-list|excluded-ip-address|dot1q|termination|vid|arp|broadcast|ospf|router-id|area|network|abr-summary|import-route|acl|rule|source|destination|nat|outbound|server|route-static|preference|eth-trunk|mode|stp|instance|root|vrrp|vrid|virtual-ip|priority|track|reduced|firewall|zone|trust|untrust|dmz|local|security-policy|source-zone|destination-zone|action|capwap|wlan|security-profile|ssid-profile|vap-profile|service-vlan|stelnet|local-user|service-type|user-interface|vty|authentication-mode|protocol|inbound|ipsec|proposal|esp|ike|peer|remote-address|policy|display|undo|quit|return|dhcp|select|relay|server-ip)\b)/gi;
      body = body.replace(tokenRe, (m, ipTok, actTok, kwTok) => {
        if (ipTok) return `<span class="cli-ip">${ipTok}</span>`;
        if (actTok) return `<span class="cli-act">${actTok}</span>`;
        if (kwTok) return `<span class="cli-kw">${kwTok}</span>`;
        return m;
      });
      return prefix + body;
    }

    async function copyCliText(txt, label = '命令') {
      if (!txt) return;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(String(txt));
        } else {
          const ta = document.createElement('textarea');
          ta.value = String(txt);
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
        }
        showToast(`已复制${label}`, 'success', 1500);
      } catch (e) {
        showToast('复制失败，请手动选中复制', 'warning');
      }
    }

    function triggerImportStudyArchive() {
      const el = document.getElementById('importStudyArchiveInput');
      if (el) {
        el.value = '';
        el.click();
      }
    }

    async function handleImportStudyArchive(event) {
      const file = event && event.target && event.target.files && event.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        if (!data || typeof data !== 'object') throw new Error('无效的 JSON 档案格式');
        let restored = 0;
        if (Array.isArray(data.mastered_articles)) {
          masteredArticleIds.value = data.mastered_articles;
          writeScopedJson('rk_mastered_articles', data.mastered_articles);
          pushUserKVState('mastered_articles', data.mastered_articles, 300);
          restored++;
        }
        if (Array.isArray(data.mastered_formulas)) {
          masteredFormulaIds.value = data.mastered_formulas;
          writeScopedJson('rk_mastered_formulas', data.mastered_formulas);
          pushUserKVState('mastered_formulas', data.mastered_formulas, 300);
          restored++;
        }
        if (Array.isArray(data.vocab_book)) {
          vocabBook.value = data.vocab_book;
          writeScopedJson('rk_vocab_book', data.vocab_book);
          pushUserKVState('vocab_book', data.vocab_book, 300);
          restored++;
        }
        if (data.lab_progress && typeof data.lab_progress === 'object') {
          Object.assign(labCheckResults, data.lab_progress);
          writeScopedJson('rk_lab_progress_v1', labCheckResults);
          pushUserKVState('lab_progress', labCheckResults, 300);
          restored++;
        }
        if (data.exam_target_date && typeof data.exam_target_date === 'string') {
          examTargetDate.value = data.exam_target_date;
          localStorage.setItem(scopedKey('rk_exam_target_date'), data.exam_target_date);
          pushUserKVState('exam_target_date', data.exam_target_date, 300);
          restored++;
        }
        if (restored === 0) {
          showToast('档案中未检测到可恢复的学习进度字段', 'warning');
        } else {
          showToast(`成功恢复 ${restored} 项学习进度并同步至云端！`, 'success', 2800);
        }
      } catch (e) {
        showToast('导入学习档案失败：' + (e.message || e), 'error');
      }
    }

    // ================= 零基础上手引导：今日 15 分钟微任务 + 4 阶段路线图 + 以错带学一键直达 =================
    const showBeginnerRoadmap = ref(false);
    const todayDateStr = new Date().toISOString().slice(0, 10);
    const todayMicroFlowDone = ref(localStorage.getItem('rk_micro_flow_' + todayDateStr) === '1');
    const dailyFlowOffset = ref(parseInt(localStorage.getItem('rk_micro_offset_' + todayDateStr) || '0', 10) || 0);
    const activeMicroTopicDrill = ref(null);
    const dailyFlowRotation = [
      { k: 'ospf_fsm', shortLabel: 'OSPF 路由专题', label: 'OSPF 邻居状态机 + 卡死诊断', domain: '路由与交换技术', keywords: ['ospf', 'lsa', 'dr', 'bdr', '路由', 'area', 'hello'], cliTplIdx: 2, cliLabel: 'OSPF 动态路由与 NSSA 默写' },
      { k: 'fw_flow', shortLabel: '防火墙与策略专题', label: '华为防火墙转发与会话表决策', domain: '网络安全与防范', keywords: ['防火墙', 'usg', 'acl', 'nat', '会话', '安全策略', 'dmz'], cliTplIdx: 5, cliLabel: '华为 USG6000 防火墙策略默写' },
      { k: 'tls_flow', shortLabel: 'TLS 与密码安全专题', label: 'HTTPS / TLS 握手与数字签名', domain: '网络安全与防范', keywords: ['tls', 'https', 'ssl', '证书', '签名', '加密', 'ca', 'rsa', 'ipsec', 'ssh'], cliTplIdx: 7, cliLabel: 'SSH 安全加固与 IPsec VPN 默写' },
      { k: 'vlan', shortLabel: 'VLAN 与二层交换专题', label: 'VLAN 802.1Q 标签封装流转', domain: '局域网与城域网', keywords: ['vlan', '802.1q', 'trunk', 'access', 'stp', '交换', 'pvid'], cliTplIdx: 0, cliLabel: 'VLAN / Access / Trunk 干道默写' },
      { k: 'encap', shortLabel: 'OSI 与报文封装专题', label: 'OSI / TCP-IP 报文逐层封装', domain: '计算机网络基础', keywords: ['osi', 'tcp', 'udp', '封装', '报文', 'mtu', 'mss', '帧', '分层'], cliTplIdx: 1, cliLabel: '三层 Vlanif 与单臂路由默写' },
      { k: 'ipv6_slaac', shortLabel: 'IPv6 与邻居发现专题', label: 'IPv6 SLAAC 与 M/O 标志位决策', domain: '计算机网络基础', keywords: ['ipv6', 'slaac', 'ndp', 'icmpv6', '邻居发现', 'fe80', '隧道'], cliTplIdx: 3, cliLabel: 'ACL 与 Easy-IP NAT 出口默写' },
      { k: 'capwap_flow', shortLabel: 'WLAN 无线与 CAPWAP', label: 'WLAN Fit AP 上线 CAPWAP 隧道', domain: '局域网与城域网', keywords: ['wlan', 'capwap', '802.11', 'wifi', 'ap', '无线', 'ssid'], cliTplIdx: 6, cliLabel: 'WLAN AC + Fit AP 配置默写' }
    ];
    const todayMicroFlowPick = computed(() => {
      const dayNum = Math.floor(Date.now() / 86400000);
      const idx = (dayNum + (dailyFlowOffset.value || 0)) % dailyFlowRotation.length;
      return dailyFlowRotation[(idx + dailyFlowRotation.length) % dailyFlowRotation.length];
    });
    function switchTodayMicroTopic() {
      dailyFlowOffset.value = (dailyFlowOffset.value + 1) % dailyFlowRotation.length;
      try { localStorage.setItem('rk_micro_offset_' + todayDateStr, String(dailyFlowOffset.value)); } catch (e) {}
      showToast('已切换今日专题：' + todayMicroFlowPick.value.shortLabel, 'info', 2000);
    }
    const todayMicroSteps = computed(() => {
      const pick = todayMicroFlowPick.value;
      const answered = stats.today_answered || 0;
      return [
        {
          key: 'flow',
          title: '1. 看懂 1 个原理（3分钟）',
          desc: pick.label,
          done: todayMicroFlowDone.value,
          cta: '看流程图'
        },
        {
          key: 'quiz',
          title: '2. 趁热打铁 20 道打散题',
          desc: `${pick.shortLabel} · 今日已刷 ${answered} / 20 题` + (answered >= 10 && answered < 20 ? '（已达标，冲满星！）' : ''),
          done: answered >= 20,
          cta: '去刷 20 题'
        },
        {
          key: 'cli',
          title: '3. 同专题实操/默写（5分钟）',
          desc: dailyLabDone.value ? '今日实操已达成' : pick.cliLabel,
          done: !!(dailyLabDone.value || (dailyFlashcardCount.value || 0) >= 5),
          cta: '去练手'
        }
      ];
    });
    const todayMicroDoneCount = computed(() => todayMicroSteps.value.filter(s => s.done).length);

    function openVisualLabModel(modelKey) {
      todayMicroFlowDone.value = true;
      try { localStorage.setItem('rk_micro_flow_' + todayDateStr, '1'); } catch (e) {}
      activeNavDropdown.value = null;
      currentTab.value = 'visual-lab';
      visualLabGroup.value = 'all';
      if (modelKey) switchVisualLabTab(modelKey);
      try { if (document.activeElement) document.activeElement.blur(); } catch (e) {}
      scrollToTop();
    }

    function openHuaweiCliTemplate(tplIdx = 0, cloze = false) {
      activeNavDropdown.value = null;
      currentTab.value = 'huawei-cli';
      huaweiCliSubTab.value = 'templates';
      huaweiCliActiveIdx.value = Math.max(0, Math.min(huaweiCliTemplates.length - 1, tplIdx));
      huaweiCliClozeMode.value = !!cloze;
      huaweiCliClozeChecked.value = false;
      try { if (document.activeElement) document.activeElement.blur(); } catch (e) {}
      scrollToTop();
    }

    function fisherYatesShuffle(arr) {
      const copy = Array.isArray(arr) ? arr.slice() : [];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = copy[i];
        copy[i] = copy[j];
        copy[j] = tmp;
      }
      return copy;
    }
    function applyPracticeOrdering(list, mode = selectedOrder.value) {
      if (!Array.isArray(list) || list.length <= 1) return Array.isArray(list) ? list : [];
      if (mode === 'shuffle') {
        return fisherYatesShuffle(list);
      }
      if (mode === 'smart') {
        const wrong = [];
        const unseen = [];
        const mastered = [];
        for (const q of list) {
          const st = q && q.user_state;
          if (st && (st.wrong_count > 0 || st.last_correct === false)) wrong.push(q);
          else if (!st || !st.attempts) unseen.push(q);
          else mastered.push(q);
        }
        return [...fisherYatesShuffle(wrong), ...fisherYatesShuffle(unseen), ...fisherYatesShuffle(mastered)];
      }
      return list;
    }
    function reshufflePracticeQuestions() {
      if (!questions.value || questions.value.length <= 1) {
        showToast('当前题量不足，无需打散', 'info', 1800);
        return;
      }
      const mode = selectedOrder.value === 'smart' ? 'smart' : 'shuffle';
      if (selectedOrder.value !== 'shuffle' && selectedOrder.value !== 'smart') {
        selectedOrder.value = 'shuffle';
      }
      questions.value = applyPracticeOrdering(questions.value, mode);
      currentIndex.value = 0;
      resetQuestionState();
      showToast(mode === 'smart' ? `已智能混排 ${questions.value.length} 题（错题与未做题优先）` : `已随机打散当前 ${questions.value.length} 题！`, 'success', 2200);
    }
    function exitMicroTopicDrill() {
      activeMicroTopicDrill.value = null;
      loadQuestions();
    }
    async function startTodayTopicQuiz() {
      const pick = todayMicroFlowPick.value;
      const subject = activeExamTrack.value === 'security' ? '信息安全工程师' : '软考网络工程师';
      selectedSubject.value = subject;
      practiceMode.value = 'all';
      if (activeExamTrack.value !== 'security' && pick.domain) {
        selectedDomain.value = pick.domain;
      } else {
        selectedDomain.value = '';
      }
      selectedOrder.value = 'shuffle';
      currentTab.value = 'practice';
      scrollToTop();
      try {
        const p = new URLSearchParams();
        p.set('subject', subject);
        if (selectedDomain.value) p.set('domain', selectedDomain.value);
        p.set('limit', '500');
        p.set('page', '1');
        if (subject === '信息安全工程师') p.set('all', 'true');
        const res = await api(`/questions?${p.toString()}`);
        let pool = Array.isArray(res) ? res : [];
        if (pool.length < 20 && selectedDomain.value) {
          const pAll = new URLSearchParams({ subject, limit: '300', page: '1' });
          const allRes = await api(`/questions?${pAll.toString()}`);
          const seen = new Set(pool.map(q => q.id));
          for (const q of (Array.isArray(allRes) ? allRes : [])) {
            if (!seen.has(q.id)) { pool.push(q); seen.add(q.id); }
          }
        }
        const kws = (pick.keywords || []).map(k => String(k).toLowerCase());
        const matched = [];
        const rest = [];
        for (const q of pool) {
          const hay = ((q.title || '') + ' ' + (q.explanation || '') + ' ' + (q.domain || '')).toLowerCase();
          if (kws.some(kw => hay.includes(kw))) matched.push(q);
          else rest.push(q);
        }
        const orderedMatched = applyPracticeOrdering(matched, 'smart');
        const orderedRest = applyPracticeOrdering(rest, 'smart');
        const picked20 = fisherYatesShuffle([...orderedMatched, ...orderedRest].slice(0, 20));
        activeMicroTopicDrill.value = {
          label: pick.shortLabel,
          domain: selectedDomain.value || '综合专题',
          total: picked20.length,
          matched: Math.min(picked20.length, orderedMatched.length)
        };
        questions.value = picked20;
        currentIndex.value = 0;
        resetQuestionState();
        showToast(`已为你打散抽取 ${picked20.length} 道「${pick.shortLabel}」相关题（精准命中 ${Math.min(picked20.length, orderedMatched.length)} 题）`, 'success', 3200);
      } catch (e) {
        activeMicroTopicDrill.value = null;
        await loadQuestions();
      }
    }
    function startTodayMicroStep(stepKey) {
      const pick = todayMicroFlowPick.value;
      if (stepKey === 'flow') {
        openVisualLabModel(pick.k);
      } else if (stepKey === 'quiz') {
        startTodayTopicQuiz();
      } else {
        openHuaweiCliTemplate(typeof pick.cliTplIdx === 'number' ? pick.cliTplIdx : 0, true);
      }
    }

    function startNextTodayMicroStep() {
      const next = todayMicroSteps.value.find(s => !s.done) || todayMicroSteps.value[0];
      startTodayMicroStep(next.key);
    }

    const beginnerRoadmapStages = [
      {
        stage: '阶段 1 · 入门筑基',
        goal: '搞懂报文封装、二进制与 VLSM 子网划分',
        actions: [
          { label: '报文封装动画', fn: () => openVisualLabModel('encap') },
          { label: 'VLSM 切蛋糕', fn: () => openVisualLabModel('vlsm') },
          { label: '进制子网演练', fn: () => { currentTab.value = 'calc'; scrollToTop(); } }
        ]
      },
      {
        stage: '阶段 2 · 交换与路由核心',
        goal: '拿下 VLAN/Trunk、OSPF 反掩码、STP 与 VRRP',
        actions: [
          { label: 'OSPF 七状态机', fn: () => openVisualLabModel('ospf_fsm') },
          { label: 'VLAN/OSPF CLI 宝典', fn: () => openHuaweiCliTemplate(0, false) },
          { label: 'VRP 实操第 1 关', fn: () => jumpFromCliToLab('lab-vlan-trunk') }
        ]
      },
      {
        stage: '阶段 3 · 安全、防火墙与无线',
        goal: '吃透 USG 防火墙、HTTPS/IPsec 与 WLAN CAPWAP',
        actions: [
          { label: '防火墙决策图', fn: () => openVisualLabModel('fw_flow') },
          { label: 'TLS/IPsec 流程图', fn: () => openVisualLabModel('tls_flow') },
          { label: '防火墙 CLI 默写', fn: () => openHuaweiCliTemplate(5, true) }
        ]
      },
      {
        stage: '阶段 4 · 下午案例与全真冲刺',
        goal: '刷透 41 套下午真题并完成 240m 双科连考',
        actions: [
          { label: '下午案例真题', fn: () => { currentTab.value = 'case'; scrollToTop(); } },
          { label: '12 大排错命令', fn: () => { currentTab.value = 'huawei-cli'; huaweiCliSubTab.value = 'cheatsheet'; scrollToTop(); } },
          { label: '官方全真模考', fn: () => { currentTab.value = 'exam'; scrollToTop(); } }
        ]
      }
    ];

    function getQuestionLearningLinks(q) {
      if (!q) return [];
      const hay = `${q.domain || ''} ${q.title || ''} ${q.explanation || ''}`.toLowerCase();
      const links = [];
      if (/\bospf\b|\bdr\/bdr\b|\bexstart\b|\blsa\b|\bnssa\b/.test(hay)) {
        links.push({ label: '看 OSPF 七状态机图', icon: 'git-branch', action: () => openVisualLabModel('ospf_fsm') });
        links.push({ label: '练 OSPF 华为命令', icon: 'terminal', action: () => jumpFromCliToLab('lab-ospf-area') });
      } else if (/防火墙|\busg\b|安全域|\btrust\b|\buntrust\b|\bdmz\b|\bnat\s*server\b/.test(hay)) {
        links.push({ label: '看防火墙转发决策图', icon: 'shield', action: () => openVisualLabModel('fw_flow') });
        links.push({ label: '练 USG 防火墙 CLI', icon: 'code', action: () => openHuaweiCliTemplate(5, true) });
      } else if (/\bvlan\b|\btrunk\b|802\.1q|\baccess\b|\bhybrid\b|单臂/.test(hay)) {
        links.push({ label: '看 VLAN 802.1Q 动画', icon: 'film', action: () => openVisualLabModel('vlan') });
        links.push({ label: '练 VLAN/Trunk CLI', icon: 'terminal', action: () => jumpFromCliToLab('lab-vlan-trunk') });
      } else if (/\btcp\b|三次握手|四次挥手|滑动窗口|拥塞控制|慢开始/.test(hay)) {
        links.push({ label: '看 TCP 握手/拥塞图', icon: 'film', action: () => openVisualLabModel('tcp') });
      } else if (/\bhttps\b|\btls\b|\bssl\b|数字签名|数字证书|\bca\b|非对称/.test(hay)) {
        links.push({ label: '看 HTTPS/TLS 握手图', icon: 'lock', action: () => openVisualLabModel('tls_flow') });
      } else if (/\bipsec\b|\bike\b|\besp\b|\bah\b|\bvpn\b/.test(hay)) {
        links.push({ label: '看 IPsec 封装流程图', icon: 'shield-check', action: () => openVisualLabModel('ipsec_flow') });
        links.push({ label: '练 IPsec VPN 靶场', icon: 'terminal', action: () => jumpFromCliToLab('lab-ipsec-vpn') });
      } else if (/\bipv6\b|\bslaac\b|\bdad\b|\bndp\b|\bospfv3\b/.test(hay)) {
        links.push({ label: '看 IPv6 SLAAC 决策图', icon: 'globe', action: () => openVisualLabModel('ipv6_slaac') });
        links.push({ label: '练 IPv6/OSPFv3 靶场', icon: 'terminal', action: () => jumpFromCliToLab('lab-ipv6-ospfv3') });
      } else if (/\bwlan\b|\bcapwap\b|fit\s*ap|\bssid\b|802\.11|无线控制器/.test(hay)) {
        links.push({ label: '看 WLAN CAPWAP 图', icon: 'wifi', action: () => openVisualLabModel('capwap_flow') });
        links.push({ label: '练 WLAN AC 靶场', icon: 'terminal', action: () => jumpFromCliToLab('lab-wlan-capwap') });
      } else if (/\bbgp\b|as_path|local_pref|\bmed\b/.test(hay)) {
        links.push({ label: '看 BGP 选路 PK 擂台', icon: 'trophy', action: () => openVisualLabModel('bgp') });
        links.push({ label: '练 BGP 建邻靶场', icon: 'terminal', action: () => jumpFromCliToLab('lab-bgp-import') });
      } else if (/\bvrrp\b|\bmstp\b|\bstp\b|\brstp\b|生成树|eth-trunk|\blacp\b/.test(hay)) {
        links.push({ label: '看 STP/RSTP 选举树', icon: 'git-branch', action: () => openVisualLabModel('stp_tree') });
        links.push({ label: '练高可用 CLI 模板', icon: 'code', action: () => openHuaweiCliTemplate(4, true) });
      } else if (/\bnat\b|\bacl\b|\bpat\b|easy-ip/.test(hay)) {
        links.push({ label: '看 NAT/PAT 动画', icon: 'film', action: () => openVisualLabModel('nat') });
        links.push({ label: '练 ACL+NAT 靶场', icon: 'terminal', action: () => jumpFromCliToLab('lab-acl-nat') });
      } else if (/\bsdn\b|\bvxlan\b|\bopenflow\b|\bvtep\b/.test(hay)) {
        links.push({ label: '看 SDN/VxLAN 架构图', icon: 'cpu', action: () => openVisualLabModel('sdn_vxlan') });
      } else if (/分片|\bmtu\b|片偏移/.test(hay)) {
        links.push({ label: '看 IPv4 分片流程图', icon: 'layers', action: () => openVisualLabModel('ipv4_frag') });
      } else if (/\barp\b|代理\s*arp|默认网关/.test(hay)) {
        links.push({ label: '看 ARP 转发决策树', icon: 'navigation', action: () => openVisualLabModel('arp_route') });
      } else if (/\bdhcp\b|\bdora\b|中继/.test(hay)) {
        links.push({ label: '看 DHCP 四步曲动画', icon: 'film', action: () => openVisualLabModel('dhcp') });
      } else if (/\bdns\b|递归|迭代/.test(hay)) {
        links.push({ label: '看 DNS 解析流程图', icon: 'film', action: () => openVisualLabModel('dns') });
      } else if (/子网|\bvlsm\b|\bcidr\b|掩码|汇总/.test(hay)) {
        links.push({ label: '看 VLSM 切蛋糕图', icon: 'film', action: () => openVisualLabModel('vlsm') });
        links.push({ label: '去进制子网演练场', icon: 'calculator', action: () => { currentTab.value = 'calc'; scrollToTop(); } });
      }
      return links.slice(0, 3);
    }
    const waveBits = ref('01101001');
    const waveSvgPaths = computed(() => {
      const clean = (waveBits.value || '01101001').replace(/[^01]/g, '').slice(0, 10) || '0';
      const bits = clean.split('');
      let nrz = '', man = '', diff = '';
      let diffLevel = 1; // 1 = high(122), 0 = low(156)
      bits.forEach((b, i) => {
        const x0 = 80 + i * 48, xm = x0 + 24, x1 = x0 + 48;
        const yH = 26, yL = 54;
        const yN = b === '1' ? yH : yL;
        nrz += (i === 0 ? `M ${x0} ${yN} L ${x1} ${yN}` : ` L ${x0} ${yN} L ${x1} ${yN}`);

        const mY1 = b === '0' ? 76 : 104, mY2 = b === '0' ? 104 : 76;
        man += (i === 0 ? `M ${x0} ${mY1} L ${xm} ${mY1} L ${xm} ${mY2} L ${x1} ${mY2}` : ` L ${x0} ${mY1} L ${xm} ${mY1} L ${xm} ${mY2} L ${x1} ${mY2}`);

        if (b === '0') diffLevel = 1 - diffLevel;
        const dY1 = diffLevel ? 124 : 154, dY2 = diffLevel ? 154 : 124;
        diff += (i === 0 ? `M ${x0} ${dY1} L ${xm} ${dY1} L ${xm} ${dY2} L ${x1} ${dY2}` : ` L ${x0} ${dY1} L ${xm} ${dY1} L ${xm} ${dY2} L ${x1} ${dY2}`);
        diffLevel = 1 - diffLevel;
      });
      return { bits, len: bits.length, nrz, man, diff };
    });

    function ipv4ToUint32(ipStr) {
      const parts = String(ipStr || '').trim().split('.').map(Number);
      if (parts.length !== 4 || parts.some(n => isNaN(n) || n < 0 || n > 255)) return 0;
      return ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
    }
    function uint32ToBin32(u) {
      const s = (u >>> 0).toString(2).padStart(32, '0');
      return s.slice(0, 8) + '.' + s.slice(8, 16) + '.' + s.slice(16, 24) + '.' + s.slice(24, 32);
    }
    const lpmTargetIp = ref('192.168.1.200');
    const lpmStep = ref(0);
    const lpmTargetBin = computed(() => uint32ToBin32(ipv4ToUint32(lpmTargetIp.value)));
    const lpmRows = computed(() => {
      const ipU = ipv4ToUint32(lpmTargetIp.value);
      const table = [
        { net: '192.168.1.0/24', ip: '192.168.1.0', prefix: 24, nextHop: 'G0/0/1 (172.16.1.1)' },
        { net: '192.168.1.128/25', ip: '192.168.1.128', prefix: 25, nextHop: 'G0/0/2 (172.16.2.1)' },
        { net: '192.168.1.192/26', ip: '192.168.1.192', prefix: 26, nextHop: 'G0/0/3 (172.16.3.1)' },
        { net: '10.1.0.0/16', ip: '10.1.0.0', prefix: 16, nextHop: 'G0/0/4 (172.16.4.1)' },
        { net: '10.1.2.0/24', ip: '10.1.2.0', prefix: 24, nextHop: 'G0/0/5 (172.16.5.1)' },
        { net: '0.0.0.0/0 (默认路由)', ip: '0.0.0.0', prefix: 0, nextHop: 'G0/0/0 (ISP 出口)' }
      ];
      const matchedRows = table.map(r => {
        const mask = r.prefix === 0 ? 0 : ((0xFFFFFFFF << (32 - r.prefix)) >>> 0);
        const netU = ipv4ToUint32(r.ip);
        const matched = ((ipU & mask) >>> 0) === ((netU & mask) >>> 0);
        const binRaw = (netU >>> 0).toString(2).padStart(32, '0');
        return {
          ...r,
          matched,
          isBest: false,
          netBinPrefix: binRaw.slice(0, r.prefix).replace(/(.{8})(?=.)/g, '$1.'),
          netBinRest: binRaw.slice(r.prefix)
        };
      });
      let bestPrefix = -1, bestIdx = -1;
      matchedRows.forEach((r, idx) => {
        if (r.matched && r.prefix > bestPrefix) { bestPrefix = r.prefix; bestIdx = idx; }
      });
      if (bestIdx >= 0) matchedRows[bestIdx].isBest = true;
      return matchedRows;
    });
    function runLpmStep() {
      lpmStep.value = lpmStep.value >= lpmRows.value.length ? 1 : lpmStep.value + 1;
    }

    // CRC 模2除法（支持竖式对齐步进） & 海明码 (7,4)
    const crcData = ref('101101');
    const crcPoly = ref('1101');
    const crcStep = ref(0);
    const crcResult = computed(() => {
      const data = (crcData.value || '101101').replace(/[^01]/g, '') || '101101';
      const rawPoly = (crcPoly.value || '1101').replace(/[^01]/g, '');
      const polyFallback = rawPoly.length < 2 || rawPoly[0] !== '1';
      const poly = polyFallback ? '1101' : rawPoly;
      const padZeros = poly.length - 1;
      const dividend = data + '0'.repeat(padZeros);
      const arr = dividend.split('').map(Number);
      const pArr = poly.split('').map(Number);
      const steps = [];
      for (let i = 0; i <= arr.length - pArr.length; i++) {
        const beforeSlice = arr.slice(i, i + pArr.length).join('');
        const didXor = arr[i] === 1;
        const divisorStr = didXor ? poly : '0'.repeat(pArr.length);
        if (didXor) {
          for (let j = 0; j < pArr.length; j++) arr[i + j] = arr[i + j] ^ pArr[j];
        }
        const afterSlice = arr.slice(i + 1, i + 1 + pArr.length).join('') || '0';
        steps.push({
          idx: i + 1,
          offset: i,
          didXor,
          beforeSlice,
          divisorStr,
          afterSlice,
          fullRow: ' '.repeat(i) + beforeSlice,
          fullDiv: ' '.repeat(i) + divisorStr,
          fullRes: ' '.repeat(i + 1) + afterSlice,
          text: didXor
            ? `第${i + 1}位为1 → 异或 ${poly} → 余串: ${afterSlice}`
            : `第${i + 1}位为0 → 异或 ${'0'.repeat(pArr.length)}（直接右移）`
        });
      }
      const fcs = arr.slice(arr.length - padZeros).join('');
      return { padZeros, dividend, poly, polyFallback, steps, fcs, transmitted: data + fcs };
    });

    const hammingFlipBit = ref(0);
    const hammingBase = [1, 0, 1, 1, 0, 1, 0]; // 7位海明码 (P1=1, P2=0, D1=1, P4=1, D2=0, D3=1, D4=0) 满足偶校验
    const hammingDisplayBits = computed(() => {
      const labels = ['P1(1)', 'P2(2)', 'D1(3)', 'P4(4)', 'D2(5)', 'D3(6)', 'D4(7)'];
      return hammingBase.map((v, idx) => ({
        label: labels[idx],
        isParity: idx === 0 || idx === 1 || idx === 3,
        val: hammingFlipBit.value === idx + 1 ? 1 - v : v
      }));
    });
    const hammingSyndrome = computed(() => {
      const b = hammingDisplayBits.value.map(x => x.val);
      const s1 = b[0] ^ b[2] ^ b[4] ^ b[6];
      const s2 = b[1] ^ b[2] ^ b[5] ^ b[6];
      const s4 = b[3] ^ b[4] ^ b[5] ^ b[6];
      return { s1, s2, s4, errPos: s4 * 4 + s2 * 2 + s1 };
    });

    // STP & OSPF（支持自定义优先级重新选举根桥与阻塞端口）
    const stpStep = ref(0);
    const stpPrios = reactive({ sw1: 4096, sw2: 32768, sw3: 32768 });
    const stpComputed = computed(() => {
      const nodes = [
        { id: 'SW1', prio: Number(stpPrios.sw1), mac: 1, label: `${stpPrios.sw1}.0001` },
        { id: 'SW2', prio: Number(stpPrios.sw2), mac: 2, label: `${stpPrios.sw2}.0002` },
        { id: 'SW3', prio: Number(stpPrios.sw3), mac: 3, label: `${stpPrios.sw3}.0003` }
      ];
      const sorted = [...nodes].sort((a, b) => a.prio !== b.prio ? a.prio - b.prio : a.mac - b.mac);
      const root = sorted[0].id;
      // 非根桥两台之间：BID 较小者为 DP，较大者为 BLK
      const nonRoots = sorted.slice(1);
      const blkNode = nonRoots[1].id;
      const dpNonRoot = nonRoots[0].id;
      const desc = [
        '初始状态：三台交换机组成环形拓扑，若不阻塞端口将产生广播风暴与 MAC 表震荡。',
        `第1步 选根桥 (Root Bridge)：比较 Bridge ID (优先级+MAC)，${root} (${sorted[0].label}) 最小，当选根桥，其所有端口均为指定端口 (DP)。`,
        `第2步 选根端口 (RP)：非根桥 ${dpNonRoot} 与 ${blkNode} 直连根桥 ${root} 的端口到根桥开销最小，当选 RP。`,
        `第3步 阻塞防环 (BLK)：${dpNonRoot} 与 ${blkNode} 之间的链路上，${blkNode} 的 BID(${nonRoots[1].label}) 更大，因此 ${blkNode} 侧端口被阻塞 (BLK)！`
      ];
      return { nodes, root, blkNode, dpNonRoot, desc };
    });
    const ospfStep = ref(0);
    const ospfStates = [
      { name: 'Down', cn: '初始关闭', desc: '尚未收到邻居的任何 Hello 报文。' },
      { name: 'Init', cn: '初始化', desc: '收到对方 Hello 报文，但其中尚不包含自己的 Router-ID。' },
      { name: '2-Way', cn: '双向通信', desc: '双方在 Hello 中都看到了对方的 Router-ID（建立邻居关系，在此阶段选举 DR/BDR！）。' },
      { name: 'ExStart', cn: '准启动', desc: '发送空的 DD 报文选举主从（Router-ID 大者为 Master）并确定 DD 序列号。' },
      { name: 'Exchange', cn: '交换摘要', desc: '互相交换包含 LSA 头部摘要的 DD（数据库描述）报文。' },
      { name: 'Loading', cn: '加载更新', desc: '发送 LSR 请求缺少的 LSA，对方回复 LSU，收到后发送 LSAck 确认。' },
      { name: 'Full', cn: '完全邻接', desc: '双方 LSDB（链路状态数据库）完全同步，开始用 SPF 算法计算路由表！' }
    ];

    // VLAN 802.1Q / NAT-PAT / CSMA-CD / 随堂小挑战
    const vlanStep = ref(0);
    const natStep = ref(0);
    const csmacdStep = ref(0);
    const csmacdRetry = ref(2);
    // VLSM 切蛋糕 / TCP 拥塞控制 / DHCP / DNS
    const vlsmHostsInput = ref('60, 28, 12, 2');
    const vlsmSlices = computed(() => {
      const colors = ['#38bdf8', '#34d399', '#fbbf24', '#a78bfa', '#f472b6', '#fb923c'];
      const needs = String(vlsmHostsInput.value || '60, 28, 12, 2')
        .split(/[,，\s]+/).map(n => parseInt(n, 10)).filter(n => !isNaN(n) && n > 0).slice(0, 6);
      const sorted = [...needs].sort((a, b) => b - a);
      let cursor = 0;
      const items = [];
      sorted.forEach((need, idx) => {
        let h = 2;
        while (Math.pow(2, h) - 2 < need && h < 8) h++;
        const block = Math.pow(2, h);
        const prefix = 32 - h;
        items.push({ need, block, prefix, start: cursor, end: cursor + block - 1, color: colors[idx % colors.length] });
        cursor += block;
      });
      return { items, used: cursor, overflow: cursor > 256 };
    });

    const congHistory = ref([{ cwnd: 1, ev: 'ok' }, { cwnd: 2, ev: 'ok' }, { cwnd: 4, ev: 'ok' }]);
    const congCwnd = ref(4);
    const congSsthresh = ref(8);
    const congLog = ref('当前处于慢开始阶段（cwnd=4 < ssthresh=8），每轮成功确认后 cwnd 指数翻倍（×2）！');
    function congReset() {
      congCwnd.value = 1;
      congSsthresh.value = 8;
      congHistory.value = [{ cwnd: 1, ev: 'ok' }];
      congLog.value = '已重置：cwnd=1，ssthresh=8，从慢开始起跑！';
    }
    function congNextRound(ev) {
      if (congHistory.value.length >= 16) congHistory.value = congHistory.value.slice(-10);
      if (ev === 'timeout') {
        congSsthresh.value = Math.max(2, Math.floor(congCwnd.value / 2));
        congCwnd.value = 1;
        congLog.value = `[超时] 新 ssthresh = 原 cwnd÷2 = ${congSsthresh}，且 cwnd 强制归 1 重新慢开始。`;
      } else if (ev === 'dup3') {
        congSsthresh.value = Math.max(2, Math.floor(congCwnd.value / 2));
        congCwnd.value = congSsthresh.value;
        congLog.value = `[快重传/快恢复] 收到 3 次重复 ACK，新 ssthresh = ${congSsthresh}，cwnd 降到 ${congCwnd.value} 并线性 +1。`;
      } else {
        if (congCwnd.value < congSsthresh.value) {
          congCwnd.value = Math.min(18, congCwnd.value * 2);
          if (congCwnd.value > congSsthresh.value && congHistory.value[congHistory.value.length - 1].cwnd < congSsthresh.value) {
            congCwnd.value = congSsthresh.value;
          }
          congLog.value = `[慢开始] cwnd 翻倍至 ${congCwnd.value}${congCwnd.value >= congSsthresh.value ? '（已达 ssthresh，下轮进入拥塞避免线性 +1）' : ''}`;
        } else {
          congCwnd.value = Math.min(18, congCwnd.value + 1);
          congLog.value = `[拥塞避免] cwnd 线性增长 +1 → ${congCwnd.value}。`;
        }
      }
      congHistory.value = [...congHistory.value, { cwnd: congCwnd.value, ev }];
    }
    const congSvgPoints = computed(() => {
      const dots = congHistory.value.map((item, idx) => ({
        x: 50 + idx * 32,
        y: 150 - Math.min(18, item.cwnd) * 7,
        cwnd: item.cwnd,
        ev: item.ev
      }));
      return { dots, line: dots.map(d => `${d.x},${d.y}`).join(' ') };
    });

    const dhcpStep = ref(0);
    const dhcpRelayMode = ref(false);
    const dnsStep = ref(0);

    // BGP 选路 PK 擂台
    const bgpA = reactive({ prefVal: 0, localPref: 100, localOrig: false, asLen: 3, origin: 'i', med: 50, isEbgp: true });
    const bgpB = reactive({ prefVal: 0, localPref: 100, localOrig: false, asLen: 2, origin: 'i', med: 100, isEbgp: true });
    const bgpStep = ref(7);
    const bgpPkResult = computed(() => {
      const rules = [
        { name: '首选值 PrefVal(大优)', valA: bgpA.prefVal, valB: bgpB.prefVal, cmp: () => bgpA.prefVal === bgpB.prefVal ? 0 : (bgpA.prefVal > bgpB.prefVal ? 1 : 2), reason: 'PrefVal 数值更大' },
        { name: '本地优先级 Local_Pref(大优)', valA: bgpA.localPref, valB: bgpB.localPref, cmp: () => bgpA.localPref === bgpB.localPref ? 0 : (bgpA.localPref > bgpB.localPref ? 1 : 2), reason: 'Local_Pref 数值更大' },
        { name: '本地始发(是>否)', valA: bgpA.localOrig ? '是' : '否', valB: bgpB.localOrig ? '是' : '否', cmp: () => bgpA.localOrig === bgpB.localOrig ? 0 : (bgpA.localOrig ? 1 : 2), reason: '本地始发路由更优' },
        { name: 'AS_Path 长度(短优)', valA: bgpA.asLen, valB: bgpB.asLen, cmp: () => bgpA.asLen === bgpB.asLen ? 0 : (bgpA.asLen < bgpB.asLen ? 1 : 2), reason: '经过的 AS 跳数更短' },
        { name: 'Origin 起源(i>e>?)', valA: bgpA.origin, valB: bgpB.origin, cmp: () => { const rk = { i: 3, e: 2, '?': 1 }; return rk[bgpA.origin] === rk[bgpB.origin] ? 0 : (rk[bgpA.origin] > rk[bgpB.origin] ? 1 : 2); }, reason: 'i > e > ?' },
        { name: 'MED 度量值(小优)', valA: bgpA.med, valB: bgpB.med, cmp: () => bgpA.med === bgpB.med ? 0 : (bgpA.med < bgpB.med ? 1 : 2), reason: 'MED 开销更小' },
        { name: 'EBGP > IBGP', valA: bgpA.isEbgp ? 'EBGP' : 'IBGP', valB: bgpB.isEbgp ? 'EBGP' : 'IBGP', cmp: () => bgpA.isEbgp === bgpB.isEbgp ? 0 : (bgpA.isEbgp ? 1 : 2), reason: '外部 EBGP 优于内部 IBGP' }
      ];
      let decidedAt = -1;
      const rows = rules.map((r, idx) => {
        if (decidedAt !== -1) return { ...r, winner: '' };
        const res = r.cmp();
        if (res !== 0) decidedAt = idx;
        return { ...r, winner: res === 1 ? 'A' : (res === 2 ? 'B' : '') };
      });
      return { rows, decidedAt };
    });
    function bgpRandom() {
      bgpA.prefVal = 0; bgpB.prefVal = 0;
      bgpA.localPref = [100, 150, 200][Math.floor(Math.random() * 3)];
      bgpB.localPref = [100, 150, 200][Math.floor(Math.random() * 3)];
      bgpA.asLen = 1 + Math.floor(Math.random() * 4);
      bgpB.asLen = 1 + Math.floor(Math.random() * 4);
      bgpA.med = [20, 50, 100][Math.floor(Math.random() * 3)];
      bgpB.med = [20, 50, 100][Math.floor(Math.random() * 3)];
      bgpStep.value = 1;
    }
    const visualQuizStreak = ref(0);
    const visualQuiz = ref(null);
    function startVisualQuiz(kind) {
      if (kind === 'lpm') {
        const pool = [
          { ip: '192.168.1.210', ans: '192.168.1.192/26', tip: '192.168.1.210 同时命中 /24、/25、/26，前缀 /26 最长！' },
          { ip: '192.168.1.140', ans: '192.168.1.128/25', tip: '140 在 128~191 之间，命中 /24 和 /25，选更长的 /25！' },
          { ip: '192.168.1.66', ans: '192.168.1.0/24', tip: '66 小于 128，不命中 /25 和 /26，仅命中 /24 和默认路由，选 /24！' },
          { ip: '10.1.9.10', ans: '10.1.0.0/16', tip: '10.1.9.10 命中 /16（但不命中 10.1.2.0/24），选 /16！' }
        ];
        const pick = pool[Math.floor(Math.random() * pool.length)];
        lpmTargetIp.value = pick.ip;
        lpmStep.value = 0;
        visualQuiz.value = { kind: 'lpm', prompt: `目的 IP 为 ${pick.ip} 时，路由器最终选哪条路由？（请点击下方对应路由行或按钮作答）`, options: ['192.168.1.0/24', '192.168.1.128/25', '192.168.1.192/26', '10.1.0.0/16'], answer: pick.ans, tip: pick.tip, picked: '', ok: null };
      } else if (kind === 'forward') {
        const pool = [
          { prompt: '数据包从 PC1 经过路由器 R1 转发到 PC2 后，哪个字段发生了改变？', options: ['源 IP 和目的 IP', '源 MAC 和目的 MAC', 'TCP 源端口号', '应用层载荷'], answer: '源 MAC 和目的 MAC', tip: '跨网段转发口诀：MAC 逐跳重封（会变），IP 全程不变（无 NAT 时）！' },
          { prompt: 'R1 转发数据包时，对三层 IP 头部中的 TTL 字段会做什么操作？', options: ['TTL 加 1', 'TTL 清零', 'TTL 减 1', 'TTL 不变'], answer: 'TTL 减 1', tip: '每经过一个三层路由器 TTL 减 1，防止路由环路导致数据包无限转发。' },
          { prompt: 'PC1 要跨网段发包给 PC2，第一步发 ARP 广播询问的是谁的 MAC？', options: ['PC2 的 MAC', '默认网关 R1 的 MAC', 'DNS 服务器的 MAC', '交换机的 MAC'], answer: '默认网关 R1 的 MAC', tip: '跨网段时主机先把帧发给默认网关，ARP 广播不能穿过路由器。' }
        ];
        const pick = pool[Math.floor(Math.random() * pool.length)];
        visualQuiz.value = { kind: 'forward', ...pick, picked: '', ok: null };
      } else if (kind === 'routing') {
        const pool = [
          { prompt: 'SW1(4096.0001)、SW2(32768.0002)、SW3(32768.0003) 组成环形拓扑，哪台当选根桥？', options: ['SW1', 'SW2', 'SW3'], answer: 'SW1', tip: 'STP 选根桥比较 Bridge ID（优先级+MAC），数值越小越优先，4096 最小！' },
          { prompt: '上述拓扑中，SW2 与 SW3 之间的链路，哪台交换机的端口会被阻塞 (BLK)？', options: ['SW1', 'SW2', 'SW3'], answer: 'SW3', tip: 'SW2 与 SW3 到根桥开销相同，再比 BID，SW3(0003) 较大，因此 SW3 端口被阻塞。' }
        ];
        const pick = pool[Math.floor(Math.random() * pool.length)];
        visualQuiz.value = { kind: 'routing', ...pick, picked: '', ok: null };
      }
    }
    function answerVisualQuiz(opt) {
      if (!visualQuiz.value || visualQuiz.value.picked) return;
      visualQuiz.value.picked = opt;
      const ok = opt === visualQuiz.value.answer;
      visualQuiz.value.ok = ok;
      if (ok) { visualQuizStreak.value++; playMechanicalClick('correct'); }
      else { visualQuizStreak.value = 0; playMechanicalClick('wrong'); }
    }

    const secDeployPicks = reactive({ border: '', web: '', mirror: '', ops: '' });
    const secDeployResult = ref(null);
    function checkSecDeploy() {
      const ok = secDeployPicks.border === 'fw' && secDeployPicks.web === 'waf' && secDeployPicks.mirror === 'ids' && secDeployPicks.ops === 'bastion';
      if (ok) {
        secDeployResult.value = { ok: true, msg: '全部部署正确！防火墙串联边界、WAF护Web、IDS旁路镜像、堡垒机做4A审计。' };
        playMechanicalClick('correct');
      } else {
        secDeployResult.value = { ok: false, msg: '还有设备位置不对（提示：IDS 旁路镜像、WAF 护 Web、堡垒机管运维）。' };
        playMechanicalClick('wrong');
      }
    }

    const t568bWires = [
      { name: '蓝', hex: '#2563eb', darkText: false },
      { name: '白橙', hex: '#fed7aa', darkText: true },
      { name: '绿', hex: '#16a34a', darkText: false },
      { name: '白棕', hex: '#d6d3d1', darkText: true },
      { name: '橙', hex: '#f97316', darkText: false },
      { name: '白蓝', hex: '#bfdbfe', darkText: true },
      { name: '棕', hex: '#78350f', darkText: false },
      { name: '白绿', hex: '#bbf7d0', darkText: true }
    ];
    const t568bExpected = ['白橙', '橙', '白绿', '蓝', '白蓝', '绿', '白棕', '棕'];
    const t568bOrder = ref([]);
    const t568bResult = ref(null);
    function pickWire(w) {
      if (t568bOrder.value.length >= 8) return;
      t568bOrder.value = [...t568bOrder.value, w];
      if (t568bOrder.value.length === 8) {
        const ok = t568bOrder.value.every((item, idx) => item.name === t568bExpected[idx]);
        t568bResult.value = ok
          ? { ok: true, msg: '完美压线！T568B 标准线序：白橙、橙、白绿、蓝、白蓝、绿、白棕、棕。' }
          : { ok: false, msg: '线序有误！记住口诀：白橙、橙、白绿、蓝、白蓝、绿、白棕、棕。' };
        playMechanicalClick(ok ? 'correct' : 'wrong');
      }
    }
    function resetT568b() {
      t568bOrder.value = [];
      t568bResult.value = null;
    }
    function scrollToTop() {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    const isMobileFilterExpanded = ref(false);
    const showPracticePrefs = ref(false);
    const showStickyCaseStem = ref(false);
    const isCheatTipReciteMode = ref(false);
    const revealedCheatTipIds = ref({});
    function toggleCheatTipReveal(id) {
      revealedCheatTipIds.value = { ...revealedCheatTipIds.value, [id]: !revealedCheatTipIds.value[id] };
    }
    // 分栏宽度自由拖拽（知识库、下午案例、VRP实操、刷题右侧答题卡）
    const SPLIT_DEFAULT = { kbLeft: 300, kbRight: 230, caseLeft: 320, labLeft: 440, practiceSheet: 280 };
    const kbLeftWidth = ref(SPLIT_DEFAULT.kbLeft);
    const kbRightWidth = ref(SPLIT_DEFAULT.kbRight);
    const caseLeftWidth = ref(SPLIT_DEFAULT.caseLeft);
    const labLeftWidth = ref(SPLIT_DEFAULT.labLeft);
    const practiceSheetWidth = ref(SPLIT_DEFAULT.practiceSheet);
    function loadSplitWidths() {
      const saved = readScopedJson('rk_split_widths_v1', {});
      kbLeftWidth.value = Number(saved?.kbLeft) || SPLIT_DEFAULT.kbLeft;
      kbRightWidth.value = Number(saved?.kbRight) || SPLIT_DEFAULT.kbRight;
      caseLeftWidth.value = Number(saved?.caseLeft) || SPLIT_DEFAULT.caseLeft;
      labLeftWidth.value = Number(saved?.labLeft) || SPLIT_DEFAULT.labLeft;
      practiceSheetWidth.value = Number(saved?.practiceSheet) || SPLIT_DEFAULT.practiceSheet;
    }
    loadSplitWidths();
    function saveSplitWidths() {
      const now = Date.now();
      const payload = {
        kbLeft: kbLeftWidth.value,
        kbRight: kbRightWidth.value,
        caseLeft: caseLeftWidth.value,
        labLeft: labLeftWidth.value,
        practiceSheet: practiceSheetWidth.value,
        updatedAt: now
      };
      writeScopedJson('rk_split_widths_v1', payload);
      setLocalKVTimestamp('split_widths', now);
      pushUserKVState(deviceKVKey('split_widths'), payload, 500);
    }
    function resetSplitWidth(which) {
      if (which === 'kbLeft') kbLeftWidth.value = SPLIT_DEFAULT.kbLeft;
      if (which === 'kbRight') kbRightWidth.value = SPLIT_DEFAULT.kbRight;
      if (which === 'caseLeft') caseLeftWidth.value = SPLIT_DEFAULT.caseLeft;
      if (which === 'labLeft') labLeftWidth.value = SPLIT_DEFAULT.labLeft;
      if (which === 'practiceSheet') practiceSheetWidth.value = SPLIT_DEFAULT.practiceSheet;
      saveSplitWidths();
    }
    function startSplitResize(which, ev) {
      if (ev.button && ev.button !== 0 && ev.pointerType === 'mouse') return;
      ev.preventDefault();
      const startX = ev.clientX;
      const targetMap = {
        kbLeft: kbLeftWidth,
        kbRight: kbRightWidth,
        caseLeft: caseLeftWidth,
        labLeft: labLeftWidth,
        practiceSheet: practiceSheetWidth
      };
      const targetRef = targetMap[which] || caseLeftWidth;
      const startW = targetRef.value;
      const sign = (which === 'kbRight' || which === 'practiceSheet') ? -1 : 1;
      const minW = which === 'kbRight' ? 190 : (which === 'labLeft' ? 300 : 220);
      const maxW = which === 'kbRight' ? 420 : (which === 'labLeft' ? 660 : (which === 'practiceSheet' ? 440 : 520));
      document.body.style.userSelect = 'none';
      document.body.style.cursor = 'col-resize';
      try { ev.currentTarget?.setPointerCapture?.(ev.pointerId); } catch (_) {}
      const onMove = (mEv) => {
        targetRef.value = Math.max(minW, Math.min(maxW, Math.round(startW + sign * (mEv.clientX - startX))));
      };
      const onUp = () => {
        document.body.style.userSelect = '';
        document.body.style.cursor = '';
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        saveSplitWidths();
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    }
    const autoNextOnCorrect = ref(localStorage.getItem('rk_auto_next') === 'true');
    watch(autoNextOnCorrect, (val) => {
      localStorage.setItem('rk_auto_next', val ? 'true' : 'false');
      pushUiPrefsToCloud();
    });
    const kbFontSize = ref(localStorage.getItem('rk_kb_font') || 'base');
    function applyGlobalFontScale(sz) {
      if (typeof document === 'undefined' || !document.documentElement) return;
      const cl = document.documentElement.classList;
      cl.remove('rk-scale-sm', 'rk-scale-base', 'rk-scale-lg');
      const valid = (sz === 'sm' || sz === 'lg') ? sz : 'base';
      cl.add('rk-scale-' + valid);
    }
    applyGlobalFontScale(kbFontSize.value);
    function setKbFontSize(sz) {
      kbFontSize.value = sz;
      applyGlobalFontScale(sz);
      localStorage.setItem('rk_kb_font', sz);
      pushUiPrefsToCloud();
    }
    let autoNextTimer = null;
    function createSwipeHandlers(onPrev, onNext) {
      let startX = 0;
      let startY = 0;
      let tracking = false;
      return {
        onStart(e) {
          if (!e.touches || e.touches.length !== 1) { tracking = false; return; }
          if (e.target && e.target.closest && e.target.closest('pre, table, .overflow-x-auto, input, textarea, select')) {
            tracking = false;
            return;
          }
          startX = e.touches[0].clientX;
          startY = e.touches[0].clientY;
          // 避让安卓全面屏左右边缘侧滑返回手势热区
          if (startX < 28 || startX > (window.innerWidth - 28)) {
            tracking = false;
            return;
          }
          tracking = true;
        },
        onEnd(e) {
          if (!tracking || !e.changedTouches || e.changedTouches.length !== 1) return;
          tracking = false;
          const dx = e.changedTouches[0].clientX - startX;
          const dy = e.changedTouches[0].clientY - startY;
          if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.6) {
            if (dx < 0) onNext();
            else onPrev();
          }
        }
      };
    }
    const practiceSwipe = createSwipeHandlers(() => prevQuestion(), () => nextQuestion());
    const kbSwipe = createSwipeHandlers(() => goToAdjacentArticle(-1), () => goToAdjacentArticle(1));

    // 4. 电子草稿纸、自由手写画板与速算公式卡 (支持窗口自由拖拽、四角缩放、笔画与偏好云端记忆)
    const showScratchpad = ref(false);
    const scratchpadTab = ref('canvas'); // 'canvas' | 'note' | 'subnet'
    const scratchpadNote = ref(readScopedStr('rk_scratchpad', ''));
    const scratchCanvasRef = ref(null);
    const scratchCanvasWrapRef = ref(null);
    const scratchPenColor = ref('#4F46E5');
    let scratchDrawing = false;
    let scratchStrokes = (() => {
      const s = readScopedJson('rk_scratchpad_strokes_v1', []);
      return Array.isArray(s) ? s : [];
    })();

    const scratchpadPanelRef = ref(null);
    const initialSpState = readScopedJson('rk_scratchpad_panel_v1', null);
    const scratchpadPanelSize = ref(
      (initialSpState && initialSpState.size && typeof initialSpState.size.w === 'number' && typeof initialSpState.size.h === 'number')
        ? { w: Math.max(320, Math.min(920, initialSpState.size.w)), h: Math.max(300, Math.min(820, initialSpState.size.h)) }
        : { w: 460, h: 460 }
    );
    const scratchpadPanelPos = ref(
      (initialSpState && initialSpState.pos && typeof initialSpState.pos.x === 'number' && typeof initialSpState.pos.y === 'number')
        ? { x: initialSpState.pos.x, y: initialSpState.pos.y }
        : null
    );
    const isDraggingScratchpadPanel = ref(false);
    const isResizingScratchpadPanel = ref(false);

    function clampScratchpadPanelSize(w, h) {
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
      const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
      return {
        w: Math.max(320, Math.min(Math.max(320, vw - 24), Math.round(Number(w) || 460))),
        h: Math.max(300, Math.min(Math.max(300, vh - 80), Math.round(Number(h) || 460)))
      };
    }

    function clampScratchpadPanelPos(x, y, w = scratchpadPanelSize.value.w, h = scratchpadPanelSize.value.h) {
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
      const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
      const maxX = Math.max(8, vw - Math.min(w, vw - 16) - 8);
      const maxY = Math.max(56, vh - Math.min(h, vh - 64) - 8);
      return {
        x: Math.max(8, Math.min(maxX, Math.round(x))),
        y: Math.max(56, Math.min(maxY, Math.round(y)))
      };
    }

    function saveScratchpadPanelState(extraBtn = null) {
      const now = Date.now();
      const existing = readScopedJson('rk_scratchpad_panel_v1', {}) || {};
      const btnPos = extraBtn?.btnPos || existing.btnPos || readScopedJson('rk_scratchpad_btn_pos', null);
      const payload = {
        pos: scratchpadPanelPos.value,
        size: scratchpadPanelSize.value,
        btnPos,
        btnHidden: !!isScratchpadBtnHidden.value,
        updatedAt: now
      };
      writeScopedJson('rk_scratchpad_panel_v1', payload);
      setLocalKVTimestamp('scratchpad_panel', now);
      pushUserKVState(deviceKVKey('scratchpad_panel'), payload, 500);
    }

    const scratchpadPanelStyle = computed(() => {
      if (typeof window !== 'undefined' && window.innerWidth < 640) {
        return {};
      }
      const sz = clampScratchpadPanelSize(scratchpadPanelSize.value.w, scratchpadPanelSize.value.h);
      const style = {
        width: `${sz.w}px`,
        height: `${sz.h}px`
      };
      if (scratchpadPanelPos.value && typeof scratchpadPanelPos.value.x === 'number') {
        const cl = clampScratchpadPanelPos(scratchpadPanelPos.value.x, scratchpadPanelPos.value.y, sz.w, sz.h);
        style.left = `${cl.x}px`;
        style.top = `${cl.y}px`;
        style.right = 'auto';
        style.bottom = 'auto';
      }
      return style;
    });

    function onScratchpadPanelPointerDown(e) {
      if (typeof window !== 'undefined' && window.innerWidth < 640) return;
      if (e.button && e.button !== 0 && e.pointerType === 'mouse') return;
      if (e.target && e.target.closest && e.target.closest('button, input, textarea, select, a')) return;
      const panelEl = scratchpadPanelRef.value;
      if (!panelEl) return;
      e.preventDefault();
      const rect = panelEl.getBoundingClientRect();
      const startX = e.clientX;
      const startY = e.clientY;
      const startLeft = rect.left;
      const startTop = rect.top;
      scratchpadPanelSize.value = clampScratchpadPanelSize(rect.width, rect.height);
      scratchpadPanelPos.value = clampScratchpadPanelPos(startLeft, startTop, rect.width, rect.height);
      isDraggingScratchpadPanel.value = true;
      document.body.style.userSelect = 'none';
      document.body.style.cursor = 'grabbing';
      try { e.currentTarget?.setPointerCapture?.(e.pointerId); } catch (_) {}

      const onMove = (mEv) => {
        scratchpadPanelPos.value = clampScratchpadPanelPos(
          startLeft + (mEv.clientX - startX),
          startTop + (mEv.clientY - startY),
          scratchpadPanelSize.value.w,
          scratchpadPanelSize.value.h
        );
      };
      const onUp = () => {
        isDraggingScratchpadPanel.value = false;
        document.body.style.userSelect = '';
        document.body.style.cursor = '';
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        saveScratchpadPanelState();
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    }

    function startScratchpadPanelResize(e) {
      if (typeof window !== 'undefined' && window.innerWidth < 640) return;
      if (e.button && e.button !== 0 && e.pointerType === 'mouse') return;
      const panelEl = scratchpadPanelRef.value;
      if (!panelEl) return;
      e.preventDefault();
      e.stopPropagation();
      const rect = panelEl.getBoundingClientRect();
      const startX = e.clientX;
      const startY = e.clientY;
      const startW = rect.width;
      const startH = rect.height;
      // 固定左上角坐标后向右下角拉伸，保证边缘不抖动
      scratchpadPanelPos.value = clampScratchpadPanelPos(rect.left, rect.top, startW, startH);
      isResizingScratchpadPanel.value = true;
      document.body.style.userSelect = 'none';
      document.body.style.cursor = 'nwse-resize';
      try { e.currentTarget?.setPointerCapture?.(e.pointerId); } catch (_) {}

      const onMove = (mEv) => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const maxW = Math.max(320, vw - scratchpadPanelPos.value.x - 12);
        const maxH = Math.max(300, vh - scratchpadPanelPos.value.y - 12);
        const newW = Math.max(320, Math.min(maxW, Math.round(startW + (mEv.clientX - startX))));
        const newH = Math.max(300, Math.min(maxH, Math.round(startH + (mEv.clientY - startY))));
        scratchpadPanelSize.value = { w: newW, h: newH };
        if (scratchpadTab.value === 'canvas') {
          requestAnimationFrame(resizeScratchCanvas);
        }
      };
      const onUp = () => {
        isResizingScratchpadPanel.value = false;
        document.body.style.userSelect = '';
        document.body.style.cursor = '';
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        saveScratchpadPanelState();
        if (scratchpadTab.value === 'canvas') {
          nextTick(() => requestAnimationFrame(resizeScratchCanvas));
        }
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    }

    function resetScratchpadPanel() {
      scratchpadPanelPos.value = null;
      scratchpadPanelSize.value = { w: 460, h: 460 };
      saveScratchpadPanelState();
      if (scratchpadTab.value === 'canvas') {
        nextTick(() => requestAnimationFrame(resizeScratchCanvas));
      }
      showToast('已还原草稿窗默认位置与尺寸', 'info', 1400);
    }

    function persistScratchStrokes() {
      const now = Date.now();
      if (scratchStrokes.length > 450) {
        scratchStrokes = scratchStrokes.slice(-450);
      }
      writeScopedJson('rk_scratchpad_strokes_v1', scratchStrokes);
      setLocalKVTimestamp('scratchpad_strokes', now);
      pushUserKVState('scratchpad_strokes', wrapTimedKV(scratchStrokes, now), 900);
    }

    function redrawScratchStrokes() {
      const canvas = scratchCanvasRef.value;
      const wrap = scratchCanvasWrapRef.value;
      if (!canvas || !wrap) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const rect = wrap.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 2.4;
      scratchStrokes.forEach((stroke) => {
        if (!stroke || !Array.isArray(stroke.points) || !stroke.points.length) return;
        if (stroke.points.length === 1) {
          ctx.fillStyle = stroke.color;
          ctx.beginPath();
          ctx.arc(stroke.points[0].x, stroke.points[0].y, 1.3, 0, Math.PI * 2);
          ctx.fill();
          return;
        }
        ctx.strokeStyle = stroke.color;
        ctx.beginPath();
        ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
        for (let i = 1; i < stroke.points.length; i++) {
          ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
        }
        ctx.stroke();
      });
    }

    function resizeScratchCanvas() {
      if (!showScratchpad.value || scratchpadTab.value !== 'canvas') return;
      const canvas = scratchCanvasRef.value;
      const wrap = scratchCanvasWrapRef.value;
      if (!canvas || !wrap) return;
      const rect = wrap.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        redrawScratchStrokes();
      }
    }

    function getScratchPoint(e) {
      const canvas = scratchCanvasRef.value;
      if (!canvas) return { x: 0, y: 0 };
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches && e.touches[0] ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches && e.touches[0] ? e.touches[0].clientY : e.clientY;
      return {
        x: Math.round((clientX - rect.left) * 10) / 10,
        y: Math.round((clientY - rect.top) * 10) / 10
      };
    }

    function startScratchDraw(e) {
      scratchDrawing = true;
      const pt = getScratchPoint(e);
      scratchStrokes.push({ color: scratchPenColor.value, points: [pt] });
      const canvas = scratchCanvasRef.value;
      const ctx = canvas ? canvas.getContext('2d') : null;
      if (ctx) {
        ctx.fillStyle = scratchPenColor.value;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function moveScratchDraw(e) {
      if (!scratchDrawing) return;
      const canvas = scratchCanvasRef.value;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const pt = getScratchPoint(e);
      const cur = scratchStrokes[scratchStrokes.length - 1];
      if (!cur) return;
      const prev = cur.points[cur.points.length - 1];
      if (Math.hypot(pt.x - prev.x, pt.y - prev.y) < 1.2) return;
      cur.points.push(pt);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = cur.color;
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
    }

    function endScratchDraw() {
      if (!scratchDrawing) return;
      scratchDrawing = false;
      persistScratchStrokes();
    }

    function clearScratchCanvas() {
      scratchStrokes = [];
      redrawScratchStrokes();
      persistScratchStrokes();
      showToast('草稿画板已清空', 'info', 1600);
    }

    function setScratchpadTab(tab) {
      scratchpadTab.value = tab;
      if (tab === 'canvas') {
        nextTick(() => requestAnimationFrame(resizeScratchCanvas));
      }
    }

    watch(scratchpadNote, (val) => {
      writeScopedStr('rk_scratchpad', val);
      if (!isKVSyncSuppressed()) {
        const now = Date.now();
        setLocalKVTimestamp('scratchpad_note', now);
        pushUserKVState('scratchpad_note', wrapTimedKV(val, now), 900);
      }
    });
    function toggleScratchpad() {
      showScratchpad.value = !showScratchpad.value;
      playMechanicalClick('click');
      if (showScratchpad.value && scratchpadTab.value === 'canvas') {
        nextTick(() => requestAnimationFrame(resizeScratchCanvas));
      }
    }
    function openScratchpad(tab = 'canvas') {
      showScratchpad.value = true;
      scratchpadTab.value = tab;
      playMechanicalClick('click');
      if (tab === 'canvas') {
        nextTick(() => requestAnimationFrame(resizeScratchCanvas));
      }
    }

    // 草稿悬浮球隐藏/恢复持久化状态
    const isScratchpadBtnHidden = ref(readScopedStr('rk_scratchpad_btn_hidden', 'false') === 'true');
    function toggleScratchpadBtnHidden() {
      isScratchpadBtnHidden.value = !isScratchpadBtnHidden.value;
      writeScopedStr('rk_scratchpad_btn_hidden', isScratchpadBtnHidden.value ? 'true' : 'false');
      saveScratchpadPanelState();
      playMechanicalClick('click');
    }
    function hideScratchpadBtn() {
      isScratchpadBtnHidden.value = true;
      writeScopedStr('rk_scratchpad_btn_hidden', 'true');
      showScratchpad.value = false;
      saveScratchpadPanelState();
      playMechanicalClick('click');
    }
    function showScratchpadBtn() {
      isScratchpadBtnHidden.value = false;
      writeScopedStr('rk_scratchpad_btn_hidden', 'false');
      saveScratchpadPanelState();
      playMechanicalClick('click');
    }

    // 草稿悬浮球全端自由拖动 + 边界限制 + 松手平滑吸边 + 位置记忆系统
    const scratchpadBtnRef = ref(null);
    const scratchpadBtnPos = ref({ x: 0, y: 0 });
    const isDraggingScratchpadBtn = ref(false);
    const isScratchpadSnapping = ref(false);
    let scratchpadPointerId = null;
    let dragStartPointerX = 0;
    let dragStartPointerY = 0;
    let dragStartBtnX = 0;
    let dragStartBtnY = 0;
    let hasMovedDistance = false;

    function loadScratchpadBtnPos() {
      if (typeof window === 'undefined') return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isMobile = vw < 768;
      const btnW = scratchpadBtnRef.value?.offsetWidth || (isMobile ? 48 : 178);
      const btnH = scratchpadBtnRef.value?.offsetHeight || 40;
      const minY = 70; // 顶部避开 header
      const maxY = isMobile ? Math.max(minY, vh - btnH - 84) : Math.max(minY, vh - btnH - 16); // 手机端避开底部导航栏 84px，桌面端贴底安全区 16px

      try {
        const parsed = readScopedJson('rk_scratchpad_btn_pos', null) || readScopedJson('rk_scratchpad_panel_v1', {})?.btnPos;
        if (parsed && typeof parsed === 'object') {
          const side = parsed.side || 'right';
          const topPercent = typeof parsed.topPercent === 'number' ? Math.max(0, Math.min(1, parsed.topPercent)) : 0.85;
          const y = Math.round(minY + topPercent * (maxY - minY));
          const x = side === 'left' ? 12 : Math.max(12, vw - btnW - (isMobile ? 16 : 24));
          scratchpadBtnPos.value = { x, y };
          return;
        }
      } catch (e) {}

      // 初始默认位置：手机端右侧距底 84px 避开导航栏；桌面端右下角 24px
      if (isMobile) {
        scratchpadBtnPos.value = {
          x: Math.max(12, vw - btnW - 16),
          y: Math.max(minY, vh - 84 - btnH)
        };
      } else {
        scratchpadBtnPos.value = {
          x: Math.max(12, vw - btnW - (vw < 768 ? 14 : 20)),
          y: Math.max(minY, vh - (vw < 768 ? 156 : 16) - btnH)
        };
      }
    }

    const scratchpadBtnStyle = computed(() => {
      return {
        position: 'fixed',
        left: '0px',
        top: '0px',
        transform: `translate3d(${scratchpadBtnPos.value.x}px, ${scratchpadBtnPos.value.y}px, 0)`,
        zIndex: 42,
        touchAction: 'none',
        userSelect: 'none',
        WebkitUserSelect: 'none',
        cursor: isDraggingScratchpadBtn.value ? 'grabbing' : 'grab',
        transition: isScratchpadSnapping.value ? 'transform 0.28s cubic-bezier(0.2, 0.9, 0.3, 1.2)' : 'none'
      };
    });

    function onScratchpadBtnPointerDown(e) {
      if (e.button && e.button !== 0) return;
      scratchpadPointerId = e.pointerId;
      dragStartPointerX = e.clientX;
      dragStartPointerY = e.clientY;
      dragStartBtnX = scratchpadBtnPos.value.x;
      dragStartBtnY = scratchpadBtnPos.value.y;
      hasMovedDistance = false;
      isDraggingScratchpadBtn.value = true;
      isScratchpadSnapping.value = false;
      if (e.currentTarget?.setPointerCapture) {
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
      }
    }

    function onScratchpadBtnPointerMove(e) {
      if (!isDraggingScratchpadBtn.value) return;
      const dx = e.clientX - dragStartPointerX;
      const dy = e.clientY - dragStartPointerY;
      if (!hasMovedDistance && Math.hypot(dx, dy) > 6) {
        hasMovedDistance = true;
      }
      if (hasMovedDistance) {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const isMobile = vw < 768;
        const btnW = scratchpadBtnRef.value?.offsetWidth || 48;
        const btnH = scratchpadBtnRef.value?.offsetHeight || 42;
        const minY = 64; // 顶部限制
        const maxY = isMobile ? Math.max(minY, vh - btnH - 74) : Math.max(minY, vh - btnH - 12); // 底部限制
        const minX = 6;
        const maxX = Math.max(minX, vw - btnW - 6);
        scratchpadBtnPos.value = {
          x: Math.max(minX, Math.min(maxX, dragStartBtnX + dx)),
          y: Math.max(minY, Math.min(maxY, dragStartBtnY + dy))
        };
      }
    }

    function onScratchpadBtnPointerUp(e) {
      if (!isDraggingScratchpadBtn.value) return;
      isDraggingScratchpadBtn.value = false;
      if (e.currentTarget?.releasePointerCapture && scratchpadPointerId !== null) {
        try { e.currentTarget.releasePointerCapture(scratchpadPointerId); } catch (err) {}
      }
      scratchpadPointerId = null;

      if (!hasMovedDistance) {
        // 位移 <= 6px 视为点击：唤起草稿纸
        toggleScratchpad();
        return;
      }

      // 位移 > 6px 视为拖动：松手自动吸附左边缘或右边缘
      isScratchpadSnapping.value = true;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isMobile = vw < 768;
      const btnW = scratchpadBtnRef.value?.offsetWidth || 48;
      const btnH = scratchpadBtnRef.value?.offsetHeight || 42;
      const centerX = scratchpadBtnPos.value.x + btnW / 2;
      const side = centerX < vw / 2 ? 'left' : 'right';
      const targetX = side === 'left' ? 12 : Math.max(12, vw - btnW - (isMobile ? 16 : 24));
      const minY = 70;
      const maxY = isMobile ? Math.max(minY, vh - btnH - 84) : Math.max(minY, vh - btnH - 24);
      const targetY = Math.max(minY, Math.min(maxY, scratchpadBtnPos.value.y));
      const topPercent = maxY > minY ? (targetY - minY) / (maxY - minY) : 0.85;

      scratchpadBtnPos.value = { x: targetX, y: targetY };
      const btnPosPayload = { side, topPercent };
      writeScopedJson('rk_scratchpad_btn_pos', btnPosPayload);
      saveScratchpadPanelState({ btnPos: btnPosPayload });
      setTimeout(() => {
        isScratchpadSnapping.value = false;
      }, 320);
    }

    function onScratchpadBtnPointerCancel(e) {
      if (isDraggingScratchpadBtn.value) {
        onScratchpadBtnPointerUp(e);
      }
    }

    // 5. 键盘快捷键指南模态框
    const showShortcutsModal = ref(false);

    // 6. Raycast / Linear 风格全局命令面板 (Ctrl+K)
    const isCmdOpen = ref(false);
    const cmdQuery = ref('');
    const cmdSelectedIndex = ref(0);
    const cmdInputRef = ref(null);

    const allCommands = [
      { id: 'tab-practice', title: '章节刷题', desc: '按科目、章节、难度刷历年真题与经典模拟题', category: '模块导航', icon: 'pen-line', action: () => { currentTab.value = 'practice'; } },
      { id: 'tab-exam', title: '全真模考', desc: '75道单选分层抽样，150分钟考场倒计时仿真', category: '模块导航', icon: 'timer', action: () => { currentTab.value = 'exam'; } },
      { id: 'tab-review', title: '错题复习本 (SRS)', desc: '艾宾浩斯遗忘曲线抗遗忘复习与错题专治', category: '模块导航', icon: 'book-marked', action: () => { currentTab.value = 'review'; } },
      { id: 'tab-case', title: '下午案例大题 (科目二)', desc: '企业网络设计、OSPF/BGP路由、VLAN划分大题深度练习', category: '模块导航', icon: 'briefcase', action: () => { currentTab.value = 'case'; if (!cases.value.length) loadCases(); } },
      { id: 'tab-lab', title: '华为 VRP 实操实验台', desc: '模拟命令行环境，真机配置命令交互与评分', category: '模块导航', icon: 'terminal', action: () => { currentTab.value = 'lab'; } },
      { id: 'tab-calc', title: '进制转换与子网演练场', desc: 'VLSM子网掩码计算、广播地址速算、考场速算训练', category: '模块导航', icon: 'calculator', action: () => { currentTab.value = 'calc'; } },
      { id: 'tab-sec-crypto', title: '密码学与编码演练台 (信安专属)', desc: 'RSA手算推导、凯撒/Base64/Hex转换与SHA-256摘要', category: '信安专属', icon: 'lock', action: () => { currentTab.value = 'sec-crypto'; } },
      { id: 'tab-sec-lab', title: '安全攻防与防火墙策略台 (信安专属)', desc: 'USG安全策略、iptables/SSH加固、Snort规则与Web漏洞修复', category: '信安专属', icon: 'shield', action: () => { currentTab.value = 'sec-lab'; } },
      { id: 'tab-knowledge', title: '大纲知识库与考点精讲', desc: '按软考大纲分类系统化复习核心理论与考点梳理', category: '模块导航', icon: 'library', action: () => { currentTab.value = 'knowledge'; loadKnowledgeBase(); } },
      { id: 'tab-english', title: '71~75 专业英语词库', desc: '软考最后5道英文完形填空核心高频专业术语特训', category: '模块导航', icon: 'globe', action: () => { currentTab.value = 'english'; if (!englishTerms.value.length) loadEnglishTerms(); } },
      { id: 'tab-leaderboard', title: '学霸积分排行榜', desc: '刷题正确率、连续打卡天数与全站学霸排名', category: '模块导航', icon: 'trophy', action: () => { currentTab.value = 'leaderboard'; loadLeaderboard(); } },
      { id: 'tab-dashboard', title: '学习看板与薄弱域分析', desc: '雷达图诊断、考期倒计时、每日刷题趋势', category: '模块导航', icon: 'bar-chart-3', action: () => { currentTab.value = 'dashboard'; } },
      { id: 'tab-manage', title: '题库管理与 JSON 导入', desc: '批量导入真题、自定义增删题目、题库维护', category: '模块导航', icon: 'settings', action: () => { currentTab.value = 'manage'; } },

      // 核心考点速查（精准跳转对应精讲文章或实操台）
      { id: 'topic-ospf', title: 'OSPF 状态机与 7类 LSA 原理', desc: 'Down -> Init -> 2-Way -> ExStart -> Exchange -> Loading -> Full', category: '考点速查', icon: 'zap', action: () => { jumpToKnowledgeArticle('routing-ospf-deepdive-1'); } },
      { id: 'topic-bgp', title: 'BGP 选路 13 条法则口诀', desc: 'Weight > Local_Pref > Originate > AS_Path > Origin > MED', category: '考点速查', icon: 'zap', action: () => { jumpToKnowledgeArticle('routing-bgp-selection-1'); } },
      { id: 'topic-vlan', title: 'VLAN 划分与 Trunk 802.1Q 封装', desc: 'Access / Trunk / Hybrid 接口区别与华为CLI实操', category: '考点速查', icon: 'zap', action: () => { currentTab.value = 'lab'; switchLab('lab-vlan-trunk'); } },
      { id: 'topic-nat', title: 'NAT / NAPT / Easy IP / NAT Server 配置精讲', desc: '解决 IPv4 地址枯竭，公私网转换与华为配置填空速查', category: '考点速查', icon: 'zap', action: () => { jumpToKnowledgeArticle('huawei-case-1'); } },
      { id: 'topic-shannon', title: '香农公式与奈奎斯特定理计算', desc: 'C = W·log₂(1 + S/N) · R = 2W·log₂N，无噪声与有噪声极限容量对比', category: '考点速查', icon: 'zap', action: () => { jumpToKnowledgeArticle('datacom-nyquist-shannon-1'); } },
      { id: 'topic-raid', title: 'RAID 0/1/5/6/10、CPU流水线与海明码/CRC', desc: 'RAID5 利用率 (N-1)/N 且允许坏1块盘，RAID6 允许坏2块盘', category: '考点速查', icon: 'zap', action: () => { jumpToKnowledgeArticle('net-hw-os-1'); } },
      { id: 'topic-subnet', title: '子网掩码与主机数速算秒杀表', desc: '/24 到 /30 掩码对应表，快速计算有效主机数与块大小', category: '考点速查', icon: 'zap', action: () => { openScratchpad('subnet'); } },

      // 效率工具
      { id: 'tool-zen', title: '切换考场沉浸专注模式 (Zen Mode)', desc: '全屏隐藏顶部导航，零干扰模拟考场做题环境 [快捷键 F]', category: '效率工具', icon: 'target', action: () => { toggleZenMode(); } },
      { id: 'tool-theme', title: '切换外观主题 (晨曦 / 暗夜 / 暖纸)', desc: '晨曦极光、暗夜护眼与暖纸模式无缝切换', category: '效率工具', icon: 'sun', action: () => { toggleDarkMode(); } },
      { id: 'tool-sound', title: '开关机械键盘音效 (Web Audio)', desc: '青轴段落敲击音与答对悦耳反馈音效', category: '效率工具', icon: 'volume-2', action: () => { toggleSound(); } },
      { id: 'tool-scratchpad', title: '打开电子草稿纸、自由画板与速算卡', desc: '自由画板演算、文字草稿、CIDR子网掩码表 [快捷键 Ctrl+J]', category: '效率工具', icon: 'pen-line', action: () => { toggleScratchpad(); } },
      { id: 'tool-flashcards', title: '打开高频考点快刷闪卡', desc: '网工 60 张 / 信安 52 张核心数字与口诀，点击翻面秒记', category: '效率工具', icon: 'zap', action: () => { openFlashcards(); } },
      { id: 'tool-formula-lab', title: '算术分步教练与公式挖空记忆', desc: '海明码/流水线/Cache/香农/最小帧长分步推导 + 公式白话口诀', category: '效率工具', icon: 'graduation-cap', action: () => { currentTab.value = 'calc'; nextTick(() => { document.getElementById('math-coach-panel')?.scrollIntoView({ behavior: 'smooth' }); }); } },
      { id: 'tool-visual-lab', title: '协议可视化实验室（封装/握手/波形/压线）', desc: '动态演示 OSI 封装、TCP 握手、曼彻斯特波形与最长前缀匹配', category: '效率工具', icon: 'film', action: () => { currentTab.value = 'visual-lab'; } },
      { id: 'tool-print', title: '导出考前冲刺小抄 (A4 排版打印)', desc: '生成双栏无缝排版的 A4 考前突击记忆小抄，可直接打印或存为 PDF', category: '效率工具', icon: 'printer', action: () => { triggerA4Print(); } },
      { id: 'tool-shortcuts', title: '查看全键盘快捷盲操指南', desc: 'A/B/C/D 选择, J/K 翻题, E 查解析, F 专注模式, Ctrl+K 搜索', category: '效率工具', icon: 'keyboard', action: () => { showShortcutsModal.value = true; } }
    ];

    const filteredCommands = computed(() => {
      const q = cmdQuery.value.toLowerCase().trim();
      if (!q) return allCommands;
      const base = allCommands.filter(c =>
        c.title.toLowerCase().includes(q) ||
        c.desc.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q)
      );
      const dynamic = [];
      (knowledgeArticles.value || []).forEach(art => {
        if ((art.title + art.category + art.description).toLowerCase().includes(q)) {
          dynamic.push({ id: 'kb-' + art.id, title: art.title, desc: '精讲 · ' + art.category, category: '精讲文章', icon: 'book-open', action: () => { jumpToKnowledgeArticle(art.id); } });
        }
      });
      (cases.value || []).forEach(cs => {
        if ((cs.title + cs.category + cs.year).toLowerCase().includes(q)) {
          dynamic.push({ id: 'case-' + cs.id, title: cs.title, desc: cs.year + ' · ' + cs.category, category: '下午案例', icon: 'briefcase', action: () => { currentTab.value = 'case'; selectCase(cs.id); } });
        }
      });
      (labs.value || []).forEach(lb => {
        if ((lb.title + lb.category + lb.exam_points).toLowerCase().includes(q)) {
          dynamic.push({ id: 'lab-' + lb.id, title: lb.title, desc: 'VRP实操 · ' + lb.category, category: 'VRP实验', icon: 'terminal', action: () => { currentTab.value = 'lab'; switchLab(lb.id); } });
        }
      });
      return [...base, ...dynamic].slice(0, 20);
    });

    function openCmdPalette() {
      isCmdOpen.value = true;
      cmdQuery.value = '';
      cmdSelectedIndex.value = 0;
      playMechanicalClick('click');
      // 懒加载模式下，仅在唤起全局检索面板时按需静默预热未加载的知识库/案例/实验索引
      if (token.value) {
        if (!knowledgeArticles.value.length) loadKnowledgeBase();
        if (!cases.value.length) loadCases();
        if (!labs.value.length) loadLabs();
      }
      nextTick(() => {
        if (cmdInputRef.value) cmdInputRef.value.focus();
      });
    }
    function closeCmdPalette() {
      isCmdOpen.value = false;
    }
    function executeCmd(cmd) {
      isCmdOpen.value = false;
      if (cmd && typeof cmd.action === 'function') {
        cmd.action();
      }
    }
    function executeSelectedCmd() {
      const list = filteredCommands.value;
      if (list && list.length > 0) {
        executeCmd(list[cmdSelectedIndex.value] || list[0]);
      }
    }

    // 7. A4 考前冲刺小抄打印排版生成器
    const printCheatSheetItems = ref([]);
    function triggerA4Print(source = 'wrong') {
      if (source === 'wrong' && wrongBookList.value && wrongBookList.value.length > 0) {
        printCheatSheetItems.value = wrongBookList.value;
      } else if (questions.value && questions.value.length > 0) {
        printCheatSheetItems.value = questions.value.slice(0, 50);
      } else {
        printCheatSheetItems.value = [
          { domain: '路由与交换', title: 'OSPF 中 DR 与 BDR 的选举规则是什么？', answer: 'A', options: ['A. 先比优先级，再比 Router-ID', 'B. 只比 Router-ID', 'C. 先比 IP，再比 MAC', 'D. 随机选举'], explanation: 'OSPF 选举首先比较接口优先级（越大越优先，0 不参与），若优先级相同则比较 Router-ID（越大越优）。' },
          { domain: '物理层', title: '无噪声信道带宽为 3kHz，采用 4 状态调制，最大信道容量为多少？', answer: 'B', options: ['A. 6 kbps', 'B. 12 kbps', 'C. 24 kbps', 'D. 48 kbps'], explanation: '由奈氏准则：B_max = 2W * log2(M) = 2 * 3000 * log2(4) = 12000 bps = 12 kbps。' },
          { domain: '网络安全', title: '以下哪种对称加密算法的分组长度为 128 位？', answer: 'C', options: ['A. DES', 'B. 3DES', 'C. AES', 'D. RC4'], explanation: 'AES 分组长度固定为 128 位，密钥支持 128/192/256 位；DES/3DES 分组长度为 64 位；RC4 为流加密。' }
        ];
      }
      nextTick(() => {
        window.print();
      });
    }

    // 8. 考霸全键盘盲操事件调度器
    function handleGlobalKeydown(e) {
      const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
      const isInputActive = activeTag === 'input' || activeTag === 'textarea' || (document.activeElement && document.activeElement.isContentEditable);

      // 1. 全局命令面板唤醒快捷键: Ctrl+K / Cmd+K
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openCmdPalette();
        return;
      }

      // 2. 电子草稿纸唤醒快捷键: Ctrl+J / Cmd+J
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'j') {
        e.preventDefault();
        toggleScratchpad();
        return;
      }

      // 3. ESC 键响应: 优先关闭打开的面板与模态框
      if (e.key === 'Escape') {
        if (isImagePreviewOpen.value) { closeImagePreview(); return; }
        if (activeNavDropdown.value) { activeNavDropdown.value = null; return; }
        if (isCmdOpen.value) { isCmdOpen.value = false; return; }
        if (showVocabModal.value) { showVocabModal.value = false; return; }
        if (showAISettingsModal.value) { showAISettingsModal.value = false; return; }
        if (showAIDiagnosisModal.value) { showAIDiagnosisModal.value = false; return; }
        if (showPasswordModal.value) { showPasswordModal.value = false; return; }
        if (showShareModal.value) { showShareModal.value = false; return; }
        if (showExamDateModal.value) { showExamDateModal.value = false; return; }
        if (showAddModal.value) { showAddModal.value = false; return; }
        if (showImportModal.value) { showImportModal.value = false; return; }
        if (isKbMobileDrawerOpen.value) { isKbMobileDrawerOpen.value = false; return; }
        if (isCaseMobileDrawerOpen.value) { isCaseMobileDrawerOpen.value = false; return; }
        if (showScratchpad.value) { showScratchpad.value = false; return; }
        if (showLabSelectorModal.value) { showLabSelectorModal.value = false; return; }
        if (showKbMoreMenu.value) { showKbMoreMenu.value = false; return; }
        if (showFlashcardModal.value) { showFlashcardModal.value = false; return; }
        if (showShortcutsModal.value) { showShortcutsModal.value = false; return; }
        if (showAnswerSheet.value) { showAnswerSheet.value = false; return; }
        if (isZenMode.value) { isZenMode.value = false; return; }
      }

      const isFlashcardActive = showFlashcardModal.value || (currentTab.value === 'knowledge' && knowledgeSubTab.value === 'flashcards');
      if (isFlashcardActive && !isInputActive) {
        if (e.code === 'Space') { e.preventDefault(); isFlashcardFlipped.value = !isFlashcardFlipped.value; return; }
        if (e.key === 'ArrowRight') { e.preventDefault(); nextFlashcard(); return; }
        if (e.key === 'ArrowLeft') { e.preventDefault(); prevFlashcard(); return; }
        if (e.key === '1' && isFlashcardFlipped.value) { markFlashcard('hard'); return; }
        if (e.key === '2' && isFlashcardFlipped.value) { markFlashcard('known'); return; }
        return;
      }

      // 4. 命令面板内部方向键导航
      if (isCmdOpen.value) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          cmdSelectedIndex.value = (cmdSelectedIndex.value + 1) % (filteredCommands.value.length || 1);
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          cmdSelectedIndex.value = (cmdSelectedIndex.value - 1 + (filteredCommands.value.length || 1)) % (filteredCommands.value.length || 1);
        } else if (e.key === 'Enter') {
          e.preventDefault();
          executeSelectedCmd();
        }
        return;
      }

      // 如果用户正在输入文本框中打字，或当前有模态框/抽屉处于打开状态，绝不穿透触发底层做题快捷键
      if (isInputActive) return;
      const hasBlockingModalOpen = isImagePreviewOpen.value || showVocabModal.value || showFlashcardModal.value ||
        showAISettingsModal.value || showAIDiagnosisModal.value || showPasswordModal.value ||
        showShareModal.value || showExamDateModal.value || showAddModal.value ||
        showImportModal.value || showShortcutsModal.value || showAnswerSheet.value ||
        isKbMobileDrawerOpen.value || isCaseMobileDrawerOpen.value;
      if (hasBlockingModalOpen) return;

      // 5. 沉浸专注模式快捷键: F
      if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleZenMode();
        return;
      }

      // 6. 快捷键指南: ?
      if (e.key === '?') {
        e.preventDefault();
        showShortcutsModal.value = !showShortcutsModal.value;
        return;
      }

      // 7. 章节刷题模式快捷键盲操
      if (currentTab.value === 'practice') {
        const upper = e.key.toUpperCase();
        if (['A', 'B', 'C', 'D'].includes(upper) || ['1', '2', '3', '4'].includes(e.key)) {
          const optKey = ['1', '2', '3', '4'].includes(e.key) ? String.fromCharCode(65 + parseInt(e.key) - 1) : upper;
          if (currentQuestion.value && currentQuestion.value.options && currentQuestion.value.type !== 'spell' && currentQuestion.value.type !== 'case_fill') {
            e.preventDefault();
            playMechanicalClick('click');
            selectOption(optKey);
          }
        } else if (e.key === 'j' || e.key === 'J' || e.key === 'ArrowRight') {
          e.preventDefault();
          nextQuestion();
        } else if ((e.key === 'Enter' || e.code === 'Space') && (answeredState.hasAnswered || isReciteMode.value)) {
          e.preventDefault();
          nextQuestion();
        } else if (e.key === 'k' || e.key === 'K' || e.key === 'ArrowLeft') {
          e.preventDefault();
          prevQuestion();
        } else if (e.key === 'e' || e.key === 'E') {
          e.preventDefault();
          isReciteMode.value = !isReciteMode.value;
        }
      } else if (currentTab.value === 'exam' && examState.isStarted && !examResult.report) {
        // 8. 全真模考全键盘快捷作答
        const upper = e.key.toUpperCase();
        if (['A', 'B', 'C', 'D'].includes(upper) || ['1', '2', '3', '4'].includes(e.key)) {
          const optKey = ['1', '2', '3', '4'].includes(e.key) ? String.fromCharCode(65 + parseInt(e.key) - 1) : upper;
          if (currentExamQuestion.value && currentExamQuestion.value.options) {
            e.preventDefault();
            playMechanicalClick('click');
            selectExamOption(optKey);
          }
        } else if (e.key === 'j' || e.key === 'J' || e.key === 'ArrowRight') {
          e.preventDefault();
          if (examCurrentIndex.value < examQuestions.value.length - 1) {
            examCurrentIndex.value++;
            scrollQuestionTopIfNeeded();
          }
        } else if (e.key === 'k' || e.key === 'K' || e.key === 'ArrowLeft') {
          e.preventDefault();
          if (examCurrentIndex.value > 0) {
            examCurrentIndex.value--;
            scrollQuestionTopIfNeeded();
          }
        }
      }
    }

    // 软考网络工程师 40 条核心高频必背黄金考点口诀库 (全考纲无死角覆盖)
    // [已模块化] netCheatTips / secCheatTips 已从 /static/app/data-presets.js 注入
    const coreCheatTips = computed(() => activeExamTrack.value === 'security' ? secCheatTips : netCheatTips);
    const selectedTipCategory = ref('全部');
    const cheatTipSearchQuery = ref('');
    const cheatTipCategories = computed(() => activeExamTrack.value === 'security'
      ? ['全部', '密码与国密', '系统加固', '网络安全', '应用攻防', '法规与风评']
      : ['全部', '路由交换', 'IP子网', '物理通信', '网络安全', '华为实操', '系统存储', '无线前沿', '英语专项']);
    const isAllCheatTipsExpanded = ref(false);
    const tipShuffleSeed = ref(0);

    function shuffleCheatTips() {
      tipShuffleSeed.value++;
      playMechanicalClick('click');
    }

    const displayedCheatTips = computed(() => {
      let list = coreCheatTips.value;
      if (selectedTipCategory.value !== '全部') {
        list = list.filter(t => t.category === selectedTipCategory.value);
      }
      if (cheatTipSearchQuery.value.trim()) {
        const q = cheatTipSearchQuery.value.toLowerCase().trim();
        list = list.filter(t =>
          t.title.toLowerCase().includes(q) ||
          t.content.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
        );
      }
      if (isAllCheatTipsExpanded.value || cheatTipSearchQuery.value.trim()) {
        return list;
      }
      const seed = tipShuffleSeed.value;
      const shuffled = [...list].sort((a, b) => {
        const hashA = (a.id * 17 + seed * 31) % 100;
        const hashB = (b.id * 17 + seed * 31) % 100;
        return hashA - hashB;
      });
      return shuffled.slice(0, 6);
    });

    // 邀请好友分享与弹窗
    const showShareModal = ref(false);
    const copySuccess = ref(false);
    const shareURL = computed(() => window.location.origin);

    // 备考排行榜
    const leaderboardData = reactive({
      total_users: 0,
      my_rank: 0,
      rankings: []
    });

    // 软考网络工程师大纲权威知识库（大体积静态目录采用 shallowRef 减少深层响应式代理开销）
    const knowledgeArticles = shallowRef([]);
    const selectedKnowledgeCategory = ref('');
    const knowledgeSearchQuery = ref('');
    const activeArticleID = ref('');
    // 知识库专属背诵挖空遮罩模式 (与练习模式 isReciteMode 独立解耦)
    const isKbReciteMode = ref(localStorage.getItem('rk_kb_recite') === 'true');
    const isKbFocusMode = ref(localStorage.getItem('rk_kb_focus') === 'true');
    const isKbCollapseMode = ref(localStorage.getItem('rk_kb_collapse') !== 'false');
    const kbProseRef = ref(null);
    const kbReadProgress = ref(0);
    let skipNextKbScrollRestore = false;

    function normalizeKbLastArticleState(raw) {
      const base = { net: '', sec: '', scroll: {}, updatedAt: 0 };
      if (!raw || typeof raw !== 'object') return base;
      if (typeof raw.net === 'string') base.net = raw.net;
      if (typeof raw.sec === 'string') base.sec = raw.sec;
      if (raw.scroll && typeof raw.scroll === 'object' && !Array.isArray(raw.scroll)) {
        const entries = Object.entries(raw.scroll).filter(([k, v]) => k && typeof v === 'number' && v >= 0 && v <= 1).slice(-30);
        base.scroll = Object.fromEntries(entries);
      }
      if (typeof raw.updatedAt === 'number') base.updatedAt = raw.updatedAt;
      return base;
    }
    let kbLastArticleState = normalizeKbLastArticleState(readScopedJson('rk_kb_last_article_v1', null));
    function saveKbLastArticleState(delayMs = 800) {
      const now = Date.now();
      kbLastArticleState.updatedAt = now;
      writeScopedJson('rk_kb_last_article_v1', kbLastArticleState);
      setLocalKVTimestamp('kb_last_article', now);
      pushUserKVState('kb_last_article', kbLastArticleState, delayMs);
    }

    const RESTORABLE_TABS = new Set(['dashboard', 'practice', 'knowledge', 'case', 'lab', 'huawei-cli', 'sec-lab', 'exam', 'calc', 'english', 'review', 'visual-lab']);
    let userNavigatedTab = false;
    let programmaticTabTarget = '';

    function normalizeModulePositions(raw) {
      const base = { kb_net: '', kb_sec: '', case_id: '', lab_id: '', sec_lab_idx: -1, practice_domain: '', last_tab: '', updatedAt: 0 };
      if (!raw || typeof raw !== 'object') return base;
      if (typeof raw.kb_net === 'string') base.kb_net = raw.kb_net;
      if (typeof raw.kb_sec === 'string') base.kb_sec = raw.kb_sec;
      if (typeof raw.case_id === 'string') base.case_id = raw.case_id;
      if (typeof raw.lab_id === 'string') base.lab_id = raw.lab_id;
      if (typeof raw.sec_lab_idx === 'number' && Number.isInteger(raw.sec_lab_idx) && raw.sec_lab_idx >= 0) {
        base.sec_lab_idx = raw.sec_lab_idx;
      }
      if (typeof raw.practice_domain === 'string') base.practice_domain = raw.practice_domain;
      if (typeof raw.last_tab === 'string' && RESTORABLE_TABS.has(raw.last_tab)) base.last_tab = raw.last_tab;
      if (typeof raw.updatedAt === 'number') base.updatedAt = raw.updatedAt;
      return base;
    }
    let modulePositionsState = normalizeModulePositions(readScopedJson('rk_module_positions_v1', null));
    function saveModulePosition(patch, delayMs = 800) {
      if (isKVSyncSuppressed() || !token.value || !patch || typeof patch !== 'object') return;
      let changed = false;
      Object.keys(patch).forEach((k) => {
        if (k !== 'updatedAt' && Object.prototype.hasOwnProperty.call(modulePositionsState, k) && modulePositionsState[k] !== patch[k]) {
          modulePositionsState[k] = patch[k];
          changed = true;
        }
      });
      if (!changed) return;
      const now = Date.now();
      modulePositionsState.updatedAt = now;
      writeScopedJson('rk_module_positions_v1', modulePositionsState);
      setLocalKVTimestamp('module_positions', now);
      pushUserKVState('module_positions', modulePositionsState, delayMs);
    }
    function applyModulePositionsToUI(pos) {
      if (!pos || typeof pos !== 'object') return;
      if (pos.case_id && (!activeCaseId.value || (cases.value.length > 0 && cases.value.some(c => c.id === pos.case_id)))) {
        if (activeCaseId.value !== pos.case_id) {
          activeCaseId.value = pos.case_id;
          if (cases.value.length > 0) restoreCaseDraft(pos.case_id);
        }
      }
      if (pos.lab_id && activeLabId.value !== pos.lab_id) {
        if (labs.value.length > 0) {
          if (labs.value.some(l => l.id === pos.lab_id || l.ID === pos.lab_id)) {
            switchLab(pos.lab_id);
          }
        } else {
          activeLabId.value = pos.lab_id;
        }
      }
      if (typeof pos.sec_lab_idx === 'number' && pos.sec_lab_idx >= 0 && pos.sec_lab_idx < secLabScenarios.length) {
        activeSecLabIdx.value = pos.sec_lab_idx;
      }
      if (typeof pos.practice_domain === 'string' && pos.practice_domain && !hasTriggeredInitialQuestions) {
        selectedDomain.value = pos.practice_domain;
      }
      let kbSynced = false;
      if (pos.kb_net && (!kbLastArticleState.net || pos.updatedAt > kbLastArticleState.updatedAt)) {
        kbLastArticleState.net = pos.kb_net;
        kbSynced = true;
      }
      if (pos.kb_sec && (!kbLastArticleState.sec || pos.updatedAt > kbLastArticleState.updatedAt)) {
        kbLastArticleState.sec = pos.kb_sec;
        kbSynced = true;
      }
      if (kbSynced && knowledgeArticles.value.length > 0) {
        const preferred = getPreferredKbArticleId(filteredKnowledgeArticles.value);
        if (preferred) activeArticleID.value = preferred;
      }
      const urlPathTab = typeof window !== 'undefined' ? window.location.pathname.replace(/^\/+/, '').split('/')[0] : '';
      if (!userNavigatedTab && !urlPathTab && pos.last_tab && RESTORABLE_TABS.has(pos.last_tab) && currentTab.value !== pos.last_tab) {
        programmaticTabTarget = pos.last_tab;
        currentTab.value = pos.last_tab;
      }
    }
    function getPreferredKbArticleId(list) {
      const candidates = Array.isArray(list) ? list : [];
      if (candidates.length === 0) return '';
      const trackKey = activeExamTrack.value === 'security' ? 'sec' : 'net';
      const preferredId = kbLastArticleState[trackKey] || '';
      if (preferredId && candidates.some(a => a && a.id === preferredId)) {
        return preferredId;
      }
      return candidates[0].id;
    }
    function restoreKbScrollIfNeeded(aid) {
      if (!aid || currentTab.value !== 'knowledge' || knowledgeSubTab.value !== 'articles') return;
      const ratio = Number(kbLastArticleState.scroll && kbLastArticleState.scroll[aid] || 0);
      kbReadProgress.value = Math.max(0, Math.min(100, Math.round(ratio * 100)));
      if (skipNextKbScrollRestore) {
        skipNextKbScrollRestore = false;
        return;
      }
      if (!(ratio > 0.03)) return;
      nextTick(() => {
        setTimeout(() => {
          if (currentTab.value !== 'knowledge' || activeArticleID.value !== aid) return;
          const el = kbProseRef.value || document.querySelector('.kb-prose');
          if (!el) return;
          const top = el.getBoundingClientRect().top + window.scrollY;
          const scrollable = Math.max(0, el.scrollHeight - window.innerHeight * 0.6);
          if (scrollable > 80) {
            window.scrollTo({ top: Math.round(top + ratio * scrollable), behavior: 'auto' });
          }
        }, 120);
      });
    }
    let kbScrollTimer = null;
    function syncKbScrollProgressNow() {
      if (currentTab.value !== 'knowledge' || knowledgeSubTab.value !== 'articles' || !activeArticleID.value) return;
      const aid = activeArticleID.value;
      const el = kbProseRef.value || document.querySelector('.kb-prose');
      if (!aid || !el) return;
      const top = el.getBoundingClientRect().top + window.scrollY;
      const scrollable = Math.max(0, el.scrollHeight - window.innerHeight * 0.6);
      if (scrollable <= 80) return;
      const rawRatio = (window.scrollY - top) / scrollable;
      const ratio = Math.max(0, Math.min(1, Math.round(rawRatio * 1000) / 1000));
      kbReadProgress.value = Math.round(ratio * 100);
      if (!kbLastArticleState.scroll) kbLastArticleState.scroll = {};
      if (Math.abs((kbLastArticleState.scroll[aid] || 0) - ratio) >= 0.01) {
        kbLastArticleState.scroll[aid] = ratio;
        saveKbLastArticleState(1200);
      }
    }
    const onKbScrollSave = () => {
      if (currentTab.value !== 'knowledge' || knowledgeSubTab.value !== 'articles' || !activeArticleID.value) return;
      if (kbScrollTimer) clearTimeout(kbScrollTimer);
      kbScrollTimer = setTimeout(() => {
        kbScrollTimer = null;
        syncKbScrollProgressNow();
      }, 400);
    };

    watch([isKbReciteMode, isKbFocusMode], ([rec, foc]) => {
      try {
        localStorage.setItem('rk_kb_recite', rec ? 'true' : 'false');
        localStorage.setItem('rk_kb_focus', foc ? 'true' : 'false');
      } catch (_) {}
      if (!isKVSyncSuppressed()) {
        pushUiPrefsToCloud();
      }
    });
    const kbPlainAnalogies = [
      { re: /进制|二进制|十六进制|8421/i, txt: '进制转换就是“给同一份数据换三套衣服”：路由器底层只认 0/1（二进制），人眼喜欢 10 进制，MAC 和 IPv6 为了不写太长，把每 4 位二进制捆成 1 个十六进制字符。' },
      { re: /BGP/i, txt: 'BGP 就是“跨省快递总调度”：负责不同运营商/大公司（自治系统 AS）之间挑最佳路线，靠「首·本·自·路·起·美·外」7 关 PK 选路。' },
      { re: /OSPF/i, txt: 'OSPF 就像“全城路口交警互换路况”：每台路由器把周围邻居画成地图发给所有人，拼出全网地图后用最短路径算法自己算路。' },
      { re: /RIP/i, txt: 'RIP 就像“道听途说问路”：只看经过几站（跳数上限 15 跳，16 不可达），每隔 30 秒向邻居喊一嗓子自己的路由表。' },
      { re: /VLAN/i, txt: 'VLAN 就像“同一栋办公楼按部门发不同门禁卡”：物理上接同一台交换机，但不同部门（VLAN）互相看不见广播，安全又防风暴。' },
      { re: /STP|RSTP|生成树/i, txt: 'STP 生成树就是“给环形马路设单向路障”：两台交换机连成环会广播风暴，STP 自动挑一条备份路临时堵住（BLK），主路断了再秒放行。' },
      { re: /NAT|PAT/i, txt: 'NAT/PAT 就像“公司前台总机”：内网 100 台电脑共用 1 个公网号码上网，全靠总机给每个人分配不同分机端口号（50001、50002）来回传话。' },
      { re: /ACL/i, txt: 'ACL 访问控制列表就是“大楼保安的放行名单”：从上往下逐条核对谁能进、谁拦下，一旦命中就不再往下看，最后默认隐含一条全部拒绝。' },
      { re: /DHCP/i, txt: 'DHCP 就是“新员工入职自动领工位和门牌号”：电脑开机喊一声 Discover（广播），服务器分给它 IP、掩码、网关和租期，不用人工一台台配。' },
      { re: /DNS/i, txt: 'DNS 就是“互联网通讯录”：你只记得 www.baidu.com 这种人名，DNS 帮你查出背后的 220.181.x.x 门牌号（IP）。' },
      { re: /TCP|拥塞|握手/i, txt: 'TCP 就像“挂号信/打电话”：先三次握手确认双方能听见，发送中丢包就重传，堵车就减速，绝不丢数据；UDP 则像“发传单”，不管收到没收到只管快。' },
      { re: /子网|CIDR|VLSM|IPv4/i, txt: '子网划分就像“切蛋糕分部门”：把一个大网段按各部门人数（2的幂块大小）切开，每个小网段掐头（网络号）去尾（广播地址）就是可用主机 IP。' },
      { re: /IPv6/i, txt: 'IPv6 就是“把 32 位门牌号扩成 128 位”：解决 IPv4 地址枯竭，号称地球每粒沙子都能分一个 IP，而且砍掉了广播，改用邻居发现(NDP)。' },
      { re: /CSMA|以太网|链路/i, txt: 'CSMA/CD 就像“多人共用一个对讲机频道”：先听没人说话再讲，如果两人同时开口撞车了就立刻闭嘴，各自随机等一小会儿再讲。' },
      { re: /奈奎斯特|香农|编码|物理层|光纤|双绞线/i, txt: '物理层核心解决“怎么把 0 和 1 变成电信号/光信号在网线里跑得又快又稳”：无噪看电平数（奈氏），有噪看信噪比（香农）。' },
      { re: /VRRP|热备/i, txt: 'VRRP 就像“主备双门卫共享同一个虚拟门牌”：平时主路由器干活，一旦它宕机，备份路由器 1 秒顶上，内网电脑不用改网关照样上网。' },
      { re: /IPSec|VPN|隧道/i, txt: 'VPN 就像“在公共马路上修一条加密专属地下通道”：把公司私网数据包整包加密后，套上公网外壳穿过互联网送到分公司。' },
      { re: /PKI|RSA|国密|加密|哈希|签名/i, txt: '对称加密（AES/SM4）一把钥匙开锁适合加密大文件；非对称（RSA/SM2）公钥锁私钥开适合传密钥和签名；哈希（SHA/SM3）用来防篡改。' },
      { re: /防火墙|IDS|IPS|WAF|堡垒机/i, txt: '边界防护“各司其职”：防火墙守大门（串联），WAF 专防网站 SQL 注入（串联），IDS 旁路录像只告警，堡垒机管运维人员录屏审计。' },
      { re: /等保|安全法|个保法|风险评估/i, txt: '安全合规考的是“按级别设防线 + 算清损失账”：三级每年测评、日志留 6 个月以上；定量风评记住 SLE=价值×损失率、ALE=SLE×年次数。' },
      { re: /RAID|NAS|SAN|存储/i, txt: 'RAID 把多块硬盘拼起来提速加容错（RAID5 坏 1 盘不丢，RAID6 坏 2 盘）；NAS 传文件、SAN 传磁盘块。' },
      { re: /流水线|Cache|补码|海明码|CRC/i, txt: '硬件计算套路极固定：流水线找最慢那段 Δt，Cache 算加权平均，海明码记住 2^r ≥ k+r+1 纠1检2。' },
      { re: /知识产权|著作权|专利|软件工程|PERT/i, txt: '法规考数字（发明专利20年/实用10年/外观15年/软件著作权50年）；软工考高内聚低耦合与 PERT (O+4M+P)/6。' }
    ];
    const showKbMobileSettings = ref(false);
    const showKbFormulaDetail = ref(true);
    const activeArticleFormulaGuide = computed(() => {
      const art = activeArticle.value;
      if (!art || !art.key_formula) return null;
      const id = art.id || '';
      const mapById = {
        'subnet-calc-1': formulaList.find(f => f.id === 'f9'),
        'ipv4-frag-arp-icmp-1': formulaList.find(f => f.id === 'f17'),
        'osi-tcpip-encap-1': formulaList.find(f => f.id === 'f8'),
        'datacom-nyquist-shannon-1': formulaList.find(f => f.id === 'f6'),
        'phy-cdma-mod-mux-1': formulaList.find(f => f.id === 'f20'),
        'lan-switching-stp-1': formulaList.find(f => f.id === 'f7'),
        'wan-hdlc-ppp-window-1': formulaList.find(f => f.id === 'f21'),
        'net-tcp-1': formulaList.find(f => f.id === 'f18'),
        'routing-ospf-deepdive-1': formulaList.find(f => f.id === 'f19'),
        'net-hw-os-1': formulaList.find(f => f.id === 'f2'),
        'net-ipr-se-1': formulaList.find(f => f.id === 'f14'),
        'infosec-ir-1': formulaList.find(f => f.id === 'f10'),
        'infosec-crypto-1': formulaList.find(f => f.id === 'f16')
      };
      if (mapById[id]) return mapById[id];
      return {
        prereq: `先浏览下方「先扫盲：陌生单词与黑话词典」，搞懂这篇里的核心英文缩写再记规律。`,
        whyNeed: `下面这句是本篇最常考的浓缩口诀/规则，先在脑中想象它要解决的网工场景，再看正文里的“为什么是这样，为什么不是那样”。`,
        vars: `建议先点开正文第 1 节扫盲词典，把每个字母和关键词翻译成白话再背诵。`,
        example: '',
        trap: `切忌死背这一句话！考题常把前提条件或单位换个说法，务必结合正文里的「横向对比表」与「考场高频坑点」一起看。`
      };
    });

    const activeArticlePlainSummary = computed(() => {
      const art = activeArticle.value;
      if (!art || !art.title) return '';
      const hay = `${art.title} ${art.category || ''}`;
      const hit = kbPlainAnalogies.find(x => x.re.test(hay));
      if (hit) return hit.txt;
      const raw = String(art.summary || art.content || '').replace(/[#*`>$]/g, '').trim();
      return raw ? raw.slice(0, 95) + (raw.length > 95 ? '...' : '') : '';
    });
    function enhanceKbProseDom() {
      const el = kbProseRef.value;
      if (!el) return;
      // 1. 给正文里的英文缩写加上虚线下划线和悬停中文提示（跳过代码块、公式、链接）
      const keys = Object.keys(rkAcronymDict).filter(k => /^[A-Z0-9\-\/]{2,15}$/.test(k));
      const escaped = keys.sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      if (escaped.length > 0) {
        const rx = new RegExp(`\\b(${escaped.join('|')})\\b`, 'g');
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
        const textNodes = [];
        let n;
        while ((n = walker.nextNode())) {
          const p = n.parentElement;
          if (!p || p.closest('code, pre, a, button, .katex, .kb-term-hint, .kb-sec-badge')) continue;
          if (n.nodeValue && rx.test(n.nodeValue)) {
            rx.lastIndex = 0;
            textNodes.push(n);
          }
        }
        textNodes.forEach(node => {
          const frag = document.createDocumentFragment();
          let lastIdx = 0;
          const str = node.nodeValue;
          str.replace(rx, (match, g1, offset) => {
            if (offset > lastIdx) frag.appendChild(document.createTextNode(str.slice(lastIdx, offset)));
            const span = document.createElement('span');
            span.className = 'kb-term-hint';
            span.title = rkAcronymDict[match.toUpperCase()] || '';
            span.textContent = match;
            frag.appendChild(span);
            lastIdx = offset + match.length;
          });
          if (lastIdx < str.length) frag.appendChild(document.createTextNode(str.slice(lastIdx)));
          node.parentNode.replaceChild(frag, node);
        });
      }
      // 2. 分节手风琴折叠（h2 / h3）
      const headings = Array.from(el.querySelectorAll('h2, h3'));
      headings.forEach((h, hIdx) => {
        if (!h.classList.contains('kb-sec-heading')) {
          h.classList.add('kb-sec-heading');
          const badge = document.createElement('span');
          badge.className = 'kb-sec-badge';
          h.appendChild(badge);
          h.addEventListener('click', () => {
            const collapsed = h.dataset.collapsed === '1';
            setSectionCollapsed(h, !collapsed);
          });
        }
        const shouldCollapse = isKbCollapseMode.value && hIdx > 0;
        setSectionCollapsed(h, shouldCollapse);
      });
    }
    function setSectionCollapsed(h, collapsed) {
      h.dataset.collapsed = collapsed ? '1' : '0';
      const badge = h.querySelector('.kb-sec-badge');
      if (badge) badge.textContent = collapsed ? '▸ 点击展开' : '▾ 收起';
      const level = h.tagName;
      let sib = h.nextElementSibling;
      while (sib) {
        if (sib.tagName === 'H2' || (level === 'H3' && sib.tagName === 'H3')) break;
        if (collapsed) sib.classList.add('kb-sec-hidden');
        else sib.classList.remove('kb-sec-hidden');
        sib = sib.nextElementSibling;
      }
    }
    function toggleKbCollapseMode() {
      isKbCollapseMode.value = !isKbCollapseMode.value;
      localStorage.setItem('rk_kb_collapse', isKbCollapseMode.value ? 'true' : 'false');
      nextTick(() => enhanceKbProseDom());
      pushUiPrefsToCloud();
    }
    watch([activeArticleID, currentTab], () => {
      if (currentTab.value === 'knowledge') {
        nextTick(() => enhanceKbProseDom());
      }
    });
    // 知识库默认居中纯净精读（按需点击目录按钮展开侧栏），下午案例保留目录记忆
    const isKbSidebarOpen = ref(localStorage.getItem('rk_kb_sidebar_open') === 'true');
    const isCaseSidebarOpen = ref(localStorage.getItem('rk_case_sidebar_open') !== 'false');
    // 移动端侧边抽屉状态 (手机端默认隐藏目录，点击悬浮按钮滑出)
    const isKbMobileDrawerOpen = ref(false);
    const isCaseMobileDrawerOpen = ref(false);

    // 华为 VRP 实操全屏专注终端模式 (平板横屏与PC一键专注)
    const isLabTerminalFullscreen = ref(false);
    function toggleLabTerminalFocus() {
      isLabTerminalFullscreen.value = !isLabTerminalFullscreen.value;
    }

    // ====== 拓扑图与考题大图点击全屏放大预览体系 (手势缩放、滚轮、双击、拖拽) ======
    const isImagePreviewOpen = ref(false);
    const previewImageSrc = ref('');
    const previewImageTitle = ref('');
    const previewImageScale = ref(1);
    const previewImagePos = ref({ x: 0, y: 0 });
    let isImgDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let imgPosX = 0;
    let imgPosY = 0;
    let touchStartDist = 0;
    let touchStartScale = 1;
    let lastTapTime = 0;
    let lastTapX = 0;
    let lastTapY = 0;

    function clampPreviewPos(x, y, scale = previewImageScale.value) {
      const vw = window.innerWidth || 360;
      const vh = window.innerHeight || 640;
      const maxX = Math.max(vw * 0.35, vw * Math.max(0.5, scale - 0.3) * 0.65);
      const maxY = Math.max(vh * 0.35, vh * Math.max(0.5, scale - 0.3) * 0.65);
      return {
        x: Math.max(-maxX, Math.min(maxX, x)),
        y: Math.max(-maxY, Math.min(maxY, y))
      };
    }

    function openImagePreview(src, title) {
      if (!src) return;
      previewImageSrc.value = src;
      previewImageTitle.value = title || '试题拓扑结构与图表放大预览';
      previewImageScale.value = 1;
      previewImagePos.value = { x: 0, y: 0 };
      imgPosX = 0;
      imgPosY = 0;
      lastTapTime = 0;
      isImagePreviewOpen.value = true;
      document.body.style.overflow = 'hidden';
    }

    function closeImagePreview() {
      isImagePreviewOpen.value = false;
      previewImageScale.value = 1;
      previewImagePos.value = { x: 0, y: 0 };
      imgPosX = 0;
      imgPosY = 0;
      lastTapTime = 0;
      document.body.style.overflow = '';
    }

    function zoomPreview(delta) {
      const next = Math.max(0.5, Math.min(5, Math.round((previewImageScale.value + delta) * 10) / 10));
      previewImageScale.value = next;
      if (next <= 1) {
        previewImagePos.value = { x: 0, y: 0 };
        imgPosX = 0;
        imgPosY = 0;
      } else {
        const clamped = clampPreviewPos(imgPosX, imgPosY, next);
        imgPosX = clamped.x;
        imgPosY = clamped.y;
        previewImagePos.value = clamped;
      }
    }

    function togglePreviewZoom() {
      if (previewImageScale.value > 1.2) {
        previewImageScale.value = 1;
        previewImagePos.value = { x: 0, y: 0 };
        imgPosX = 0;
        imgPosY = 0;
      } else {
        previewImageScale.value = 2.4;
      }
    }

    function handleWheelPreview(e) {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.3 : -0.3;
      zoomPreview(delta);
    }

    function startImgDrag(e) {
      isImgDragging = true;
      dragStartX = e.clientX - imgPosX;
      dragStartY = e.clientY - imgPosY;
    }

    function onImgDrag(e) {
      if (!isImgDragging) return;
      const clamped = clampPreviewPos(e.clientX - dragStartX, e.clientY - dragStartY);
      imgPosX = clamped.x;
      imgPosY = clamped.y;
      previewImagePos.value = clamped;
    }

    function endImgDrag() {
      isImgDragging = false;
    }

    function handleTouchStart(e) {
      if (e.touches.length === 2) {
        isImgDragging = false;
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        touchStartDist = Math.hypot(dx, dy);
        touchStartScale = previewImageScale.value;
      } else if (e.touches.length === 1) {
        const tapX = e.touches[0].clientX;
        const tapY = e.touches[0].clientY;
        const now = Date.now();
        if (now - lastTapTime < 300 && Math.hypot(tapX - lastTapX, tapY - lastTapY) < 42) {
          togglePreviewZoom();
          lastTapTime = 0;
          isImgDragging = false;
          return;
        }
        lastTapTime = now;
        lastTapX = tapX;
        lastTapY = tapY;
        isImgDragging = true;
        dragStartX = tapX - imgPosX;
        dragStartY = tapY - imgPosY;
      }
    }

    function handleTouchMove(e) {
      if (e.touches.length === 2 && touchStartDist > 0) {
        e.preventDefault();
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.hypot(dx, dy);
        const factor = dist / touchStartDist;
        const next = Math.max(0.5, Math.min(5, Math.round(touchStartScale * factor * 10) / 10));
        previewImageScale.value = next;
        const clamped = clampPreviewPos(imgPosX, imgPosY, next);
        imgPosX = clamped.x;
        imgPosY = clamped.y;
        previewImagePos.value = clamped;
      } else if (e.touches.length === 1 && isImgDragging) {
        e.preventDefault();
        const clamped = clampPreviewPos(e.touches[0].clientX - dragStartX, e.touches[0].clientY - dragStartY);
        imgPosX = clamped.x;
        imgPosY = clamped.y;
        previewImagePos.value = clamped;
      }
    }

    function handleTouchEnd(e) {
      if (e.touches.length < 2) {
        touchStartDist = 0;
      }
      if (e.touches.length === 1) {
        dragStartX = e.touches[0].clientX - imgPosX;
        dragStartY = e.touches[0].clientY - imgPosY;
      }
      if (e.touches.length === 0) {
        isImgDragging = false;
        if (previewImageScale.value <= 1) {
          imgPosX = 0;
          imgPosY = 0;
          previewImagePos.value = { x: 0, y: 0 };
        }
      }
    }

    function toggleKbSidebar() {
      isKbSidebarOpen.value = !isKbSidebarOpen.value;
      try { localStorage.setItem('rk_kb_sidebar_open', isKbSidebarOpen.value); } catch(e){}
      pushUiPrefsToCloud();
    }

    function toggleCaseSidebar() {
      isCaseSidebarOpen.value = !isCaseSidebarOpen.value;
      try { localStorage.setItem('rk_case_sidebar_open', isCaseSidebarOpen.value); } catch(e){}
      pushUiPrefsToCloud();
    }

    // 当前选中的知识点文章（计算属性，若未显式选择则默认指向首篇）
    const activeArticle = computed(() => {
      if (!knowledgeArticles.value || knowledgeArticles.value.length === 0) return null;
      if (activeArticleID.value) {
        const found = knowledgeArticles.value.find(a => a.id === activeArticleID.value);
        if (found) return found;
      }
      return knowledgeArticles.value[0];
    });

    // 动态提取文章内所有标题形成目录大纲 (TOC)
    // 清洗数据库预置文本/标题中的原生 Emoji（与 Lucide SVG 视觉规范保持全站统一）
    const UI_EMOJI_STRIP_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{23E9}-\u{23FA}\u{2B50}\u{2B55}\u{231A}\u{231B}\uFE0F]/gu;
    function stripUiEmoji(str) {
      return String(str || '').replace(UI_EMOJI_STRIP_RE, '').replace(/\s{2,}/g, ' ').trim();
    }

    const activeArticleHeadings = computed(() => {
      if (!activeArticle.value || !activeArticle.value.content) return [];
      const lines = activeArticle.value.content.split('\n');
      const list = [];
      lines.forEach(line => {
        const trimmed = line.trim();
        if (trimmed.startsWith('### ')) {
          list.push({ level: 3, text: stripUiEmoji(trimmed.replace(/^###\s+/, '').replace(/\*\*/g, '')) });
        } else if (trimmed.startsWith('## ')) {
          list.push({ level: 2, text: stripUiEmoji(trimmed.replace(/^##\s+/, '').replace(/\*\*/g, '')) });
        } else if (trimmed.startsWith('# ')) {
          list.push({ level: 1, text: stripUiEmoji(trimmed.replace(/^#\s+/, '').replace(/\*\*/g, '')) });
        }
      });
      return list;
    });

    // 平滑滚动定位至对应小节
    function scrollToHeading(text) {
      const container = document.querySelector('.kb-prose');
      if (!container) return;
      const headers = container.querySelectorAll('h1, h2, h3, h4');
      for (const h of headers) {
        const cleanText = h.textContent.replace(/[\s\u200B-\u200D\uFEFF]/g, '');
        const targetText = text.replace(/[\s\u200B-\u200D\uFEFF]/g, '');
        if (cleanText.includes(targetText) || targetText.includes(cleanText)) {
          h.scrollIntoView({ behavior: 'smooth', block: 'start' });
          h.classList.add('text-indigo-500', 'transition-colors');
          setTimeout(() => {
            h.classList.remove('text-indigo-500');
          }, 1800);
          break;
        }
      }
    }
    // 核心公式清洗函数：仅去除冗余前缀或孤立的单个 $，保留合法的 $...$ / $$...$$ 公式边界
    function cleanFormula(formula) {
      if (!formula) return '';
      let s = String(formula).trim();
      s = s.replace(/^\$\s*核心考点公式:\s*/, '');
      const dollarCount = (s.match(/(?<!\\)\$/g) || []).length;
      if (dollarCount === 1 && s.startsWith('$')) {
        s = s.slice(1).trim();
      }
      return s;
    }
    const knowledgeSubjectFilter = ref('all');
    const filteredKnowledgeBySubject = computed(() => {
      if (knowledgeSubjectFilter.value === 'net') {
        return knowledgeArticles.value.filter(a => !(a.category || '').startsWith('信息安全'));
      }
      if (knowledgeSubjectFilter.value === 'sec') {
        return knowledgeArticles.value.filter(a => (a.category || '').startsWith('信息安全'));
      }
      return knowledgeArticles.value;
    });
    const knowledgeCategories = computed(() => {
      const set = new Set(filteredKnowledgeBySubject.value.map(a => a.category));
      return Array.from(set);
    });
    // 知识库按「基础入门 → 物理链路 → IP网络与传输 → 动态路由与园区高可用 → 安全与排错实战 → 第6版前沿 → 考前冲刺」顺序排列
    const kbSortOrder = {
      'base-conv-1': 1, 'net-hw-os-1': 2, 'net-ipr-se-1': 3, 'osi-tcpip-encap-1': 4, 'datacom-nyquist-shannon-1': 5,
      'phy-cdma-mod-mux-1': 6, 'wiring-cabling-1': 7, 'vlsm-cabling-table-guide': 8,
      'subnet-calc-1': 9, 'ipv4-frag-arp-icmp-1': 10, 'lan-switching-stp-1': 11, 'qinq-vlanmap-vendor-1': 12, 'wan-hdlc-ppp-window-1': 13,
      'net-tcp-1': 14, 'services-dns-dhcp-web-ftp-1': 15, 'winserver-vpn-services-1': 16,
      'routing-ospf-deepdive-1': 17, 'routing-bgp-selection-1': 18, 'routing-rip-policy-1': 19, 'multicast-qos-1': 20, 'campus-ha-l2sec-1': 21,
      'crypto-security-1': 22, 'sec-law-level2-1': 23, 'huawei-case-1': 24, 'display-tshoot-guide': 25,
      'netmgmt-snmp-tshoot-1': 26, 'net-linux-vpn-1': 27,
      'wlan-capwap-1': 28, 'ipv6-transition-1': 29, 'sdn-vxlan-1': 30,
      'net-6ed-access-mpls-1': 31, 'net-6ed-wireless-sec-1': 32, 'storage-wifi6-sec-1': 33, 'must-pass-100': 34,
      // 题库增补文章：插在同主题的老文章旁边
      'kb-extra-calc-datacom': 5.5, 'kb-extra-wan-cidr-nat': 13.5, 'kb-extra-newsyl': 12.5,
      'kb-extra-ospf': 17.2, 'kb-extra-bgp': 18.2, 'kb-extra-vrrp-bfd': 21.2, 'kb-extra-l2sec': 21.5,
      'kb-extra-ipsec-vpn': 22.2, 'kb-extra-attacks': 22.4, 'kb-extra-ir-djbh': 23.5,
      'infosec-crypto-1': 101, 'infosec-pki-1': 102, 'infosec-ac-1': 103, 'infosec-os-1': 104, 'infosec-app-1': 105,
      'infosec-proto-1': 106, 'infosec-perimeter-1': 107, 'infosec-djbh-1': 108, 'infosec-ir-1': 109, 'infosec-case-1': 110
    };
    const masteredArticleIds = ref((a => Array.isArray(a) ? a : [])(readScopedJson('rk_mastered_articles', [])));
    const masteredFormulaIds = ref((a => Array.isArray(a) ? a : [])(readScopedJson('rk_mastered_formulas', [])));
    const kbOnlyWeakOrUnmastered = ref(false);
    const formulaOnlyUnmastered = ref(false);
    const weakDomainCounts = computed(() => {
      const map = {};
      (wrongBookList.value || []).forEach(q => {
        const d = q.domain || '';
        if (d) map[d] = (map[d] || 0) + 1;
      });
      return map;
    });
    function isWeakArticle(art) {
      if (!art || !art.related_domain) return false;
      return (weakDomainCounts.value[art.related_domain] || 0) > 0;
    }
    function isArticleMastered(id) {
      return masteredArticleIds.value.includes(id);
    }
    function toggleMasteredArticle(id) {
      if (!id) return;
      const idx = masteredArticleIds.value.indexOf(id);
      if (idx >= 0) masteredArticleIds.value.splice(idx, 1);
      else masteredArticleIds.value.push(id);
      writeScopedJson('rk_mastered_articles', masteredArticleIds.value);
      pushUserKVState('mastered_articles', masteredArticleIds.value, 400);
    }
    const activeFormulaId = ref('f9');
    const activeFormulaStepTab = ref('why');
    const formulaGroupFilter = ref('all');
    function selectFormulaCard(id) {
      if (activeFormulaId.value === id) {
        activeFormulaId.value = '';
      } else {
        activeFormulaId.value = id;
        activeFormulaStepTab.value = 'why';
      }
    }
    function isFormulaMastered(id) {
      return masteredFormulaIds.value.includes(id);
    }
    function toggleMasteredFormula(id) {
      if (!id) return;
      const idx = masteredFormulaIds.value.indexOf(id);
      if (idx >= 0) {
        masteredFormulaIds.value.splice(idx, 1);
      } else {
        masteredFormulaIds.value.push(id);
        // 吃透当前这条后，自动展开下一条未吃透的公式
        const next = displayedFormulaList.value.find(x => x.id !== id && !masteredFormulaIds.value.includes(x.id));
        if (next) {
          activeFormulaId.value = next.id;
          activeFormulaStepTab.value = 'why';
        }
      }
      writeScopedJson('rk_mastered_formulas', masteredFormulaIds.value);
      pushUserKVState('mastered_formulas', masteredFormulaIds.value, 400);
    }
    function isWeakFormula(f) {
      if (!f) return false;
      const tagMap = {
        'IP子网': '计算机网络基础', '物理层': '物理层与数据通信', '通信基础': '物理层与数据通信',
        '链路层': '局域网与城域网', '传输层': '计算机网络基础', '网络时延': '计算机网络基础',
        '硬件计算': '计算机硬件基础', '存储计算': '计算机硬件基础', '存储阵列': '计算机硬件基础',
        '硬件基础': '计算机硬件基础', '存储系统': '计算机硬件基础', '软件工程': '计算机硬件基础',
        '信安风评': '安全工程与等级保护', '密码计算': '密码学基础与应用'
      };
      const dom = tagMap[f.tag];
      return dom ? (weakDomainCounts.value[dom] || 0) > 0 : false;
    }
    const displayedFormulaList = computed(() => {
      const groups = {
        core: ['f9', 'f6', 'f5', 'f7', 'f17', 'f19'],
        hw: ['f1', 'f2', 'f3', 'f4', 'f11', 'f15'],
        net: ['f8', 'f12', 'f13', 'f18', 'f20', 'f21'],
        sec: ['f10', 'f14', 'f16']
      };
      let list = [...formulaList];
      if (formulaGroupFilter.value !== 'all' && groups[formulaGroupFilter.value]) {
        list = list.filter(f => groups[formulaGroupFilter.value].includes(f.id));
      }
      if (formulaOnlyUnmastered.value) {
        list = list.filter(f => !isFormulaMastered(f.id));
      }
      // 薄弱优先、已吃透沉底
      return list.sort((a, b) => {
        const am = isFormulaMastered(a.id) ? 1 : 0;
        const bm = isFormulaMastered(b.id) ? 1 : 0;
        if (am !== bm) return am - bm;
        const aw = isWeakFormula(a) ? 0 : 1;
        const bw = isWeakFormula(b) ? 0 : 1;
        return aw - bw;
      });
    });

    const filteredKnowledgeArticles = computed(() => {
      let list = [...filteredKnowledgeBySubject.value];
      list.sort((a, b) => {
        const am = isArticleMastered(a.id) ? 1 : 0;
        const bm = isArticleMastered(b.id) ? 1 : 0;
        if (am !== bm) return am - bm;
        const aw = isWeakArticle(a) ? 0 : 1;
        const bw = isWeakArticle(b) ? 0 : 1;
        if (aw !== bw) return aw - bw;
        return (kbSortOrder[a.id] || 999) - (kbSortOrder[b.id] || 999);
      });
      if (kbOnlyWeakOrUnmastered.value) {
        list = list.filter(a => !isArticleMastered(a.id));
      }
      if (selectedKnowledgeCategory.value) {
        list = list.filter(a => a.category === selectedKnowledgeCategory.value);
      }
      if (knowledgeSearchQuery.value && knowledgeSearchQuery.value.trim()) {
        const q = knowledgeSearchQuery.value.trim().toLowerCase();
        list = list.filter(a =>
          (a.title && a.title.toLowerCase().includes(q)) ||
          (a.key_formula && a.key_formula.toLowerCase().includes(q)) ||
          (a.description && a.description.toLowerCase().includes(q)) ||
          (a.category && a.category.toLowerCase().includes(q))
        );
      }
      return list;
    });
    const currentArticleIndex = computed(() => {
      const curId = activeArticle.value ? activeArticle.value.id : activeArticleID.value;
      return filteredKnowledgeArticles.value.findIndex(a => a.id === curId);
    });
    watch(filteredKnowledgeArticles, (list) => {
      if (list.length > 0 && (!activeArticle.value || !list.some(a => a.id === activeArticle.value.id))) {
        activeArticleID.value = getPreferredKbArticleId(list);
      }
    });
    const hasPrevArticle = computed(() => currentArticleIndex.value > 0);
    const hasNextArticle = computed(() => {
      const idx = currentArticleIndex.value;
      return idx >= 0 && idx < filteredKnowledgeArticles.value.length - 1;
    });
    function goToAdjacentArticle(delta) {
      const list = filteredKnowledgeArticles.value;
      const nextIdx = currentArticleIndex.value + delta;
      if (nextIdx >= 0 && nextIdx < list.length) {
        skipNextKbScrollRestore = true;
        activeArticleID.value = list[nextIdx].id;
        nextTick(() => {
          const el = document.querySelector('.kb-prose');
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
    }

    // 进制与子网实战演练场
    const calcIP = ref('192.168.10.138');
    const calcPrefix = ref(26);
    const calcSubnetResult = ref(null);
    const calcDecimal = ref(218);
    const calcRadixResult = ref(null);

    // 口算自测题状态
    const quizSubnetIP = ref('192.168.1.138');
    const quizSubnetPrefix = ref(26);
    const userQuizNet = ref('');
    const userQuizBcast = ref('');
    const quizExpectedNet = ref('192.168.1.128');
    const quizExpectedBcast = ref('192.168.1.191');
    const quizCheckResult = ref(null);

    // ================= 下午案例大题 (Afternoon Cases) =================
    const cases = shallowRef([]);
    const activeCaseId = ref('');
    const selectedCaseYear = ref('');
    const caseYears = computed(() => {
      const set = new Set(cases.value.map(c => c.year).filter(Boolean));
      return Array.from(set);
    });
    const filteredCases = computed(() => {
      if (!selectedCaseYear.value) return cases.value;
      return cases.value.filter(c => c.year === selectedCaseYear.value);
    });
    const activeCase = computed(() => cases.value.find(c => c.id === activeCaseId.value) || (cases.value.length ? cases.value[0] : null));
    const caseAnswers = reactive({});
    const caseResult = ref(null);
    const isSubmittingCase = ref(false);

    // ================= 名师考点动态变式题引擎 =================
    const variantType = ref('subnet'); // subnet, pipeline, raid, channel
    const dynamicQuestion = ref(null);
    const variantUserAnswer = ref('');
    const variantSubmitted = ref(false);
    const isVariantLoading = ref(false);

    // ================= 英语专业词库与 71~75 完形 =================
    const englishSubTab = ref('terms'); // 'terms' | 'cloze'
    const englishTerms = shallowRef([]);
    const englishSearchTerm = ref('');
    const englishSelectedCat = ref('');
    const isEnglishTermsLoading = ref(false);

    const englishCategories = computed(() => {
      const set = new Set(englishTerms.value.map(t => t.category));
      return Array.from(set);
    });

    const filteredEnglishTerms = computed(() => {
      let list = englishTerms.value;
      if (englishSelectedCat.value) {
        list = list.filter(t => t.category === englishSelectedCat.value);
      }
      if (englishSearchTerm.value && englishSearchTerm.value.trim()) {
        const q = englishSearchTerm.value.trim().toLowerCase();
        list = list.filter(t =>
          t.term.toLowerCase().includes(q) ||
          t.translation.toLowerCase().includes(q) ||
          (t.exam_point && t.exam_point.toLowerCase().includes(q))
        );
      }
      return list;
    });

    // 华为 VRP 下午案例实操模拟机状态
    const labs = shallowRef([]);
    const activeLabId = ref('lab-vlan-trunk');
    const showLabSolution = ref(false);
    const labTerminalLines = ref([]);
    const labCommandInput = ref('');
    const labCommandHistory = ref([]);
    const labHistoryIndex = ref(-1);
    const labCheckResults = reactive(loadLocalJsonSafe(scopedKey('rk_lab_progress_v1'), {}));
    const terminalScreenRef = ref(null);
    const labInputRef = ref(null);

    // 虚拟设备内存配置状态
    const currentDeviceHostname = ref('Switch-A');
    const currentDeviceMode = ref('user'); // user, system, interface, subif, eth-trunk, vlanif, ospf, ospf-area, ospfv3, acl, pool, bfd, bgp, fw-zone, sec-policy, sec-rule
    const currentSubViewParam = ref('');
    const deviceConfig = reactive({
      vlans: new Set([1]),
      interfaces: {},
      subInterfaces: {},
      ethTrunks: {},
      stp: { mode: 'stp', roots: {}, bpduProtection: false },
      ospf: { processId: null, routerId: '', areas: {}, areaOptions: {}, imports: [] },
      ipv6: { enabled: false },
      ospfv3: { processId: null, routerId: '' },
      l2sec: { dhcpSnooping: false, daiEnabled: false },
      acl: {},
      dhcp: { enabled: false, pools: {} },
      staticRoutes: [],
      bfd: { enabled: false },
      bgp: { asNumber: null, routerId: '', peers: {}, imports: [] },
      firewall: { zones: { trust: [], untrust: [], dmz: [], local: [] }, rules: {}, natServers: [] },
      tshootDisplayed: false
    });

    // 统计指标
    const stats = reactive({
      streak_days: 0,
      today_answered: 0,
      total_answered: 0,
      overall_accuracy: 0,
      wrong_book_count: 0,
      total_in_bank: 0,
      due_reviews_count: 0,
      domain_accuracy: []
    });

    const hasDomainData = computed(() => {
      return stats.domain_accuracy && stats.domain_accuracy.length > 0 && stats.total_answered > 0;
    });

    // 软考考期与科目调度
    const subjects = ref([]);
    const showExamDateModal = ref(false);
    const editingSubjectName = ref('');
    const editingExamDate = ref('');
    const nowTimestamp = ref(Date.now());
    let lastLoginDayTick = 0;
    setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      const now = Date.now();
      if (isLoggedIn.value) {
        if (currentTab.value === 'dashboard') {
          nowTimestamp.value = now;
        }
      } else if (now - lastLoginDayTick >= 60000) {
        lastLoginDayTick = now;
        nowTimestamp.value = now;
      }
    }, 1000);

    const networkExamSubject = computed(() => subjects.value.find(s => s.name === '软考网络工程师') || {});
    const securityExamSubject = computed(() => subjects.value.find(s => s.name === '信息安全工程师') || {});
    // 登录页极简倒计时天数计算 (默认按 2027 上半年考期 2027-05-22 自动推导)
    const loginCountdownDays = computed(() => {
      const targetDateStr = networkExamSubject.value?.exam_date || '2027-05-22 09:00:00';
      const target = new Date(targetDateStr.replace(/-/g, '/')).getTime();
      const diff = Math.max(0, target - nowTimestamp.value);
      return Math.floor(diff / (1000 * 3600 * 24));
    });

    // 题库与刷题
    const categories = ref([]);
    const selectedSubject = ref(activeExamTrack.value === 'security' ? '信息安全工程师' : '软考网络工程师');
    const selectedDomain = ref('');
    const selectedDifficulty = ref(''); // 1 简单, 2 中等, 3 困难
    const selectedOrder = ref('default'); // default, diff_asc (简单到困难), diff_desc
    const questions = shallowRef([]);
    const currentIndex = ref(0);
    const isReciteMode = ref(false);
    const showAnswerSheet = ref(false);
    const userNote = ref('');
    const isSavingNote = ref(false);
    const spellingInput = ref('');
    const caseFillInputs = ref([]);

    const answeredState = reactive({
      hasAnswered: false,
      userAnswer: '',
      displayUserAnswer: '',
      isCorrect: false,
      isInWrongBook: false,
      consecutiveCorrect: 0,
      blankResults: [],
      targetBlanks: []
    });

    // AI 状态
    const isAILoading = ref(false);
    const aiPromptType = ref('');
    const aiResult = ref('');
    const customQuestionText = ref('');
    const aiChatHistory = ref([]);
    const showAISettingsModal = ref(false);
    const isTestingAI = ref(false);
    const aiTestResult = ref(null);
    const showAIDiagnosisModal = ref(false);
    const isDiagnosing = ref(false);
    const aiDiagnosisResult = ref('');
    const aiDiagnosisReports = ref([]);
    const activeDiagnosisReportId = ref(0);
    const showAIMemoryModal = ref(false);
    const aiMemories = ref([]);
    const isLoadingMemories = ref(false);
    const newMemoryForm = reactive({ category: 'preference', domain: '', summary: '', is_pinned: true });
    const aiConfigForm = reactive({ base_url: '', model: '', api_key: '', has_key: false, masked_key: '' });

    // 下午案例大题 AI 答疑与拓扑分析状态
    const caseAIResult = ref('');
    const isCaseAILoading = ref(false);
    const caseAIPromptType = ref('');
    const caseCustomQuestion = ref('');
    const caseAIChatHistory = ref([]);

    // 知识精讲库 AI 速记与仿真测验状态
    const kbAIResult = ref('');
    const isKbAILoading = ref(false);
    const kbAIPromptType = ref('');
    const kbCustomQuestion = ref('');
    const kbAIChatHistory = ref([]);

    // 华为 VRP 实操 AI 排错状态
    const labAIResult = ref('');
    const isLabAILoading = ref(false);
    const labCustomQuestion = ref('');
    const labAIChatHistory = ref([]);

    // 模考趋势、弱项微测、下午案例小步核对与闪卡状态
    const examHistory = ref([]);
    const weaknessQuizResult = ref('');
    const isWeaknessQuizLoading = ref(false);
    const subQChecked = reactive({});
    const subQCheckResults = reactive({});
    const subQChecking = reactive({});
    const practiceMode = ref('normal'); // 'normal' | 'wrong' | 'wrong_stubborn'
    const showFlashcardModal = ref(false);
    const flashcardIdx = ref(0);
    const isFlashcardFlipped = ref(false);
    // [已模块化] netFlashcards / secFlashcards 已从 /static/app/data-presets.js 注入
    const examFlashcards = computed(() => activeExamTrack.value === 'security' ? secFlashcards : netFlashcards);

    // 模考状态 (2026 官方 240 分钟机考连考 + 整套下午 4 题 75 分仿真)
    const selectedExamSubject = ref(activeExamTrack.value === 'security' ? '信息安全工程师' : '软考网络工程师');
    const examSubjectOptions = computed(() => {
      const active = (subjects.value || []).filter(s => s.is_active && s.name !== '英语专项');
      return active.length > 0 ? active : [{ name: '软考网络工程师', display_name: '软考网络工程师（中级）' }];
    });
    const examLaunchMode = ref('linked'); // 'linked' | 'morning' | 'afternoon'
    const afternoonPaperSets = shallowRef([]);
    const selectedAfternoonYear = ref('');
    const afternoonReadiness = reactive({
      estimated_score: 0,
      is_pass_ready: false,
      total_attempts: 0,
      paper_count: 0,
      best_paper_score: 0,
      latest_paper_score: 0,
      category_stats: [
        { group: '园区规划与综合布线', attempts: 0, earned_score: 0, total_score: 0, avg_rate: 0 },
        { group: '局域网与交换配置', attempts: 0, earned_score: 0, total_score: 0, avg_rate: 0 },
        { group: '路由协议与排错', attempts: 0, earned_score: 0, total_score: 0, avg_rate: 0 },
        { group: '网络安全与运维服务', attempts: 0, earned_score: 0, total_score: 0, avg_rate: 0 }
      ],
      recent_papers: []
    });
    const isEnforce90MinLimit = ref(true); // 严格遵循90分钟禁交卷纪律 (支持刷题调试时临时解禁)
    const examState = reactive({
      isStarted: false,
      isSubmitted: false,
      isSubmitting: false,
      isLinkedMode: true,
      remainingSeconds: 7200, // 120 分钟科目一
      elapsedSeconds: 0,
      minAdvanceSeconds: 5400, // 满 90 分钟方允许交卷
      paperId: '', // 后端 /exam/generate 返回的试卷标识，交卷时回传
      timerInterval: null
    });
    const examQuestions = ref([]);
    const examCurrentIndex = ref(0);
    const examUserAnswers = reactive({});
    const examDisplayAnswers = reactive({});
    const examFlaggedMap = reactive({});
    const showExamDraftPad = ref(false);
    const examDraftPadText = ref('');
    const savedExamDraftInfo = ref(null);
    const paperExamState = reactive({
      isStarted: false,
      isSubmitted: false,
      isSubmitting: false,
      year: '',
      totalScore: 75,
      cases: [],
      activeIdx: 0,
      remainingSeconds: 7200,
      elapsedSeconds: 0,
      carryoverSeconds: 0,
      morningScore: -1,
      timerInterval: null
    });
    const paperExamAnswers = reactive({});
    const paperExamResult = ref(null);
    const paperResultExpanded = reactive({});
    const examResult = reactive({
      score: 0,
      total: 75,
      is_pass: false,
      correct_count: 0,
      wrong_count: 0,
      unanswered_count: 0,
      duration_seconds: 0,
      domain_stats: [],
      wrong_questions: [],
      review_items: []
    });
    const examReviewFilter = ref('wrong'); // 'wrong' | 'unanswered' | 'all'

    // 错题本与SRS
    const reviewSubTab = ref('wrong');
    const wrongBookList = ref([]);
    const wrongRevealedMap = reactive({});
    const srsList = ref([]);
    const srsCardState = reactive({});

    // 弹窗状态
    const showImportModal = ref(false);
    const importType = ref('morning'); // 'morning' | 'afternoon'
    const importJsonText = ref('');
    const isImporting = ref(false);
    const importPlaceholder = computed(() => {
      if (importType.value === 'morning') {
        return `[
{
"subject": "软考网络工程师",
"domain": "路由与交换技术",
"type": "single",
"title": "在 OSPF 协议中...",
"options": ["A. 选项一", "B. 选项二", "C. 选项三", "D. 选项四"],
"answer": "A",
"explanation": "详细解析...",
"difficulty": 3
}
]`;
      }
      return `[
{
"id": "case-2024-usg-firewall",
"year": "2024年下半年",
"paper_number": 4,
"category": "网络安全与防火墙",
"title": "试题四：华为 USG 防火墙安全区域、NAT 与安全策略配置",
"total_score": 20,
"background": "某企业出口部署华为 USG 防火墙，Trust 区域连接内网 192.168.10.0/24...",
"topology_text": "[内网 Trust] --- G1/0/1 [USG] G1/0/2 --- [Internet Untrust]",
"questions": [
  {
    "sub_index": 1,
    "title": "问题 1：安全区域与接口绑定",
    "type": "fill",
    "question": "[USG] firewall zone (1)\\n[USG-zone-trust] add interface (2)",
    "blanks": [
      {
        "index": 1,
        "prompt": "进入信任区域",
        "answers": ["trust"],
        "explanation": "内网办公区应划入 Trust 安全区域（默认优先级 85）。",
        "score": 2
      },
      {
        "index": 2,
        "prompt": "将内网接口 G1/0/1 加入区域",
        "answers": ["GigabitEthernet 1/0/1", "g1/0/1"],
        "explanation": "华为防火墙接口必须加入安全区域后才能正常转发流量。",
        "score": 2
      }
    ]
  }
]
}
]`;
    });
    const showPasswordModal = ref(false);
    const pwdForm = reactive({ old_password: '', new_password: '' });
    const showAddModal = ref(false);
    const newQuestionOptionsText = ref('');
    const newQuestion = reactive({
      subject: '软考网络工程师',
      domain: '路由与交换（OSPF/BGP/VLAN）',
      type: 'single',
      title: '',
      options: [],
      answer: 'A',
      difficulty: 3,
      explanation: ''
    });

    let accuracyChartInstance = null;
    let examRadarChartInstance = null;

    // 通用 HTTP 请求封装
    async function api(path, options = {}) {
      const headers = { 'Content-Type': 'application/json', ...options.headers };
      if (token.value) {
        headers['Authorization'] = `Bearer ${token.value}`;
      }
      const res = await fetch(`/api${path}`, { ...options, headers });
      
      let data = null;
      try {
        data = await res.json();
      } catch (e) {
        data = {};
      }

      if (res.status === 401) {
        // 登录与注册认证接口若返回 401，保留并展示后端返回的真实错误信息（如用户名/密码错误，剩余尝试次数）
        if (path.startsWith('/auth/')) {
          throw new Error(data && data.error ? data.error : '用户名或密码错误');
        }
        // 其他受保护接口若返回 401，说明现有 JWT Token 已经失效或过期
        const expiredMsg = data && data.error ? data.error : '登录凭证已失效，请重新登录';
        resetSessionState();
        loginError.value = expiredMsg;
        throw new Error(expiredMsg);
      }

      if (!res.ok) {
        throw new Error(data && data.error ? data.error : '请求失败');
      }
      return data;
    }

    // 登录或注册
    async function handleAuthSubmit() {
      loginError.value = '';
      const username = (loginForm.username || '').trim();
      const password = (loginForm.password || '').trim();

      if (!username) {
        loginError.value = '请输入用户名';
        return;
      }
      if (!password) {
        loginError.value = '请输入密码';
        return;
      }

      if (authMode.value === 'register') {
        if (username.length < 2 || username.length > 20) {
          loginError.value = '用户名长度需在 2 到 20 个字符之间';
          return;
        }
        if (password.length < 6) {
          loginError.value = '为了保障公网部署安全，密码长度至少需要 6 位';
          return;
        }
        if (password !== (regConfirmPassword.value || '').trim()) {
          loginError.value = '两次输入的密码不一致，请核对';
          return;
        }
      }

      isLoggingIn.value = true;
      try {
        const endpoint = authMode.value === 'login' ? '/auth/login' : '/auth/register';
        const res = await api(endpoint, {
          method: 'POST',
          body: JSON.stringify({
            username: username,
            password: password
          })
        });
        token.value = res.token;
        currentUsername.value = res.username || username;
        localStorage.setItem('rk_token', res.token);
        localStorage.setItem('rk_username', currentUsername.value);
        isAdmin.value = false; // 以 /profile 返回的 is_admin 为准
        localStorage.removeItem('rk_is_admin');
        loginForm.password = '';
        regConfirmPassword.value = '';
        isDefaultPassword.value = !!res.is_default_password;
        showPasswordModal.value = !!res.is_default_password;
        await initAppData();
      } catch (e) {
        loginError.value = e.message;
      } finally {
        isLoggingIn.value = false;
      }
    }

    async function completeExternalAuth(res) {
      if (!res || !res.token) return;
      token.value = res.token;
      currentUsername.value = res.username || '';
      localStorage.setItem('rk_token', res.token);
      localStorage.setItem('rk_username', currentUsername.value);
      isAdmin.value = false; // 以 /profile 返回的 is_admin 为准
      localStorage.removeItem('rk_is_admin');
      loginForm.password = '';
      regConfirmPassword.value = '';
      isDefaultPassword.value = !!res.is_default_password;
      showPasswordModal.value = !!res.is_default_password;
      await initAppData();
    }

    // 统一清理会话态：登出、api() 与 streamAIRequest 遇 401 时共用，避免上一个用户的状态残留
    function resetSessionState() {
      userNavigatedTab = false;
      programmaticTabTarget = '';
      if (examState.timerInterval) {
        clearInterval(examState.timerInterval);
        examState.timerInterval = null;
      }
      if (paperExamState.timerInterval) {
        clearInterval(paperExamState.timerInterval);
        paperExamState.timerInterval = null;
      }
      resetCaseTimer();
      try { stopAI(); } catch (e) {}
      try { stopCaseAI(); } catch (e) {}
      try { stopKbAI(); } catch (e) {}
      try { stopLabAI(); } catch (e) {}
      try { stopDiagnosis(); } catch (e) {}
      try { stopWeaknessQuiz(); } catch (e) {}
      if (autoNextTimer) { clearTimeout(autoNextTimer); autoNextTimer = null; }
      if (lightStatsTimer) { clearTimeout(lightStatsTimer); lightStatsTimer = null; }
      loadQuestionsSeq++;
      cancelOfficialSubmitConfirm();
      clearPendingKVStates();
      Object.keys(essayGradeResults).forEach(k => delete essayGradeResults[k]);
      Object.keys(essayGrading).forEach(k => delete essayGrading[k]);
      Object.keys(subQChecked).forEach(k => delete subQChecked[k]);
      Object.keys(subQCheckResults).forEach(k => delete subQCheckResults[k]);
      Object.keys(subQChecking).forEach(k => delete subQChecking[k]);
      Object.keys(paperResultExpanded).forEach(k => delete paperResultExpanded[k]);
      if (accuracyChartInstance) { try { accuracyChartInstance.destroy(); } catch (e) {} accuracyChartInstance = null; }
      if (examTrendChartInstance) { try { examTrendChartInstance.destroy(); } catch (e) {} examTrendChartInstance = null; }
      if (examRadarChartInstance) { try { examRadarChartInstance.destroy(); } catch (e) {} examRadarChartInstance = null; }
      authMode.value = 'login';
      loginForm.username = '';
      loginForm.password = '';
      loginError.value = '';
      cloudPaperExamDraftCache = null;
      activeNavDropdown.value = null;
      showPracticeNotePanel.value = false;
      showPracticeAiPanel.value = false;
      showPracticePrefs.value = false;
      showLabSelectorModal.value = false;
      isZenMode.value = false;
      showScratchpad.value = false;
      showShortcutsModal.value = false;
      isCmdOpen.value = false;
      showShareModal.value = false;
      showExamDateModal.value = false;
      showAISettingsModal.value = false;
      showAIDiagnosisModal.value = false;
      showFlashcardModal.value = false;
      showImportModal.value = false;
      showAddModal.value = false;
      showVocabModal.value = false;
      token.value = '';
      currentUsername.value = '';
      isAdmin.value = false;
      isDefaultPassword.value = false;
      showPasswordModal.value = false;
      savedExamDraftInfo.value = null;
      lastStudyRecord.value = null;
      examState.isStarted = false;
      examState.isSubmitted = false;
      examState.isSubmitting = false;
      paperExamState.isStarted = false;
      paperExamState.isSubmitted = false;
      paperExamState.isSubmitting = false;
      caseResult.value = null;
      paperExamResult.value = null;
      questions.value = [];
      cases.value = [];
      categories.value = [];
      afternoonPaperSets.value = [];
      leaderboardData.total_users = 0;
      leaderboardData.my_rank = 0;
      leaderboardData.rankings = [];
      hasTriggeredInitialQuestions = false;
      dashboardStatsDirty = false;
      wrongBookList.value = [];
      srsList.value = [];
      examHistory.value = [];
      Object.assign(stats, {
        streak_days: 0,
        today_answered: 0,
        total_answered: 0,
        overall_accuracy: 0,
        wrong_book_count: 0,
        total_in_bank: 0,
        due_reviews_count: 0,
        domain_accuracy: []
      });
      // 刷题 / 模考 / 案例 / AI / SRS 内存状态
      const defaultSubj = activeExamTrack.value === 'security' ? '信息安全工程师' : '软考网络工程师';
      selectedSubject.value = defaultSubj;
      selectedExamSubject.value = defaultSubj;
      selectedDomain.value = '';
      selectedDifficulty.value = '';
      selectedOrder.value = 'default';
      practiceMode.value = 'normal';
      currentIndex.value = 0;
      examState.paperId = '';
      examState.remainingSeconds = 7200;
      examState.elapsedSeconds = 0;
      examQuestions.value = [];
      examCurrentIndex.value = 0;
      [examUserAnswers, examDisplayAnswers, examFlaggedMap, paperExamAnswers, caseAnswers, srsCardState, wrongRevealedMap].forEach(o => {
        Object.keys(o).forEach(k => delete o[k]);
      });
      paperExamState.cases = [];
      activeCaseId.value = '';
      selectedCaseYear.value = '';
      activeArticleID.value = '';
      kbLastArticleState = { net: '', sec: '', scroll: {}, updatedAt: 0 };
      isKbReciteMode.value = false;
      isKbFocusMode.value = false;
      aiResult.value = '';
      aiChatHistory.value = [];
      caseAIResult.value = '';
      caseAIChatHistory.value = [];
      kbAIResult.value = '';
      kbAIChatHistory.value = [];
      labAIResult.value = '';
      labAIChatHistory.value = [];
      aiDiagnosisResult.value = '';
      aiDiagnosisReports.value = [];
      activeDiagnosisReportId.value = 0;
      aiMemories.value = [];
      showAIMemoryModal.value = false;
      weaknessQuizResult.value = '';
      masteredArticleIds.value = [];
      masteredFormulaIds.value = [];
      secLabPassed.value = {};
      Object.keys(labCheckResults).forEach(k => delete labCheckResults[k]);
      vocabBook.value = [];
      flashcardMastery.value = {};
      scratchpadNote.value = '';
      scratchStrokes = [];
      scratchpadPanelPos.value = null;
      scratchpadPanelSize.value = { w: 460, h: 460 };
      currentTab.value = 'dashboard';
      localStorage.removeItem('rk_token');
      localStorage.removeItem('rk_username');
      localStorage.removeItem('rk_is_admin');
      loadHeroLayoutMemory();
      loadSplitWidths();
      try {
        window.dispatchEvent(new Event('rk-sync-panel-sizes'));
        window.dispatchEvent(new Event('rk-sync-study-focus'));
      } catch (_) {}
      loginForm.password = '';
      regConfirmPassword.value = '';
      loginError.value = '';
    }

    function handleLogout() {
      resetSessionState();
    }

    // 复制邀请链接
    function copyShareURL() {
      copyTextSafely(
        shareURL.value,
        () => {
          copySuccess.value = true;
          setTimeout(() => { copySuccess.value = false; }, 2500);
        },
        () => {
          prompt('请复制以下备考网址：', shareURL.value);
        }
      );
    }

    // 请求去重与懒加载调度辅助：防止并发重复拉取大体积目录数据
    const inflightCatalogRequests = {};
    let hasTriggeredInitialQuestions = false;
    let dashboardStatsDirty = false;
    let lightStatsTimer = null;

    function runSingleFlight(key, fn) {
      if (inflightCatalogRequests[key]) return inflightCatalogRequests[key];
      const p = Promise.resolve().then(fn).finally(() => {
        delete inflightCatalogRequests[key];
      });
      inflightCatalogRequests[key] = p;
      return p;
    }

    function scheduleIdleWork(fn, delayMs = 280) {
      if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(() => fn(), { timeout: 1400 });
      } else {
        setTimeout(fn, delayMs);
      }
    }

    // 排行榜加载
    async function loadLeaderboard() {
      return runSingleFlight('leaderboard', async () => {
        try {
          const res = await api('/leaderboard');
          leaderboardData.total_users = res.total_users;
          leaderboardData.my_rank = res.my_rank;
          leaderboardData.rankings = res.rankings;
        } catch(e) {
          console.error('load leaderboard error:', e);
        }
      });
    }

    // 软考网络工程师官方知识库加载
    async function loadKnowledgeBase() {
      return runSingleFlight('knowledge', async () => {
        try {
          const res = await api('/knowledge-base');
          if (Array.isArray(res)) {
            knowledgeArticles.value = res;
          } else if (res && Array.isArray(res.articles)) {
            knowledgeArticles.value = res.articles;
          } else {
            knowledgeArticles.value = [];
          }
          // 默认恢复上次阅读文章（按网工/信安各自记忆），无记录时选中首篇
          if (!activeArticleID.value && knowledgeArticles.value.length > 0) {
            activeArticleID.value = getPreferredKbArticleId(filteredKnowledgeArticles.value.length > 0 ? filteredKnowledgeArticles.value : knowledgeArticles.value);
          }
        } catch(e) {
          console.error('load knowledge base error:', e);
        }
      });
    }

    function jumpToPractice(domain) {
      practiceMode.value = 'normal';
      const securityDomains = {
        '密码学基础与应用': '密码学基础与应用',
        '系统安全': '系统与主机安全',
        '系统与主机安全': '系统与主机安全',
        '应用安全': '应用与数据安全',
        '应用与数据安全': '应用与数据安全',
        '安全工程与等级保护': '安全工程与等级保护',
        '安全管理与法规': '安全工程与等级保护'
      };
      const networkAliasMap = {
        '计算机网络体系结构': '计算机网络基础',
        '网络层与IP编址': '计算机网络基础',
        '传输层协议': '计算机网络基础',
        '物理层与数据通信': '计算机网络基础',
        '局域网与以太网': '局域网与城域网',
        '路由协议与交换技术': '路由与交换技术',
        '路由与交换（OSPF/BGP/VLAN）': '路由与交换技术',
        '网络安全': '网络安全与防范',
        '华为VRP与实操': '华为VRP配置命令'
      };
      if (activeExamTrack.value === 'security' && (domain === '网络安全' || securityDomains[domain])) {
        selectedSubject.value = '信息安全工程师';
        selectedDomain.value = securityDomains[domain] || domain;
      } else if (securityDomains[domain]) {
        selectedSubject.value = '信息安全工程师';
        selectedDomain.value = securityDomains[domain];
      } else {
        selectedSubject.value = '软考网络工程师';
        selectedDomain.value = networkAliasMap[domain] || domain || '';
      }
      currentTab.value = 'practice';
      loadQuestions();
    }

    function toggleArticle(id) {
      activeArticleID.value = id;
    }

    async function jumpToKnowledgeArticle(articleId) {
      knowledgeSubTab.value = 'articles';
      currentTab.value = 'knowledge';
      knowledgeSubjectFilter.value = 'all';
      selectedKnowledgeCategory.value = '';
      knowledgeSearchQuery.value = '';
      if (!knowledgeArticles.value || knowledgeArticles.value.length === 0) {
        await loadKnowledgeBase();
      }
      skipNextKbScrollRestore = true;
      activeArticleID.value = articleId;
      nextTick(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // 为速背锦囊、记忆闪卡与核心公式自动匹配对应的完整深度精讲文章
    function resolveKnowledgeArticleId(item) {
      if (!item) return 'must-pass-100';
      if (item.articleId) return item.articleId;
      const isSecTrack = activeExamTrack.value === 'security';
      const text = `${item.title || ''} ${item.name || ''} ${item.q || ''} ${item.category || ''} ${item.cat || ''} ${item.tag || ''} ${item.content || ''} ${item.tip || ''} ${item.a || ''}`;
      const rules = [
        // 信息安全专属优先匹配
        [/BLP|Biba|访问控制|RBAC|DAC|MAC|ABAC/i, 'infosec-ac-1'],
        [/SQL|XSS|CSRF|SSRF|XXE|反序列化|文件上传|MySQL|Redis|Web 漏洞|应用攻防|OWASP/i, 'infosec-app-1'],
        [/PDCERF|应急响应|勒索|木马|蠕虫|APT|恶意代码|SLE|ALE|风险评估|风评|取证|社会工程|渗透测试|CVSS|RPO|RTO/i, 'infosec-ir-1'],
        [/umask|SUID|SGID|Sticky|PAM|Kerberos|DEP|ASLR|Canary|Windows日志|4624|4625|系统加固|主机安全|sshd_config/i, 'infosec-os-1'],
        [/数字签名|数字信封|PKI|X\.509|CRL|OCSP|证书|CA\b|RA\b/i, isSecTrack ? 'infosec-pki-1' : 'crypto-security-1'],
        [/TLS 1\.3|802\.1X|RADIUS|SFTP|FTPS|OAuth|OIDC|SAML|DNSSEC|零信任|SSH/i, isSecTrack ? 'infosec-proto-1' : 'crypto-security-1'],
        [/iptables|Snort|USG|OpenSSL/i, isSecTrack ? 'infosec-case-1' : 'huawei-case-1'],
        [/IDS|IPS|WAF|堡垒机|4A|工控|云安全|IaaS|PaaS|SaaS/i, isSecTrack ? 'infosec-perimeter-1' : 'net-6ed-wireless-sec-1'],
        [/国密|SM2|SM3|SM4|RSA|AES|DES|ECC|Diffie|分组模式|ECB|GCM|加盐|HMAC|MAC（消息/i, isSecTrack ? 'infosec-crypto-1' : 'crypto-security-1'],
        [/等保|网安法|网络安全法|数据安全法|个保法|个人信息|密评|三同步|日志留存/i, isSecTrack ? 'infosec-djbh-1' : 'sec-law-level2-1'],
        // 软考网工核心大纲精准映射
        [/IPv4 报头|分片|片偏移|免费 ARP|代理 ARP|ICMP/i, 'ipv4-frag-arp-icmp-1'],
        [/HDLC|PPP|PAP|CHAP|滑动窗口|GBN|选择重传/i, 'wan-hdlc-ppp-window-1'],
        [/CDMA|FDM|TDM|WDM|4B\/5B|8B\/10B|64B\/66B|编码效率|QAM|调制/i, 'phy-cdma-mod-mux-1'],
        [/VRRP|Eth-Trunk|链路聚合|DHCP Snooping|DAI|端口安全|BPDU 保护|根保护/i, 'campus-ha-l2sec-1'],
        [/RIP|水平分割|毒性逆转|路由策略|策略路由|ip-prefix|重分布/i, 'routing-rip-policy-1'],
        [/SNMP|MIB|Syslog|NetFlow|arp -a|route print|netstat|tracert|traceroute|tcpdump|排错/i, 'netmgmt-snmp-tshoot-1'],
        [/OSPF|LSA|Stub|NSSA|DR\/BDR/i, 'routing-ospf-deepdive-1'],
        [/BGP|Local_Pref|AS_Path|MED|Preferred-Value/i, 'routing-bgp-selection-1'],
        [/IPv6|FE80|FC00|6to4|NAT64|双栈/i, 'ipv6-transition-1'],
        [/CIDR|VLSM|子网|私有 IP|保留 IP|步长/i, 'subnet-calc-1'],
        [/进制|8421|十六进制/i, 'base-conv-1'],
        [/OSI|PDU|封装|MTU|MSS/i, 'osi-tcpip-encap-1'],
        [/香农|奈奎斯特|奈氏|曼彻斯特|E1|T1|PCM|发送时延|传播时延/i, 'datacom-nyquist-shannon-1'],
        [/802\.1Q|VLAN 标签|STP|RSTP|MSTP|CSMA\/CD|最小帧长/i, 'lan-switching-stp-1'],
        [/TCP|三次握手|四次挥手|拥塞控制|TIME_WAIT|吞吐量/i, 'net-tcp-1'],
        [/DNS|DHCP|FTP|HTTP|HTTPS|SMTP|POP3|IMAP|端口号|应用层端口|协议号与端口|组播地址/i, 'services-dns-dhcp-web-ftp-1'],
        [/IPSec|AH|ESP|防火墙|对称加密|非对称/i, isSecTrack ? 'infosec-proto-1' : 'crypto-security-1'],
        [/综合布线|T568|双绞线|单模|多模|光纤|PoE/i, 'wiring-cabling-1'],
        [/WLAN|CAPWAP|802\.11|Wi-Fi|WPA3|瘦AP|无线/i, 'wlan-capwap-1'],
        [/SDN|VxLAN|VNI|OpenFlow/i, 'sdn-vxlan-1'],
        [/EPON|GPON|MPLS|ICMPv6/i, 'net-6ed-access-mpls-1'],
        [/5G|NAS|SAN|分布式存储|备份/i, 'net-6ed-wireless-sec-1'],
        [/BIND|named\.conf|dhcpd\.conf|Linux 服务/i, 'net-linux-vpn-1'],
        [/华为|VRP|Trunk|单臂路由|浮动路由|ACL|NAT|VLANIF|路由优先级/i, 'huawei-case-1'],
        [/流水线|海明码|CRC|Cache|RAID|补码|DMA|页面置换|Belady|磁盘读取|PV/i, 'net-hw-os-1'],
        [/著作权|专利|职务作品|PERT|关键路径|内聚|耦合|黑盒|白盒|软件工程|项目管理/i, 'net-ipr-se-1'],
        [/英语|Throughput|Latency|Jitter/i, 'must-pass-100']
      ];
      for (const [re, aid] of rules) {
        if (re.test(text)) return aid;
      }
      return isSecTrack ? 'infosec-crypto-1' : 'must-pass-100';
    }

    function openArticleFromCard(item, closeFlashcard = false) {
      const aid = resolveKnowledgeArticleId(item);
      if (closeFlashcard) {
        showFlashcardModal.value = false;
      }
      jumpToKnowledgeArticle(aid);
    }

    // 离线子网掩码与块大小推导算法
    function computeSubnetLocally(ipStr, prefix) {
      const parts = ipStr.split('.').map(Number);
      if (parts.length !== 4 || parts.some(n => isNaN(n) || n < 0 || n > 255) || prefix < 1 || prefix > 32) {
        return null;
      }
      const maskVal = prefix === 0 ? 0 : (0xFFFFFFFF << (32 - prefix)) >>> 0;
      const maskParts = [
        (maskVal >>> 24) & 255,
        (maskVal >>> 16) & 255,
        (maskVal >>> 8) & 255,
        maskVal & 255
      ];
      const maskStr = maskParts.join('.');
      const ipVal = ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
      const netVal = (ipVal & maskVal) >>> 0;
      const bcastVal = (netVal | (~maskVal >>> 0)) >>> 0;

      const toIP = (v) => `${(v >>> 24) & 255}.${(v >>> 16) & 255}.${(v >>> 8) & 255}.${v & 255}`;
      const netStr = toIP(netVal);
      const bcastStr = toIP(bcastVal);
      const totalHosts = Math.pow(2, 32 - prefix);
      const usableHosts = prefix >= 31 ? 0 : totalHosts - 2;
      const firstUsable = prefix >= 31 ? 'N/A' : toIP(netVal + 1);
      const lastUsable = prefix >= 31 ? 'N/A' : toIP(bcastVal - 1);
      const blockSize = prefix >= 24 ? Math.pow(2, 32 - prefix) : 256;

      let step = `【块大小速算法推导步骤】：\n`;
      step += `1. 前缀 /${prefix} 对应子网掩码为 ${maskStr}。\n`;
      if (prefix >= 24) {
        const m4 = maskParts[3];
        step += `2. 第四字节子网掩码为 ${m4}，块大小 (步长) = 256 - ${m4} = ${blockSize}。\n`;
        const net4 = parts[3] - (parts[3] % blockSize);
        step += `3. 目标 IP 第四字节为 ${parts[3]}，处于网段 [${net4}, ${net4 + blockSize - 1}] 区间内。\n`;
        step += `4. 网络地址为前缀不变 + 最小起始值: ${netStr}；广播地址为最大值: ${bcastStr}。`;
      } else {
        step += `2. 跨多字节划分，网络地址: ${netStr}，广播地址: ${bcastStr}。`;
      }

      return {
        ip: ipStr,
        prefix: prefix,
        mask: maskStr,
        network_address: netStr,
        broadcast_address: bcastStr,
        first_usable_host: firstUsable,
        last_usable_host: lastUsable,
        total_hosts: totalHosts,
        usable_hosts: usableHosts,
        block_size: blockSize,
        step_by_step: step
      };
    }

    async function executeSubnetCalc() {
      const ip = (calcIP.value || '192.168.1.1').trim();
      const p = parseInt(calcPrefix.value) || 24;
      try {
        const res = await api('/tools/subnet-calc', {
          method: 'POST',
          body: JSON.stringify({ ip, prefix: p })
        });
        if (res && (res.mask || res.data)) {
          calcSubnetResult.value = res.data || res;
          return;
        }
      } catch(e) {
        // fallback
      }
      calcSubnetResult.value = computeSubnetLocally(ip, p);
    }

    // 离线 8421 权重分解算法
    function computeRadixLocally(d) {
      const val = Math.max(0, Math.min(255, d));
      const bin = val.toString(2).padStart(8, '0');
      const hex = val.toString(16).toUpperCase().padStart(2, '0');
      const breakdown = [];
      for (let i = 7; i >= 0; i--) {
        const bitVal = 1 << i;
        breakdown.push({
          bit_value: bitVal,
          is_set: (val & bitVal) !== 0
        });
      }
      return {
        decimal: val,
        binary: bin,
        hex: hex,
        breakdown_8421: breakdown
      };
    }

    async function executeRadixCalc() {
      const d = Math.max(0, Math.min(255, parseInt(calcDecimal.value) || 0));
      calcDecimal.value = d;
      try {
        const res = await api('/tools/radix-calc', {
          method: 'POST',
          body: JSON.stringify({ decimal: d })
        });
        if (res && (res.binary || res.data)) {
          const data = res.data || res;
          if (data.hex) {
            data.hex = String(data.hex).replace(/^0x/i, '').toUpperCase();
          }
          calcRadixResult.value = data;
          return;
        }
      } catch(e) {
        // fallback
      }
      calcRadixResult.value = computeRadixLocally(d);
    }

    function generateRandomSubnetQuiz() {
      const prefixes = [25, 26, 27, 28, 29, 30];
      const p = prefixes[Math.floor(Math.random() * prefixes.length)];
      const netPrefix = ['192.168.1', '172.16.10', '10.0.8', '192.168.100'][Math.floor(Math.random() * 4)];
      const lastOctet = Math.floor(Math.random() * 253) + 1;
      quizSubnetIP.value = `${netPrefix}.${lastOctet}`;
      quizSubnetPrefix.value = p;
      userQuizNet.value = '';
      userQuizBcast.value = '';
      quizCheckResult.value = null;

      const blockSize = Math.pow(2, 32 - p);
      const netLast = Math.floor(lastOctet / blockSize) * blockSize;
      const bcastLast = netLast + blockSize - 1;
      quizExpectedNet.value = `${netPrefix}.${netLast}`;
      quizExpectedBcast.value = `${netPrefix}.${bcastLast}`;
    }

    function verifySubnetQuiz() {
      const isNetCorrect = userQuizNet.value.trim() === quizExpectedNet.value;
      const isBcastCorrect = userQuizBcast.value.trim() === quizExpectedBcast.value;
      const blockSize = Math.pow(2, 32 - quizSubnetPrefix.value);
      const octet = parseInt(quizSubnetIP.value.split('.')[3]);
      const netLast = Math.floor(octet / blockSize) * blockSize;
      const bcastLast = netLast + blockSize - 1;

      quizCheckResult.value = {
        isAllCorrect: isNetCorrect && isBcastCorrect,
        isNetCorrect,
        isBcastCorrect,
        expectedNet: quizExpectedNet.value,
        expectedBcast: quizExpectedBcast.value,
        explanation: `前缀 /${quizSubnetPrefix.value} 对应掩码第四字节为 ${256 - blockSize}，块大小 (步长) = 256 - 掩码 = ${blockSize}。第4字节为 ${octet}，落在 [${netLast}, ${bcastLast}] 区间。所以网络地址为 ${quizExpectedNet.value}，广播地址为 ${quizExpectedBcast.value}。`
      };
    }

    // ==============================================================
    // 华为 VRP 命令行与拓扑案例实操模拟机逻辑
    // ==============================================================
    const {
      quickCmdButtons, activeLab, completedCheckpointCount, labScore, vrpLabPassedCount, currentPrompt,
      isCpDone, getLabCompletedCount, loadLabs, switchLab, initLabDevice,
      clearTerminal, resetLabDevice, scrollTerminalBottom,
      handleLabHistoryUp, handleLabHistoryDown, handleLabTabComplete,
      runQuickCommand, handleLabCommandSubmit, normalizeIfName,
      executeVrpCommand, handleDisplayCommand, evaluateLabCheckpoints, autoApplyLabSolution
    } = window.RKQuiz.createVrpLabEngine({
      computed, nextTick, api,
      labs, activeLabId, showLabSolution, labTerminalLines, labCommandInput,
      labCommandHistory, labHistoryIndex, terminalScreenRef, labCheckResults,
      currentDeviceHostname, currentDeviceMode, currentSubViewParam, deviceConfig,
      markDailyLabDone, scopedKey,
      onLabProgressSaved: (all) => pushUserKVState('vrp_lab_progress', all, 500)
    });

    function copyLabTerminalLog() {
      const lines = (labTerminalLines.value || []).map(l => l.type === 'cmd' ? `${l.prompt || ''} ${l.text || ''}` : (l.text || '')).join('\n').trim();
      if (!lines) {
        showToast('当前终端暂无可复制的日志', 'info', 1600);
        return;
      }
      copyTextSafely(
        lines,
        () => showToast('终端日志已复制到剪贴板', 'success', 1800),
        () => showToast('当前浏览器拦截了自动复制，请长按终端日志手动复制', 'info', 2500)
      );
    }
    // [已模块化] difficultyLabel / difficultyBadgeClass 已从 /static/app/quiz-case-utils.js 注入
    // ================= 下午案例大题方法（含本地草稿暂存、同源后端核对与 AI 采分点部分给分） =================
    const essayGradeResults = reactive({});
    const essayGrading = reactive({});

    // [已模块化] 中文简答采分点辅助函数已从 /static/app/quiz-case-utils.js 注入
    async function gradeCaseEssayBlank(caseId, subIdx, blankIdx, userAns, stdList, maxScore) {
      const key = `q${subIdx}_b${blankIdx}`;
      const trimmed = String(userAns || '').trim();
      if (!trimmed) {
        showToast('请先输入你的中文简答内容，再点击 AI 采分点阅卷', 'warning');
        return;
      }
      essayGrading[key] = true;
      try {
        const res = await api('/ai/case/grade-essay', {
          method: 'POST',
          body: JSON.stringify({
            case_id: caseId,
            sub_index: Number(subIdx),
            blank_index: Number(blankIdx),
            user_answer: trimmed
          })
        });
        essayGradeResults[key] = res;
      } catch (e) {
        console.warn('AI essay grade fallback to local rubric:', e);
        essayGradeResults[key] = gradeEssayLocallyFallback(trimmed, stdList, maxScore || 3);
      } finally {
        essayGrading[key] = false;
      }
    }

    let suppressCaseDraftWatch = false;
    function restoreCaseDraft(id) {
      suppressCaseDraftWatch = true;
      Object.keys(caseAnswers).forEach(k => delete caseAnswers[k]);
      Object.keys(subQChecked).forEach(k => delete subQChecked[k]);
      Object.keys(subQCheckResults).forEach(k => delete subQCheckResults[k]);
      Object.keys(subQChecking).forEach(k => delete subQChecking[k]);
      Object.keys(essayGradeResults).forEach(k => delete essayGradeResults[k]);
      Object.keys(essayGrading).forEach(k => delete essayGrading[k]);
      if (!id) {
        nextTick(() => { suppressCaseDraftWatch = false; });
        return;
      }
      try {
        const raw = localStorage.getItem(scopedKey('rk_case_draft_' + id));
        if (raw) {
          const parsed = JSON.parse(raw);
          const { data: saved } = unwrapTimedKV(parsed, parsed);
          if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
            Object.assign(caseAnswers, saved);
          }
        }
      } catch (e) {}
      nextTick(() => { suppressCaseDraftWatch = false; });
    }

    async function toggleSubQCheck(subIdx, forceRecheck = false) {
      if (subQChecked[subIdx] && !forceRecheck) {
        delete subQChecked[subIdx];
        delete subQCheckResults[subIdx];
        return;
      }
      if (!activeCase.value) return;
      subQChecking[subIdx] = true;
      try {
        const res = await api('/cases/check-subq', {
          method: 'POST',
          body: JSON.stringify({
            case_id: activeCase.value.id,
            sub_index: subIdx,
            answers: { ...caseAnswers }
          })
        });
        const detailMap = {};
        (res.blank_details || []).forEach(d => {
          detailMap[d.blank_key] = d;
        });
        subQCheckResults[subIdx] = {
          earned_score: res.earned_score || 0,
          total_score: res.total_score || 0,
          map: detailMap
        };
        subQChecked[subIdx] = true;
      } catch (e) {
        console.warn('backend subQ check fallback to local:', e);
        subQChecked[subIdx] = true;
      } finally {
        subQChecking[subIdx] = false;
      }
    }

    function isSubQBlankCorrect(subIdx, blank) {
      const key = 'q' + subIdx + '_b' + blank.index;
      const serverRes = subQCheckResults[subIdx];
      if (serverRes && serverRes.map && serverRes.map[key]) {
        return !!serverRes.map[key].is_correct;
      }
      return isLocalBlankMatch(caseAnswers[key], blank.answers);
    }

    // [已模块化] isLocalBlankMatch 已从 /static/app/quiz-case-utils.js 注入
    async function loadCases() {
      return runSingleFlight('cases', async () => {
        try {
          const res = await api('/cases');
          if (Array.isArray(res) && res.length > 0) {
            cases.value = res;
            const savedCid = modulePositionsState.case_id;
            const matchedCase = savedCid ? res.find(c => c.id === savedCid) : null;
            if (!activeCaseId.value || (matchedCase && activeCaseId.value !== matchedCase.id)) {
              const targetCid = matchedCase ? matchedCase.id : res[0].id;
              activeCaseId.value = targetCid;
              restoreCaseDraft(targetCid);
            }
          }
        } catch (e) {
          console.error('load cases error:', e);
        }
      });
    }

    function selectCase(id) {
      activeCaseId.value = id;
      caseResult.value = null;
      restoreCaseDraft(id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    async function submitCase() {
      if (!activeCase.value) return;
      isSubmittingCase.value = true;
      try {
        const payload = {
          case_id: activeCase.value.id,
          answers: { ...caseAnswers }
        };
        const res = await api('/cases/submit', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        caseResult.value = res;
        markDailyLabDone();
        loadAfternoonReadiness();
        localStorage.removeItem(scopedKey('rk_case_draft_' + activeCase.value.id));
        deleteCloudKVState('case_draft:' + activeCase.value.id);
      } catch (e) {
        console.error('submit case error:', e);
        showToast('提交案例题失败: ' + (e.message || e), 'error');
      } finally {
        isSubmittingCase.value = false;
      }
    }

    function resetCaseAnswers() {
      if (confirm('确认清空当前案例的所有已填答案并重新作答？')) {
        suppressCaseDraftWatch = true;
        Object.keys(caseAnswers).forEach(k => delete caseAnswers[k]);
        Object.keys(subQChecked).forEach(k => delete subQChecked[k]);
        Object.keys(subQCheckResults).forEach(k => delete subQCheckResults[k]);
        Object.keys(essayGradeResults).forEach(k => delete essayGradeResults[k]);
        Object.keys(essayGrading).forEach(k => delete essayGrading[k]);
        caseResult.value = null;
        if (activeCase.value && activeCase.value.id) {
          localStorage.removeItem(scopedKey('rk_case_draft_' + activeCase.value.id));
          deleteCloudKVState('case_draft:' + activeCase.value.id);
        }
        nextTick(() => { suppressCaseDraftWatch = false; });
      }
    }

    // ================= 动态变式题方法（12 大高频算术全覆盖 + 连对/连错自适应） =================
    const variantTypeOptions = [
      { k: 'subnet', icon: 'globe', label: '子网划分/B类跨字节', desc: 'C类 /25~/29 · B类 /19~/23' },
      { k: 'cidr_summary', icon: 'compass', label: 'CIDR 路由汇总聚合', desc: '二进制公共前缀求最小超网' },
      { k: 'ip_frag', icon: 'layers', label: 'IPv4 数据报分片', desc: 'MTU/8B对齐/MF/片偏移÷8' },
      { k: 'pipeline', icon: 'cpu', label: 'CPU 流水线周期耗时', desc: '首指令 + (n-1)×最大段' },
      { k: 'mem_addr', icon: 'binary', label: '内存编址与芯片片数', desc: '十六进制地址与位/字扩展' },
      { k: 'channel', icon: 'radio', label: '香农与奈奎斯特定理', desc: 'dB 换算与无噪/有噪极限' },
      { k: 'eth_util', icon: 'zap', label: '最小帧长与信道利用', desc: 'CSMA/CD 2τ 与滑动窗口' },
      { k: 'tcp_ospf', icon: 'shuffle', label: 'TCP序号与OSPF开销', desc: 'seq/ack 递推 · 参考带宽Cost' },
      { k: 'checksum', icon: 'shield', label: '海明码与 CRC 校验', desc: '2^k≥n+k+1 · 生成多项式' },
      { k: 'cache', icon: 'database', label: 'Cache 等效访问时间', desc: 'ta=h·tc+(1-h)·tm 效率' },
      { k: 'raid', icon: 'hard-drive', label: 'RAID 5/6/10 容错', desc: '校验盘损耗与可用容量' },
      { k: 'pert_rel', icon: 'trending-up', label: 'PERT 路径与可靠度', desc: '关键路径松弛 · 串并联R' },
      { k: 'random', icon: 'dice-5', label: '12 大题型随机轮巡', desc: '全科算术综合拉练防死记' }
    ];
    function getVariantTypeLabel(tp) {
      const hit = variantTypeOptions.find(x => x.k === tp);
      return hit ? (hit.icon + ' ' + hit.label) : '动态计算变式';
    }
    const variantStreak = ref(0);
    const variantWrongCount = ref(0);
    const adaptiveFormulaHint = computed(() => {
      const q = dynamicQuestion.value;
      if (!q) return null;
      const map = { subnet: 'f9', cidr_summary: 'f9', pipeline: 'f2', cache: 'f3', raid: 'f4', eth_util: 'f7', pert_rel: 'f8' };
      let fid = map[q.type];
      if (q.type === 'channel') fid = (q.title || '').includes('香农') ? 'f6' : 'f5';
      if (q.type === 'checksum') fid = 'f1';
      return formulaList.find(f => f.id === fid) || null;
    });
    function switchNextVariantType() {
      const order = ['subnet', 'cidr_summary', 'ip_frag', 'pipeline', 'mem_addr', 'channel', 'eth_util', 'tcp_ospf', 'checksum', 'cache', 'raid', 'pert_rel'];
      const cur = (dynamicQuestion.value && dynamicQuestion.value.type) || variantType.value;
      const idx = order.indexOf(cur);
      const next = order[(idx + 1) % order.length];
      fetchDynamicVariant(next);
    }
    async function fetchDynamicVariant(type) {
      if (type && type !== variantType.value) {
        variantStreak.value = 0;
        variantWrongCount.value = 0;
      }
      if (type) variantType.value = type;
      isVariantLoading.value = true;
      variantUserAnswer.value = '';
      variantSubmitted.value = false;
      try {
        const reqType = variantType.value === 'random' ? '' : variantType.value;
        const q = await api(`/quiz/variant?type=${encodeURIComponent(reqType)}`);
        dynamicQuestion.value = q;
      } catch (e) {
        console.error('fetch variant error:', e);
      } finally {
        isVariantLoading.value = false;
      }
    }

    function selectVariantOption(optKey) {
      if (variantSubmitted.value) return;
      variantUserAnswer.value = optKey;
      variantSubmitted.value = true;
      if (dynamicQuestion.value && optKey === dynamicQuestion.value.answer) {
        variantStreak.value++;
        variantWrongCount.value = 0;
      } else {
        variantStreak.value = 0;
        variantWrongCount.value++;
      }
    }

    function getVariantOptKey(opt, idx) {
      if (typeof opt === 'string' && opt.length > 1 && opt[1] === '.') {
        return opt[0];
      }
      return ['A', 'B', 'C', 'D'][idx] || 'A';
    }

    function getVariantOptText(opt) {
      if (typeof opt === 'string') {
        return opt.replace(/^[A-D]\.\s*/, '');
      }
      return opt;
    }

    // ================= 英语词库方法 =================
    async function loadEnglishTerms() {
      return runSingleFlight('englishTerms', async () => {
        isEnglishTermsLoading.value = true;
        try {
          const terms = await api('/knowledge-base/terms');
          if (Array.isArray(terms)) {
            englishTerms.value = terms;
          }
        } catch (e) {
          console.error('load english terms error:', e);
        } finally {
          isEnglishTermsLoading.value = false;
        }
      });
    }

    function ensureTabDataLoaded(tab) {
      if (!token.value) return;
      switch (tab) {
        case 'dashboard':
          if (dashboardStatsDirty) {
            dashboardStatsDirty = false;
            loadDashboard();
          }
          break;
        case 'practice':
          if (!categories.value.length) loadCategories();
          if (!questions.value.length && !hasTriggeredInitialQuestions) loadQuestions();
          break;
        case 'review':
          loadWrongBook();
          loadSRSList();
          break;
        case 'knowledge':
          if (!knowledgeArticles.value.length) loadKnowledgeBase();
          break;
        case 'case':
          if (!cases.value.length) loadCases();
          if (!labs.value.length) loadLabs();
          break;
        case 'lab':
          if (!labs.value.length) loadLabs();
          break;
        case 'exam':
          checkSavedExamDraft();
          if (!afternoonPaperSets.value.length) loadAfternoonPaperSets();
          break;
        case 'english':
          if (!englishTerms.value.length) loadEnglishTerms();
          break;
        case 'leaderboard':
          loadLeaderboard();
          break;
        case 'calc':
          if (!dynamicQuestion.value) fetchDynamicVariant('subnet');
          break;
      }
    }

    // 关键路径极速首屏加载：优先通过单次 /api/bootstrap 聚合往返完成全部首屏状态水合（旧服务端自动降级兜底）
    async function initAppData() {
      if (!token.value) return;
      try {
        hydrateUserScopedStateAfterLogin();
        lastStudyRecord.value = loadLastStudyRecord();
        secLabPassed.value = loadLocalJsonSafe(scopedKey('rk_sec_lab_passed_v1'), {});
        Object.keys(labCheckResults).forEach(k => delete labCheckResults[k]);
        Object.assign(labCheckResults, loadLocalJsonSafe(scopedKey('rk_lab_progress_v1'), {}));
        const dailySaved = loadLocalJsonSafe(dailyStateStoreKey(), {});
        dailyFlashcardCount.value = Number(dailySaved.fc || 0);
        dailyLabDone.value = Boolean(dailySaved.lab || false);
        nextTick(() => {
          loadScratchpadBtnPos();
        });

        // 速算面板首帧直接用零延迟本地算法初始化，省去 2 次无谓的开机 HTTP POST
        calcSubnetResult.value = computeSubnetLocally((calcIP.value || '192.168.10.138').trim(), parseInt(calcPrefix.value) || 26);
        calcRadixResult.value = computeRadixLocally(Math.max(0, Math.min(255, parseInt(calcDecimal.value) || 0)));
        generateRandomSubnetQuiz();

        const preBootTrack = activeExamTrack.value;
        const trackSubject = preBootTrack === 'security' ? '信息安全工程师' : '软考网络工程师';
        let usedBootstrap = false;
        try {
          const boot = await api('/bootstrap?subject=' + encodeURIComponent(trackSubject));
          if (!token.value) return;
          if (boot && boot.profile) {
            usedBootstrap = true;
            isAdmin.value = boot.profile.is_admin === true;
            try { localStorage.setItem('rk_is_admin', isAdmin.value ? '1' : '0'); } catch(e) {}
            isDefaultPassword.value = !!boot.profile.is_default_password;
            if (Array.isArray(boot.subjects)) subjects.value = boot.subjects;
            if (boot.dashboard) Object.assign(stats, boot.dashboard);
            dashboardStatsDirty = false;
            if (Array.isArray(boot.exam_history)) examHistory.value = boot.exam_history;
            if (boot.afternoon_readiness && typeof boot.afternoon_readiness === 'object') {
              Object.assign(afternoonReadiness, boot.afternoon_readiness);
            }
            applyDailyCheckinData(boot.daily_checkin);
            applyKVStatesObject(boot.kv_states);
            await checkSavedExamDraft(boot.active_exam_session || null);
            if (currentTab.value === 'dashboard') {
              nextTick(() => {
                renderDashboardChart();
                renderExamTrendChart();
              });
            }
          }
        } catch (_) {
          usedBootstrap = false;
        }

        if (!usedBootstrap) {
          const p = await api('/profile');
          if (!token.value) return;
          if (p) {
            isAdmin.value = p.is_admin === true;
            try { localStorage.setItem('rk_is_admin', isAdmin.value ? '1' : '0'); } catch(e) {}
            isDefaultPassword.value = !!p.is_default_password;
          }
          await Promise.allSettled([
            loadSubjects(),
            loadDashboard(),
            syncAllKVStatesFromServer(),
            checkSavedExamDraft()
          ]);
        }

        const trackSwitchedAfterSync = activeExamTrack.value !== preBootTrack;
        if (trackSwitchedAfterSync) {
          const switchedSubject = activeExamTrack.value === 'security' ? '信息安全工程师' : '软考网络工程师';
          selectedSubject.value = switchedSubject;
          selectedExamSubject.value = switchedSubject;
          loadDashboard();
          loadCategories();
          loadWrongBook();
          loadSRSList();
          loadQuestions();
          loadAfternoonReadiness();
        }

        if (currentTab.value !== 'dashboard') {
          ensureTabDataLoaded(currentTab.value);
        }

        // 首屏交互就绪后，利用浏览器空闲帧预热刷题题库、错题与 AI 报告，点开即秒进且不抢占首屏带宽
        scheduleIdleWork(() => {
          if (!token.value) return;
          if (!categories.value.length) loadCategories();
          if (!wrongBookList.value.length) loadWrongBook();
          if (!srsList.value.length) loadSRSList();
          if (!hasTriggeredInitialQuestions && !questions.value.length) loadQuestions();
          if (!aiDiagnosisReports.value.length) loadAIReports('diagnosis');
          if (!weaknessQuizResult.value) loadAIReports('weakness_quiz');
        });
      } catch (e) {
        console.error(e);
      }
    }

    async function loadProfile() {
      try {
        const p = await api('/profile');
        if (p) {
          isAdmin.value = p.is_admin === true;
          try { localStorage.setItem('rk_is_admin', isAdmin.value ? '1' : '0'); } catch(e) {}
          isDefaultPassword.value = !!p.is_default_password;
        }
        hydrateUserScopedStateAfterLogin();
        lastStudyRecord.value = loadLastStudyRecord();
        secLabPassed.value = loadLocalJsonSafe(scopedKey('rk_sec_lab_passed_v1'), {});
        Object.keys(labCheckResults).forEach(k => delete labCheckResults[k]);
        Object.assign(labCheckResults, loadLocalJsonSafe(scopedKey('rk_lab_progress_v1'), {}));
        const dailySaved = loadLocalJsonSafe(dailyStateStoreKey(), {});
        dailyFlashcardCount.value = Number(dailySaved.fc || 0);
        dailyLabDone.value = Boolean(dailySaved.lab || false);
      } catch(e) {}
    }

    async function loadSubjects() {
      try {
        const res = await api('/subjects');
        subjects.value = res;
      } catch(e) {
        console.error('load subjects error:', e);
      }
    }

    function getCountdown(sub) {
      if (!sub || !sub.exam_date) return { days: 0, hours: '00', minutes: '00', seconds: '00' };
      const target = new Date(sub.exam_date.replace(/-/g, '/')).getTime();
      const diff = Math.max(0, target - nowTimestamp.value);
      const totalSec = Math.floor(diff / 1000);
      const days = Math.floor(totalSec / (24 * 3600));
      const hours = Math.floor((totalSec % (24 * 3600)) / 3600).toString().padStart(2, '0');
      const minutes = Math.floor((totalSec % 3600) / 60).toString().padStart(2, '0');
      const seconds = (totalSec % 60).toString().padStart(2, '0');
      return { days, hours, minutes, seconds };
    }

    async function handleToggleSubject(name, activeState) {
      if (activeState) {
        if (!confirm(`确定要启动【${name}】的备考吗？启动后将解锁该科目的知识域刷题、错题本与全真模考！`)) return;
      } else {
        if (!confirm(`确定要暂停【${name}】吗？`)) return;
      }
      try {
        await api('/subjects/toggle', {
          method: 'POST',
          body: JSON.stringify({ name: name, is_active: activeState })
        });
        await loadSubjects();
        await loadCategories();
        await loadQuestions();
        showToast(activeState ? `【${name}】已成功启动，祝高分通关！` : `已暂停【${name}】`, activeState ? 'success' : 'info');
      } catch(e) {
        showToast(e.message, 'error');
      }
    }

    function openExamDateModal(name, currentDate) {
      editingSubjectName.value = name;
      editingExamDate.value = currentDate || '';
      showExamDateModal.value = true;
    }

    async function saveExamDate() {
      if (!editingExamDate.value.trim()) return;
      try {
        await api('/subjects/exam-date', {
          method: 'POST',
          body: JSON.stringify({
            name: editingSubjectName.value,
            exam_date: editingExamDate.value.trim()
          })
        });
        showExamDateModal.value = false;
        await loadSubjects();
        showToast('考期时间已成功更新！');
      } catch(e) {
        showToast(e.message, 'error');
      }
    }

    async function loadAfternoonReadiness() {
      try {
        const res = await api('/cases/readiness');
        if (res && typeof res === 'object') {
          Object.assign(afternoonReadiness, res);
        }
      } catch (e) {
        // 兼容尚未重编译后端时平滑降级
      }
    }

    async function loadAfternoonPaperSets() {
      return runSingleFlight('afternoonPaperSets', async () => {
        try {
          const res = await api('/cases/papers');
          if (Array.isArray(res) && res.length > 0) {
            afternoonPaperSets.value = res;
            return;
          }
        } catch (e) {}
        // 若后端尚未重编译，前端自动从已加载的 cases 按考期 1~4 题组卷兜底
        const byYear = {};
        const reCanon = /^case-\d{4}[sx]-[1-4]$/;
        (cases.value || []).forEach(c => {
          if (!c.year || c.paper_number < 1 || c.paper_number > 4) return;
          if (!byYear[c.year]) byYear[c.year] = {};
          const cur = byYear[c.year][c.paper_number];
          if (!cur || (reCanon.test(c.id) && !reCanon.test(cur.id))) {
            byYear[c.year][c.paper_number] = c;
          }
        });
        const built = [];
        Object.keys(byYear).sort((a, b) => b.localeCompare(a)).forEach(yr => {
          const m = byYear[yr];
          if (m[1] && m[2] && m[3] && m[4]) {
            const list = [m[1], m[2], m[3], m[4]];
            const tot = list.reduce((s, x) => s + Number(x.total_score || 0), 0);
            built.push({ year: yr, title: `${yr} · 下午应用技术全真卷（4题 ${tot}分）`, total_score: tot, case_count: 4, cases: list });
          }
        });
        afternoonPaperSets.value = built;
      });
    }

    async function loadDashboard() {
      const trackSubject = activeExamTrack.value === 'security' ? '信息安全工程师' : '软考网络工程师';
      try {
        const [res, hist] = await Promise.all([
          api('/stats/dashboard?subject=' + encodeURIComponent(trackSubject)),
          api('/exam/history').catch(() => []),
          activeExamTrack.value === 'network' ? loadAfternoonReadiness() : Promise.resolve(),
          syncDailyCheckinFromServer()
        ]);
        Object.assign(stats, res);
        dashboardStatsDirty = false;
        if (Array.isArray(hist)) {
          examHistory.value = hist;
        }
        if (currentTab.value === 'dashboard') {
          nextTick(() => {
            renderDashboardChart();
            renderExamTrendChart();
          });
        }
      } catch (e) {
        console.error('load dashboard error:', e);
      }
    }

    // 刷题后轻量刷新错题角标与今日题量（避免触发 Chart.js 重绘与冗余历史请求）
    function refreshDashboardStatsLight() {
      dashboardStatsDirty = true;
      if (lightStatsTimer) clearTimeout(lightStatsTimer);
      lightStatsTimer = setTimeout(async () => {
        lightStatsTimer = null;
        if (!token.value) return;
        const trackSubject = activeExamTrack.value === 'security' ? '信息安全工程师' : '软考网络工程师';
        try {
          const res = await api('/stats/dashboard?subject=' + encodeURIComponent(trackSubject));
          if (res) Object.assign(stats, res);
        } catch (e) {}
      }, 150);
    }

    async function loadCategories() {
      return runSingleFlight('categories', async () => {
        try {
          const res = await api('/categories');
          categories.value = res;
        } catch (e) {
          console.error('load categories error:', e);
        }
      });
    }

    const currentDomains = computed(() => {
      const cat = categories.value.find(c => c.subject === selectedSubject.value);
      return cat ? cat.domains : [];
    });

    async function loadDomainsAndQuestions() {
      practiceMode.value = 'normal';
      selectedDomain.value = '';
      await loadQuestions();
    }

    let loadQuestionsSeq = 0;
    async function loadQuestions(targetQuestionId = null) {
      hasTriggeredInitialQuestions = true;
      const mySeq = ++loadQuestionsSeq;
      try {
        await loadQuestionsInner(targetQuestionId, mySeq);
      } catch (e) {
        if (mySeq === loadQuestionsSeq) {
          console.error('loadQuestions error:', e);
          showToast('题目加载失败：' + (e && e.message ? e.message : '网络错误'), 'error', 3200);
        }
      }
    }

    async function loadQuestionsInner(targetQuestionId, mySeq) {
      if (practiceMode.value === 'wrong' || practiceMode.value === 'wrong_stubborn') {
        const trackSubject = activeExamTrack.value === 'security' ? '信息安全工程师' : '软考网络工程师';
        const res = await api('/quiz/wrong-book?subject=' + encodeURIComponent(trackSubject));
        if (mySeq !== loadQuestionsSeq) return;
        let list = Array.isArray(res) ? res : [];
        if (practiceMode.value === 'wrong_stubborn') {
          list = list.filter(item => item.user_state && item.user_state.wrong_count >= 3);
        }
        questions.value = list;
        if (targetQuestionId) {
          const foundIdx = list.findIndex(q => q.id === targetQuestionId);
          currentIndex.value = foundIdx >= 0 ? foundIdx : 0;
        } else {
          currentIndex.value = 0;
        }
        resetQuestionState();
        return;
      }

      activeMicroTopicDrill.value = null;
      const isClientRandomOrder = selectedOrder.value === 'shuffle' || selectedOrder.value === 'smart';
      const params = new URLSearchParams();
      if (selectedSubject.value) params.set('subject', selectedSubject.value);
      if (selectedDomain.value) params.set('domain', selectedDomain.value);
      if (selectedDifficulty.value) params.set('difficulty', selectedDifficulty.value);
      if (selectedOrder.value && !isClientRandomOrder) params.set('order', selectedOrder.value);
      if (selectedSubject.value === '信息安全工程师') params.set('all', 'true');

      // 渐进式分片加载：首批仅拉取 200 题并同步拉取学习断点，命中首页范围内直接秒渲染；剩余分片后台静默补齐
      const pageSize = 200;
      params.set('limit', String(pageSize));
      params.set('page', '1');

      const progPromise = selectedSubject.value
        ? api(`/study-progress?subject=${encodeURIComponent(selectedSubject.value)}&domain=${encodeURIComponent(selectedDomain.value || '__ALL__')}`).catch(() => null)
        : Promise.resolve(null);

      const [chunk1, prog] = await Promise.all([
        api(`/questions?${params.toString()}`),
        progPromise
      ]);
      if (mySeq !== loadQuestionsSeq) return;

      const list1 = Array.isArray(chunk1) ? chunk1 : [];
      const resolveIdx = (list) => {
        if (targetQuestionId) {
          const tIdx = list.findIndex(q => q && q.id === targetQuestionId);
          if (tIdx >= 0) return { found: true, idx: tIdx };
        }
        if (prog && prog.last_question_id) {
          const byId = list.findIndex(q => q && q.id === prog.last_question_id);
          if (byId >= 0) return { found: true, idx: byId };
        }
        if (prog && prog.last_index > 0 && prog.last_index < list.length) {
          return { found: !prog.last_question_id, idx: prog.last_index };
        }
        return { found: false, idx: 0 };
      };

      const fetchRemaining = async (startPage, acc) => {
        let cur = acc;
        for (let page = startPage; page <= 50; page++) {
          params.set('page', String(page));
          const chunk = await api(`/questions?${params.toString()}`);
          if (mySeq !== loadQuestionsSeq) return null;
          if (!Array.isArray(chunk) || chunk.length === 0) break;
          cur = cur.concat(chunk);
          if (chunk.length < pageSize) break;
        }
        return cur;
      };

      const firstMatch = resolveIdx(list1);
      const hasMore = list1.length === pageSize;
      const needMoreBeforeRender = hasMore && (
        (targetQuestionId && !firstMatch.found) ||
        (!targetQuestionId && prog && ((prog.last_question_id && !firstMatch.found) || prog.last_index >= list1.length))
      );

      if (isClientRandomOrder) {
        const fullPool = hasMore ? (await fetchRemaining(2, list1)) : list1;
        if (!fullPool || mySeq !== loadQuestionsSeq) return;
        questions.value = applyPracticeOrdering(fullPool, selectedOrder.value);
        currentIndex.value = 0;
        resetQuestionState();
        return;
      }

      if (!needMoreBeforeRender) {
        questions.value = list1;
        currentIndex.value = firstMatch.idx;
        resetQuestionState();
        if (hasMore) {
          // 后台静默补齐剩余题片，不阻塞首题点击与滚动
          fetchRemaining(2, list1).then((fullList) => {
            if (fullList && mySeq === loadQuestionsSeq) {
              questions.value = fullList;
            }
          }).catch(() => {});
        }
        return;
      }

      const allQuestions = await fetchRemaining(2, list1);
      if (!allQuestions || mySeq !== loadQuestionsSeq) return;
      questions.value = allQuestions;
      currentIndex.value = resolveIdx(allQuestions).idx;
      resetQuestionState();
    }

    // [已模块化] getCleanOptionText / cleanExplanation / prepareQuestionOptions 已从 /static/app/quiz-case-utils.js 注入
    const currentQuestion = computed(() => {
      return questions.value[currentIndex.value] || {};
    });

    const currentDisplayOptions = computed(() => {
      const q = currentQuestion.value;
      if (!q || !Array.isArray(q.options)) return [];
      prepareQuestionOptions(q);
      return q._displayOptions || [];
    });

    const currentDisplayCorrectAnswer = computed(() => {
      const q = currentQuestion.value;
      if (!q) return '';
      prepareQuestionOptions(q);
      return q._displayCorrectAnswer || q.answer;
    });

    function resolveDisplayUserAnswer(q, savedOrig) {
      const raw = String(savedOrig || '').trim();
      if (!q || !raw) return '';
      if (q.type === 'spell' || q.type === 'case_fill') return raw;
      prepareQuestionOptions(q);
      if (q._origToDisplay) {
        if (raw.length > 1 && !['TRUE', 'FALSE'].includes(raw.toUpperCase())) {
          return raw.toUpperCase().replace(/[^A-F]/g, '').split('').map(ch => q._origToDisplay[ch] || ch).sort().join('') || raw;
        }
        return q._origToDisplay[raw.toUpperCase()] || raw;
      }
      return raw;
    }

    const currentSavedChoiceLabel = computed(() => {
      const q = currentQuestion.value;
      if (!q || !q.user_state || !q.user_state.last_answered_at) return '';
      const raw = String(q.user_state.last_answer || '').trim();
      if (!raw) return '';
      if (q.type === 'case_fill') return '已作答';
      return resolveDisplayUserAnswer(q, raw);
    });

    function resetQuestionState() {
      stopAI();
      aiResult.value = '';
      customQuestionText.value = '';
      aiChatHistory.value = [];
      showPracticeNotePanel.value = false;
      showPracticeAiPanel.value = false;
      spellingInput.value = '';
      const q = currentQuestion.value;
      caseFillInputs.value = [];
      if (q && q.type === 'case_fill' && Array.isArray(q.options)) {
        caseFillInputs.value = new Array(q.options.length).fill('');
      }
      answeredState.blankResults = [];
      answeredState.targetBlanks = [];
      answeredState.userAnswer = '';
      answeredState.displayUserAnswer = '';
      answeredState.isCorrect = false;
      answeredState.hasAnswered = false;

      if (q && q.user_state) {
        userNote.value = q.user_state.note || '';
        answeredState.consecutiveCorrect = q.user_state.consecutive_correct || 0;
        answeredState.isInWrongBook = q.user_state.is_in_wrong_book || false;

        // 常规章节刷题模式：若服务端已记录该题历史作答，切回或刷新页面后自动还原已选答案与作答结果，方便辨认“是否做过 & 选了什么”
        const hasHistory = Boolean(q.user_state.last_answered_at);
        const savedOrig = String(q.user_state.last_answer || '').trim();
        if (practiceMode.value === 'normal' && hasHistory && !q._sessionRetry && savedOrig !== '') {
          if (q.type === 'case_fill') {
            try {
              const parsed = JSON.parse(savedOrig);
              if (Array.isArray(parsed)) {
                const len = Array.isArray(q.options) ? q.options.length : parsed.length;
                const restored = new Array(len).fill('');
                for (let i = 0; i < len && i < parsed.length; i++) {
                  restored[i] = String(parsed[i] ?? '');
                }
                caseFillInputs.value = restored;
              }
            } catch (_) {}
            try {
              const ansParsed = JSON.parse(String(q.answer || ''));
              if (Array.isArray(ansParsed)) {
                answeredState.targetBlanks = ansParsed.map(v => Array.isArray(v) ? String(v[0] ?? '') : String(v ?? ''));
              }
            } catch (_) {}
          } else if (q.type === 'spell') {
            spellingInput.value = savedOrig;
          }
          answeredState.userAnswer = savedOrig;
          answeredState.displayUserAnswer = resolveDisplayUserAnswer(q, savedOrig);
          answeredState.isCorrect = (q.user_state.last_result === 1);
          answeredState.hasAnswered = true;
        }
      } else {
        userNote.value = '';
        answeredState.consecutiveCorrect = 0;
        answeredState.isInWrongBook = false;
      }
      if (q && q.id && token.value) {
        restoreAIConversation('question', String(q.id), aiResult, aiChatHistory, () => currentQuestion.value && currentQuestion.value.id === q.id);
      }
    }

    function retryCurrentQuestion() {
      const q = currentQuestion.value;
      if (!q || !q.id) return;
      q._sessionRetry = true;
      resetQuestionState();
    }

    function applyQuestionStateFromSubmit(q, res, actualAnswer) {
      if (!q) return;
      if (!q.user_state) q.user_state = {};
      q.user_state.is_in_wrong_book = res.is_in_wrong_book;
      q.user_state.consecutive_correct = res.consecutive_correct;
      q.user_state.wrong_count = res.wrong_count;
      q.user_state.last_result = res.is_correct ? 1 : 0;
      q.user_state.last_answer = res.last_answer !== undefined ? res.last_answer : actualAnswer;
      q.user_state.last_answered_at = res.last_answered_at || new Date().toISOString();
      q._sessionRetry = false;
      triggerRef(questions);
    }

    // 选择作答选项 (单选/多选/动态洗牌透明映射)
    async function selectOption(displayKey) {
      if (answeredState.hasAnswered && !isReciteMode.value) return;
      playMechanicalClick('click');
      
      const q = currentQuestion.value;
      const submitIdx = currentIndex.value;
      const submitQid = q.id;
      let actualAnswer = displayKey;
      if (q._displayToOrig && q._displayToOrig[displayKey]) {
        actualAnswer = q._displayToOrig[displayKey];
      }
      answeredState.displayUserAnswer = displayKey;
      answeredState.userAnswer = actualAnswer;
      
      try {
        const res = await api('/quiz/submit', {
          method: 'POST',
          body: JSON.stringify({
            question_id: q.id,
            user_answer: actualAnswer,
            mode: 'practice',
            rating: 2
          })
        });
        // 响应返回前用户已切题：不把结果写到新题上，但仍同步该题状态让侧边答题卡实时变色
        if (currentIndex.value !== submitIdx || currentQuestion.value.id !== submitQid) {
          applyQuestionStateFromSubmit(q, res, actualAnswer);
          loadWrongBook();
          loadSRSList();
          refreshDashboardStatsLight();
          return;
        }
        answeredState.hasAnswered = true;
        answeredState.isCorrect = res.is_correct;
        practiceSessionAnswered.value++;
        practiceSessionStreak.value = res.is_correct ? (practiceSessionStreak.value + 1) : 0;
        playMechanicalClick(res.is_correct ? 'correct' : 'wrong');
        const wasInWrongBook = answeredState.isInWrongBook;
        answeredState.isInWrongBook = res.is_in_wrong_book;
        answeredState.consecutiveCorrect = res.consecutive_correct;
        answeredState.blankResults = res.blank_results || [];
        answeredState.targetBlanks = res.target_blanks || [];
        applyQuestionStateFromSubmit(q, res, actualAnswer);
        if (wasInWrongBook && !res.is_in_wrong_book && res.consecutive_correct >= 2) {
          showToast('本题已连续做对 2 次，已自动移出错题本', 'success', 2600);
        }
        
        // 仅在错题收录状态变动或身处复盘模式时才重新拉取全量错题/SRS列表，避免每次点击选项并发 8 个请求阻塞主线程
        const wrongStateChanged = (!res.is_correct) || (wasInWrongBook !== res.is_in_wrong_book);
        if (wrongStateChanged || currentTab.value === 'review' || practiceMode.value === 'wrong' || practiceMode.value === 'wrong_stubborn') {
          loadWrongBook();
          loadSRSList();
        }
        refreshDashboardStatsLight();
        saveBreakpoint();

        // 手机端沉浸连刷：答对自动跳转下一题
        if (autoNextTimer) { clearTimeout(autoNextTimer); autoNextTimer = null; }
        if (res.is_correct && autoNextOnCorrect.value && q.type !== 'case_fill' && currentIndex.value < questions.value.length - 1) {
          autoNextTimer = setTimeout(() => {
            autoNextTimer = null;
            if (currentTab.value === 'practice') nextQuestion();
          }, 550);
        }
      } catch (e) {
        alert(e.message);
      }
    }

    // 下午案例 CLI 命令填空提交
    async function submitCaseFill() {
      if (answeredState.hasAnswered) return;
      const jsonAns = JSON.stringify(caseFillInputs.value);
      await selectOption(jsonAns);
    }

    function getCaseFillInputClass(idx) {
      if (!answeredState.hasAnswered) {
        return 'bg-white dark:bg-[#0e121a] border-slate-300 dark:border-white/15 text-slate-900 dark:text-zinc-100';
      }
      if (answeredState.blankResults && answeredState.blankResults[idx]) {
        return 'bg-emerald-50 dark:bg-emerald-950/35 border-emerald-500 text-emerald-900 dark:text-emerald-300 font-bold';
      }
      return 'bg-rose-50 dark:bg-rose-950/35 border-rose-500 text-rose-900 dark:text-rose-300 font-bold';
    }

    async function submitSpelling() {
      if (!spellingInput.value.trim()) return;
      await selectOption(spellingInput.value.trim());
    }

    // 保存断点（错题重练模式下不覆盖常规章节断点）
    function saveBreakpoint() {
      if (!currentQuestion.value || practiceMode.value !== 'normal') return;
      recordLastStudy({
        type: 'practice',
        icon: 'book-open',
        badge: '章节刷题',
        title: `${selectedDomain.value || selectedSubject.value || '综合刷题'} · 第 ${currentIndex.value + 1}/${questions.value.length || '?'} 题`,
        subject: selectedSubject.value || '',
        domain: selectedDomain.value || '',
        index: currentIndex.value
      });
      if (selectedSubject.value) {
        api('/study-progress', {
          method: 'POST',
          body: JSON.stringify({
            subject: selectedSubject.value,
            domain: selectedDomain.value || '__ALL__',
            last_question_id: currentQuestion.value.id,
            last_index: currentIndex.value
          })
        }).catch(console.error);
      }
    }

    function scrollQuestionTopIfNeeded() {
      if (typeof window !== 'undefined' && window.scrollY > 120) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }

    function prevQuestion() {
      if (autoNextTimer) { clearTimeout(autoNextTimer); autoNextTimer = null; }
      if (currentIndex.value > 0) {
        currentIndex.value--;
        resetQuestionState();
        saveBreakpoint();
        scrollQuestionTopIfNeeded();
      }
    }

    function nextQuestion() {
      if (autoNextTimer) { clearTimeout(autoNextTimer); autoNextTimer = null; }
      if (currentIndex.value < questions.value.length - 1) {
        currentIndex.value++;
        resetQuestionState();
        saveBreakpoint();
        scrollQuestionTopIfNeeded();
      }
    }

    function jumpToQuestion(idx) {
      if (autoNextTimer) { clearTimeout(autoNextTimer); autoNextTimer = null; }
      currentIndex.value = idx;
      resetQuestionState();
      showAnswerSheet.value = false;
      saveBreakpoint();
      scrollQuestionTopIfNeeded();
    }

    // 快速启动
    function quickStart(tab) {
      if (tab === 'practice' && practiceMode.value !== 'normal') {
        practiceMode.value = 'normal';
        loadQuestions();
      }
      currentTab.value = tab;
      if (tab === 'exam') {
        checkSavedExamDraft();
        if (afternoonPaperSets.value.length === 0) loadAfternoonPaperSets();
      }
    }

    function loadEnglishDomain(domainName) {
      practiceMode.value = 'normal';
      selectedSubject.value = '英语专项';
      selectedDomain.value = domainName;
      currentTab.value = 'practice';
      loadQuestions();
    }

    // 语音朗读 TTS（支持缩写规范发音 + 软考高频词义联动 + 语速切换）
    const isClickSpeakEnabled = ref(localStorage.getItem('rk_click_speak') !== 'false');
    const speechRate = ref(parseFloat(localStorage.getItem('rk_speech_rate') || '0.9') || 0.9);
    const lastSpokenInfo = ref(null);
    const isSpeakBarCollapsed = ref(localStorage.getItem('rk_speak_bar_collapsed') === 'true');
    function toggleSpeakBarCollapsed() {
      isSpeakBarCollapsed.value = !isSpeakBarCollapsed.value;
      try { localStorage.setItem('rk_speak_bar_collapsed', isSpeakBarCollapsed.value ? 'true' : 'false'); } catch (_) {}
    }
    const rkAcronymDict = {
      'OSI': 'Open Systems Interconnection · 开放系统互连七层模型',
      'TCP': 'Transmission Control Protocol · 传输控制协议 (面向连接/可靠)',
      'UDP': 'User Datagram Protocol · 用户数据报协议 (无连接/高效)',
      'IP': 'Internet Protocol · 网际协议 (网络层寻址)',
      'ICMP': 'Internet Control Message Protocol · 网际控制报文协议 (Ping/Tracert)',
      'ARP': 'Address Resolution Protocol · 地址解析协议 (IP查MAC)',
      'RARP': 'Reverse ARP · 逆向地址解析协议 (MAC查IP)',
      'DHCP': 'Dynamic Host Configuration Protocol · 动态主机配置协议 (UDP 67/68)',
      'DNS': 'Domain Name System · 域名系统 (UDP/TCP 53)',
      'HTTP': 'HyperText Transfer Protocol · 超文本传输协议 (TCP 80)',
      'HTTPS': 'HTTP Secure · 安全超文本传输协议 (TCP 443)',
      'FTP': 'File Transfer Protocol · 文件传输协议 (TCP 20数据/21控制)',
      'TFTP': 'Trivial FTP · 简单文件传输协议 (UDP 69)',
      'SMTP': 'Simple Mail Transfer Protocol · 简单邮件传输协议 (TCP 25发信)',
      'POP3': 'Post Office Protocol v3 · 邮局协议第3版 (TCP 110收信)',
      'IMAP': 'Internet Message Access Protocol · 因特网消息访问协议 (TCP 143)',
      'SNMP': 'Simple Network Management Protocol · 简单网络管理协议 (UDP 161/162)',
      'SSH': 'Secure Shell · 安全外壳协议 (TCP 22加密远程)',
      'TELNET': 'Telecommunication Network · 远程终端协议 (TCP 23明文)',
      'SSL': 'Secure Sockets Layer · 安全套接层',
      'TLS': 'Transport Layer Security · 传输层安全协议',
      'IPSEC': 'IP Security · IP安全协议族 (AH认证+ESP加密)',
      'VPN': 'Virtual Private Network · 虚拟专用网络',
      'GRE': 'Generic Routing Encapsulation · 通用路由封装协议',
      'L2TP': 'Layer 2 Tunneling Protocol · 第二层隧道协议',
      'PPTP': 'Point-to-Point Tunneling Protocol · 点对点隧道协议',
      'MPLS': 'Multi-Protocol Label Switching · 多协议标签交换',
      'SDN': 'Software-Defined Networking · 软件定义网络 (控制与转发分离)',
      'NFV': 'Network Functions Virtualization · 网络功能虚拟化',
      'VLAN': 'Virtual LAN · 虚拟局域网 (802.1Q隔离广播域)',
      'STP': 'Spanning Tree Protocol · 生成树协议 (802.1D阻塞防环)',
      'RSTP': 'Rapid STP · 快速生成树协议 (802.1w)',
      'MSTP': 'Multiple STP · 多生成树协议 (802.1s)',
      'LACP': 'Link Aggregation Control Protocol · 链路聚合控制协议 (802.3ad)',
      'VRRP': 'Virtual Router Redundancy Protocol · 虚拟路由冗余协议 (网关热备)',
      'HSRP': 'Hot Standby Router Protocol · 热备份路由器协议 (思科)',
      'RIP': 'Routing Information Protocol · 路由信息协议 (距离矢量/最大15跳)',
      'OSPF': 'Open Shortest Path First · 开放最短路径优先 (链路状态/Area 0)',
      'BGP': 'Border Gateway Protocol · 边界网关协议 (路径矢量/TCP 179)',
      'ISIS': 'Intermediate System to Intermediate System · 中间系统到中间系统',
      'IGP': 'Interior Gateway Protocol · 内部网关协议 (AS内部)',
      'EGP': 'Exterior Gateway Protocol · 外部网关协议 (AS之间)',
      'AS': 'Autonomous System · 自治系统',
      'DR': 'Designated Router · 指定路由器 (OSPF减少邻接数)',
      'BDR': 'Backup Designated Router · 备份指定路由器',
      'ABR': 'Area Border Router · 区域边界路由器',
      'ASBR': 'AS Boundary Router · 自治系统边界路由器',
      'LSA': 'Link State Advertisement · 链路状态通告',
      'LSDB': 'Link State Database · 链路状态数据库',
      'SPF': 'Shortest Path First · 最短路径优先算法 (Dijkstra)',
      'BPDU': 'Bridge Protocol Data Unit · 桥协议数据单元 (STP选根用)',
      'NAT': 'Network Address Translation · 网络地址转换',
      'PAT': 'Port Address Translation · 端口地址转换 (多私网共享一公网IP)',
      'SNAT': 'Source NAT · 源地址转换 (内网访问外网)',
      'DNAT': 'Destination NAT · 目的地址转换 (外网访问内网服务器)',
      'ACL': 'Access Control List · 访问控制列表 (标准/扩展)',
      'DMZ': 'Demilitarized Zone · 隔离区 (放对外Web服务器)',
      'IDS': 'Intrusion Detection System · 入侵检测系统 (旁路镜像只告警)',
      'IPS': 'Intrusion Prevention System · 入侵防御系统 (串联可阻断)',
      'WAF': 'Web Application Firewall · Web应用防火墙 (7层防SQLi/XSS)',
      'AAA': 'Authentication/Authorization/Accounting · 认证/授权/审计',
      'RADIUS': 'Remote Authentication Dial-In User Service · 远程认证服务 (UDP)',
      'TACACS': 'Terminal Access Controller Access Control System · (TCP 49)',
      'PKI': 'Public Key Infrastructure · 公钥基础设施',
      'CA': 'Certificate Authority · 数字证书认证中心',
      'RSA': '非对称加密算法 (基于大整数分解难题)',
      'AES': 'Advanced Encryption Standard · 高级加密标准 (对称分组)',
      'DES': 'Data Encryption Standard · 数据加密标准 (56位密钥)',
      'MD5': 'Message Digest 5 · 消息摘要算法 (输出128位)',
      'SHA': 'Secure Hash Algorithm · 安全散列算法',
      'HMAC': 'Hash-based MAC · 基于哈希的消息认证码',
      'MTU': 'Maximum Transmission Unit · 最大传输单元 (以太网1500B)',
      'MSS': 'Maximum Segment Size · 最大报文段长度 (1500-20-20=1460B)',
      'TTL': 'Time To Live · 生存时间 (每过1个路由器减1防环)',
      'FCS': 'Frame Check Sequence · 帧校验序列 (尾部4B CRC)',
      'CRC': 'Cyclic Redundancy Check · 循环冗余校验 (模2除检错)',
      'MAC': 'Media Access Control · 介质访问控制地址 (48位硬件地址)',
      'LLC': 'Logical Link Control · 逻辑链路控制子层',
      'PDU': 'Protocol Data Unit · 协议数据单元 (段/包/帧总称)',
      'CSMA/CD': 'Carrier Sense Multiple Access/Collision Detection · 先听后发/冲突检测 (有线)',
      'CSMA/CA': 'Carrier Sense Multiple Access/Collision Avoidance · 冲突避免 (Wi-Fi无线)',
      'CIDR': 'Classless Inter-Domain Routing · 无类别域间路由',
      'VLSM': 'Variable Length Subnet Mask · 可变长子网掩码',
      'NDP': 'Neighbor Discovery Protocol · 邻居发现协议 (IPv6替代ARP)',
      'SLAAC': 'Stateless Address Autoconfiguration · IPv6无状态自动配置',
      'IPV4': 'IP Version 4 · 第4版网际协议 (32位)', 'IPV6': 'IP Version 6 · 第6版网际协议 (128位)',
      'SYN': 'Synchronize · TCP同步标志位 (发起建连)', 'ACK': 'Acknowledgment · TCP确认标志位',
      'FIN': 'Finish · TCP结束标志位 (请求断连)', 'RST': 'Reset · TCP复位标志位 (强制断开)',
      '2MSL': '2 × Maximum Segment Lifetime · 两倍最大报文段生存时间 (TIME_WAIT)',
      'NRZ': 'Non-Return-to-Zero · 不归零编码', 'PCM': 'Pulse Code Modulation · 脉冲编码调制 (8kHz×8bit=64kbps)',
      'TDM': 'Time Division Multiplexing · 时分复用', 'FDM': 'Frequency Division Multiplexing · 频分复用',
      'WDM': 'Wavelength Division Multiplexing · 波分复用', 'CDMA': 'Code Division Multiple Access · 码分多址',
      'OFDM': 'Orthogonal FDM · 正交频分复用', 'QAM': 'Quadrature Amplitude Modulation · 正交幅度调制',
      'POE': 'Power over Ethernet · 以太网供电', 'QOS': 'Quality of Service · 服务质量',
      'DSCP': 'Differentiated Services Code Point · 差分服务代码点',
      'RAID': 'Redundant Array of Independent Disks · 独立磁盘冗余阵列',
      'SAN': 'Storage Area Network · 存储区域网络', 'NAS': 'Network Attached Storage · 网络附加存储',
      'DAS': 'Direct Attached Storage · 直连式存储', 'SSID': 'Service Set Identifier · Wi-Fi名称标识',
      'WPA2': 'Wi-Fi Protected Access 2 · Wi-Fi保护接入第2代', 'WPA3': 'Wi-Fi保护接入第3代',
      'PON': 'Passive Optical Network · 无源光网络', 'EPON': '以太网无源光网络', 'GPON': '吉比特无源光网络',
      'MIB': 'Management Information Base · SNMP管理信息库', 'OID': 'Object Identifier · 对象标识符',
      'NETFLOW': '网络流分析协议', 'SYSLOG': '系统日志协议 (UDP 514)', 'PROXY': '代理服务器',
      'THROUGHPUT': 'Throughput · 吞吐量 (单位时间实际成功传输的数据量)',
      'LATENCY': 'Latency · 时延/延迟', 'BANDWIDTH': 'Bandwidth · 带宽 (最高传输能力)', 'JITTER': 'Jitter · 抖动 (时延变化)',
      'ENCAPSULATION': 'En(进)+capsul(胶囊) · 封装 (逐层加头部)',
      'DECAPSULATION': 'De(拆)+capsul(胶囊) · 解封装 (逐层拆头部)',
      'CONVERGENCE': 'Convergence · 收敛 (全网路由表同步完成)', 'TOPOLOGY': 'Topology · 网络拓扑',
      'BROADCAST': 'Broad(广)+cast(播) · 广播 (一对所有)', 'MULTICAST': 'Multi(多)+cast(播) · 组播 (一对多)',
      'UNICAST': 'Uni(单)+cast(播) · 单播 (一对一)', 'ANYCAST': 'Any(任)+cast(播) · 任播 (一对最近)',
      'SUBNET': 'Sub(子)+net(网) · 子网', 'GATEWAY': 'Gateway · 默认网关 (跨网段出口)',
      'ROUTER': 'Router · 路由器 (网络层/隔离广播域)', 'SWITCH': 'Switch · 交换机 (链路层/隔离冲突域)',
      'HUB': 'Hub · 集线器 (物理层/共享冲突域)', 'REPEATER': 'Repeater · 中继器 (物理层放大信号)',
      'FIREWALL': 'Firewall · 防火墙', 'TRUNK': '干道端口 (透传多VLAN带Tag)',
      'ACCESS': '接入端口 (接终端/单VLAN剥Tag)', 'PVID': 'Port Default VLAN ID · 端口默认VLAN编号',
      'SEGMENT': '数据段 (传输层PDU)', 'PACKET': '数据包 (网络层PDU)', 'FRAME': '数据帧 (链路层PDU)',
      'AUTHENTICATION': 'Authentication · 身份认证 (你是谁)',
      'AUTHORIZATION': 'Authorization · 权限授权 (你能干嘛)',
      'ACCOUNTING': 'Accounting · 审计记账 (你干了啥)',
      'ESTABLISHED': 'TCP已建立连接状态', 'LISTEN': 'TCP监听端口状态'
    };
    const rkSymbolDict = {
      'τ': '传播时延 tau (单程跑一趟时间 = 距离S ÷ 光速v)',
      '2τ': '往返传播时延 (争用期 = 最坏冲突检测时间，10M以太网为51.2μs)',
      'Δt': '流水线周期 Delta t (各分段中耗时最长的那一段)',
      '⊕': '模2异或运算 (相同为0，不同为1；不借位也不进位)',
      'φ(n)': '欧拉函数 phi(n) = (p-1)×(q-1) (RSA求私钥用)',
      'φ': '欧拉函数 phi(n) = (p-1)×(q-1)',
      'log₂': '以2为底的对数 (例如 log₂16 = 4，因为 2⁴=16)',
      '0x8100': '802.1Q VLAN 标签的协议类型 TPID 固定值',
      '2^r': 'r位校验码能表示的状态总数 (海明码要求 2^r ≥ k+r+1)',
      '2^h': 'h位主机号能表示的地址总数 (可用主机 = 2^h - 2)',
      'dB': '分贝 (信噪比换算：S/N = 10^(dB/10)，30dB→1000)',
      'μs': '微秒 (1秒 = 1,000,000 微秒 = 10⁶ μs)',
      'ns': '纳秒 (1秒 = 10⁹ 纳秒，常用于CPU流水线和Cache周期)',
      '≡': '同余符号 (例如 e·d ≡ 1 mod φ(n)，即乘积除以φ(n)余1)',
      'mod': '取模/求余数运算 (例如 17 mod 5 = 2)',
      '≥': '大于或等于',
      'Mbps': '兆比特每秒 (1Mbps = 10⁶ bps，注意：1字节=8比特)',
      'kbps': '千比特每秒 (1kbps = 10³ bps，通信速率按1000进制)'
    };
    function lookupSymbolMeaning(text, offset) {
      if (!text) return null;
      const keys = Object.keys(rkSymbolDict).sort((a, b) => b.length - a.length);
      const winStart = Math.max(0, offset - 6);
      const winEnd = Math.min(text.length, offset + 7);
      const slice = text.slice(winStart, winEnd);
      for (const k of keys) {
        const idx = slice.indexOf(k);
        if (idx !== -1) {
          const absStart = winStart + idx;
          const absEnd = absStart + k.length;
          if (offset >= absStart - 1 && offset <= absEnd + 1) {
            return { symbol: k, meaning: rkSymbolDict[k] };
          }
        }
      }
      return null;
    }
    const vocabBook = ref((() => {
      const arr = readScopedJson('rk_vocab_book', []);
      return Array.isArray(arr) ? arr : [];
    })());
    const vocabQuizMode = ref('en2zh');
    const showVocabModal = ref(false);
    const vocabQuizCard = ref(null);
    const vocabQuizStreak = ref(0);
    function saveVocabBook() {
      writeScopedJson('rk_vocab_book', vocabBook.value);
      pushUserKVState('vocab_book', vocabBook.value, 500);
    }
    function isInVocabBook(word) {
      return vocabBook.value.some(x => x.word.toUpperCase() === String(word || '').toUpperCase());
    }
    function toggleVocabBook(word, meaning) {
      if (!word || !meaning) return;
      const idx = vocabBook.value.findIndex(x => x.word.toUpperCase() === word.toUpperCase());
      if (idx >= 0) {
        vocabBook.value.splice(idx, 1);
        showToast(`已从生词本移除 ${word}`, 'info', 1400);
      } else {
        vocabBook.value.unshift({ word, meaning, addedAt: Date.now(), reviews: 0 });
        showToast(`已加入生词本：${word}`, 'success', 1600);
      }
      saveVocabBook();
    }
    function removeVocabItem(word) {
      vocabBook.value = vocabBook.value.filter(x => x.word !== word);
      saveVocabBook();
      if (vocabBook.value.length > 0 && vocabQuizCard.value && vocabQuizCard.value.word === word) {
        nextVocabQuizCard();
      }
    }
    function seedDefaultVocab() {
      const defaults = ['MTU', 'TTL', 'CSMA/CD', 'OSPF', 'VLAN', '2MSL', 'τ', '⊕'];
      defaults.forEach(w => {
        const m = rkAcronymDict[w] || rkSymbolDict[w];
        if (m && !isInVocabBook(w)) vocabBook.value.push({ word: w, meaning: m, addedAt: Date.now(), reviews: 0 });
      });
      saveVocabBook();
      nextVocabQuizCard();
    }
    function nextVocabQuizCard() {
      if (vocabBook.value.length === 0) { vocabQuizCard.value = null; return; }
      const sorted = [...vocabBook.value].sort((a, b) => (a.reviews || 0) - (b.reviews || 0));
      const target = sorted[Math.floor(Math.random() * Math.min(3, sorted.length))];
      let correctOpt = target.meaning;
      let pool = [];
      if (vocabQuizMode.value === 'zh2en') {
        correctOpt = target.word;
        pool = [...Object.keys(rkAcronymDict), ...Object.keys(rkSymbolDict)].filter(w => w !== target.word);
      } else {
        pool = [...Object.values(rkAcronymDict), ...Object.values(rkSymbolDict)].filter(m => m !== target.meaning);
      }
      const distractors = [];
      while (distractors.length < 3 && pool.length > 0) {
        const r = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
        if (!distractors.includes(r)) distractors.push(r);
      }
      const options = [correctOpt, ...distractors].sort(() => Math.random() - 0.5);
      vocabQuizCard.value = { ...target, correctOpt, options, picked: '' };
      if (vocabQuizMode.value === 'listen') {
        if (/^[A-Za-z0-9\-\/]+$/.test(target.word)) speakText(target.word);
        else speakZh(target.word);
      }
    }
    function openVocabQuiz() {
      showVocabModal.value = true;
      nextVocabQuizCard();
    }
    function answerVocabQuiz(opt) {
      if (!vocabQuizCard.value || vocabQuizCard.value.picked) return;
      vocabQuizCard.value.picked = opt;
      const ok = opt === vocabQuizCard.value.correctOpt;
      if (ok) {
        vocabQuizStreak.value++;
        playMechanicalClick('correct');
        incDailyFlashcard();
        const item = vocabBook.value.find(x => x.word === vocabQuizCard.value.word);
        if (item) { item.reviews = (item.reviews || 0) + 1; saveVocabBook(); }
      } else {
        vocabQuizStreak.value = 0;
        playMechanicalClick('wrong');
      }
    }
    function lookupAcronymMeaning(word) {
      if (!word) return '';
      const upper = word.toUpperCase();
      if (rkAcronymDict[upper]) return rkAcronymDict[upper];
      if (upper.endsWith('S') && rkAcronymDict[upper.slice(0, -1)]) return rkAcronymDict[upper.slice(0, -1)];
      return '';
    }
    const rkSpeechAliasMap = {
      'IPV4': 'I P version 4', 'IPV6': 'I P version 6', 'QOS': 'Q o S', 'VOIP': 'V o I P',
      'DOS': 'D o S', 'DDOS': 'D D o S', 'IPSEC': 'I P sec', 'POE': 'P o E', 'ENSP': 'e N S P',
      '802.1Q': 'eight oh two dot one Q', '802.1D': 'eight oh two dot one D',
      '802.1W': 'eight oh two dot one W', '802.1S': 'eight oh two dot one S',
      '802.1X': 'eight oh two dot one X', '802.3': 'eight oh two dot three',
      '802.11': 'eight oh two dot eleven', '2MSL': 'two M S L', 'POP3': 'P O P 3'
    };
    const isSpeakFullName = ref(localStorage.getItem('rk_speak_fullname') === 'true');
    function toggleSpeakFullName() {
      isSpeakFullName.value = !isSpeakFullName.value;
      localStorage.setItem('rk_speak_fullname', isSpeakFullName.value ? 'true' : 'false');
      pushUiPrefsToCloud();
      showToast(isSpeakFullName.value ? '已开启「缩写 + 英文全称」连读模式' : '已切换为仅读当前单词', 'info', 1800);
    }
    let cachedSpeechVoices = [];
    function refreshSpeechVoices() {
      if ('speechSynthesis' in window && window.speechSynthesis.getVoices) {
        cachedSpeechVoices = window.speechSynthesis.getVoices() || [];
      }
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      refreshSpeechVoices();
      if (typeof window.speechSynthesis.addEventListener === 'function') {
        window.speechSynthesis.addEventListener('voiceschanged', refreshSpeechVoices);
      }
    }
    function pickPreferredVoice(langPrefix) {
      if (!('speechSynthesis' in window) || !window.speechSynthesis.getVoices) return null;
      const voices = cachedSpeechVoices.length ? cachedSpeechVoices : window.speechSynthesis.getVoices();
      const candidates = voices.filter(v => v.lang && v.lang.toLowerCase().startsWith(langPrefix.toLowerCase()));
      if (candidates.length === 0) return null;
      const preferred = candidates.find(v => /natural|google|aria|jenny|guy|xiaoxiao|yunxi/i.test(v.name));
      return preferred || candidates[0];
    }
    function normalizeSpeechText(text) {
      const clean = String(text || '').trim();
      if (!clean) return '';
      const upper = clean.toUpperCase();
      if (rkSpeechAliasMap[upper]) return rkSpeechAliasMap[upper];
      // 含斜杠的缩写如 CSMA/CD、TCP/IP 拆开停顿，避免被连读吞音
      let out = clean.replace(/\//g, ' ');
      // 2~6位全大写缩写（如 OSPF、VLAN、MTU、TTL）逐字母读出更清晰
      out = out.replace(/\b[A-Z0-9]{2,6}\b/g, (tok) => {
        if (/^(NAT|PING|WIFI|RAID|WAN|LAN|MAN|PAN)$/.test(tok)) return tok;
        return tok.split('').join(' ');
      });
      return out;
    }
    function toggleClickSpeak() {
      isClickSpeakEnabled.value = !isClickSpeakEnabled.value;
      localStorage.setItem('rk_click_speak', isClickSpeakEnabled.value ? 'true' : 'false');
      pushUiPrefsToCloud();
      showToast(isClickSpeakEnabled.value ? '已开启「点英文单词即读」（仅知识库与实验室生效）' : '已关闭点词发音', 'info', 1800);
    }
    function toggleSpeechRate() {
      speechRate.value = speechRate.value < 0.85 ? 0.9 : 0.75;
      localStorage.setItem('rk_speech_rate', String(speechRate.value));
      pushUiPrefsToCloud();
      showToast(speechRate.value < 0.85 ? '已切换为慢速跟读 (0.75x)' : '已切换为正常语速 (0.9x)', 'info', 1500);
    }
    function speakText(text) {
      if (!('speechSynthesis' in window)) {
        showToast('当前浏览器不支持原生语音合成', 'info');
        return;
      }
      window.speechSynthesis.cancel();
      let spoken = normalizeSpeechText(text);
      if (isSpeakFullName.value) {
        const meaning = lookupAcronymMeaning(text);
        const fullPart = meaning ? meaning.split('·')[0].trim() : '';
        if (fullPart && /^[A-Za-z0-9\s\-\/\(\)]+$/.test(fullPart) && fullPart.toUpperCase() !== String(text).trim().toUpperCase()) {
          spoken = spoken + ', ' + fullPart;
        }
      }
      const utterance = new SpeechSynthesisUtterance(spoken);
      utterance.lang = 'en-US';
      const voice = pickPreferredVoice('en-US') || pickPreferredVoice('en');
      if (voice) utterance.voice = voice;
      utterance.rate = speechRate.value;
      utterance.onerror = () => {
        showToast('当前设备浏览器暂不支持英文 TTS 朗读，请检查系统语音包', 'info', 2800);
      };
      window.speechSynthesis.speak(utterance);
    }
    const isVisualVoiceGuide = ref(false);
    function speakZh(text) {
      const clean = String(text || '').replace(/[🎯💡👑✖💥✅🚨]/g, '').trim();
      if (!clean) return;
      if (!('speechSynthesis' in window)) {
        showToast('字幕解说：' + clean, 'info', 3500);
        return;
      }
      const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
      const hasZh = voices.length === 0 || voices.some(v => /zh|cmn|chinese/i.test(v.lang));
      if (!hasZh) {
        showToast('无中文语音包，字幕：' + clean, 'info', 3500);
        return;
      }
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = 'zh-CN';
      const voice = pickPreferredVoice('zh-CN') || pickPreferredVoice('zh');
      if (voice) u.voice = voice;
      u.rate = 1.05;
      u.onerror = () => showToast('语音播放受限，字幕：' + clean, 'info', 3500);
      window.speechSynthesis.speak(u);
    }

    // 保存笔记
    async function saveNote() {
      if (!currentQuestion.value.id) return;
      isSavingNote.value = true;
      try {
        await api('/quiz/note', {
          method: 'POST',
          body: JSON.stringify({
            question_id: currentQuestion.value.id,
            note: userNote.value
          })
        });
        if (currentQuestion.value && currentQuestion.value.user_state) {
          currentQuestion.value.user_state.note = userNote.value;
          triggerRef(questions);
        }
        showToast('笔记保存成功');
      } catch (e) {
        showToast(e.message, 'error');
      } finally {
        isSavingNote.value = false;
      }
    }

    // AI 深度解析与变式题 (SSE 流式输出打字机体验)
    let aiAbortController = null;

    function stopAI() {
      if (aiAbortController) {
        aiAbortController.abort();
        aiAbortController = null;
        // 手动停止标记在此写入（catch 中只处理当前仍有效的请求）
        if (aiResult.value) aiResult.value += '\n\n*(已手动停止生成)*';
      }
      isAILoading.value = false;
    }

    // 统一 AI SSE 流式请求器（含 401 鉴权过期处理与 data: 空格兼容）
    async function streamAIRequest(url, payload, signal, onChunk) {
      const headers = { 'Content-Type': 'application/json' };
      if (token.value) {
        headers['Authorization'] = `Bearer ${token.value}`;
      }
      const fetchOpts = { method: 'POST', headers, signal };
      if (payload !== null && payload !== undefined) {
        fetchOpts.body = JSON.stringify(payload);
      }
      const response = await fetch(url, fetchOpts);
      if (response.status === 401) {
        resetSessionState();
        loginError.value = '登录凭证已失效，请重新登录';
        throw new Error(loginError.value);
      }
      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.error || `HTTP ${response.status}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';
      let isStreamDone = false;
      while (!isStreamDone) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop();

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith(':')) continue;
          if (trimmed.startsWith('data:')) {
            const data = trimmed.slice(5).trim();
            if (data === '[DONE]') {
              isStreamDone = true;
              break;
            }
            try {
              const parsed = JSON.parse(data);
              if (parsed.error) {
                onChunk(`\n\n> **错误**: ${parsed.error}`);
              } else if (parsed.chunk) {
                onChunk(parsed.chunk);
              }
            } catch (e) {
              onChunk(data);
            }
          }
        }
      }
    }

    async function callAI(type, customPrompt = '') {
      if (!currentQuestion.value || !currentQuestion.value.id) return;
      const trimmedPrompt = (customPrompt || '').trim();
      if (type === 'custom') {
        if (!trimmedPrompt) return;
        customQuestionText.value = '';
      } else {
        aiChatHistory.value = [];
      }
      if (aiAbortController) {
        aiAbortController.abort();
      }
      const ctrl = new AbortController();
      aiAbortController = ctrl;
      aiPromptType.value = type;
      isAILoading.value = true;
      aiResult.value = '';
      const historyPayload = type === 'custom' ? aiChatHistory.value.slice(-8) : [];

      try {
        await streamAIRequest(
          '/api/ai/explain/stream',
          {
            question_id: currentQuestion.value.id,
            prompt_type: type,
            custom_prompt: type === 'custom' ? trimmedPrompt : customPrompt,
            history: historyPayload,
            display_answer: currentDisplayCorrectAnswer.value || currentQuestion.value.answer || '',
            display_options: Array.isArray(currentDisplayOptions.value) && currentDisplayOptions.value.length > 0 ? currentDisplayOptions.value.map(o => typeof o === 'string' ? o : ((o.displayKey || o.key || o.origKey || '') + '. ' + (o.text || ''))) : (Array.isArray(currentQuestion.value.options) ? currentQuestion.value.options.map(String) : [])
          },
          ctrl.signal,
          (chunk) => { aiResult.value += chunk; }
        );
        if (aiResult.value) {
          const userTurn = type === 'custom' ? trimmedPrompt : `[请求类型: ${type}${customPrompt ? ' - ' + customPrompt : ''}]`;
          aiChatHistory.value.push({ role: 'user', content: userTurn });
          aiChatHistory.value.push({ role: 'assistant', content: aiResult.value });
        }
      } catch (e) {
        if (ctrl !== aiAbortController) return; // 已被新请求或手动停止接管，不写入旧结果
        if (e.name === 'AbortError') {
          aiResult.value += '\n\n*(已手动停止生成)*';
        } else {
          const q = currentQuestion.value || {};
          const localExp = q.explanation ? `\n\n---\n\n### 本地离线解析兜底\n- **所属知识域**：${q.domain || '综合考点'}\n- **标准答案**：\`${currentDisplayCorrectAnswer.value || q.answer || '-'}\`\n- **核心推导**：${q.explanation}` : '';
          aiResult.value = `### 在线 AI 接口暂不可用（${e.message}）\n\n您可以在右上角账号菜单 **「AI 模型接口配置」** 检查 API Key 或切换模型。${localExp}`;
        }
      } finally {
        if (ctrl === aiAbortController) {
          isAILoading.value = false;
          aiAbortController = null;
        }
      }
    }

    async function saveAIResultToNote() {
      if (!aiResult.value || !currentQuestion.value || !currentQuestion.value.id) return;
      const prefix = userNote.value && userNote.value.trim() ? userNote.value.trim() + '\n\n---\n\n' : '';
      userNote.value = prefix + aiResult.value.trim();
      await saveNote();
      showToast('已将 AI 解析存入本题个人笔记！');
    }

    // 下午案例大题 AI 答疑与拓扑分析
    let caseAIAbortController = null;

    function stopCaseAI() {
      if (caseAIAbortController) {
        caseAIAbortController.abort();
        caseAIAbortController = null;
        // 手动停止标记在此写入（catch 中只处理当前仍有效的请求）
        if (caseAIResult.value) caseAIResult.value += '\n\n*(已手动停止生成)*';
      }
      isCaseAILoading.value = false;
    }

    async function callCaseAI(type, customText = '') {
      if (!activeCase.value || !activeCase.value.id) return;
      const trimmedText = (customText || '').trim();
      if (type === 'custom') {
        if (!trimmedText) return;
        caseCustomQuestion.value = '';
      } else {
        caseAIChatHistory.value = [];
      }
      if (caseAIAbortController) {
        caseAIAbortController.abort();
      }
      const ctrl = new AbortController();
      caseAIAbortController = ctrl;
      caseAIPromptType.value = type;
      isCaseAILoading.value = true;
      caseAIResult.value = '';
      const historyPayload = type === 'custom' ? caseAIChatHistory.value.slice(-8) : [];

      try {
        await streamAIRequest(
          '/api/ai/case/stream',
          {
            case_id: activeCase.value.id,
            prompt_type: type,
            custom_prompt: type === 'custom' ? trimmedText : customText,
            history: historyPayload
          },
          ctrl.signal,
          (chunk) => { caseAIResult.value += chunk; }
        );
        if (caseAIResult.value) {
          const userTurn = type === 'custom' ? trimmedText : `[案例分析: ${type}]`;
          caseAIChatHistory.value.push({ role: 'user', content: userTurn });
          caseAIChatHistory.value.push({ role: 'assistant', content: caseAIResult.value });
        }
      } catch (e) {
        if (ctrl !== caseAIAbortController) return; // 已被新请求或手动停止接管，不写入旧结果
        if (e.name === 'AbortError') {
          caseAIResult.value += '\n\n*(已手动停止生成)*';
        } else {
          caseAIResult.value = `### AI 调用提示\n\n${e.message}\n\n您可以在右上角账号菜单 **「AI 模型接口配置」** 中填入 Google Gemini 或 DeepSeek API Key。`;
        }
      } finally {
        if (ctrl === caseAIAbortController) {
          isCaseAILoading.value = false;
          caseAIAbortController = null;
        }
      }
    }

    // 知识精讲库 AI 答疑与考点提炼
    let kbAIAbortController = null;

    function stopKbAI() {
      if (kbAIAbortController) {
        kbAIAbortController.abort();
        kbAIAbortController = null;
        // 手动停止标记在此写入（catch 中只处理当前仍有效的请求）
        if (kbAIResult.value) kbAIResult.value += '\n\n*(已手动停止生成)*';
      }
      isKbAILoading.value = false;
    }

    async function callKbAI(type, customText = '') {
      if (!activeArticle.value || !activeArticle.value.id) return;
      const trimmedText = (customText || '').trim();
      if (type === 'custom') {
        if (!trimmedText) return;
        kbCustomQuestion.value = '';
      } else {
        kbAIChatHistory.value = [];
      }
      if (kbAIAbortController) {
        kbAIAbortController.abort();
      }
      const ctrl = new AbortController();
      kbAIAbortController = ctrl;
      kbAIPromptType.value = type;
      isKbAILoading.value = true;
      kbAIResult.value = '';
      const historyPayload = type === 'custom' ? kbAIChatHistory.value.slice(-8) : [];

      try {
        await streamAIRequest(
          '/api/ai/knowledge/stream',
          {
            article_id: activeArticle.value.id,
            prompt_type: type,
            custom_prompt: type === 'custom' ? trimmedText : customText,
            history: historyPayload
          },
          ctrl.signal,
          (chunk) => { kbAIResult.value += chunk; }
        );
        if (kbAIResult.value) {
          const userTurn = type === 'custom' ? trimmedText : `[精讲辅助: ${type}]`;
          kbAIChatHistory.value.push({ role: 'user', content: userTurn });
          kbAIChatHistory.value.push({ role: 'assistant', content: kbAIResult.value });
        }
      } catch (e) {
        if (ctrl !== kbAIAbortController) return; // 已被新请求或手动停止接管，不写入旧结果
        if (e.name === 'AbortError') {
          kbAIResult.value += '\n\n*(已手动停止生成)*';
        } else {
          kbAIResult.value = `### AI 调用提示\n\n${e.message}\n\n您可以在右上角账号菜单 **「AI 模型接口配置」** 中填入 Google Gemini 或 DeepSeek API Key。`;
        }
      } finally {
        if (ctrl === kbAIAbortController) {
          isKbAILoading.value = false;
          kbAIAbortController = null;
        }
      }
    }

    // 华为 VRP 实操 AI 排错教练
    let labAIAbortController = null;

    function stopLabAI() {
      if (labAIAbortController) {
        labAIAbortController.abort();
        labAIAbortController = null;
        // 手动停止标记在此写入（catch 中只处理当前仍有效的请求）
        if (labAIResult.value) labAIResult.value += '\n\n*(已手动停止生成)*';
      }
      isLabAILoading.value = false;
    }

    async function callLabAI(type, customText = '') {
      if (!activeLab.value || !activeLab.value.id) return;
      const trimmedText = (customText || '').trim();
      if (type === 'custom') {
        if (!trimmedText) return;
        labCustomQuestion.value = '';
      } else {
        labAIChatHistory.value = [];
      }
      if (labAIAbortController) {
        labAIAbortController.abort();
      }
      const ctrl = new AbortController();
      labAIAbortController = ctrl;
      isLabAILoading.value = true;
      labAIResult.value = '';
      const historyPayload = type === 'custom' ? labAIChatHistory.value.slice(-8) : [];

      const failedChecks = (activeLab.value.checkpoints || [])
        .filter(cp => !isCpDone(cp.id))
        .map(cp => `${cp.title} (参考: ${cp.command_hint})`);
      const cfgSnapshot = JSON.stringify({
        vlans: Array.from(deviceConfig.vlans || []),
        interfaces: deviceConfig.interfaces,
        ospf: deviceConfig.ospf,
        acl: deviceConfig.acl,
        dhcp: deviceConfig.dhcp
      });

      try {
        await streamAIRequest(
          '/api/ai/lab/stream',
          {
            lab_id: activeLab.value.id,
            prompt_type: type,
            custom_prompt: type === 'custom' ? trimmedText : customText,
            device_config: cfgSnapshot,
            recent_commands: (labCommandHistory.value || []).slice(-15),
            failed_checks: failedChecks,
            history: historyPayload
          },
          ctrl.signal,
          (chunk) => { labAIResult.value += chunk; }
        );
        if (labAIResult.value) {
          const userTurn = type === 'custom' ? trimmedText : '[请求排查当前 VRP 实验配置]';
          labAIChatHistory.value.push({ role: 'user', content: userTurn });
          labAIChatHistory.value.push({ role: 'assistant', content: labAIResult.value });
        }
      } catch (e) {
        if (ctrl !== labAIAbortController) return; // 已被新请求或手动停止接管，不写入旧结果
        if (e.name === 'AbortError') {
          labAIResult.value += '\n\n*(已手动停止生成)*';
        } else {
          labAIResult.value = `### AI 调用提示\n\n${e.message}`;
        }
      } finally {
        if (ctrl === labAIAbortController) {
          isLabAILoading.value = false;
          labAIAbortController = null;
        }
      }
    }

    // ================= AI 三层记忆管理与历史会话恢复 =================
    async function restoreAIConversation(scope, targetId, resultRef, historyRef, isStillActiveFn) {
      if (!token.value || !scope || !targetId) return;
      try {
        const res = await api('/ai/history?scope=' + encodeURIComponent(scope) + '&target_id=' + encodeURIComponent(targetId));
        if (typeof isStillActiveFn === 'function' && !isStillActiveFn()) return;
        const msgs = (res && Array.isArray(res.messages)) ? res.messages : [];
        if (msgs.length === 0) return;
        historyRef.value = msgs.map(m => ({ role: m.role, content: m.content }));
        const lastAsst = [...msgs].reverse().find(m => m.role === 'assistant' && m.content);
        if (lastAsst) {
          resultRef.value = lastAsst.content;
        }
      } catch (e) {}
    }

    async function clearAIConversation(scope, targetId) {
      if (scope === 'question') { aiResult.value = ''; aiChatHistory.value = []; showPracticeAiPanel.value = false; }
      else if (scope === 'case') { caseAIResult.value = ''; caseAIChatHistory.value = []; }
      else if (scope === 'knowledge') { kbAIResult.value = ''; kbAIChatHistory.value = []; }
      else if (scope === 'lab') { labAIResult.value = ''; labAIChatHistory.value = []; }
      if (token.value && scope && targetId) {
        api('/ai/history?scope=' + encodeURIComponent(scope) + '&target_id=' + encodeURIComponent(String(targetId)), { method: 'DELETE' }).catch(() => {});
      }
    }

    async function loadAIMemories() {
      if (!token.value) return;
      isLoadingMemories.value = true;
      try {
        const res = await api('/ai/memories');
        aiMemories.value = Array.isArray(res) ? res : [];
      } catch (e) {
        aiMemories.value = [];
      } finally {
        isLoadingMemories.value = false;
      }
    }

    async function openAIMemoryModal() {
      showAIMemoryModal.value = true;
      await loadAIMemories();
    }

    async function addManualMemory() {
      const summary = String(newMemoryForm.summary || '').trim();
      if (!summary) {
        showToast('请输入希望 AI 长期记住的学习背景或易错点', 'warning');
        return;
      }
      try {
        await api('/ai/memories', {
          method: 'POST',
          body: JSON.stringify({
            category: newMemoryForm.category || 'preference',
            domain: newMemoryForm.domain || '',
            summary: summary,
            is_pinned: !!newMemoryForm.is_pinned
          })
        });
        newMemoryForm.summary = '';
        await loadAIMemories();
        showToast('已写入 AI 长期记忆档案', 'success');
      } catch (e) {
        showToast(e.message || '保存记忆失败', 'error');
      }
    }

    async function deleteAIMemory(id) {
      try {
        await api('/ai/memories/' + id, { method: 'DELETE' });
        aiMemories.value = aiMemories.value.filter(m => m.id !== id);
        showToast('已移除该条记忆', 'info', 1400);
      } catch (e) {
        showToast(e.message || '删除失败', 'error');
      }
    }

    async function clearAllAIMemories() {
      if (!confirm('确认清空 AI 对你记录的全部长期学习画像与薄弱点记忆吗？')) return;
      try {
        await api('/ai/memories', { method: 'DELETE' });
        aiMemories.value = [];
        showToast('已清空长期记忆档案', 'info');
      } catch (e) {
        showToast(e.message || '清空失败', 'error');
      }
    }

    async function loadAIReports(type = 'diagnosis') {
      if (!token.value) return;
      try {
        const res = await api('/ai/reports?type=' + encodeURIComponent(type));
        const list = Array.isArray(res) ? res : [];
        if (type === 'diagnosis') {
          aiDiagnosisReports.value = list;
          if (!aiDiagnosisResult.value && list.length > 0 && !isDiagnosing.value) {
            aiDiagnosisResult.value = list[0].content || '';
            activeDiagnosisReportId.value = list[0].id || 0;
          }
        } else if (type === 'weakness_quiz') {
          if (!weaknessQuizResult.value && list.length > 0 && !isWeaknessQuizLoading.value) {
            weaknessQuizResult.value = list[0].content || '';
          }
        }
      } catch (e) {}
    }

    function selectDiagnosisReport(rep) {
      if (!rep) return;
      activeDiagnosisReportId.value = rep.id || 0;
      aiDiagnosisResult.value = rep.content || '';
    }

    async function deleteAIReport(id) {
      try {
        await api('/ai/reports/' + id, { method: 'DELETE' });
        aiDiagnosisReports.value = aiDiagnosisReports.value.filter(r => r.id !== id);
        if (activeDiagnosisReportId.value === id) {
          activeDiagnosisReportId.value = aiDiagnosisReports.value[0] ? aiDiagnosisReports.value[0].id : 0;
          aiDiagnosisResult.value = aiDiagnosisReports.value[0] ? aiDiagnosisReports.value[0].content : '';
        }
      } catch (e) {}
    }

    // [已模块化] 240 分钟连考仿真与下午整套卷模考引擎已从 /static/app/exam-engine.js 注入
    const {
      countFilledPaperAnswers, checkSavedExamDraft, persistMorningExamDraft, persistPaperExamDraft,
      discardSavedExamSession, resumeSavedExamSession, startMorningExamTimer, startPaperExamTimer,
      resetExamToLobby, openAfternoonPaperLobby, launchSelectedExamMode, startExam,
      currentExamQuestion, currentExamDisplayOptions, examAnsweredCount, examFlaggedCount,
      toggleExamFlag, jumpToNextFlaggedExamQ, selectExamOption, examCarryoverSeconds,
      confirmSubmitExam, discardExamAndRestart, handleExamPaperGone, submitExam,
      startAfternoonPaperExam, activePaperCase, getPaperCaseTotalBlanks, getPaperCaseFilledCount,
      paperExamTotalBlanks, paperExamFilledCount, getPaperBlankAnswer, setPaperBlankAnswer,
      confirmSubmitAfternoonPaper, submitAfternoonPaper,
      filteredExamReviews, getExamDisplayKey, formatExamTime, getExamFlushDraft
    } = window.RKQuiz.createExamEngine({
      computed, nextTick, api, token, scopedKey,
      examState, examQuestions, examCurrentIndex, examUserAnswers, examDisplayAnswers, examFlaggedMap,
      examResult, examReviewFilter, examDraftPadText, showExamDraftPad,
      paperExamState, paperExamAnswers, paperExamResult, paperResultExpanded,
      savedExamDraftInfo, afternoonPaperSets, selectedAfternoonYear, examLaunchMode,
      selectedExamSubject, selectedSubject, currentTab, isEnforce90MinLimit,
      getCloudPaperExamDraftCache: () => cloudPaperExamDraftCache,
      setCloudPaperExamDraftCache: (v) => { cloudPaperExamDraftCache = v; },
      pushUserKVState, deleteCloudKVState, loadAfternoonPaperSets, prepareQuestionOptions,
      playMechanicalClick, fireConfetti, renderExamRadarChart,
      loadWrongBook, loadSRSList, loadDashboard, markDailyLabDone, resetCaseTimer, scrollToTop, showToast,
      onResetExam: () => cancelOfficialSubmitConfirm()
    });
    getExamFlushDraftFn = getExamFlushDraft;
    // 错题本、错题重练与交互式 SRS
    const stubbornWrongCount = computed(() => {
      return (wrongBookList.value || []).filter(item => item.user_state && item.user_state.wrong_count >= 3).length;
    });

    function toggleWrongReveal(qID) {
      wrongRevealedMap[qID] = !wrongRevealedMap[qID];
    }

    async function startWrongPractice(mode = 'wrong', targetQuestionId = null) {
      practiceMode.value = mode === 'wrong_stubborn' ? 'wrong_stubborn' : 'wrong';
      isReciteMode.value = false;
      currentTab.value = 'practice';
      await loadQuestions(targetQuestionId);
      if (questions.value.length === 0) {
        showToast(mode === 'wrong_stubborn' ? '当前没有错 ≥ 3 次的顽固错题！' : '错题本已全部清空，太棒了！', 'success', 2200);
      }
    }

    function repracticeSingleWrong(qID) {
      startWrongPractice('wrong', qID);
    }

    function exitWrongPractice() {
      practiceMode.value = 'normal';
      loadQuestions();
    }

    async function loadWrongBook() {
      const trackSubject = activeExamTrack.value === 'security' ? '信息安全工程师' : '软考网络工程师';
      try {
        const res = await api('/quiz/wrong-book?subject=' + encodeURIComponent(trackSubject));
        wrongBookList.value = Array.isArray(res) ? res : [];
      } catch (e) {
        console.error('load wrong book error:', e);
        showToast('错题本加载失败：' + (e.message || '网络错误'), 'error', 2800);
      }
    }

    async function removeWrongBook(qID) {
      try {
        await api('/quiz/remove-wrong', {
          method: 'POST',
          body: JSON.stringify({ question_id: qID })
        });
      } catch (e) {
        showToast('移出错题本失败：' + (e.message || '网络错误'), 'error', 2800);
        return;
      }
      loadWrongBook();
      loadDashboard().catch(() => {});
    }

    function getSRSState(qID) {
      if (!srsCardState[qID]) {
        srsCardState[qID] = { revealed: false, pickedDisplayKey: '', isCorrect: null };
      }
      return srsCardState[qID];
    }

    function pickSRSOption(q, displayKey) {
      const st = getSRSState(q.id);
      if (st.revealed) return;
      playMechanicalClick('click');
      prepareQuestionOptions(q);
      const expectedDisplay = q._displayCorrectAnswer || q.answer;
      const ok = String(displayKey).toUpperCase() === String(expectedDisplay).toUpperCase();
      st.pickedDisplayKey = displayKey;
      st.isCorrect = ok;
      st.revealed = true;
      playMechanicalClick(ok ? 'correct' : 'wrong');
    }

    function getSRSOptionClass(q, displayKey) {
      const st = getSRSState(q.id);
      const expectedDisplay = q._displayCorrectAnswer || q.answer;
      if (!st.revealed) {
        return 'border-slate-200 dark:border-white/10 hover:border-indigo-400 hover:bg-indigo-50/40 dark:hover:bg-white/[0.04] text-slate-800 dark:text-zinc-200';
      }
      if (displayKey === expectedDisplay) {
        return 'border-emerald-500 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200 font-bold';
      }
      if (st.pickedDisplayKey === displayKey && !st.isCorrect) {
        return 'border-rose-500 bg-rose-500/10 text-rose-700 dark:text-rose-300 font-bold';
      }
      return 'border-slate-200/70 dark:border-white/[0.06] text-slate-400 dark:text-zinc-500 opacity-75';
    }

    function revealSRSCard(q) {
      const st = getSRSState(q.id);
      st.revealed = true;
    }

    async function loadSRSList() {
      const trackSubject = activeExamTrack.value === 'security' ? '信息安全工程师' : '软考网络工程师';
      try {
        const res = await api('/questions?mode=srs_due&subject=' + encodeURIComponent(trackSubject));
        const list = Array.isArray(res) ? res : [];
        list.forEach(q => prepareQuestionOptions(q));
        srsList.value = list;
        const activeIds = new Set(list.map(q => String(q.id)));
        Object.keys(srsCardState).forEach(k => {
          if (!activeIds.has(k)) delete srsCardState[k];
        });
      } catch (e) {
        console.error('load SRS list error:', e);
        showToast('复习列表加载失败：' + (e.message || '网络错误'), 'error', 2800);
      }
    }

    async function submitSRS(qID, rating) {
      const st = getSRSState(qID);
      if (st.isCorrect === false && rating >= 2) {
        showToast('刚才自测选错了，建议选「忘记/做错」或「犹豫/困难」防止遗忘！', 'info', 2200);
        return;
      }
      try {
        await api('/quiz/submit', {
          method: 'POST',
          body: JSON.stringify({
            question_id: qID,
            user_answer: 'SRS_REVIEW',
            mode: 'srs',
            rating: rating
          })
        });
      } catch (e) {
        showToast('复习提交失败，本次未计入：' + (e.message || '网络错误'), 'error', 3000);
        return;
      }
      delete srsCardState[qID];
      const labels = ['已安排 15 分钟后强化复习', '已排期 3 天后复习', '已延长至 7~15 天后复习', '已彻底掌握，排期 30 天后复习'];
      showToast(labels[rating] || '复习状态已更新', rating === 0 ? 'info' : 'success', 1800);
      loadSRSList();
      loadWrongBook();
      loadDashboard().catch(() => {});
    }

    // AI 设置与服务商预设
    function setAIPreset(type) {
      if (type === 'gemini-2.5-flash') {
        aiConfigForm.base_url = 'https://generativelanguage.googleapis.com/v1beta/openai';
        aiConfigForm.model = 'gemini-2.5-flash';
        aiConfigForm.provider = 'gemini';
      } else if (type === 'gemini-2.0-flash') {
        aiConfigForm.base_url = 'https://generativelanguage.googleapis.com/v1beta/openai';
        aiConfigForm.model = 'gemini-2.0-flash';
        aiConfigForm.provider = 'gemini';
      } else if (type === 'deepseek-chat') {
        aiConfigForm.base_url = 'https://api.deepseek.com/v1';
        aiConfigForm.model = 'deepseek-chat';
        aiConfigForm.provider = 'deepseek';
      } else if (type === 'custom') {
        aiConfigForm.provider = 'custom';
      }
    }

    async function openAISettingsModal() {
      try {
        aiTestResult.value = null;
        aiConfigForm.api_key = '';
        const res = await api('/admin/ai/settings');
        Object.assign(aiConfigForm, res);
        showAISettingsModal.value = true;
      } catch (e) {
        showToast(e.message, 'error');
      }
    }

    async function clearAIKey() {
      if (!confirm('确定要清空已保存的 API Key 并切换回纯离线专家引擎吗？')) return;
      try {
        await api('/admin/ai/settings', {
          method: 'POST',
          body: JSON.stringify({ clear_api_key: true })
        });
        aiConfigForm.api_key = '';
        aiConfigForm.has_key = false;
        aiConfigForm.masked_key = '';
        aiTestResult.value = null;
        showToast('API Key 已清空，已切回纯离线模式', 'info');
      } catch (e) {
        showToast(e.message, 'error');
      }
    }

    async function testAIConnection() {
      isTestingAI.value = true;
      aiTestResult.value = null;
      try {
        const res = await api('/admin/ai/test', {
          method: 'POST',
          body: JSON.stringify({
            base_url: aiConfigForm.base_url,
            model: aiConfigForm.model,
            api_key: aiConfigForm.api_key
          })
        });
        aiTestResult.value = res;
      } catch (e) {
        aiTestResult.value = { success: false, error: e.message };
      } finally {
        isTestingAI.value = false;
      }
    }

    async function saveAISettings() {
      try {
        await api('/admin/ai/settings', {
          method: 'POST',
          body: JSON.stringify(aiConfigForm)
        });
        showAISettingsModal.value = false;
        showToast('AI 配置更新成功！');
      } catch (e) {
        showToast(e.message, 'error');
      }
    }

    // AI 智能错题诊断医生系统
    let diagnosisAbortController = null;

    function stopDiagnosis() {
      if (diagnosisAbortController) {
        diagnosisAbortController.abort();
        diagnosisAbortController = null;
        if (aiDiagnosisResult.value) aiDiagnosisResult.value += '\n\n*(会诊已手动中止)*';
      }
      isDiagnosing.value = false;
    }

    async function startAIDiagnosis() {
      showAIDiagnosisModal.value = true;
      if (diagnosisAbortController) {
        diagnosisAbortController.abort();
      }
      const ctrl = new AbortController();
      diagnosisAbortController = ctrl;
      isDiagnosing.value = true;
      aiDiagnosisResult.value = '';
      activeDiagnosisReportId.value = 0;
      const trackSubject = activeExamTrack.value === 'security' ? '信息安全工程师' : '软考网络工程师';

      try {
        await streamAIRequest(
          '/api/ai/diagnose/stream',
          { subject: trackSubject },
          ctrl.signal,
          (chunk) => { aiDiagnosisResult.value += chunk; }
        );
      } catch (e) {
        if (ctrl !== diagnosisAbortController) return;
        if (e.name === 'AbortError') {
          aiDiagnosisResult.value += '\n\n*(会诊已手动中止)*';
        } else {
          aiDiagnosisResult.value = `### 会诊生成异常\n\n${e.message}\n\n请检查网络连接或 AI 密钥配置。`;
        }
      } finally {
        if (ctrl === diagnosisAbortController) {
          isDiagnosing.value = false;
          diagnosisAbortController = null;
          loadAIReports('diagnosis');
        }
      }
    }

    function copyAIDiagnosis() {
      if (!aiDiagnosisResult.value) return;
      copyTextSafely(
        aiDiagnosisResult.value,
        () => showToast('全科会诊报告已复制到剪贴板！'),
        () => showToast('自动复制受限，请手动选择报告文本复制', 'info', 2500)
      );
    }

    // 修改密码
    async function handleChangePassword() {
      if (!pwdForm.old_password) {
        showToast('请输入当前旧密码', 'error');
        return;
      }
      if (pwdForm.new_password.length < 6) {
        showToast('为了保障公网系统安全，新密码长度不能少于 6 位', 'error');
        return;
      }
      try {
        const res = await api('/change-password', {
          method: 'POST',
          body: JSON.stringify(pwdForm)
        });
        // 改密后旧令牌已失效，换用服务端同步签发的新令牌，避免当前设备被踢下线
        if (res && res.token) {
          token.value = res.token;
          localStorage.setItem('rk_token', res.token);
        }
        showPasswordModal.value = false;
        pwdForm.old_password = '';
        pwdForm.new_password = '';
        isDefaultPassword.value = false;
        showToast(res.message || '密码修改成功，公网弱口令安全隐患已解除！');
      } catch (e) {
        showToast(e.message, 'error');
      }
    }

    // JSON 批量导入（支持上午综合选择题与下午案例大题一键导入）
    async function handleBatchImport() {
      if (!importJsonText.value.trim()) return;
      isImporting.value = true;
      try {
        const parsed = JSON.parse(importJsonText.value.trim());
        if (importType.value === 'afternoon') {
          const res = await api('/cases/batch-import', {
            method: 'POST',
            body: JSON.stringify(parsed)
          });
          showToast(res.message || '下午案例大题导入成功！');
          showImportModal.value = false;
          importJsonText.value = '';
          await loadCases();
        } else {
          const res = await api('/questions/batch-import', {
            method: 'POST',
            body: JSON.stringify({ json_content: importJsonText.value.trim() })
          });
          showToast(res.message);
          showImportModal.value = false;
          importJsonText.value = '';
          loadCategories();
          loadQuestions();
          loadDashboard();
        }
      } catch (e) {
        showToast('导入失败: ' + e.message, 'error');
      } finally {
        isImporting.value = false;
      }
    }

    // 剪贴板图片粘贴上传 (Ctrl+V)
    async function handlePasteImage(event) {
      const items = (event && event.clipboardData && event.clipboardData.items) || [];
      for (let item of items) {
        if (item.type.indexOf('image') !== -1) {
          const file = item.getAsFile();
          const reader = new FileReader();
          reader.onload = async (e) => {
            const base64Data = e.target.result;
            try {
              const res = await api('/upload', {
                method: 'POST',
                body: JSON.stringify({ image_base64: base64Data })
              });
              // 自动插入 Markdown 图片语法
              newQuestion.title += `\n\n![网络拓扑图](${res.url})\n\n`;
            } catch (err) {
              showToast('图片上传失败: ' + err.message, 'error');
            }
          };
          reader.readAsDataURL(file);
        }
      }
    }

    function openAddModal() {
      showAddModal.value = true;
    }

    async function handleCreateQuestion() {
      const opts = newQuestionOptionsText.value
        .split('\n')
        .map(s => s.trim())
        .filter(Boolean);
      newQuestion.options = opts;

      try {
        await api('/questions', {
          method: 'POST',
          body: JSON.stringify(newQuestion)
        });
        showToast('题目创建成功');
        showAddModal.value = false;
        newQuestion.title = '';
        newQuestionOptionsText.value = '';
        newQuestion.explanation = '';
        loadQuestions();
        loadCategories();
      } catch (e) {
        showToast(e.message, 'error');
      }
    }

    const flashcardMastery = ref((() => {
      const m = readScopedJson('rk_fc_mastery_v1', {});
      return (m && typeof m === 'object' && !Array.isArray(m)) ? m : {};
    })());
    const flashcardMasteredCount = computed(() => examFlashcards.value.filter(c => flashcardMastery.value[c.q] === 'known').length);
    function markFlashcard(status) {
      const card = examFlashcards.value[flashcardIdx.value];
      if (!card) return;
      flashcardMastery.value = { ...flashcardMastery.value, [card.q]: status };
      writeScopedJson('rk_fc_mastery_v1', flashcardMastery.value);
      pushUserKVState('fc_mastery', flashcardMastery.value, 500);
      playMechanicalClick(status === 'known' ? 'correct' : 'wrong');
      showToast(status === 'known' ? '已标记掌握' : '已标记重点，稍后优先重出', 'info', 1200);
      nextFlashcard();
    }
    function openFlashcards() {
      const hardIdx = examFlashcards.value.findIndex(c => flashcardMastery.value[c.q] === 'hard');
      const unKnownIdx = examFlashcards.value.findIndex(c => flashcardMastery.value[c.q] !== 'known');
      flashcardIdx.value = hardIdx >= 0 ? hardIdx : (unKnownIdx >= 0 ? unKnownIdx : 0);
      isFlashcardFlipped.value = false;
      knowledgeSubTab.value = 'flashcards';
      currentTab.value = 'knowledge';
      activeNavDropdown.value = null;
    }

    const flashcardVisibleDots = computed(() => {
      const total = examFlashcards.value.length || 0;
      if (total <= 0) return [];
      const maxDots = Math.min(7, total);
      let start = Math.max(0, flashcardIdx.value - Math.floor(maxDots / 2));
      if (start + maxDots > total) start = Math.max(0, total - maxDots);
      const arr = [];
      for (let i = 0; i < maxDots; i++) arr.push(start + i);
      return arr;
    });

    const activeLabIndex = computed(() => {
      const idx = labs.value.findIndex(l => l.id === activeLabId.value);
      return idx >= 0 ? idx + 1 : 1;
    });

    const showLabCommandHints = ref(localStorage.getItem('rk_lab_cmd_hints') === 'true');
    function toggleLabCommandHints() {
      showLabCommandHints.value = !showLabCommandHints.value;
      try { localStorage.setItem('rk_lab_cmd_hints', showLabCommandHints.value ? 'true' : 'false'); } catch (_) {}
    }

    function goToAdjacentLab(delta) {
      const list = labs.value || [];
      if (list.length === 0) return;
      const curIdx = list.findIndex(l => l.id === activeLabId.value);
      const nextIdx = curIdx < 0 ? 0 : (curIdx + delta + list.length) % list.length;
      if (list[nextIdx]) switchLab(list[nextIdx].id);
    }

    function verifyLabMission() {
      const total = (activeLab.value && activeLab.value.checkpoints) ? activeLab.value.checkpoints.length : 0;
      const done = completedCheckpointCount.value;
      if (total > 0 && done >= total) {
        playMechanicalClick('correct');
        fireConfetti({ particleCount: 65, spread: 60, origin: { y: 0.65 } });
        showToast('本关实操配置全部验证通过！进度已自动持久化保存', 'success', 3600);
      } else {
        labLeftTab.value = 'checklist';
        const remain = Math.max(1, total - done);
        showToast(`当前已完成 ${done}/${total} 项检查点，尚有 ${remain} 项待配置，请按左侧任务清单或点击快捷命令完成`, 'warning', 3600);
      }
    }

    const answeredQuestionCount = computed(() => {
      return (questions.value || []).filter(q => q && q.user_state && Boolean(q.user_state.last_answered_at)).length;
    });

    function resetCurrentPracticeProgress() {
      currentIndex.value = 0;
      practiceSessionStreak.value = 0;
      resetQuestionState();
      saveBreakpoint();
      showToast('已重置本章节刷题位置至第 1 题', 'info', 2000);
    }
    function nextFlashcard() {
      isFlashcardFlipped.value = false;
      const list = examFlashcards.value;
      const len = list.length || 1;
      // 优先找下一张未掌握或标记 hard 的卡片
      let target = -1;
      for (let offset = 1; offset <= len; offset++) {
        const idx = (flashcardIdx.value + offset) % len;
        if (flashcardMastery.value[list[idx].q] !== 'known') { target = idx; break; }
      }
      flashcardIdx.value = target >= 0 ? target : (flashcardIdx.value + 1) % len;
      incDailyFlashcard();
    }
    function prevFlashcard() {
      isFlashcardFlipped.value = false;
      const len = examFlashcards.value.length || 1;
      flashcardIdx.value = (flashcardIdx.value - 1 + len) % len;
      incDailyFlashcard();
    }
    function randomFlashcard() {
      isFlashcardFlipped.value = false;
      const len = examFlashcards.value.length;
      if (len <= 1) return;
      let next = Math.floor(Math.random() * len);
      if (next === flashcardIdx.value) next = (next + 1) % len;
      flashcardIdx.value = next;
      incDailyFlashcard();
    }

    async function downloadDBBackup() {
      if (!token.value) return;
      try {
        showToast('正在打包数据库热备份，请稍候...', 'info', 2000);
        const resp = await fetch('/api/admin/backup/db', {
          method: 'GET',
          headers: { Authorization: `Bearer ${token.value}` }
        });
        if (!resp.ok) {
          let errMsg = `备份下载失败 (${resp.status})`;
          try {
            const j = await resp.json();
            if (j && j.error) errMsg = j.error;
          } catch (_) {}
          throw new Error(errMsg);
        }
        const blob = await resp.blob();
        const disp = resp.headers.get('Content-Disposition') || '';
        const match = disp.match(/filename="?([^";\n]+)"?/i);
        const filename = match ? match[1] : `rk-quiz-backup-${new Date().toISOString().slice(0, 10)}.db`;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast(`数据库热备份已下载：${filename}`, 'success', 3000);
      } catch (e) {
        showToast(e.message || '数据库备份下载失败', 'error', 3500);
      }
    }

    function exportWrongBookMarkdown() {
      const list = wrongBookList.value || [];
      if (list.length === 0) {
        showToast('当前错题本为空，无需导出', 'info');
        return;
      }
      const lines = [
        `# 软考网络工程师 · 个人错题与笔记清单`,
        `> 导出时间：${new Date().toLocaleString()} · 共 ${list.length} 题\n`
      ];
      list.forEach((q, idx) => {
        lines.push(`## ${idx + 1}. [${q.domain}] (错 ${q.user_state ? q.user_state.wrong_count : 1} 次)`);
        lines.push(q.title);
        if (Array.isArray(q.options) && q.options.length) {
          lines.push('');
          q.options.forEach(opt => lines.push(`- ${opt}`));
        }
        lines.push(`\n**标准答案**：\`${q.answer}\``);
        if (q.explanation) lines.push(`\n**官方解析**：\n${q.explanation}`);
        if (q.user_state && q.user_state.note) lines.push(`\n**我的笔记**：\n> ${q.user_state.note.replace(/\n/g, '\n> ')}`);
        lines.push('\n---\n');
      });
      const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `软考网工-个人错题与笔记-${new Date().toISOString().slice(0, 10)}.md`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`已导出 ${list.length} 道错题与个人笔记 (.md)`);
    }

    async function exportPersonalStudyArchive(format = 'json') {
      try {
        const trackSubject = activeExamTrack.value === 'security' ? '信息安全工程师' : '软考网络工程师';
        let wb = Array.isArray(wrongBookList.value) ? wrongBookList.value : [];
        if (token.value && wb.length === 0) {
          const fetched = await api('/quiz/wrong-book?subject=' + encodeURIComponent(trackSubject)).catch(() => []);
          if (Array.isArray(fetched)) wb = fetched;
        }
        const vocab = Array.isArray(vocabBook.value) ? vocabBook.value : [];
        const notes = wb.filter(q => q && q.user_state && String(q.user_state.note || '').trim()).map(q => ({
          question_id: q.id,
          domain: q.domain || '',
          title: q.title || '',
          note: q.user_state.note
        }));
        const archive = {
          exported_at: new Date().toISOString(),
          username: currentUsername.value || 'student',
          subject: trackSubject,
          wrong_book: wb,
          notes,
          vocab_book: vocab,
          mastered_articles: masteredArticleIds.value || [],
          mastered_formulas: masteredFormulaIds.value || [],
          scratchpad_note: scratchpadNote.value || ''
        };
        const dateStr = new Date().toISOString().slice(0, 10);
        if (format === 'md') {
          const md = [
            `# 个人学习档案备份（${archive.username}）`,
            `> 导出时间：${new Date().toLocaleString()} · 科目：${trackSubject}`,
            `- 错题本：${wb.length} 题 · 题目笔记：${notes.length} 条 · 生词本：${vocab.length} 词 · 已吃透知识点：${archive.mastered_articles.length} 篇\n`,
            `## 一、错题本与笔记（${wb.length} 题）`,
            ...(wb.length ? wb.map((q, i) => [
              `### ${i + 1}. [${q.domain || '综合'}] (错 ${q.user_state ? q.user_state.wrong_count : 1} 次)`,
              q.title || '',
              `**标准答案**：\`${q.answer || ''}\``,
              q.explanation ? `**解析**：${q.explanation}` : '',
              (q.user_state && q.user_state.note) ? `**我的笔记**：\n> ${q.user_state.note.replace(/\n/g, '\n> ')}` : ''
            ].filter(Boolean).join('\n\n')) : ['_暂无错题记录_']),
            `\n## 二、英语生词本（${vocab.length} 词）`,
            ...(vocab.length ? vocab.map((v, i) => `- **${i + 1}. ${v.word || v.term || ''}**：${v.meaning || v.zh || v.desc || ''}`) : ['_暂无生词记录_']),
            `\n## 三、随手草稿本`,
            archive.scratchpad_note ? '```\n' + archive.scratchpad_note + '\n```' : '_暂无草稿内容_'
          ].join('\n\n');
          const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `个人学习档案-${archive.username}-${dateStr}.md`;
          a.click();
          URL.revokeObjectURL(url);
          showToast('已导出个人学习档案 (.md)', 'success');
          return;
        }
        const blob = new Blob([JSON.stringify(archive, null, 2)], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `个人学习档案-${archive.username}-${dateStr}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('已导出个人学习档案 (.json)', 'success');
      } catch (e) {
        showToast('导出个人学习档案失败：' + (e && e.message ? e.message : '未知错误'), 'error');
      }
    }

    function exportStudyWeeklyReport() {
      const isSec = activeExamTrack.value === 'security';
      const trackName = isSec ? '软考信息安全工程师（中级）' : '软考网络工程师（中级）';
      const subjObj = isSec ? securityExamSubject.value : networkExamSubject.value;
      const targetDate = (subjObj && subjObj.exam_date) || '2027-05-22 09:00:00';
      const accuracy = stats.overall_accuracy ? stats.overall_accuracy.toFixed(1) : '0.0';
      const md = [
        `# 峰的练习系统 v1.6 — 学习进度周报`,
        `- 导出时间：${new Date().toLocaleString()}`,
        `- 学员账号：${currentUsername.value || 'learner'}`,
        `- 备考主线：${trackName}`,
        `- 目标考期：${targetDate}`,
        `- 累计刷题：${stats.total_answered || 0} / 1500 题`,
        `- 连续打卡：${stats.streak_days || 0} 天`,
        `- 今日刷题：${stats.today_answered || 0} 题`,
        `- 综合正确率：${accuracy}%`,
        `- 待消灭错题：${stats.wrong_book_count || 0} 题（到期 SRS：${stats.due_reviews_count || 0} 题）`,
        `- 科目一预估分：${estimatedExamScore.value} / 75 分`,
        `- 科目二预估分：${afternoonReadiness.estimated_score || 0} / 75 分（整套卷 ${afternoonReadiness.paper_count || 0} 套）`,
        `- 华为 VRP 实操通关：${vrpLabPassedCount.value} / ${(labs.value && labs.value.length) || 17} 关`,
        `- 今日备考 4 件套：${dailyChecklistDoneCount.value} / 4 项`
      ].join('\n');
      try {
        const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `峰的练习系统_学情周报_${new Date().toISOString().slice(0, 10)}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('学情周报 (.md) 已开始下载', 'success');
      } catch (err) {
        showToast('导出失败，请检查浏览器下载权限', 'warning');
      }
    }

    let weaknessAbortController = null;
    function stopWeaknessQuiz() {
      if (weaknessAbortController) {
        weaknessAbortController.abort();
        weaknessAbortController = null;
      }
      isWeaknessQuizLoading.value = false;
    }

    async function startWeaknessQuiz() {
      if (isWeaknessQuizLoading.value) return;
      isWeaknessQuizLoading.value = true;
      weaknessQuizResult.value = '';
      const ctrl = new AbortController();
      weaknessAbortController = ctrl;
      const trackSubject = activeExamTrack.value === 'security' ? '信息安全工程师' : '软考网络工程师';
      try {
        await streamAIRequest(
          '/api/ai/weakness-quiz/stream',
          { subject: trackSubject },
          ctrl.signal,
          (chunk) => { weaknessQuizResult.value += chunk; }
        );
      } catch (e) {
        if (ctrl !== weaknessAbortController) return;
        weaknessQuizResult.value = `### 微测生成提示\n\n${e.message}`;
      } finally {
        if (ctrl === weaknessAbortController) {
          isWeaknessQuizLoading.value = false;
          weaknessAbortController = null;
          loadAIReports('weakness_quiz');
        }
      }
    }

    function getChartThemePalette() {
      const mode = themeMode.value;
      if (mode === 'dark') {
        return {
          text: '#cbd5e1',
          muted: '#94a3b8',
          grid: 'rgba(255, 255, 255, 0.08)',
          track: 'rgba(39, 39, 42, 0.45)'
        };
      }
      return {
        text: '#334155',
        muted: '#64748b',
        grid: 'rgba(0, 0, 0, 0.05)',
        track: 'rgba(241, 245, 249, 0.95)'
      };
    }

    // ===== 性能优化：Chart.js (200KB) & KaTeX (270KB) 按需单飞懒加载（首屏减负 ~493KB） =====
    let chartJsLoadPromise = null;
    function ensureChartJs() {
      if (typeof window !== 'undefined' && window.Chart) return Promise.resolve(window.Chart);
      if (chartJsLoadPromise) return chartJsLoadPromise;
      chartJsLoadPromise = new Promise((resolve) => {
        const s = document.createElement('script');
        s.src = '/static/vendor/chart.umd.js';
        s.async = true;
        s.onload = () => resolve(window.Chart || null);
        s.onerror = () => { chartJsLoadPromise = null; resolve(null); };
        document.head.appendChild(s);
      });
      return chartJsLoadPromise;
    }

    const katexReadyTick = ref(0);
    let katexLoadPromise = null;
    function ensureKatexJs() {
      if (typeof window !== 'undefined' && window.katex) return Promise.resolve(window.katex);
      if (katexLoadPromise) return katexLoadPromise;
      katexLoadPromise = new Promise((resolve) => {
        if (!document.querySelector('link[href*="/static/vendor/katex.min.css"]')) {
          const link = document.createElement('link');
          link.rel = 'stylesheet';
          link.href = '/static/vendor/katex.min.css';
          document.head.appendChild(link);
        }
        const s = document.createElement('script');
        s.src = '/static/vendor/katex.min.js';
        s.async = true;
        s.onload = () => {
          katexReadyTick.value++;
          resolve(window.katex || null);
        };
        s.onerror = () => { katexLoadPromise = null; resolve(null); };
        document.head.appendChild(s);
      });
      return katexLoadPromise;
    }

    let examTrendChartInstance = null;
    function renderExamTrendChart() {
      const canvas = document.getElementById('examTrendChart');
      if (!canvas || !examHistory.value || examHistory.value.length === 0) return;
      if (!window.Chart) {
        ensureChartJs().then(() => nextTick(() => renderExamTrendChart()));
        return;
      }
      const recent = [...examHistory.value].slice(0, 10).reverse();
      const labels = recent.map((r, idx) => `#${idx + 1}`);
      const scores = recent.map(r => r.score);
      const passLine = recent.map(() => 45);
      const palette = getChartThemePalette();
      if (examTrendChartInstance) examTrendChartInstance.destroy();
      examTrendChartInstance = new Chart(canvas, {
        type: 'line',
        data: {
          labels,
          datasets: [
            {
              label: '模考得分',
              data: scores,
              borderColor: '#6366f1',
              backgroundColor: 'rgba(99, 102, 241, 0.15)',
              fill: true,
              tension: 0.35,
              pointRadius: 4
            },
            {
              label: '及格线 (45分)',
              data: passLine,
              borderColor: '#f43f5e',
              borderDash: [5, 5],
              pointRadius: 0,
              fill: false
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: { min: 0, max: 75, ticks: { stepSize: 15, color: palette.muted }, grid: { color: palette.grid } },
            x: { ticks: { color: palette.muted }, grid: { display: false } }
          },
          plugins: { legend: { labels: { color: palette.text, boxWidth: 12, font: { size: 11 } } } }
        }
      });
    }
    function tabBtnClass(tab) {
      return currentTab.value === tab
        ? 'px-3 py-1.5 text-slate-900 dark:text-zinc-100 bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-lg font-bold text-xs whitespace-nowrap shadow-xs transition flex items-center gap-1 shrink-0'
        : 'px-3 py-1.5 text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-zinc-100 hover:bg-slate-50 dark:hover:bg-zinc-800/60 rounded-lg font-medium text-xs whitespace-nowrap transition flex items-center gap-1 shrink-0';
    }

    function getOptionKey(opt, idx) {
      const match = opt.match(/^([A-Z])[\.、\s]/);
      if (match) return match[1];
      return String.fromCharCode(65 + idx);
    }

    function getOptionStyle(displayKey) {
      if (!answeredState.hasAnswered && !isReciteMode.value) {
        return 'border-slate-200/85 dark:border-white/[0.09] hover:border-indigo-400/70 dark:hover:border-indigo-400/60 hover:bg-indigo-50/45 dark:hover:bg-indigo-500/10 text-slate-800 dark:text-slate-100 bg-slate-50/75 dark:bg-white/[0.03]';
      }
      const correctKey = currentDisplayCorrectAnswer.value;
      const isCorrect = (displayKey === correctKey);
      const isUserKey = (displayKey === answeredState.displayUserAnswer);

      if (isCorrect) {
        return 'border-emerald-500 border-l-4 bg-emerald-50/90 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-200 font-semibold';
      }
      if (isUserKey && !answeredState.isCorrect) {
        return 'border-rose-500 border-l-4 bg-rose-50/90 dark:bg-rose-950/40 text-rose-950 dark:text-rose-200 font-semibold';
      }
      return 'border-slate-200/70 dark:border-white/[0.06] opacity-55 text-slate-500 dark:text-zinc-400 bg-slate-50/60 dark:bg-white/[0.015]';
    }

    function shouldShowOptionBadge(displayKey) {
      if (!answeredState.hasAnswered && !isReciteMode.value) return false;
      return displayKey === currentDisplayCorrectAnswer.value || displayKey === answeredState.displayUserAnswer;
    }

    function getOptionBadge(displayKey) {
      if (displayKey === currentDisplayCorrectAnswer.value) return '✓ 正确答案';
      if (displayKey === answeredState.displayUserAnswer) return '✗ 你的作答';
      return '';
    }

    function practiceSheetBtnClass(q, idx) {
      if (idx === currentIndex.value) {
        return 'bg-indigo-600 text-white ring-2 ring-indigo-400/70 font-black';
      }
      if (q.user_state && q.user_state.last_answered_at) {
        return q.user_state.is_in_wrong_book
          ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/35'
          : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35';
      }
      return 'bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-white/10 border border-transparent';
    }

    function examSheetBtnClass(qID, idx) {
      if (idx === examCurrentIndex.value) {
        return 'bg-indigo-600 text-white ring-2 ring-indigo-400/80 font-black';
      }
      if (examFlaggedMap[qID]) {
        return 'bg-amber-400/20 text-amber-700 dark:text-amber-300 border border-amber-500/60 font-bold';
      }
      return examUserAnswers[qID]
        ? 'bg-indigo-500/15 dark:bg-indigo-500/25 text-indigo-700 dark:text-indigo-200 border border-indigo-500/30 font-bold'
        : 'bg-slate-100 dark:bg-white/[0.05] text-slate-600 dark:text-zinc-400 hover:bg-slate-200 dark:hover:bg-white/10 border border-transparent';
    }

    // ================= 官方软考机考仿真 UI 状态与 30 秒交卷核对确认 =================
    const isExamNavCollapsed = ref(false);
    const showExamInstructionStrip = ref(true);
    const examFontZoom = ref(100);
    const officialSubmitConfirm = reactive({
      show: false,
      kind: 'morning',
      secondsLeft: 30,
      timer: null
    });

    function formatOfficialHMS(sec) {
      const s = Math.max(0, Math.floor(Number(sec) || 0));
      const h = Math.floor(s / 3600).toString().padStart(2, '0');
      const m = Math.floor((s % 3600) / 60).toString().padStart(2, '0');
      const r = (s % 60).toString().padStart(2, '0');
      return `${h}:${m}:${r}`;
    }

    function officialExamSheetBtnClass(qID, idx) {
      const answered = !!examUserAnswers[qID];
      const isCur = idx === examCurrentIndex.value;
      const base = answered
        ? 'bg-[#1D8A43] text-white border-[#187639]'
        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-[#BFC8BC] dark:border-slate-600 hover:bg-[#F3F8EE] dark:hover:bg-slate-700';
      return isCur
        ? `${base} ring-2 ring-[#EA6A15] border-[#EA6A15] font-bold`
        : `${base} font-medium`;
    }

    function cancelOfficialSubmitConfirm() {
      if (officialSubmitConfirm.timer) {
        clearInterval(officialSubmitConfirm.timer);
        officialSubmitConfirm.timer = null;
      }
      officialSubmitConfirm.show = false;
    }

    function confirmOfficialSubmitNow() {
      const kind = officialSubmitConfirm.kind;
      cancelOfficialSubmitConfirm();
      if (kind === 'paper') {
        submitAfternoonPaper();
      } else {
        submitExam();
      }
    }

    function openOfficialSubmitConfirm(kind = 'morning') {
      if (kind === 'morning' && isEnforce90MinLimit.value && examState.elapsedSeconds < examState.minAdvanceSeconds) {
        confirmSubmitExam();
        return;
      }
      cancelOfficialSubmitConfirm();
      officialSubmitConfirm.kind = kind;
      officialSubmitConfirm.secondsLeft = 30;
      officialSubmitConfirm.show = true;
      officialSubmitConfirm.timer = setInterval(() => {
        if (officialSubmitConfirm.secondsLeft <= 1) {
          confirmOfficialSubmitNow();
        } else {
          officialSubmitConfirm.secondsLeft--;
        }
      }, 1000);
    }

    /**
     * 知识库与 Markdown 文本渲染管道（带 KaTeX 占位符隔离防腐蚀机制）
     * 架构原理：
     * 1. 为什么不能直接 marked.parse(md) 后跑 katex？
     *    因为 Markdown 解析器会把数学公式内部的下划线（如 B_{max}、f_{max}）误识别为斜体 <em>，
     *    把星号 * 误识别为加粗/斜体，导致 LaTeX 语法被永久破坏，KaTeX 引擎抛错。
     * 2. 管道执行顺序：
     *    代码块保护 -> LaTeX 块级($$)与行内($)预先转义并由 KaTeX 渲染为 HTML -> 代码块恢复
     *    -> Markdown 语法解析 -> 还原 KaTeX HTML 标记。
     */
    // [已模块化] Markdown / KaTeX 安全渲染器已从 /static/app/markdown-utils.js 注入
    const { renderMarkdown, renderStemMarkdown, formatOptionHtml } = window.RKQuiz.createMarkdownUtils({
      stripUiEmoji,
      onNeedKatex: ensureKatexJs,
      getKatexReadyTick: () => katexReadyTick.value
    });
    const officialDomains = computed(() => {
      if (activeExamTrack.value === 'security') {
        const secCat = (categories.value || []).find(c => c.subject === '信息安全工程师');
        if (secCat && secCat.domains && secCat.domains.length > 0) {
          return secCat.domains.slice(0, 6).map(d => d.name);
        }
        return [
          '密码学基础与应用',
          '系统安全',
          '网络安全',
          '应用安全',
          '安全工程与等级保护',
          '安全管理与法规'
        ];
      }
      return [
        '计算机硬件基础',
        '计算机网络基础',
        '局域网与城域网',
        '路由与交换技术',
        '网络安全与防范',
        '华为VRP配置命令'
      ];
    });

    function getDomainStat(domainName) {
      const list = stats.domain_accuracy || [];
      // 严格精确匹配，彻底杜绝「计算机硬件基础」与「计算机网络基础」因前缀相同互相串台造假分
      const hit = list.find(d => d.domain === domainName);
      if (!hit) return { bank_total: 0, total: 0, correct: 0, accuracy: 0 };
      return {
        bank_total: Number(hit.bank_total || 0),
        total: Number(hit.total || 0),
        correct: Number(hit.correct || 0),
        accuracy: Math.round(Number(hit.accuracy || 0))
      };
    }

    function getDomainAccuracy(domainName) {
      return getDomainStat(domainName).accuracy;
    }

    // 软考官方六大核心知识域横向条形进度图表渲染 (带底轨与及格状态)
    function renderDashboardChart() {
      const canvas = document.getElementById('accuracyChart');
      if (!canvas) return;
      if (!window.Chart) {
        ensureChartJs().then(() => nextTick(() => renderDashboardChart()));
        return;
      }

      // 官方大纲权威六大知识域体系
      const OFFICIAL_DOMAINS = [
        '计算机硬件基础',
        '计算机网络基础',
        '局域网与城域网',
        '路由与交换技术',
        '网络安全与防范',
        '华为VRP配置命令'
      ];

      const userStats = stats.domain_accuracy || [];
      const domainMap = {};
      userStats.forEach(d => {
        domainMap[d.domain] = Math.round(d.accuracy);
      });

      // 严格精确匹配各知识域真实掌握率（绝不跨领域模糊串台）
      const values = OFFICIAL_DOMAINS.map(domain => (domainMap[domain] !== undefined ? domainMap[domain] : 0));

      if (accuracyChartInstance) accuracyChartInstance.destroy();

      const isDark = document.documentElement.classList.contains('dark') || (window.localStorage && localStorage.getItem('rk_theme') === 'dark');

      accuracyChartInstance = new Chart(canvas, {
        type: 'bar',
        data: {
          labels: OFFICIAL_DOMAINS,
          datasets: [
            // 1. 底层浅灰全宽背景轨道 (等效 ECharts showBackground: true 饱满进度感)
            {
              label: '满分基准',
              data: [100, 100, 100, 100, 100, 100],
              backgroundColor: isDark ? 'rgba(39, 39, 42, 0.45)' : 'rgba(241, 245, 249, 0.95)',
              borderRadius: 6,
              borderSkipped: false,
              barThickness: 14,
              maxBarThickness: 16,
              grouped: false,
              order: 2
            },
            // 2. 真实作答正确率进度条 (纵向/横向品牌蓝与警示红)
            {
              label: '当前掌握度 (%)',
              data: values,
              backgroundColor: function(ctx) {
                const val = ctx.raw || 0;
                if (val >= 60) return 'rgba(37, 99, 235, 0.9)'; // 品牌蓝 #2563EB
                if (val > 0) return 'rgba(239, 68, 68, 0.85)';  // 警示红 #EF4444
                return 'rgba(203, 213, 225, 0.2)'; // 0% 浅底
              },
              hoverBackgroundColor: 'rgba(29, 78, 216, 1)',
              borderRadius: 6,
              borderSkipped: false,
              barThickness: 14,
              maxBarThickness: 16,
              grouped: false,
              order: 1
            }
          ]
        },
        options: {
          indexAxis: 'y',
          responsive: true,
          maintainAspectRatio: false,
          layout: {
            padding: { top: 4, bottom: 4, left: 2, right: 12 }
          },
          scales: {
            x: {
              min: 0,
              max: 100,
              grid: {
                color: isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.04)'
              },
              ticks: {
                callback: v => v + '%',
                font: { size: 10, family: 'ui-sans-serif, system-ui' },
                color: isDark ? '#a1a1aa' : '#64748b'
              }
            },
            y: {
              grid: { display: false },
              ticks: {
                font: { size: 11, weight: '600', family: 'ui-sans-serif, system-ui' },
                color: isDark ? '#e4e4e7' : '#334155'
              }
            }
          },
          plugins: {
            legend: { display: false },
            tooltip: {
              filter: function(tooltipItem) {
                return tooltipItem.datasetIndex === 1;
              },
              callbacks: {
                label: function(ctx) {
                  const v = ctx.parsed.x || 0;
                  return ` 掌握度: ${v}% ${v >= 60 ? '(及格达标)' : (v > 0 ? '(需攻关)' : '(未开始)')}`;
                }
              }
            }
          }
        }
      });
    }

    function renderExamRadarChart(domainStats) {
      const canvas = document.getElementById('examRadarChart');
      if (!canvas) return;
      if (!window.Chart) {
        ensureChartJs().then(() => nextTick(() => renderExamRadarChart(domainStats)));
        return;
      }

      const labels = (domainStats || []).map(d => d.domain);
      const values = (domainStats || []).map(d => Math.round(d.accuracy));
      const palette = getChartThemePalette();

      if (examRadarChartInstance) examRadarChartInstance.destroy();

      examRadarChartInstance = new Chart(canvas, {
        type: 'radar',
        data: {
          labels: labels.length ? labels : ['网络基础', '局域网城域网', '路由与交换', '网络安全', '华为VRP'],
          datasets: [{
            label: '本次模考正确率 (%)',
            data: values.length ? values : [80, 65, 85, 90, 75],
            backgroundColor: 'rgba(168, 85, 247, 0.25)',
            borderColor: 'rgba(168, 85, 247, 0.9)',
            pointBackgroundColor: 'rgba(168, 85, 247, 1)'
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            r: {
              min: 0,
              max: 100,
              grid: { color: palette.grid },
              angleLines: { color: palette.grid },
              pointLabels: { color: palette.text, font: { size: 11, weight: '600' } },
              ticks: { stepSize: 20, color: palette.muted, backdropColor: 'transparent' }
            }
          },
          plugins: {
            legend: { labels: { color: palette.text } }
          }
        }
      });
    }

    watch(currentTab, (newTab) => {
      if (newTab !== 'visual-lab') stopVisualAutoPlay();
      if (toasts.value.length > 0) toasts.value = [];
      nextTick(() => loadScratchpadBtnPos());
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
      ensureTabDataLoaded(newTab);
      if (programmaticTabTarget && newTab === programmaticTabTarget) {
        programmaticTabTarget = '';
      } else {
        userNavigatedTab = true;
        if (RESTORABLE_TABS.has(newTab)) {
          saveModulePosition({ last_tab: newTab }, 800);
        }
      }
      if (newTab === 'dashboard') {
        nowTimestamp.value = Date.now();
        nextTick(() => {
          renderDashboardChart();
          renderExamTrendChart();
        });
      } else if (newTab === 'knowledge' && activeArticle.value && activeArticle.value.title) {
        recordLastStudy({ type: 'knowledge', icon: 'graduation-cap', badge: '知识精讲', title: activeArticle.value.title, articleId: activeArticle.value.id });
      } else if (newTab === 'case' && activeCase.value && activeCase.value.title) {
        recordLastStudy({ type: 'case', icon: 'briefcase', badge: '下午案例', title: activeCase.value.title, caseId: activeCase.value.id });
      } else if (newTab === 'lab' && activeLab.value && activeLab.value.title) {
        recordLastStudy({ type: 'lab', icon: 'terminal', badge: 'VRP 实操', title: activeLab.value.title, labId: activeLab.value.id });
      } else if (newTab === 'sec-lab' && secLabScenarios[activeSecLabIdx.value]) {
        const sc = secLabScenarios[activeSecLabIdx.value];
        recordLastStudy({ type: 'sec-lab', icon: 'shield', badge: '信安靶场', title: sc.title, idx: activeSecLabIdx.value });
      }
    });

    watch(caseAnswers, (val) => {
      if (activeCase.value && activeCase.value.id && !suppressCaseDraftWatch && !isKVSyncSuppressed()) {
        const cid = activeCase.value.id;
        const hasVal = Object.keys(val).length > 0;
        const now = Date.now();
        try {
          if (hasVal) {
            const wrapped = wrapTimedKV(JSON.parse(JSON.stringify(val)), now);
            localStorage.setItem(scopedKey('rk_case_draft_' + cid), JSON.stringify(wrapped));
            setLocalKVTimestamp('case_draft:' + cid, now);
            pushUserKVState('case_draft:' + cid, wrapped, 1000);
          } else {
            localStorage.removeItem(scopedKey('rk_case_draft_' + cid));
            deleteCloudKVState('case_draft:' + cid);
          }
        } catch (e) {}
      }
    }, { deep: true });

    watch(activeCaseId, (cid) => {
      stopCaseAI();
      caseAIResult.value = '';
      caseCustomQuestion.value = '';
      caseAIChatHistory.value = [];
      if (cid && token.value) {
        restoreAIConversation('case', cid, caseAIResult, caseAIChatHistory, () => activeCaseId.value === cid);
        saveModulePosition({ case_id: cid }, 800);
      }
      if (currentTab.value === 'case' && activeCase.value && activeCase.value.title) {
        recordLastStudy({ type: 'case', icon: 'briefcase', badge: '下午案例', title: activeCase.value.title, caseId: activeCase.value.id });
      }
    });

    watch(activeArticleID, (aid) => {
      stopKbAI();
      kbAIResult.value = '';
      kbCustomQuestion.value = '';
      kbAIChatHistory.value = [];
      if (aid && token.value) {
        restoreAIConversation('knowledge', aid, kbAIResult, kbAIChatHistory, () => activeArticleID.value === aid);
      }
      if (aid && !isKVSyncSuppressed()) {
        const trackKey = activeExamTrack.value === 'security' ? 'sec' : 'net';
        if (kbLastArticleState[trackKey] !== aid) {
          kbLastArticleState[trackKey] = aid;
          saveKbLastArticleState(800);
        }
        saveModulePosition({ [trackKey === 'sec' ? 'kb_sec' : 'kb_net']: aid }, 800);
      }
      if (aid && currentTab.value === 'knowledge') {
        restoreKbScrollIfNeeded(aid);
      }
      if (currentTab.value === 'knowledge' && activeArticle.value && activeArticle.value.title) {
        recordLastStudy({ type: 'knowledge', icon: 'graduation-cap', badge: '知识精讲', title: activeArticle.value.title, articleId: activeArticle.value.id });
      }
    });

    watch(activeLabId, (lid) => {
      stopLabAI();
      labAIResult.value = '';
      labCustomQuestion.value = '';
      labAIChatHistory.value = [];
      labLeftTab.value = 'checklist';
      if (lid && token.value) {
        restoreAIConversation('lab', lid, labAIResult, labAIChatHistory, () => activeLabId.value === lid);
        saveModulePosition({ lab_id: lid }, 800);
      }
      if (currentTab.value === 'lab' && activeLab.value && activeLab.value.title) {
        recordLastStudy({ type: 'lab', icon: 'terminal', badge: 'VRP 实操', title: activeLab.value.title, labId: activeLab.value.id });
      }
    });

    watch(activeSecLabIdx, (idx) => {
      if (typeof idx === 'number' && idx >= 0) {
        saveModulePosition({ sec_lab_idx: idx }, 800);
      }
      const sc = secLabScenarios[idx];
      if (currentTab.value === 'sec-lab' && sc) {
        recordLastStudy({ type: 'sec-lab', icon: 'shield', badge: '信安靶场', title: sc.title, idx });
      }
    });

    watch(selectedDomain, (dom) => {
      saveModulePosition({ practice_domain: dom || '' }, 800);
    });

    let scratchCanvasResizeObs = null;
    watch(scratchCanvasWrapRef, (el) => {
      if (scratchCanvasResizeObs) {
        scratchCanvasResizeObs.disconnect();
        scratchCanvasResizeObs = null;
      }
      if (el && typeof ResizeObserver !== 'undefined') {
        scratchCanvasResizeObs = new ResizeObserver(() => {
          if (showScratchpad.value && scratchpadTab.value === 'canvas') {
            requestAnimationFrame(resizeScratchCanvas);
          }
        });
        scratchCanvasResizeObs.observe(el);
      }
    });

    let viewportResizeTimer = null;
    const onViewportResize = () => {
      if (viewportResizeTimer) clearTimeout(viewportResizeTimer);
      viewportResizeTimer = setTimeout(() => {
        viewportResizeTimer = null;
        viewportWidth.value = window.innerWidth;
      }, 60);
    };

    const flushAllBeforeLeave = () => {
      if (kbScrollTimer) {
        clearTimeout(kbScrollTimer);
        kbScrollTimer = null;
      }
      syncKbScrollProgressNow();
      flushPendingKVStates();
    };

    const onDocVisibilityChangeFlush = () => {
      if (document.visibilityState === 'hidden') {
        flushAllBeforeLeave();
      }
    };

    onMounted(() => {
      viewportWidth.value = window.innerWidth;
      window.addEventListener('resize', onViewportResize);
      window.addEventListener('pagehide', flushAllBeforeLeave);
      window.addEventListener('scroll', onKbScrollSave, { passive: true });
      document.addEventListener('visibilitychange', onDocVisibilityChangeFlush);
      loadHeroLayoutMemory();
      loadScratchpadBtnPos();
      window.addEventListener('resize', loadScratchpadBtnPos);
      window.addEventListener('resize', resizeScratchCanvas);
      window.addEventListener('rk-panel-sizes-changed', (ev) => {
        if (ev && ev.detail && ev.detail.store) {
          pushUserKVState(deviceKVKey('panel_sizes'), ev.detail.store, 500);
        }
      });
      window.addEventListener('rk-study-focus-changed', (ev) => {
        if (ev && ev.detail) {
          pushUserKVState('study_focus', ev.detail, 800);
        }
      });
      // 安卓软键盘弹起监听：结合 visualViewport 高度差与移动端焦点状态，输入时自动收起底部悬浮栏
      let baseViewportHeight = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
      let lastViewportWidth = window.innerWidth;
      const updateMobileKeyboardState = () => {
        if (window.innerWidth >= 768) {
          baseViewportHeight = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
          lastViewportWidth = window.innerWidth;
          isMobileKeyboardOpen.value = false;
          return;
        }
        if (Math.abs(window.innerWidth - lastViewportWidth) > 40) {
          baseViewportHeight = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
          lastViewportWidth = window.innerWidth;
        }
        const activeEl = document.activeElement;
        const isInputFocused = !!(activeEl && (
          activeEl.tagName === 'TEXTAREA' ||
          (activeEl.tagName === 'INPUT' && !['button', 'checkbox', 'radio', 'range', 'file', 'submit', 'reset'].includes((activeEl.type || 'text').toLowerCase()))
        ));
        const vv = window.visualViewport;
        const shrinkByVV = vv ? (baseViewportHeight - vv.height > 130) : false;
        isMobileKeyboardOpen.value = isInputFocused || shrinkByVV;
      };
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', () => {
          if (window.innerWidth >= 768) {
            baseViewportHeight = window.visualViewport.height || window.innerHeight;
            lastViewportWidth = window.innerWidth;
            isMobileKeyboardOpen.value = false;
            return;
          }
          if (Math.abs(window.innerWidth - lastViewportWidth) > 40) {
            baseViewportHeight = window.visualViewport.height || window.innerHeight;
            lastViewportWidth = window.innerWidth;
          } else if (!isMobileKeyboardOpen.value && window.visualViewport.height > baseViewportHeight) {
            baseViewportHeight = window.visualViewport.height;
          }
          updateMobileKeyboardState();
        });
      }
      window.addEventListener('resize', updateMobileKeyboardState);
      document.addEventListener('focusin', updateMobileKeyboardState, true);
      document.addEventListener('focusout', () => setTimeout(updateMobileKeyboardState, 120), true);

      // 鼠标追踪 Bento 卡片柔和极光光晕（rAF 帧合并消除高频指针移动强制重排）
      let spotlightRafPending = false;
      let spotlightLastEvent = null;
      document.addEventListener('pointermove', (e) => {
        if (isReduceMotion.value || e.pointerType !== 'mouse') return;
        const card = e.target && e.target.closest ? e.target.closest('.spotlight-card') : null;
        if (!card) return;
        spotlightLastEvent = { card, x: e.clientX, y: e.clientY };
        if (spotlightRafPending) return;
        spotlightRafPending = true;
        requestAnimationFrame(() => {
          spotlightRafPending = false;
          const ev = spotlightLastEvent;
          if (!ev || !ev.card || !ev.card.isConnected) return;
          const rect = ev.card.getBoundingClientRect();
          ev.card.style.setProperty('--mx', `${ev.x - rect.left}px`);
          ev.card.style.setProperty('--my', `${ev.y - rect.top}px`);
        });
      }, { passive: true });
      if (isLoggedIn.value) {
        initAppData();
      }
      window.addEventListener('keydown', handleGlobalKeydown);
      window.addEventListener('beforeunload', (e) => {
        const morningActive = examState.isStarted && !examState.isSubmitted;
        const paperActive = paperExamState.isStarted && !paperExamState.isSubmitted;
        if (morningActive || paperActive) {
          if (morningActive) persistMorningExamDraft();
          if (paperActive) persistPaperExamDraft();
          e.preventDefault();
          e.returnValue = '全真模拟考试正在计时中，确认离开当前页面吗？';
          return e.returnValue;
        }
      });
      document.addEventListener('click', (e) => {
        if (!e.target.closest('.nav-dropdown-container')) {
          activeNavDropdown.value = null;
        }
        if (!e.target.closest('.kb-more-menu-container')) {
          showKbMoreMenu.value = false;
        }
      });

      // 全局图片与拓扑图点击全屏放大预览事件委托 (解决手机/平板看不清拓扑图和地址表)
      document.addEventListener('click', (e) => {
        const img = e.target.closest('img');
        if (img && img.src && !img.closest('.nav-avatar, .logo-icon, .user-avatar, #image-preview-modal')) {
          if (img.naturalWidth > 60 || img.width > 60 || img.closest('.kb-prose, pre, article, .rc-card, section, .case-paper')) {
            e.preventDefault();
            openImagePreview(img.src, img.alt || img.title || '试题拓扑结构与图表放大预览');
          }
        }
      });

      // 知识库与实验室专属：点击任意英文单词/缩写即可语音朗读（刷题/考试页不触发）
      document.addEventListener('click', (e) => {
        if (!isClickSpeakEnabled.value) return;
        if (!['knowledge', 'calc', 'visual-lab', 'lab', 'sec-crypto', 'sec-lab', 'english'].includes(currentTab.value)) return;
        if (e.target && e.target.closest && e.target.closest('button, a, input, textarea, select, option, kbd, .rc-resize-grip, .rc-resize-reset')) return;
        const sel = window.getSelection ? window.getSelection().toString().trim() : '';
        if (sel) return;
        let node = null, offset = 0;
        if (document.caretRangeFromPoint) {
          const range = document.caretRangeFromPoint(e.clientX, e.clientY);
          if (range) { node = range.startContainer; offset = range.startOffset; }
        } else if (document.caretPositionFromPoint) {
          const pos = document.caretPositionFromPoint(e.clientX, e.clientY);
          if (pos) { node = pos.offsetNode; offset = pos.offset; }
        }
        if (!node || node.nodeType !== 3 || !node.textContent) return;
        const text = node.textContent;
        let start = offset, end = offset;
        while (start > 0 && /[A-Za-z0-9\-/]/.test(text[start - 1])) start--;
        while (end < text.length && /[A-Za-z0-9\-/]/.test(text[end])) end++;
        let word = text.slice(start, end).replace(/^[^A-Za-z]+|[^A-Za-z0-9]+$/g, '');
        // 过滤/清洗如 GigabitEthernet0/0/1 或 G0/0/1 这类接口号，避免误读成一长串数字
        word = word.replace(/\d+\/\d+(?:\/\d+)?$/, '');
        if (word && /[A-Za-z]{2,}/.test(word) && word.length <= 32) {
          const meaning = lookupAcronymMeaning(word);
          lastSpokenInfo.value = { word, meaning };
          speakText(word);
          showToast('朗读：' + word + (meaning ? ' — ' + meaning : ''), 'info', meaning ? 3200 : 1400);
          return;
        }
        const symHit = lookupSymbolMeaning(text, offset);
        if (symHit) {
          lastSpokenInfo.value = { word: symHit.symbol, meaning: symHit.meaning, isSymbol: true };
          speakZh(symHit.symbol + '，' + symHit.meaning);
          showToast('符号翻译：' + symHit.symbol + ' — ' + symHit.meaning, 'info', 3400);
        }
      });

      // PWA Service Worker 极速离线与主屏幕安装注册 + 新旧版本切换自动提示刷新
      if ('serviceWorker' in navigator) {
        const hadSwController = !!navigator.serviceWorker.controller;
        let swRefreshing = false;
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          if (!hadSwController || swRefreshing) return;
          swRefreshing = true;
          if (examState.isStarted || paperExamState.isStarted) {
            showToast('系统已发布新版本，当前模考不受影响，交卷后刷新页面即可生效', 'info', 5000);
            return;
          }
          showToast('发现系统新版本，正在自动刷新同步...', 'info', 2000);
          try { flushPendingKVStates(); } catch (_) {}
          setTimeout(() => window.location.reload(), 1200);
        });
        // Service Worker registration managed by vite-plugin-pwa (Workbox)
      }
    });

    onUnmounted(() => {
      window.removeEventListener('resize', onViewportResize);
      window.removeEventListener('pagehide', flushAllBeforeLeave);
      window.removeEventListener('scroll', onKbScrollSave);
      document.removeEventListener('visibilitychange', onDocVisibilityChangeFlush);
      if (kbScrollTimer) {
        clearTimeout(kbScrollTimer);
        kbScrollTimer = null;
      }
      if (viewportResizeTimer) {
        clearTimeout(viewportResizeTimer);
        viewportResizeTimer = null;
      }
    });

    return {
      // 拓扑图与图片全屏放大预览
      isImagePreviewOpen, previewImageSrc, previewImageTitle, previewImageScale, previewImagePos,
      openImagePreview, closeImagePreview, zoomPreview, togglePreviewZoom, handleWheelPreview,
      startImgDrag, onImgDrag, endImgDrag, handleTouchStart, handleTouchMove, handleTouchEnd,
      // 移动端抽屉与实操全屏专注
      isKbMobileDrawerOpen, isCaseMobileDrawerOpen, isLabTerminalFullscreen, toggleLabTerminalFocus,
      // 自由拉伸、边框自适应与记忆系统 (Hero 卡片与 Bento 布局)
      bentoRowRef, heroWidthRatio, heroHeight, isDraggingHeroWidth, isDraggingHeroHeight, isDraggingHeroCorner, isHeroCustomSized, heroCardStyle,
      startDragHeroWidth, startDragHeroHeight, startDragHeroCorner, resetHeroWidth, resetHeroHeight, resetHeroLayout,
      bottomBentoRowRef, bottomSplitRatio, isDraggingBottomSplit, bottomLeftCardStyle, startDragBottomSplit, resetBottomSplit,
      // 核心考点必背锦囊
      coreCheatTips, selectedTipCategory, cheatTipCategories, isAllCheatTipsExpanded,
      cheatTipSearchQuery, shuffleCheatTips, displayedCheatTips,
      isCheatTipReciteMode, revealedCheatTipIds, toggleCheatTipReveal,
      // 导航多级分类控制
      activeNavDropdown, setNavDropdown, clearNavDropdown, toggleNavDropdown,
      // 2026 顶级视觉与效率体系
      isDarkMode, themeMode, themeModeLabel, toggleDarkMode, setThemeMode, isReduceMotion, toggleReduceMotion,
      eyeWarmth, eyeBrightness, isOpticalEyeCareActive, updateEyeWarmth, updateEyeBrightness, setEyeCarePreset,
      isCustomResizeEnabled, toggleCustomResize, showDashboardDeepPanel, toggleDashboardDeepPanel,
      knowledgeSubTab, openKnowledgeSubTab, showKbMoreMenu, coreLabTools, auxLabTools,
      handlePomodoroNotify,
      practiceSessionStreak, practiceSessionAnswered, answeredQuestionCount, currentSavedChoiceLabel, resetCurrentPracticeProgress, retryCurrentQuestion,
      showPracticeNotePanel, showPracticeAiPanel, showPracticeSheetSidebar, togglePracticeSheetSidebar,
      labLeftTab, showLabSelectorModal, activeLabIndex, showLabCommandHints, toggleLabCommandHints, goToAdjacentLab, verifyLabMission,
      lastStudyRecord, resumeLastStudy, dismissLastStudy, formatRelativeStudyTime,
      isSoundEnabled, toggleSound, playMechanicalClick,
      isZenMode, toggleZenMode,
      showScratchpad, scratchpadTab, setScratchpadTab, scratchpadNote, toggleScratchpad, openScratchpad,
      scratchCanvasRef, scratchCanvasWrapRef, scratchPenColor, startScratchDraw, moveScratchDraw, endScratchDraw, clearScratchCanvas,
      scratchpadPanelRef, scratchpadPanelStyle, isDraggingScratchpadPanel, isResizingScratchpadPanel,
      onScratchpadPanelPointerDown, startScratchpadPanelResize, resetScratchpadPanel,
      isScratchpadBtnHidden, toggleScratchpadBtnHidden, hideScratchpadBtn, showScratchpadBtn,
      scratchpadBtnRef, scratchpadBtnPos, scratchpadBtnStyle, isDraggingScratchpadBtn,
      onScratchpadBtnPointerDown, onScratchpadBtnPointerMove, onScratchpadBtnPointerUp, onScratchpadBtnPointerCancel,
      showShortcutsModal,
      isCmdOpen, cmdQuery, cmdSelectedIndex, cmdInputRef, filteredCommands, openCmdPalette, closeCmdPalette, executeCmd,
      printCheatSheetItems, triggerA4Print,
      token, currentUsername, isAdmin, isLoggedIn, currentTab, isMobileKeyboardOpen, authMode, loginForm, isLoggingIn, loginError, isDefaultPassword, handleAuthSubmit, handleLogin: handleAuthSubmit, completeExternalAuth, handleLogout,
      showPassword, regConfirmPassword, showConfirmPassword, isCapsLockOn, checkCapsLock, fillDefaultAdmin,
      showShareModal, copySuccess, shareURL, copyShareURL,
      // 排行榜与知识库
      leaderboardData, loadLeaderboard,
      isKbSidebarOpen, isCaseSidebarOpen, toggleKbSidebar, toggleCaseSidebar, activeArticleHeadings, scrollToHeading, stripUiEmoji,
      masteredArticleIds, masteredFormulaIds, kbOnlyWeakOrUnmastered, formulaOnlyUnmastered,
      weakDomainCounts, isWeakArticle, isArticleMastered, toggleMasteredArticle,
      isFormulaMastered, toggleMasteredFormula, isWeakFormula, displayedFormulaList,
      activeFormulaId, activeFormulaStepTab, formulaGroupFilter, selectFormulaCard,
      knowledgeArticles, knowledgeSubjectFilter, filteredKnowledgeBySubject, selectedKnowledgeCategory, knowledgeSearchQuery, activeArticleID, activeArticle, isKbReciteMode, isKbFocusMode, isKbCollapseMode, toggleKbCollapseMode, kbProseRef, showKbMobileSettings, showKbFormulaDetail, activeArticleFormulaGuide, activeArticlePlainSummary, cleanFormula, knowledgeCategories, filteredKnowledgeArticles, currentArticleIndex, hasPrevArticle, hasNextArticle, goToAdjacentArticle, loadKnowledgeBase, jumpToPractice, toggleArticle,
      // 进制与子网演练场
      calcIP, calcPrefix, calcSubnetResult, calcDecimal, calcRadixResult,
      quizSubnetIP, quizSubnetPrefix, userQuizNet, userQuizBcast, quizExpectedNet, quizExpectedBcast, quizCheckResult,
      executeSubnetCalc, executeRadixCalc, generateRandomSubnetQuiz, verifySubnetQuiz, jumpToKnowledgeArticle, resolveKnowledgeArticleId, openArticleFromCard,
      // 华为 VRP 实操实验台
      labs, activeLabId, activeLab, showLabSolution, labTerminalLines, labCommandInput,
      labScore, completedCheckpointCount, vrpLabPassedCount, currentDeviceHostname, currentPrompt,
      quickCmdButtons, terminalScreenRef, labInputRef, switchLab, initLabDevice,
      resetLabDevice, clearTerminal, copyLabTerminalLog, runQuickCommand, handleLabCommandSubmit,
      handleLabHistoryUp, handleLabHistoryDown, autoApplyLabSolution, isCpDone, getLabCompletedCount,
      // 下午案例大题
      cases, activeCaseId, activeCase, caseAnswers, caseResult, isSubmittingCase,
      loadCases, selectCase, submitCase, resetCaseAnswers,
      selectedCaseYear, caseYears, filteredCases,
      // 动态变式题 (12大高频算术)
      variantType, variantTypeOptions, getVariantTypeLabel, dynamicQuestion, variantUserAnswer, variantSubmitted, isVariantLoading,
      variantStreak, variantWrongCount, adaptiveFormulaHint, switchNextVariantType,
      fetchDynamicVariant, selectVariantOption, getVariantOptKey, getVariantOptText,
      // 英语词库与完形
      englishSubTab, englishTerms, englishSearchTerm, englishSelectedCat, englishCategories,
      filteredEnglishTerms, isEnglishTermsLoading, loadEnglishTerms,
      // 刷题与难度排序及选项洗牌
      selectedDifficulty, selectedOrder, difficultyLabel, difficultyBadgeClass,
      stats, hasDomainData, categories, selectedSubject, selectedDomain, currentDomains, loadDomainsAndQuestions, loadQuestions,
      questions, currentIndex, currentQuestion, currentDisplayOptions, currentDisplayCorrectAnswer, cleanExplanation, formatFormulaHtml,
      isReciteMode, showAnswerSheet, userNote, isSavingNote,
      isMobileFilterExpanded, showPracticePrefs, showStickyCaseStem, autoNextOnCorrect, kbFontSize, setKbFontSize, practiceSwipe, kbSwipe,
      labMobilePane, kbLeftWidth, kbRightWidth, caseLeftWidth, labLeftWidth, practiceSheetWidth, startSplitResize, resetSplitWidth,
      activeExamTrack, switchExamTrack, isTrackStrict, toggleTrackIsolation, visibleLabTools, rsaP, rsaQ, rsaE, rsaM, rsaResult, computeRSA,
      cryptoInput, caesarShift, cryptoResult, runCryptoTool,
      avalancheA, avalancheB, avalancheResult, computeAvalanche,
      calcQuiz, calcQuizInput, calcQuizResult, calcQuizStreak, genCalcQuiz, submitCalcQuiz,
      secLabScenarios, activeSecLabIdx, secLabInput, secLabResult, showSecLabAnswer, secLabPassed, secLabPassedCount, checkSecLabAnswer,
      caseExamSeconds, isCaseTimerRunning, toggleCaseTimer, resetCaseTimer,
      englishClozePassages, activeClozeIdx, clozeAnswers, clozeSubmitted,
      dailyFlashcardCount, dailyLabDone, dailyCloudSynced, dailyChecklistDoneCount, coachRoadmapInfo, estimatedExamScore, morningExamCount, markDailyLabDone,
      essayGradeResults, essayGrading, isChineseEssayBlank, getSubIndexFromBlankKey, gradeCaseEssayBlank,
      mathCoachTab, coachK, coachPipeStages, coachPipeN, coachHit, coachTc, coachTm, coachBwMhz, coachSnrDb, coachDistKm, coachRateMbps,
      coachRel1, coachRel2, coachRel3, reliabilityStepResult,
      hammingSteps, pipelineStepResult, cacheStepResult, shannonStepResult, minFrameStepResult,
      formulaList, formulaCategoryFilter, filteredFormulaList, isFormulaBeginnerMode, expandedFormulaIds, isFormulaReciteMode, formulaWallSubTab, revealedFormulaIds, formulaClozeIdx, formulaClozePicked, formulaClozeStreak, pickFormulaCloze, nextFormulaCloze,
      calcSubTab, visualLabGroup, visualLabModels, filteredVisualLabModels, visualLabTab, visualAutoTimer, switchVisualLabTab, toggleVisualAutoPlay, isVisualVoiceGuide, speakZh,
      encapStep, encapPayload, fwdStep, tcpMode, tcpStep,
      swndProto, swndCustomSize, swndBase, swndNext, swndLostIdx, swndLog, swndSize, resetSwnd, swndStepNext,
      waveBits, waveSvgPaths, lpmTargetIp, lpmTargetBin, lpmStep, lpmRows, runLpmStep,
      crcData, crcPoly, crcStep, crcResult, hammingFlipBit, hammingDisplayBits, hammingSyndrome,
      stpStep, stpPrios, stpComputed, ospfStep, ospfStates, vlanStep, natStep, csmacdStep, csmacdRetry,
      vlsmHostsInput, vlsmSlices, congCwnd, congSsthresh, congLog, congNextRound, congReset, congSvgPoints, dhcpStep, dhcpRelayMode, dnsStep,
      bgpA, bgpB, bgpStep, bgpPkResult, bgpRandom,
      ospfFsmStep, ospfFsmStates,
      fwFlowScenario, fwFlowStep, fwFlowSteps,
      tlsFlowStep, tlsFlowSteps,
      ipsecProto, ipsecMode, ipsecStep, ipsecFlowStages, ipsecPacketDiagram,
      ipv6FlagM, ipv6FlagO, ipv6FlowStep, ipv6FlowSteps, ipv6DecisionSummary,
      capwapForwardMode, capwapStep, capwapStages,
      stpTreeStep, stpTreeMode, stpTreeSteps,
      ipv4FragTotalLen, ipv4FragMtu, ipv4FragList,
      sdnVxlanMode, arpRouteScenario, arpRouteStep, arpRouteSteps,
      flowQuizPicked, flowQuickQuizzes, pickFlowQuiz,
      huaweiCliSubTab, huaweiCliActiveIdx, huaweiCliClozeMode, huaweiCliClozeAnswers, huaweiCliClozeChecked,
      huaweiCliViews, huaweiCliTemplates, huaweiCliDisplayCmds,
      checkHuaweiCliCloze, resetHuaweiCliCloze, isHuaweiCliBlankCorrect, jumpFromCliToLab,
      highlightHuaweiCli, copyCliText, triggerImportStudyArchive, handleImportStudyArchive,
      showBeginnerRoadmap, todayMicroFlowDone, todayMicroFlowPick, todayMicroSteps, todayMicroDoneCount, activeMicroTopicDrill, switchTodayMicroTopic, exitMicroTopicDrill, reshufflePracticeQuestions,
      openVisualLabModel, openHuaweiCliTemplate, startTodayMicroStep, startNextTodayMicroStep,
      beginnerRoadmapStages, getQuestionLearningLinks,
      visualQuiz, visualQuizStreak, startVisualQuiz, answerVisualQuiz, secDeployPicks, secDeployResult, checkSecDeploy,
      t568bWires, t568bOrder, t568bResult, pickWire, resetT568b, scrollToTop, isClickSpeakEnabled, toggleClickSpeak, speechRate, toggleSpeechRate, isSpeakFullName, toggleSpeakFullName, lastSpokenInfo, isSpeakBarCollapsed, toggleSpeakBarCollapsed,
      vocabBook, vocabQuizMode, showVocabModal, vocabQuizCard, vocabQuizStreak, isInVocabBook, toggleVocabBook, removeVocabItem, seedDefaultVocab, openVocabQuiz, nextVocabQuizCard, answerVocabQuiz,
      spellingInput, caseFillInputs, submitCaseFill, getCaseFillInputClass,
      answeredState, selectOption, submitSpelling, prevQuestion, nextQuestion, jumpToQuestion,
      saveNote, quickStart, loadEnglishDomain, speakText,
      // AI (多模态、流式打字机、设置预设与诊断医生、下午案例与知识库AI)
      isAILoading, aiPromptType, aiResult, customQuestionText, aiChatHistory, callAI, stopAI, saveAIResultToNote, showAISettingsModal, isTestingAI, aiTestResult,
      setAIPreset, testAIConnection, aiConfigForm, openAISettingsModal, saveAISettings, clearAIKey,
      showAIDiagnosisModal, isDiagnosing, aiDiagnosisResult, aiDiagnosisReports, activeDiagnosisReportId, selectDiagnosisReport, deleteAIReport, startAIDiagnosis, stopDiagnosis, copyAIDiagnosis,
      showAIMemoryModal, aiMemories, isLoadingMemories, newMemoryForm, openAIMemoryModal, loadAIMemories, addManualMemory, deleteAIMemory, clearAllAIMemories, clearAIConversation,
      caseAIResult, isCaseAILoading, caseAIPromptType, caseCustomQuestion, caseAIChatHistory, callCaseAI, stopCaseAI,
      kbAIResult, isKbAILoading, kbAIPromptType, kbCustomQuestion, kbAIChatHistory, callKbAI, stopKbAI,
      labAIResult, isLabAILoading, labCustomQuestion, labAIChatHistory, callLabAI, stopLabAI,
      // Exam (240 分钟机考连考 + 整套下午 4 题 75 分仿真 + 疑难标旗 + 草稿纸 + 断点恢复)
      selectedExamSubject, examSubjectOptions, examLaunchMode, afternoonPaperSets, selectedAfternoonYear, afternoonReadiness, loadAfternoonReadiness, loadAfternoonPaperSets,
      isEnforce90MinLimit, examState, examQuestions, examCurrentIndex, currentExamQuestion, currentExamDisplayOptions, examUserAnswers, examDisplayAnswers, examAnsweredCount,
      examFlaggedMap, examFlaggedCount, toggleExamFlag, jumpToNextFlaggedExamQ, showExamDraftPad, examDraftPadText,
      savedExamDraftInfo, resumeSavedExamSession, discardSavedExamSession, examCarryoverSeconds,
      paperExamState, paperExamAnswers, paperExamResult, paperResultExpanded, activePaperCase, paperExamTotalBlanks, paperExamFilledCount,
      getPaperCaseTotalBlanks, getPaperCaseFilledCount, getPaperBlankAnswer, setPaperBlankAnswer,
      launchSelectedExamMode, openAfternoonPaperLobby, resetExamToLobby, startAfternoonPaperExam, confirmSubmitAfternoonPaper, submitAfternoonPaper,
      selectExamOption, confirmSubmitExam, formatExamTime, examResult, examReviewFilter, filteredExamReviews, getExamDisplayKey, startExam,
      // Review & 错题重练
      reviewSubTab, wrongBookList, stubbornWrongCount, wrongRevealedMap, toggleWrongReveal, practiceMode, startWrongPractice, repracticeSingleWrong, exitWrongPractice,
      srsList, srsCardState, getSRSState, pickSRSOption, getSRSOptionClass, revealSRSCard, removeWrongBook, submitSRS,
      // Manage & Modals
      showImportModal, importType, importJsonText, isImporting, handleBatchImport, importPlaceholder,
      showPasswordModal, pwdForm, handleChangePassword,
      showAddModal, newQuestion, newQuestionOptionsText, openAddModal, handleCreateQuestion, handlePasteImage,
      // 倒计时与科目调度
      subjects, showExamDateModal, editingSubjectName, editingExamDate, networkExamSubject, securityExamSubject,
      getCountdown, loginCountdownDays, handleToggleSubject, openExamDateModal, saveExamDate,
      // Utils
      toasts, showToast, dismissToast, loadDashboard,
      examHistory, weaknessQuizResult, isWeaknessQuizLoading, startWeaknessQuiz, stopWeaknessQuiz,
      subQChecked, subQCheckResults, subQChecking, toggleSubQCheck, isSubQBlankCorrect, isLocalBlankMatch, handleLabTabComplete,
      showFlashcardModal, flashcardIdx, isFlashcardFlipped, examFlashcards, flashcardMastery, flashcardMasteredCount, flashcardVisibleDots, markFlashcard, openFlashcards, nextFlashcard, prevFlashcard, randomFlashcard,
      exportWrongBookMarkdown, exportPersonalStudyArchive, exportStudyWeeklyReport, downloadDBBackup, kbReadProgress,
      tabBtnClass, getOptionKey, getOptionStyle, shouldShowOptionBadge, getOptionBadge,
      practiceSheetBtnClass, examSheetBtnClass, officialExamSheetBtnClass, formatOfficialHMS, isExamNavCollapsed, showExamInstructionStrip, examFontZoom, officialSubmitConfirm, openOfficialSubmitConfirm, confirmOfficialSubmitNow, cancelOfficialSubmitConfirm, renderMarkdown, renderStemMarkdown, formatOptionHtml, officialDomains, getDomainAccuracy, getDomainStat
    };
  }
});

window.RKQuiz.registerComponents(app);

window.__RK_APP__ = app;
window.__RK_MOUNT_APP__ = function(onBeforeMount, targetSelector) { if (typeof onBeforeMount === 'function') onBeforeMount(app); return app.mount(targetSelector || '#app'); };
