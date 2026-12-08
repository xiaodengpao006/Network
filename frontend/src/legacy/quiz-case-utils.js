/* 峰的练习系统 - 刷题洗牌/解析字母原子同步/案例离线判分纯函数工具模块 */
(function (global) {
  global.RKQuiz = global.RKQuiz || {};

  function difficultyLabel(diff) {
    if (diff === 1) return 'Lv.1 基础';
    if (diff === 2) return 'Lv.2 核心';
    if (diff === 3) return 'Lv.3 压轴';
    return '中等';
  }

  function difficultyBadgeClass(diff) {
    if (diff === 1) return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25';
    if (diff === 2) return 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/25';
    if (diff === 3) return 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25';
    return 'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300 border-slate-200 dark:border-white/10';
  }


  function isChineseEssayBlank(stdList) {
    if (!Array.isArray(stdList) || !stdList.length) return false;
    return stdList.some(s => {
      const t = String(s || '').trim();
      return /[\u4e00-\u9fa5]/.test(t) && t.length >= 6;
    });
  }

  function getSubIndexFromBlankKey(key) {
    const m = String(key || '').match(/^q(\d+)_/);
    return m ? Number(m[1]) : 1;
  }

  function gradeEssayLocallyFallback(userAns, stdList, maxScore) {
    const raw = String((stdList && stdList[0]) || '');
    const parts = raw.split(/[、；;，,。/|\n]+/).map(s => s.trim()).filter(s => s.length >= 2);
    const points = parts.length ? Array.from(new Set(parts)) : (raw ? [raw] : []);
    const clean = s => String(s || '').toLowerCase().replace(/[\s，。、；：（）()【】\[\]"'“”‘’！？!?,.;:/\\—\-]+/g, '');
    const nu = clean(userAns);
    const matched = [];
    const missed = [];
    for (const pt of points) {
      const np = clean(pt);
      if (!np) continue;
      let hit = nu.includes(np);
      if (!hit && np.length >= 3 && nu.length >= 2) {
        const uBi = new Set();
        for (let i = 0; i < nu.length - 1; i++) uBi.add(nu.slice(i, i + 2));
        let hits = 0;
        const tot = np.length - 1;
        for (let i = 0; i < tot; i++) {
          if (uBi.has(np.slice(i, i + 2))) hits++;
        }
        if (tot > 0 && hits / tot >= 0.45) hit = true;
      }
      if (hit) matched.push(pt);
      else missed.push(pt);
    }
    let score = 0;
    if (points.length > 0 && matched.length > 0) {
      score = Math.min(maxScore, Math.max(1, Math.round((maxScore * matched.length) / points.length)));
    }
    return {
      score,
      max_score: maxScore,
      is_pass: score * 100 >= maxScore * 60,
      engine: '本地离线采分点部分给分引擎',
      matched_points: matched,
      missed_points: missed,
      feedback: score === maxScore
        ? '全部核心采分点已精准命中！表述符合软考阅卷采分词要求。'
        : (score > 0
          ? `已命中 ${matched.length}/${points.length} 个核心采分点（按比例计部分分 ${score}/${maxScore} 分），建议补全遗漏关键词！`
          : '暂未命中核心采分关键词，建议背熟遗漏采分点后再重写一遍。')
    };
  }


  function isLocalBlankMatch(userVal, stdList) {
    const u = String(userVal || '').trim().toLowerCase().replace(/\s+/g, ' ');
    if (!u || !Array.isArray(stdList)) return false;
    const maskMap = { '/24': '255.255.255.0', '/25': '255.255.255.128', '/26': '255.255.255.192', '/27': '255.255.255.224', '/28': '255.255.255.240', '/29': '255.255.255.248', '/30': '255.255.255.252' };
    const normCmd = s => s
      .replace(/\bint\b/g, 'interface')
      .replace(/\bsys\b/g, 'system-view')
      .replace(/\barea\s+0\.0\.0\.0\b/g, 'area 0')
      .replace(/\/(24|25|26|27|28|29|30)\b/g, m => maskMap[m] || m)
      .replace(/\bg(\d)/g, 'gigabitethernet$1')
      .replace(/\be(\d)/g, 'ethernet$1');
    const nu = normCmd(u);
    return stdList.some(std => {
      const st = String(std || '').trim().toLowerCase().replace(/\s+/g, ' ');
      return u === st || nu === normCmd(st);
    });
  }


  function getCleanOptionText(opt) {
    if (!opt) return '';
    return String(opt).replace(/^[A-Da-d][.、\s]+/, '').trim();
  }

  // 智能同步解析中的选项字母（单趟原子映射），并剥离尾部写死的“选 X”，彻底消除洗牌后图文冲突
  function cleanExplanation(text, q = null) {
    if (!text) return '';
    let out = String(text);
    const map = q && q._origToDisplay;
    if (map && Object.keys(map).length >= 2) {
      const hasChange = Object.keys(map).some(k => map[k] && map[k] !== k);
      if (hasChange) {
        const remap = (ch) => map[ch.toUpperCase()] || ch;
        out = out.replace(
          /(?<![A-Za-z0-9])([A-D])([、,，])([A-D])([、,，])([A-D])(?=\s*(?:三项|项|选项|均|都|正确|错误))|(?<![A-Za-z0-9])([A-D])([、,，和与及])([A-D])(?=\s*(?:两项|三项|项|选项|均|都|正确|错误|为|是))|(选项\s*|选\s*)([A-D])(?![A-Za-z0-9类记录型级])|(?<![A-Za-z0-9])([A-D])(?=\s*(?:项|选项|正确|错误|不正确|为正确|为错|是正确|是错误|符合|不符合|不对|正确选项|干扰项))/g,
          (m, l4a, s4a, l4b, s4b, l4c, l3a, s3, l3b, p1, l1, l2) => {
            if (l4a && l4b && l4c) return remap(l4a) + s4a + remap(l4b) + s4b + remap(l4c);
            if (l3a && l3b) return remap(l3a) + s3 + remap(l3b);
            if (l1) return p1 + remap(l1);
            if (l2) return remap(l2);
            return m;
          }
        );
      }
    }
    return out
      .replace(/【正确结论】[：:]\s*(正确答案)?选\s*[A-Da-d][。.]?/g, '')
      .replace(/故(正确答案)?选\s*[A-Da-d][。.]?/g, '')
      .replace(/所以(正确答案)?选\s*[A-Da-d][。.]?/g, '')
      .replace(/正确答案(为|是)?\s*[A-Da-d][。.]?/g, '')
      .trim();
  }

  // 选项动态伪随机洗牌引擎：打破固定选 A 肌肉记忆，建立双向映射表
  function prepareQuestionOptions(q) {
    if (!q || !Array.isArray(q.options) || q._prepared) return;
    if (q.type === 'spell' || q.type === 'case_fill') {
      q._prepared = true;
      return;
    }
    
    const rawOptions = q.options;
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    
    const items = rawOptions.map((opt, idx) => {
      let origLetter = letters[idx];
      const m = String(opt).match(/^([A-Da-d])[.、\s]/);
      if (m) {
        origLetter = m[1].toUpperCase();
      }
      return {
        origKey: origLetter,
        text: getCleanOptionText(opt)
      };
    });

    // 依据题目 ID 形成稳定的伪随机打乱，避免重渲染闪烁
    const seed = (q.id || 1) * 31;
    for (let i = items.length - 1; i > 0; i--) {
      const j = (seed + i * 17) % (i + 1);
      const temp = items[i];
      items[i] = items[j];
      items[j] = temp;
    }

    const displayToOrig = {};
    const origToDisplay = {};
    const displayOptions = items.map((item, idx) => {
      const displayKey = letters[idx];
      displayToOrig[displayKey] = item.origKey;
      origToDisplay[item.origKey] = displayKey;
      return {
        displayKey: displayKey,
        text: item.text,
        origKey: item.origKey
      };
    });

    q._displayOptions = displayOptions;
    q._displayToOrig = displayToOrig;
    q._origToDisplay = origToDisplay;
    // 支持单选与多选字母映射打乱 (如 "AB" 映射为 "CD")
    if (q.answer && q.answer.length > 1) {
      const cleanAns = q.answer.toUpperCase().replace(/[^A-F]/g, '');
      if (cleanAns.length > 0) {
        q._displayCorrectAnswer = cleanAns.split('').map(ch => origToDisplay[ch] || ch).sort().join('');
      } else {
        q._displayCorrectAnswer = origToDisplay[q.answer] || q.answer;
      }
    } else {
      q._displayCorrectAnswer = origToDisplay[q.answer] || q.answer;
    }
    q._prepared = true;
  }


  // 将公式速查卡中的纯文本上下标（如 2^r, t_c, T_E, L_min, R_串, T_总）排版为清晰 HTML 上下标
  function formatFormulaHtml(expr) {
    if (!expr) return '';
    let safe = String(expr)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    // 上标：2^r, 2^h, 2^(n-1), 10^8
    safe = safe.replace(/([0-9A-Za-z\)])\^(?:\(([^()]+)\)|(-?[0-9]+|[A-Za-z]))/g, (_, b, g1, g2) => `${b}<sup>${g1 || g2}</sup>`);
    // 下标：t_c, t_m, T_E, L_min, T_rot, R_串, R_并, t_发送, t_传播, T_总
    safe = safe.replace(/([A-Za-z])_([A-Za-z0-9\u4e00-\u9fa5]{1,3})/g, '$1<sub>$2</sub>');
    return safe;
  }

  global.RKQuiz.utils = {
    difficultyLabel,
    difficultyBadgeClass,
    isChineseEssayBlank,
    getSubIndexFromBlankKey,
    gradeEssayLocallyFallback,
    isLocalBlankMatch,
    getCleanOptionText,
    cleanExplanation,
    prepareQuestionOptions,
    formatFormulaHtml
  };
})(window);
