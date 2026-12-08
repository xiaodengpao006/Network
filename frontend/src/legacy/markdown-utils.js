/* 峰的练习系统 - Markdown / KaTeX 安全渲染与题干格式化模块 */
(function (global) {
  global.RKQuiz = global.RKQuiz || {};

  global.RKQuiz.createMarkdownUtils = function createMarkdownUtils(deps) {
    const stripUiEmoji = (deps && typeof deps.stripUiEmoji === 'function')
      ? deps.stripUiEmoji
      : (s) => String(s || '');
    const onNeedKatex = (deps && typeof deps.onNeedKatex === 'function') ? deps.onNeedKatex : null;
    const getKatexReadyTick = (deps && typeof deps.getKatexReadyTick === 'function') ? deps.getKatexReadyTick : null;

    const renderMarkdownCache = new Map();
    const renderStemCache = new Map();
    const formatOptionCache = new Map();

    function renderMarkdown(md, opts) {
      if (!md) return '';
      if (getKatexReadyTick) getKatexReadyTick();
      // opts.breaks：题干/解析里的单个换行（配置清单、A错/B错分行）必须保留为 <br>，否则会挤成一行
      const keepBreaks = !!(opts && opts.breaks);
      const hasKatex = typeof window !== 'undefined' && typeof window.katex !== 'undefined' && typeof window.katex.renderToString === 'function';
      const rawStr = String(md);
      if (!hasKatex && onNeedKatex && rawStr.indexOf('$') !== -1) {
        onNeedKatex();
      }
      const cacheKey = (hasKatex ? 'k1:' : 'k0:') + (keepBreaks ? 'b:' : 'n:') + rawStr;
      if (renderMarkdownCache.has(cacheKey)) {
        const hit = renderMarkdownCache.get(cacheKey);
        renderMarkdownCache.delete(cacheKey);
        renderMarkdownCache.set(cacheKey, hit);
        return hit;
      }

      const mathTokens = [];
      const codeTokens = [];

      let text = rawStr;
      // 清洗 Markdown 标题行中的原生 Emoji，与侧边大纲 TOC 文本保持一致
      text = text.replace(/^(#{1,6}\s+)(.*)$/gm, (_, hashes, title) => hashes + stripUiEmoji(title));

      // 步骤 1：保护代码块，避免代码段内部的符号与变量名触发公式提取（Token 不含下划线，防止被下标正则破坏）
      text = text.replace(/(```[\s\S]*?```)/g, (match) => {
        const token = `%%CODEBLOCK${codeTokens.length}%%`;
        codeTokens.push(match);
        return token;
      });
      text = text.replace(/(`[^`\n]+?`)/g, (match) => {
        const token = `%%CODEBLOCK${codeTokens.length}%%`;
        codeTokens.push(match);
        return token;
      });

      // 步骤 2：在 Markdown 运行前，优先由本地 KaTeX 解析 LaTeX 公式，存入 token 隔离池
      if (hasKatex) {
        text = text.replace(/\$\$([\s\S]*?)\$\$/g, (match, formula) => {
          const trimmed = formula.trim();
          let rendered = '';
          try {
            rendered = window.katex.renderToString(trimmed, {
              displayMode: true,
              throwOnError: false
            });
          } catch (e) {
            console.warn('KaTeX display formula render error:', e);
            rendered = `<div class="katex-error text-red-500 font-mono text-xs my-2">${trimmed}</div>`;
          }
          const token = `%%MATHBLOCK${mathTokens.length}%%`;
          mathTokens.push(rendered);
          return '\n\n' + token + '\n\n';
        });

        text = text.replace(/(?<!\\)\$(?!\s*$)([^\$\n]+?)(?<!\\)\$/g, (match, formula) => {
          const trimmed = formula.trim();
          if (!trimmed) return match;
          let rendered = '';
          try {
            rendered = window.katex.renderToString(trimmed, {
              displayMode: false,
              throwOnError: false
            });
          } catch (e) {
            console.warn('KaTeX inline formula render error:', e);
            rendered = `<span class="katex-error text-red-500 font-mono text-xs">${trimmed}</span>`;
          }
          const token = `%%MATHINLINE${mathTokens.length}%%`;
          mathTokens.push(rendered);
          return token;
        });
      }

      // 步骤 2.5：转义“不是合法 HTML 标签”的尖括号文本（如华为提示符 <R1>、<Huawei>，或 XSS 示例 <script>）
      const SAFE_TAGS = new Set(['br','sub','sup','strong','em','b','i','u','p','span','div','code','pre','ul','ol','li','table','thead','tbody','tr','td','th','h1','h2','h3','h4','h5','h6','hr','img','a','blockquote','small','mark','kbd','details','summary']);
      text = text.replace(/<(\/?)([A-Za-z][A-Za-z0-9-]*)/g, (m, slash, name) => (SAFE_TAGS.has(name.toLowerCase()) ? m : '&lt;' + slash + name));

      // 步骤 3：在恢复代码块之前处理波浪号 ~、算术乘号 *、下标 _ 与上标 ^
      text = text.replace(/(?<!~)~(?!~)/g, '&#126;');
      text = text.replace(/([\dA-Za-z\)\]])\s*(?<!\*)\*(?!\*)\s*([\dA-Za-z\(\[])/g, '$1 × $2');
      text = text.replace(/([A-Za-z0-9])_([0-9]+|[a-z]{1,3})\b/g, '$1<sub>$2</sub>');
      text = text.replace(/([A-Za-z0-9])_([A-Za-z0-9])/g, '$1&#95;$2');
      text = text.replace(/([0-9A-Za-z\)])\^(?:\(([^()\n]+)\)|(-?[0-9]+|[A-Za-z]))/g, (_, base, g1, g2) => `${base}<sup>${g1 || g2}</sup>`);

      // 步骤 3.5：恢复原始代码块
      for (let i = 0; i < codeTokens.length; i++) {
        text = text.replace(`%%CODEBLOCK${i}%%`, () => codeTokens[i]);
      }

      // 步骤 4：交给 marked.parse() 处理 Markdown 基础结构
      let html = '';
      if (typeof window !== 'undefined' && window.marked && typeof window.marked.parse === 'function') {
        html = keepBreaks ? window.marked.parse(text, { breaks: true }) : window.marked.parse(text);
      } else {
        html = text.replace(/\n/g, '<br>');
      }

      // 兜底修复：CommonMark 在中文标点紧贴 ** 时可能未解析加粗（跳过 <pre>/<code>）
      html = html.replace(/(<pre[\s\S]*?<\/pre>|<code[\s\S]*?<\/code>)|\*\*([^*\n<>]+?)\*\*/g, (m, codeTag, boldTxt) => {
        if (codeTag) return codeTag;
        return `<strong>${boldTxt}</strong>`;
      });

      // 步骤 4.5：清理潜在危险 HTML 标签、内联事件属性与伪协议
      if (typeof DOMParser !== 'undefined') {
        try {
          const doc = new DOMParser().parseFromString(html, 'text/html');
          doc.querySelectorAll('script, iframe, object, embed, applet, base, meta, link, style, form').forEach(el => el.remove());
          doc.body.querySelectorAll('*').forEach(el => {
            for (const attr of Array.from(el.attributes)) {
              const name = attr.name.toLowerCase();
              const val = String(attr.value || '').trim();
              if (name.startsWith('on') || name === 'srcdoc') {
                el.removeAttribute(attr.name);
              } else if ((name === 'href' || name === 'src' || name === 'xlink:href' || name === 'formaction') &&
                /^(?:javascript|vbscript|data\s*:\s*text\/html)\s*:/i.test(val.replace(/[\u0000-\u0020]+/g, ''))) {
                el.removeAttribute(attr.name);
              }
            }
          });
          html = doc.body.innerHTML;
        } catch (e) {}
      }

      // 步骤 5：将隔离池中已渲染完的 KaTeX HTML 节点无损注入
      for (let i = 0; i < mathTokens.length; i++) {
        const blockWrap = new RegExp(`<p>\\s*%%MATHBLOCK${i}%%\\s*<\\/p>`, 'g');
        html = html.replace(blockWrap, () => mathTokens[i]);
        html = html.replace(new RegExp(`%%MATHBLOCK${i}%%`, 'g'), () => mathTokens[i]);
        html = html.replace(new RegExp(`%%MATHINLINE${i}%%`, 'g'), () => mathTokens[i]);
      }

      // 步骤 6：为所有 Markdown 表格包裹横向滚动容器
      html = html.replace(/<table([\s\S]*?)<\/table>/g, '<div class="kb-table-wrap"><table$1</table></div>');

      // 步骤 6.5：全站 <pre><code> 华为/网络 CLI 护眼分层高亮（弱化 [Huawei...] 提示符，柔和区分关键字与 IP）
      html = html.replace(/<pre([^>]*)><code([^>]*)>([\s\S]*?)<\/code><\/pre>/g, (full, preAttr, codeAttr, inner) => {
        if (!/(?:\[Huawei|&lt;Huawei|\[(?:R\d|SW|Core|AR|USG|AC)|&lt;(?:R\d|SW|Core|AR|USG|AC)|\b(?:system-view|interface|vlan|ospf|bgp|acl|ip\s+pool|ip\s+route|nat\s+outbound|vrrp|stp\s+mode|dhcp\s+enable|firewall\s+zone|security-policy|display)\b)/i.test(inner)) {
          return full;
        }
        const styled = inner.split('\n').map((line) => {
          if (/^\s*#/.test(line)) return `<span class="cli-cmt">${line}</span>`;
          let prefix = '';
          let body = line;
          const pm = line.match(/^(\s*(?:\[[^\]\n]{1,48}\]|&lt;[^&\n]{1,48}&gt;)\s*)(.*)$/);
          if (pm) {
            prefix = `<span class="cli-prompt">${pm[1]}</span>`;
            body = pm[2];
          }
          // 单遍词法高亮：避免先插入 <span class="cli-ip"> 后被 \bip\b 二次匹配破坏 HTML 标签
          const tokenRe = /(\b\d{1,3}(?:\.\d{1,3}){3}(?:\/\d{1,2})?\b)|(\b(?:permit|deny|enable|disable|primary|secondary|direct-forward|tunnel-forward|lacp-static|isakmp|cipher|aes-128|aes|wpa2|psk|ssh|aaa|nssa|stub)\b)|(\b(?:system-view|interface|vlan|batch|port|link-type|access|trunk|hybrid|default|allow-pass|ip|address|pool|mask|gateway-list|dns-list|excluded-ip-address|dot1q|termination|vid|arp|broadcast|ospf|router-id|area|network|abr-summary|import-route|acl|rule|source|destination|nat|outbound|server|route-static|preference|eth-trunk|mode|stp|instance|root|vrrp|vrid|virtual-ip|priority|track|reduced|firewall|zone|trust|untrust|dmz|local|security-policy|source-zone|destination-zone|action|capwap|wlan|security-profile|ssid-profile|vap-profile|service-vlan|stelnet|local-user|service-type|user-interface|vty|authentication-mode|protocol|inbound|ipsec|proposal|esp|ike|peer|remote-address|policy|display|undo|quit|return|dhcp|select|relay|server-ip)\b)/gi;
          body = body.replace(tokenRe, (m, ipTok, actTok, kwTok) => {
            if (ipTok) return `<span class="cli-ip">${ipTok}</span>`;
            if (actTok) return `<span class="cli-act">${actTok}</span>`;
            if (kwTok) return `<span class="cli-kw">${kwTok}</span>`;
            return m;
          });
          return prefix + body;
        }).join('\n');
        return `<pre${preAttr}><code${codeAttr}>${styled}</code></pre>`;
      });

      if (renderMarkdownCache.size >= 400) {
        const firstKey = renderMarkdownCache.keys().next().value;
        renderMarkdownCache.delete(firstKey);
      }
      renderMarkdownCache.set(cacheKey, html);
      return html;
    }

    // 题干/解析专用：保留单个换行（带轻量缓存避免倒计时/输入重绘重复正则切分）
    function renderStemMarkdown(md) {
      if (!md) return '';
      if (getKatexReadyTick) getKatexReadyTick();
      const hasKatex = typeof window !== 'undefined' && typeof window.katex !== 'undefined' && typeof window.katex.renderToString === 'function';
      const rawStr = String(md);
      const skey = (hasKatex ? 'k1:' : 'k0:') + rawStr;
      if (renderStemCache.has(skey)) {
        return renderStemCache.get(skey);
      }
      const unified = rawStr
        .split(/(```[\s\S]*?```|`[^`\n]*`)/g)
        .map((seg, i) => (i % 2 === 1 ? seg : seg.replace(/（\s*）/g, '（ ）').replace(/\(\s+\)/g, '（ ）')))
        .join('');
      const out = renderMarkdown(unified, { breaks: true });
      if (renderStemCache.size >= 300) {
        renderStemCache.delete(renderStemCache.keys().next().value);
      }
      renderStemCache.set(skey, out);
      return out;
    }

    // 选项文本：只做 HTML 转义与指数上标，不做下划线下标，避免误伤 Local_Pref 之类的标识符
    function formatOptionHtml(text) {
      if (text === null || text === undefined) return '';
      const rawStr = String(text);
      if (formatOptionCache.has(rawStr)) return formatOptionCache.get(rawStr);
      const safe = rawStr.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const out = safe.replace(/([0-9A-Za-z\)])\^(?:\(([^()\n]+)\)|(-?[0-9]+|[A-Za-z]))/g, (_, b, g1, g2) => `${b}<sup>${g1 || g2}</sup>`);
      if (formatOptionCache.size >= 400) {
        formatOptionCache.delete(formatOptionCache.keys().next().value);
      }
      formatOptionCache.set(rawStr, out);
      return out;
    }

    return {
      renderMarkdown,
      renderStemMarkdown,
      formatOptionHtml
    };
  };
})(window);
