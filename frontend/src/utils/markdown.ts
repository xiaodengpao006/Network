import katex from 'katex';
import { marked } from 'marked';

const markdownCache = new Map<string, string>();

const SAFE_TAGS = new Set([
  'br', 'sub', 'sup', 'strong', 'em', 'b', 'i', 'u', 'p', 'span', 'div',
  'code', 'pre', 'ul', 'ol', 'li', 'table', 'thead', 'tbody', 'tr', 'td',
  'th', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'hr', 'img', 'a', 'blockquote',
  'small', 'mark', 'kbd', 'details', 'summary',
]);

const CLI_DETECT_RE =
  /(?:\[Huawei|&lt;Huawei|\[(?:R\d|SW|Core|AR|USG|AC)|&lt;(?:R\d|SW|Core|AR|USG|AC)|\b(?:system-view|interface|vlan|ospf|bgp|acl|ip\s+pool|ip\s+route|nat\s+outbound|vrrp|stp\s+mode|dhcp\s+enable|firewall\s+zone|security-policy|display)\b)/i;

const CLI_ACT_RE =
  /\b(permit|deny|enable|disable|primary|secondary|direct-forward|tunnel-forward|lacp-static|isakmp|cipher|aes-128|aes|wpa2|psk|ssh|aaa|nssa|stub)\b/gi;

const CLI_KW_RE =
  /\b(system-view|interface|vlan|batch|port|link-type|access|trunk|hybrid|default|allow-pass|ip|address|pool|mask|gateway-list|dns-list|excluded-ip-address|dot1q|termination|vid|arp|broadcast|ospf|router-id|area|network|abr-summary|import-route|acl|rule|source|destination|nat|outbound|server|route-static|preference|eth-trunk|mode|stp|instance|root|vrrp|vrid|virtual-ip|priority|track|reduced|firewall|zone|trust|untrust|dmz|local|security-policy|source-zone|destination-zone|action|capwap|wlan|security-profile|ssid-profile|vap-profile|service-vlan|stelnet|local-user|service-type|user-interface|vty|authentication-mode|protocol|inbound|ipsec|proposal|esp|ike|peer|remote-address|policy|display|undo|quit|return|dhcp|select|relay|server-ip)\b/gi;

export function highlightHuaweiCliLines(escapedCode: string): string {
  return escapedCode
    .split('\n')
    .map((line) => {
      if (/^\s*#/.test(line)) return `<span class="cli-cmt">${line}</span>`;
      let l = line;
      l = l.replace(
        /^(\s*(?:\[[^\]\n]{1,48}\]|&lt;[^&\n]{1,48}&gt;))(\s*)/,
        '<span class="cli-prompt">$1</span>$2'
      );
      l = l.replace(/\b(\d{1,3}(?:\.\d{1,3}){3}(?:\/\d{1,2})?)\b/g, '<span class="cli-ip">$1</span>');
      l = l.replace(CLI_ACT_RE, '<span class="cli-act">$1</span>');
      l = l.replace(CLI_KW_RE, '<span class="cli-kw">$1</span>');
      return l;
    })
    .join('\n');
}

export function renderMarkdown(md: string, opts?: { breaks?: boolean }): string {
  if (!md) return '';
  const keepBreaks = Boolean(opts?.breaks);
  const cacheKey = `${keepBreaks ? 'b:' : 'n:'}${md}`;
  const cached = markdownCache.get(cacheKey);
  if (cached !== undefined) {
    markdownCache.delete(cacheKey);
    markdownCache.set(cacheKey, cached);
    return cached;
  }

  const mathTokens: string[] = [];
  const codeTokens: string[] = [];
  let text = String(md);

  // 1. 保护代码块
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

  // 2. KaTeX 公式优先提取渲染
  text = text.replace(/\$\$([\s\S]*?)\$\$/g, (_m, formula: string) => {
    const rendered = katex.renderToString(formula.trim(), { displayMode: true, throwOnError: false });
    const token = `%%MATHBLOCK${mathTokens.length}%%`;
    mathTokens.push(rendered);
    return `\n\n${token}\n\n`;
  });
  text = text.replace(/(?<!\\)\$(?!\s*$)([^$\n]+?)(?<!\\)\$/g, (m, formula: string) => {
    const trimmed = formula.trim();
    if (!trimmed) return m;
    const rendered = katex.renderToString(trimmed, { displayMode: false, throwOnError: false });
    const token = `%%MATHINLINE${mathTokens.length}%%`;
    mathTokens.push(rendered);
    return token;
  });

  // 3. 转义非白名单尖括号（保护华为 <Huawei> 提示符）
  text = text.replace(/<(\/?)([A-Za-z][A-Za-z0-9-]*)/g, (m, slash: string, name: string) =>
    SAFE_TAGS.has(name.toLowerCase()) ? m : `&lt;${slash}${name}`
  );

  // 4. 恢复代码块并执行 Markdown 解析
  for (let i = 0; i < codeTokens.length; i++) {
    text = text.replace(`%%CODEBLOCK${i}%%`, () => codeTokens[i]);
  }
  let html = marked.parse(text, { breaks: keepBreaks, async: false }) as string;

  // 5. XSS 基础清洗
  if (typeof DOMParser !== 'undefined') {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll('script, iframe, object, embed, applet, base, meta, link, style, form').forEach((el) =>
      el.remove()
    );
    doc.body.querySelectorAll('*').forEach((el) => {
      for (const attr of Array.from(el.attributes)) {
        const name = attr.name.toLowerCase();
        const val = attr.value.trim();
        if (name.startsWith('on') || name === 'srcdoc') {
          el.removeAttribute(attr.name);
        } else if (
          (name === 'href' || name === 'src' || name === 'xlink:href' || name === 'formaction') &&
          /^(?:javascript|vbscript|data\s*:\s*text\/html)\s*:/i.test(val.replace(/[\u0000-\u0020]+/g, ''))
        ) {
          el.removeAttribute(attr.name);
        }
      }
    });
    html = doc.body.innerHTML;
  }

  // 6. 回填 KaTeX 渲染结果
  for (let i = 0; i < mathTokens.length; i++) {
    html = html.replace(new RegExp(`<p>\\s*%%MATHBLOCK${i}%%\\s*</p>`, 'g'), () => mathTokens[i]);
    html = html.replace(new RegExp(`%%MATHBLOCK${i}%%`, 'g'), () => mathTokens[i]);
    html = html.replace(new RegExp(`%%MATHINLINE${i}%%`, 'g'), () => mathTokens[i]);
  }

  // 7. 表格滚动包裹 + 华为 CLI 护眼分层高亮
  html = html.replace(/<table([\s\S]*?)<\/table>/g, '<div class="kb-table-wrap"><table$1</table></div>');
  html = html.replace(
    /<pre([^>]*)><code([^>]*)>([\s\S]*?)<\/code><\/pre>/g,
    (full, preAttr: string, codeAttr: string, inner: string) => {
      if (!CLI_DETECT_RE.test(inner)) return full;
      return `<pre${preAttr}><code${codeAttr}>${highlightHuaweiCliLines(inner)}</code></pre>`;
    }
  );

  if (markdownCache.size >= 400) {
    const firstKey = markdownCache.keys().next().value;
    if (firstKey !== undefined) markdownCache.delete(firstKey);
  }
  markdownCache.set(cacheKey, html);
  return html;
}
