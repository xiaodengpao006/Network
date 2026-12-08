/* 峰的练习系统 - 240 分钟连考仿真 / 科目一 & 科目二整套卷模考引擎 */
(function (global) {
  global.RKQuiz = global.RKQuiz || {};

  global.RKQuiz.createExamEngine = function createExamEngine(deps) {
    const {
      computed, nextTick, api, token, scopedKey,
      examState, examQuestions, examCurrentIndex, examUserAnswers, examDisplayAnswers, examFlaggedMap,
      examResult, examReviewFilter, examDraftPadText, showExamDraftPad,
      paperExamState, paperExamAnswers, paperExamResult, paperResultExpanded,
      savedExamDraftInfo, afternoonPaperSets, selectedAfternoonYear, examLaunchMode,
      selectedExamSubject, selectedSubject, currentTab, isEnforce90MinLimit,
      getCloudPaperExamDraftCache, setCloudPaperExamDraftCache,
      pushUserKVState, deleteCloudKVState, loadAfternoonPaperSets, prepareQuestionOptions,
      playMechanicalClick, fireConfetti, renderExamRadarChart,
      loadWrongBook, loadSRSList, loadDashboard, markDailyLabDone, resetCaseTimer, scrollToTop, showToast
    } = deps;
    const morningExamDraftKey = () => scopedKey('rk_morning_exam_session_v1');
    const paperExamDraftKey = () => scopedKey('rk_paper_exam_session_v1');
    let cloudExamSessionCache = null;
    let lastCloudExamSyncAt = 0;

    function countFilledPaperAnswers(answersMap) {
      let filled = 0;
      Object.values(answersMap || {}).forEach(cm => {
        Object.values(cm || {}).forEach(v => { if (String(v || '').trim()) filled++; });
      });
      return filled;
    }

    async function checkSavedExamDraft(preloadedCloud = undefined) {
      cloudExamSessionCache = null;
      try {
        let localPaper = null;
        const pRaw = localStorage.getItem(paperExamDraftKey());
        if (pRaw) {
          const d = JSON.parse(pRaw);
          if (d && Array.isArray(d.cases) && d.cases.length > 0 && d.remainingSeconds > 0) {
            localPaper = d;
          }
        }
        const cloudPaper = (getCloudPaperExamDraftCache() && getCloudPaperExamDraftCache().year && Number(getCloudPaperExamDraftCache().remainingSeconds || 0) > 0)
          ? getCloudPaperExamDraftCache()
          : null;
        if (cloudPaper && (!localPaper || Number(cloudPaper.savedAt || 0) > Number(localPaper.savedAt || 0))) {
          savedExamDraftInfo.value = {
            kind: 'paper_cloud',
            label: `科目二整套卷 · ${cloudPaper.year}（云端同步）`,
            answered: `${countFilledPaperAnswers(cloudPaper.answers)} 空`,
            remainingSeconds: cloudPaper.remainingSeconds
          };
          return;
        }
        if (localPaper) {
          savedExamDraftInfo.value = {
            kind: 'paper',
            label: `科目二整套卷 · ${localPaper.year}`,
            answered: `${countFilledPaperAnswers(localPaper.answers)} 空`,
            remainingSeconds: localPaper.remainingSeconds
          };
          return;
        }
        let localMorning = null;
        const mRaw = localStorage.getItem(morningExamDraftKey());
        if (mRaw) {
          const d = JSON.parse(mRaw);
          if (d && Array.isArray(d.questions) && d.questions.length > 0 && d.remainingSeconds > 0) {
            localMorning = d;
          }
        }
        if (token.value) {
          try {
            const cloud = preloadedCloud !== undefined ? preloadedCloud : await api('/exam/session/active');
            if (cloud && cloud.active && Array.isArray(cloud.questions) && cloud.questions.length > 0 && cloud.remaining_seconds > 0) {
              const localAnsCount = localMorning ? Object.keys(localMorning.userAnswers || {}).length : -1;
              const cloudAnsCount = Object.keys(cloud.answers || {}).length;
              if (!localMorning || cloud.paper_id !== localMorning.paperId || cloudAnsCount > localAnsCount) {
                cloudExamSessionCache = cloud;
                savedExamDraftInfo.value = {
                  kind: 'morning_cloud',
                  label: `${cloud.is_linked_mode ? '240m连考 · ' : ''}科目一（${cloud.subject || '软考网络工程师'} · 云端同步）`,
                  answered: `${cloudAnsCount}/${cloud.questions.length} 题`,
                  remainingSeconds: cloud.remaining_seconds
                };
                return;
              }
            }
          } catch (_) {}
        }
        if (localMorning) {
          savedExamDraftInfo.value = {
            kind: 'morning',
            label: `${localMorning.isLinkedMode ? '240m连考 · ' : ''}科目一（${localMorning.subject || '软考网络工程师'}）`,
            answered: `${Object.keys(localMorning.userAnswers || {}).length}/${localMorning.questions.length} 题`,
            remainingSeconds: localMorning.remainingSeconds
          };
          return;
        }
      } catch (e) {}
      savedExamDraftInfo.value = null;
    }

    function persistMorningExamDraft(forceCloud = false) {
      if (!examState.isStarted || examState.isSubmitted || examQuestions.value.length === 0) return;
      try {
        localStorage.setItem(morningExamDraftKey(), JSON.stringify({
          subject: selectedExamSubject.value,
          isLinkedMode: examState.isLinkedMode,
          selectedAfternoonYear: selectedAfternoonYear.value,
          questions: examQuestions.value,
          currentIndex: examCurrentIndex.value,
          userAnswers: { ...examUserAnswers },
          displayAnswers: { ...examDisplayAnswers },
          flaggedMap: { ...examFlaggedMap },
          draftPadText: examDraftPadText.value,
          remainingSeconds: examState.remainingSeconds,
          elapsedSeconds: examState.elapsedSeconds,
          minAdvanceSeconds: examState.minAdvanceSeconds,
          paperId: examState.paperId || '',
          savedAt: Date.now()
        }));
      } catch (e) {}
      const now = Date.now();
      if (token.value && examState.paperId && (forceCloud || now - lastCloudExamSyncAt >= 12000)) {
        lastCloudExamSyncAt = now;
        api('/exam/session/' + encodeURIComponent(examState.paperId) + '/draft', {
          method: 'PUT',
          body: JSON.stringify({
            answers: examUserAnswers,
            flagged_map: examFlaggedMap,
            current_index: examCurrentIndex.value,
            remaining_seconds: examState.remainingSeconds,
            elapsed_seconds: examState.elapsedSeconds,
            is_linked_mode: !!examState.isLinkedMode
          })
        }).catch(() => {});
      }
    }

    function persistPaperExamDraft() {
      if (!paperExamState.isStarted || paperExamState.isSubmitted || paperExamState.cases.length === 0) return;
      const now = Date.now();
      const answersSnapshot = JSON.parse(JSON.stringify(paperExamAnswers));
      try {
        localStorage.setItem(paperExamDraftKey(), JSON.stringify({
          year: paperExamState.year,
          totalScore: paperExamState.totalScore,
          cases: paperExamState.cases,
          activeIdx: paperExamState.activeIdx,
          answers: answersSnapshot,
          draftPadText: examDraftPadText.value,
          remainingSeconds: paperExamState.remainingSeconds,
          elapsedSeconds: paperExamState.elapsedSeconds,
          carryoverSeconds: paperExamState.carryoverSeconds,
          morningScore: paperExamState.morningScore,
          savedAt: now
        }));
      } catch (e) {}
      // 云端仅同步轻量级断点摘要，避免把完整 cases 题干大 JSON 写入 256KB 上限的 KV
      const cloudSummary = {
        year: paperExamState.year,
        totalScore: paperExamState.totalScore,
        activeIdx: paperExamState.activeIdx,
        answers: answersSnapshot,
        draftPadText: examDraftPadText.value,
        remainingSeconds: paperExamState.remainingSeconds,
        elapsedSeconds: paperExamState.elapsedSeconds,
        carryoverSeconds: paperExamState.carryoverSeconds,
        morningScore: paperExamState.morningScore,
        savedAt: now
      };
      setCloudPaperExamDraftCache(cloudSummary);
      pushUserKVState('paper_exam_draft', cloudSummary, 1500);
    }

    function discardSavedExamSession() {
      localStorage.removeItem(morningExamDraftKey());
      localStorage.removeItem(paperExamDraftKey());
      cloudExamSessionCache = null;
      setCloudPaperExamDraftCache(null);
      savedExamDraftInfo.value = null;
      if (token.value) {
        api('/exam/session/active', { method: 'DELETE' }).catch(() => {});
        deleteCloudKVState('paper_exam_draft');
      }
      showToast('已清除未完成的机考断点', 'info', 1600);
    }

    async function resumeSavedExamSession() {
      try {
        if (savedExamDraftInfo.value && savedExamDraftInfo.value.kind === 'paper_cloud' && getCloudPaperExamDraftCache()) {
          const d = getCloudPaperExamDraftCache();
          if (!afternoonPaperSets.value.length) {
            await loadAfternoonPaperSets();
          }
          const matchedSet = (afternoonPaperSets.value || []).find(p => p.year === d.year);
          if (!matchedSet || !Array.isArray(matchedSet.cases) || matchedSet.cases.length === 0) {
            showToast('未找到匹配的下午整套卷题库，请重新开启考试', 'error', 2600);
            return;
          }
          paperExamState.year = d.year;
          paperExamState.totalScore = d.totalScore || matchedSet.total_score || 75;
          paperExamState.cases = matchedSet.cases;
          paperExamState.activeIdx = d.activeIdx || 0;
          paperExamState.remainingSeconds = d.remainingSeconds || 7200;
          paperExamState.elapsedSeconds = d.elapsedSeconds || 0;
          paperExamState.carryoverSeconds = d.carryoverSeconds || 0;
          paperExamState.morningScore = d.morningScore !== undefined ? d.morningScore : -1;
          Object.keys(paperExamAnswers).forEach(k => delete paperExamAnswers[k]);
          Object.assign(paperExamAnswers, d.answers || {});
          examDraftPadText.value = d.draftPadText || '';
          paperExamResult.value = null;
          paperExamState.isSubmitted = false;
          paperExamState.isStarted = true;
          savedExamDraftInfo.value = null;
          persistPaperExamDraft();
          startPaperExamTimer();
          showToast('已从云端恢复科目二整套卷断点！', 'success', 1800);
          return;
        }
        if (savedExamDraftInfo.value && savedExamDraftInfo.value.kind === 'paper') {
          const d = JSON.parse(localStorage.getItem(paperExamDraftKey()) || 'null');
          if (!d || !Array.isArray(d.cases)) return;
          paperExamState.year = d.year;
          paperExamState.totalScore = d.totalScore || 75;
          paperExamState.cases = d.cases;
          paperExamState.activeIdx = d.activeIdx || 0;
          paperExamState.remainingSeconds = d.remainingSeconds || 7200;
          paperExamState.elapsedSeconds = d.elapsedSeconds || 0;
          paperExamState.carryoverSeconds = d.carryoverSeconds || 0;
          paperExamState.morningScore = d.morningScore !== undefined ? d.morningScore : -1;
          Object.keys(paperExamAnswers).forEach(k => delete paperExamAnswers[k]);
          Object.assign(paperExamAnswers, d.answers || {});
          examDraftPadText.value = d.draftPadText || '';
          paperExamResult.value = null;
          paperExamState.isSubmitted = false;
          paperExamState.isStarted = true;
          savedExamDraftInfo.value = null;
          startPaperExamTimer();
          showToast('已恢复科目二整套卷断点！', 'success', 1800);
          return;
        }
        if (savedExamDraftInfo.value && savedExamDraftInfo.value.kind === 'morning_cloud' && cloudExamSessionCache) {
          const c = cloudExamSessionCache;
          selectedExamSubject.value = c.subject || '软考网络工程师';
          examQuestions.value = c.questions || [];
          examQuestions.value.forEach(q => { delete q._prepared; prepareQuestionOptions(q); });
          examCurrentIndex.value = c.current_index || 0;
          for (let key in examUserAnswers) delete examUserAnswers[key];
          for (let key in examDisplayAnswers) delete examDisplayAnswers[key];
          for (let key in examFlaggedMap) delete examFlaggedMap[key];
          Object.assign(examUserAnswers, c.answers || {});
          examQuestions.value.forEach(q => {
            const orig = examUserAnswers[q.id];
            if (orig) {
              examDisplayAnswers[q.id] = (q._origToDisplay && q._origToDisplay[orig]) ? q._origToDisplay[orig] : orig;
            }
          });
          Object.assign(examFlaggedMap, c.flagged_map || {});
          examState.isLinkedMode = c.is_linked_mode !== false;
          examState.remainingSeconds = c.remaining_seconds || 7200;
          examState.elapsedSeconds = c.elapsed_seconds || 0;
          examState.minAdvanceSeconds = 5400;
          examState.paperId = c.paper_id || '';
          examState.isSubmitted = false;
          examState.isStarted = true;
          savedExamDraftInfo.value = null;
          cloudExamSessionCache = null;
          persistMorningExamDraft();
          startMorningExamTimer();
          showToast('已从云端恢复科目一机考断点！', 'success', 1800);
          return;
        }
        const d = JSON.parse(localStorage.getItem(morningExamDraftKey()) || 'null');
        if (!d || !Array.isArray(d.questions)) return;
        selectedExamSubject.value = d.subject || '软考网络工程师';
        selectedAfternoonYear.value = d.selectedAfternoonYear || '';
        examQuestions.value = d.questions;
        examQuestions.value.forEach(q => { delete q._prepared; prepareQuestionOptions(q); });
        examCurrentIndex.value = d.currentIndex || 0;
        for (let key in examUserAnswers) delete examUserAnswers[key];
        for (let key in examDisplayAnswers) delete examDisplayAnswers[key];
        for (let key in examFlaggedMap) delete examFlaggedMap[key];
        Object.assign(examUserAnswers, d.userAnswers || {});
        Object.assign(examDisplayAnswers, d.displayAnswers || {});
        Object.assign(examFlaggedMap, d.flaggedMap || {});
        examDraftPadText.value = d.draftPadText || '';
        examState.isLinkedMode = d.isLinkedMode !== false;
        examState.remainingSeconds = d.remainingSeconds || 7200;
        examState.elapsedSeconds = d.elapsedSeconds || 0;
        examState.minAdvanceSeconds = d.minAdvanceSeconds || 5400;
        examState.paperId = d.paperId || '';
        examState.isSubmitted = false;
        examState.isStarted = true;
        savedExamDraftInfo.value = null;
        startMorningExamTimer();
        showToast('已恢复科目一机考断点！', 'success', 1800);
      } catch (e) {
        discardSavedExamSession();
      }
    }

    // 基于时间戳的倒计时：每次 tick 和页面重新可见时按真实流逝时间重算，避免后台标签页节流造成漂移
    let morningExamTick = null;
    let paperExamTick = null;
    function startDeadlineTimer(state, persist, onExpire) {
      if (state.timerInterval) clearInterval(state.timerInterval);
      const startedAt = Date.now();
      const baseElapsed = state.elapsedSeconds;
      const baseRemaining = state.remainingSeconds;
      const tick = () => {
        const delta = Math.min(baseRemaining, Math.max(0, Math.floor((Date.now() - startedAt) / 1000)));
        state.elapsedSeconds = baseElapsed + delta;
        state.remainingSeconds = baseRemaining - delta;
        if (state.remainingSeconds <= 0) {
          clearInterval(state.timerInterval);
          state.timerInterval = null;
          onExpire();
          return;
        }
        if (delta % 5 === 0) persist();
      };
      state.timerInterval = setInterval(tick, 1000);
      return tick;
    }
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      if (examState.timerInterval && morningExamTick) morningExamTick();
      if (paperExamState.timerInterval && paperExamTick) paperExamTick();
    });

    function startMorningExamTimer() {
      if (paperExamState.timerInterval) {
        clearInterval(paperExamState.timerInterval);
        paperExamState.timerInterval = null;
      }
      paperExamTick = null;
      morningExamTick = startDeadlineTimer(examState, persistMorningExamDraft, () => submitExam());
    }

    function startPaperExamTimer() {
      if (examState.timerInterval) {
        clearInterval(examState.timerInterval);
        examState.timerInterval = null;
      }
      morningExamTick = null;
      paperExamTick = startDeadlineTimer(paperExamState, persistPaperExamDraft, () => submitAfternoonPaper());
    }

    function resetExamToLobby() {
      if (examState.timerInterval) {
        clearInterval(examState.timerInterval);
        examState.timerInterval = null;
      }
      if (paperExamState.timerInterval) {
        clearInterval(paperExamState.timerInterval);
        paperExamState.timerInterval = null;
      }
      morningExamTick = null;
      paperExamTick = null;
      if (typeof deps.onResetExam === 'function') {
        deps.onResetExam();
      }
      examState.isStarted = false;
      examState.isSubmitted = false;
      paperExamState.isStarted = false;
      paperExamState.isSubmitted = false;
      paperExamResult.value = null;
      checkSavedExamDraft();
    }

    async function openAfternoonPaperLobby(preferredYear = '') {
      if (afternoonPaperSets.value.length === 0) {
        await loadAfternoonPaperSets();
      }
      if (preferredYear && afternoonPaperSets.value.some(p => p.year === preferredYear)) {
        selectedAfternoonYear.value = preferredYear;
      }
      examLaunchMode.value = 'afternoon';
      resetExamToLobby();
      currentTab.value = 'exam';
      scrollToTop();
    }

    async function launchSelectedExamMode() {
      if (examLaunchMode.value === 'afternoon') {
        await startAfternoonPaperExam(selectedAfternoonYear.value, 0, -1);
        return;
      }
      examState.isLinkedMode = (examLaunchMode.value === 'linked');
      await startExam(selectedExamSubject.value);
    }

    // 全真机考连考仿真逻辑 (2026 官方连考规范：支持按当前所选科目动态组卷)
    async function startExam(targetSubject) {
      const examSubj = (typeof targetSubject === 'string' && targetSubject)
        ? targetSubject
        : (selectedExamSubject.value || ((selectedSubject.value && selectedSubject.value !== '英语专项') ? selectedSubject.value : '软考网络工程师'));
      try {
        const res = await api(`/exam/generate?subject=${encodeURIComponent(examSubj)}`);
        examQuestions.value = res.questions || [];
        examQuestions.value.forEach(q => prepareQuestionOptions(q));
        examCurrentIndex.value = 0;
        for (let key in examUserAnswers) delete examUserAnswers[key];
        for (let key in examDisplayAnswers) delete examDisplayAnswers[key];
        for (let key in examFlaggedMap) delete examFlaggedMap[key];
        examDraftPadText.value = '';
        showExamDraftPad.value = false;
        examState.remainingSeconds = (res.duration_minutes || 120) * 60;
        examState.elapsedSeconds = 0;
        examState.minAdvanceSeconds = (res.min_advance_minutes || 90) * 60;
        examState.paperId = res.paper_id || '';
        examState.isStarted = true;
        examState.isSubmitted = false;
        paperExamState.isStarted = false;
        paperExamState.isSubmitted = false;
        localStorage.removeItem(paperExamDraftKey());
        setCloudPaperExamDraftCache(null);
        deleteCloudKVState('paper_exam_draft');
        savedExamDraftInfo.value = null;
        persistMorningExamDraft();
        startMorningExamTimer();
      } catch (e) {
        alert(e.message);
      }
    }

    const currentExamQuestion = computed(() => {
      return examQuestions.value[examCurrentIndex.value] || {};
    });

    const currentExamDisplayOptions = computed(() => {
      const q = currentExamQuestion.value;
      if (!q || !Array.isArray(q.options)) return [];
      prepareQuestionOptions(q);
      return q._displayOptions || [];
    });

    const examAnsweredCount = computed(() => {
      return Object.keys(examUserAnswers).length;
    });

    const examFlaggedCount = computed(() => {
      return Object.values(examFlaggedMap).filter(Boolean).length;
    });

    function toggleExamFlag(qID) {
      if (!qID) return;
      examFlaggedMap[qID] = !examFlaggedMap[qID];
      persistMorningExamDraft();
    }

    function jumpToNextFlaggedExamQ() {
      const qs = examQuestions.value || [];
      const n = qs.length;
      if (!n) return;
      for (let step = 1; step <= n; step++) {
        const idx = (examCurrentIndex.value + step) % n;
        if (examFlaggedMap[qs[idx].id]) {
          examCurrentIndex.value = idx;
          return;
        }
      }
    }

    function selectExamOption(displayKey) {
      playMechanicalClick('click');
      examDisplayAnswers[currentExamQuestion.value.id] = displayKey;
      const q = currentExamQuestion.value;
      const origKey = q._displayToOrig ? (q._displayToOrig[displayKey] || displayKey) : displayKey;
      examUserAnswers[q.id] = origKey;
      persistMorningExamDraft();
    }

    const examCarryoverSeconds = computed(() => {
      const used = Number(examResult.duration_seconds || 0);
      // 官方 240 分钟连考规则：科目一满 90 分钟提前交卷，省余时间（最多 30 分钟 = 1800 秒）自动结转至科目二
      const saved = Math.max(0, 7200 - used);
      return Math.min(1800, saved);
    });

    function confirmSubmitExam() {
      if (isEnforce90MinLimit.value && examState.elapsedSeconds < examState.minAdvanceSeconds) {
        const leftMin = Math.ceil((examState.minAdvanceSeconds - examState.elapsedSeconds) / 60);
        alert(`【软考机考纪律】全国计算机技术与软件专业技术资格（水平）考试机考硬性纪律：\n开考前 90 分钟内禁止提前交卷！\n当前开考仅 ${Math.floor(examState.elapsedSeconds / 60)} 分钟，距离允许交卷还需坚守 ${leftMin} 分钟，请严守考场纪律并仔细复查。`);
        return;
      }
      const un = examQuestions.value.length - examAnsweredCount.value;
      const flagged = examFlaggedCount.value;
      let msg = '确定要提交科目一试卷吗？交卷后将生成诊断报告与逐题复盘。';
      if (un > 0 || flagged > 0) {
        msg = `您还有 ${un} 道题未作答${flagged > 0 ? `、${flagged} 道疑难题已标旗` : ''}，未答题将直接判错并入错题本。确定现在交卷吗？`;
      }
      if (!confirm(msg)) return;
      submitExam();
    }

    function discardExamAndRestart() {
      if (examState.timerInterval) {
        clearInterval(examState.timerInterval);
        examState.timerInterval = null;
      }
      localStorage.removeItem(morningExamDraftKey());
      cloudExamSessionCache = null;
      if (token.value) {
        api('/exam/session/active', { method: 'DELETE' }).catch(() => {});
      }
      savedExamDraftInfo.value = null;
      examState.isStarted = false;
      examState.isSubmitted = false;
      examState.isSubmitting = false;
      examState.paperId = '';
      examQuestions.value = [];
      for (let key in examUserAnswers) delete examUserAnswers[key];
      for (let key in examDisplayAnswers) delete examDisplayAnswers[key];
      for (let key in examFlaggedMap) delete examFlaggedMap[key];
      checkSavedExamDraft();
    }

    function handleExamPaperGone(msg) {
      // 服务端可能已记录成绩（交卷响应丢失的情形），先刷新历史记录方便用户查看
      loadDashboard().catch(() => {});
      const ok = confirm('该试卷已失效或已被提交（' + msg + '）。\n\n若之前已点过交卷，请到「模考历史」查看成绩。\n是否放弃本地草稿并重新开始？\n（取消则保留当前作答）');
      if (ok) {
        discardExamAndRestart();
        showToast('已放弃失效的试卷草稿，可重新开始模考', 'info', 3000);
      } else {
        if (examState.isStarted && !examState.isSubmitted && examState.remainingSeconds > 0) {
          startMorningExamTimer();
        }
        showToast('试卷已失效，继续作答可能无法提交，建议放弃草稿重新开始', 'error', 4000);
      }
    }

    async function submitExam() {
      if (examState.isSubmitting) return;
      examState.isSubmitting = true;
      if (examState.timerInterval) {
        clearInterval(examState.timerInterval);
        examState.timerInterval = null;
      }
      try {
        const duration = examState.elapsedSeconds || (120 * 60 - examState.remainingSeconds);
        const allQuestionIDs = (examQuestions.value || []).map(q => q.id).filter(Boolean);
        const submitBody = {
          subject: selectedExamSubject.value || '软考网络工程师',
          answers: examUserAnswers,
          question_ids: allQuestionIDs,
          duration_seconds: duration
        };
        if (examState.paperId) submitBody.paper_id = examState.paperId;
        const res = await api('/exam/submit', {
          method: 'POST',
          body: JSON.stringify(submitBody)
        });
        localStorage.removeItem(morningExamDraftKey());
        savedExamDraftInfo.value = null;
        if (Array.isArray(res.review_items)) {
          res.review_items.forEach(item => {
            if (item && item.question) prepareQuestionOptions(item.question);
          });
        }
        Object.assign(examResult, {
          score: 0,
          total: allQuestionIDs.length || 75,
          is_pass: false,
          correct_count: 0,
          wrong_count: 0,
          unanswered_count: 0,
          duration_seconds: duration,
          domain_stats: [],
          wrong_questions: [],
          review_items: []
        }, res);
        examReviewFilter.value = (examResult.wrong_count > 0) ? 'wrong' : 'all';
        examState.isSubmitted = true;
        examState.isStarted = false;

        if (res.is_pass) {
          fireConfetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
        }

        nextTick(() => renderExamRadarChart(res.domain_stats));
        loadWrongBook();
        loadSRSList();
        loadDashboard();
      } catch (e) {
        const msg = (e && e.message) || String(e);
        if (msg.includes('试卷')) {
          // 试卷已失效（服务重启、别处重新组卷）或已被提交（响应丢失后重试）：提示并让用户决定是否放弃草稿重来
          examState.isSubmitting = false;
          handleExamPaperGone(msg);
          return;
        }
        if (examState.isStarted && !examState.isSubmitted && examState.remainingSeconds > 0) {
          startMorningExamTimer();
        }
        showToast('交卷提交失败，请检查网络后重试：' + msg, 'error', 3500);
      } finally {
        examState.isSubmitting = false;
      }
    }

    // ================= 科目二：整套 4 题 75 分下午仿真考场方法 =================
    async function startAfternoonPaperExam(year = '', carryoverSeconds = 0, morningScore = -1) {
      if (afternoonPaperSets.value.length === 0) {
        await loadAfternoonPaperSets();
      }
      const sets = afternoonPaperSets.value || [];
      if (sets.length === 0) {
        showToast('暂无可用的完整 4 题下午真题套卷', 'error');
        return;
      }
      let chosen = sets.find(p => p.year === year);
      if (!chosen) {
        chosen = sets[Math.floor(Math.random() * sets.length)];
      }
      paperExamState.year = chosen.year;
      paperExamState.totalScore = chosen.total_score || 75;
      paperExamState.cases = chosen.cases || [];
      paperExamState.activeIdx = 0;
      paperExamState.carryoverSeconds = Math.max(0, Number(carryoverSeconds || 0));
      paperExamState.morningScore = (typeof morningScore === 'number') ? morningScore : -1;
      paperExamState.remainingSeconds = 7200 + paperExamState.carryoverSeconds;
      paperExamState.elapsedSeconds = 0;
      paperExamState.isSubmitted = false;
      paperExamState.isSubmitting = false;
      paperExamState.isStarted = true;
      examState.isStarted = false;
      examState.isSubmitted = false;
      paperExamResult.value = null;
      Object.keys(paperExamAnswers).forEach(k => delete paperExamAnswers[k]);
      Object.keys(paperResultExpanded).forEach(k => delete paperResultExpanded[k]);
      examDraftPadText.value = '';
      showExamDraftPad.value = false;
      savedExamDraftInfo.value = null;
      persistPaperExamDraft();
      startPaperExamTimer();
      scrollToTop();
    }

    const activePaperCase = computed(() => {
      return (paperExamState.cases || [])[paperExamState.activeIdx] || null;
    });

    function getPaperCaseTotalBlanks(c) {
      if (!c || !Array.isArray(c.questions)) return 0;
      return c.questions.reduce((sum, sq) => sum + (Array.isArray(sq.blanks) ? sq.blanks.length : 0), 0);
    }

    function getPaperCaseFilledCount(c) {
      if (!c) return 0;
      const ansMap = paperExamAnswers[c.id] || {};
      return Object.values(ansMap).filter(v => String(v || '').trim() !== '').length;
    }

    const paperExamTotalBlanks = computed(() => {
      return (paperExamState.cases || []).reduce((sum, c) => sum + getPaperCaseTotalBlanks(c), 0);
    });

    const paperExamFilledCount = computed(() => {
      return (paperExamState.cases || []).reduce((sum, c) => sum + getPaperCaseFilledCount(c), 0);
    });

    function getPaperBlankAnswer(caseId, subIdx, blankIdx) {
      const map = paperExamAnswers[caseId];
      return map ? (map['q' + subIdx + '_b' + blankIdx] || '') : '';
    }

    function setPaperBlankAnswer(caseId, subIdx, blankIdx, val) {
      if (!paperExamAnswers[caseId]) paperExamAnswers[caseId] = {};
      paperExamAnswers[caseId]['q' + subIdx + '_b' + blankIdx] = val;
      persistPaperExamDraft();
    }

    function confirmSubmitAfternoonPaper() {
      const left = paperExamTotalBlanks.value - paperExamFilledCount.value;
      const msg = left > 0
        ? `整套下午卷还有 ${left} 个空未填写，确定立即交卷评分并结算${paperExamState.morningScore >= 0 ? '双科连考' : '科目二'}成绩吗？`
        : '全部填空已完成！确定提交整套 4 题下午卷进行自动评分吗？';
      if (!confirm(msg)) return;
      submitAfternoonPaper();
    }

    async function submitAfternoonPaper() {
      if (paperExamState.isSubmitting) return;
      paperExamState.isSubmitting = true;
      if (paperExamState.timerInterval) {
        clearInterval(paperExamState.timerInterval);
        paperExamState.timerInterval = null;
      }
      resetCaseTimer();
      try {
        const payload = {
          year: paperExamState.year,
          case_ids: (paperExamState.cases || []).map(c => c.id),
          answers: JSON.parse(JSON.stringify(paperExamAnswers)),
          duration_seconds: paperExamState.elapsedSeconds,
          carryover_seconds: paperExamState.carryoverSeconds,
          morning_score: paperExamState.morningScore
        };
        const res = await api('/cases/paper/submit', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        localStorage.removeItem(paperExamDraftKey());
        setCloudPaperExamDraftCache(null);
        deleteCloudKVState('paper_exam_draft');
        savedExamDraftInfo.value = null;
        paperExamResult.value = res;
        paperExamState.isStarted = false;
        paperExamState.isSubmitted = true;
        // 默认自动展开得分率 < 60% 的大题解析，方便立刻复盘短板
        (res.case_results || []).forEach(cr => {
          paperResultExpanded[cr.case_id] = cr.pass_rate < 60;
        });
        const passedCelebration = (res.morning_score >= 0) ? res.both_passed : res.is_pass;
        if (passedCelebration) {
          fireConfetti({ particleCount: 150, spread: 90, origin: { y: 0.6 } });
        }
        markDailyLabDone();
        loadWrongBook();
        loadSRSList();
        loadDashboard();
        scrollToTop();
      } catch (e) {
        if (paperExamState.isStarted && !paperExamState.isSubmitted && paperExamState.remainingSeconds > 0) {
          startPaperExamTimer();
        }
        showToast('提交整套下午卷失败（请检查网络或后端状态）: ' + (e.message || e), 'error', 3500);
      } finally {
        paperExamState.isSubmitting = false;
      }
    }

    const filteredExamReviews = computed(() => {
      const list = examResult.review_items || [];
      if (examReviewFilter.value === 'wrong') {
        return list.filter(item => !item.is_correct);
      }
      if (examReviewFilter.value === 'unanswered') {
        return list.filter(item => !item.is_answered);
      }
      return list;
    });

    function getExamDisplayKey(q, origKey) {
      if (!origKey) return '';
      if (q && q._origToDisplay && q._origToDisplay[origKey]) {
        return q._origToDisplay[origKey];
      }
      return origKey;
    }

    function formatExamTime(sec) {
      const m = Math.floor(sec / 60).toString().padStart(2, '0');
      const s = (sec % 60).toString().padStart(2, '0');
      return `${m}:${s}`;
    }
    return {
      countFilledPaperAnswers,
      checkSavedExamDraft,
      persistMorningExamDraft,
      persistPaperExamDraft,
      discardSavedExamSession,
      resumeSavedExamSession,
      startMorningExamTimer,
      startPaperExamTimer,
      resetExamToLobby,
      openAfternoonPaperLobby,
      launchSelectedExamMode,
      startExam,
      currentExamQuestion,
      currentExamDisplayOptions,
      examAnsweredCount,
      examFlaggedCount,
      toggleExamFlag,
      jumpToNextFlaggedExamQ,
      selectExamOption,
      examCarryoverSeconds,
      confirmSubmitExam,
      discardExamAndRestart,
      handleExamPaperGone,
      submitExam,
      startAfternoonPaperExam,
      activePaperCase,
      getPaperCaseTotalBlanks,
      getPaperCaseFilledCount,
      paperExamTotalBlanks,
      paperExamFilledCount,
      getPaperBlankAnswer,
      setPaperBlankAnswer,
      confirmSubmitAfternoonPaper,
      submitAfternoonPaper,
      filteredExamReviews,
      getExamDisplayKey,
      formatExamTime,
      getExamFlushDraft: () => {
        if (!examState.isStarted || examState.isSubmitted || !examState.paperId) return null;
        lastCloudExamSyncAt = Date.now();
        return {
          paperId: examState.paperId,
          payload: {
            answers: examUserAnswers,
            flagged_map: examFlaggedMap,
            current_index: examCurrentIndex.value,
            remaining_seconds: examState.remainingSeconds,
            elapsed_seconds: examState.elapsedSeconds,
            is_linked_mode: !!examState.isLinkedMode
          }
        };
      }
    };
  };
})(window);