#!/usr/bin/env node
/**
 * 零 Node 构建依赖的 Tailwind CSS 静态提取生成器：
 * 直接复用仓库内 web/static/vendor/tailwind.js + web/static/app/tailwind-init.js，
 * 扫描全部 HTML/JS/CSS 模板用到的原子类名，离线编译为精简静态样式表 web/static/app/tailwind-built.css，
 * 使浏览器无需在首屏下载与执行 407KB 运行时 JIT 引擎及 DOM MutationObserver。
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const rootDir = path.resolve(__dirname, '..');
const inputs = [
  'web/index.html',
  'web/static/app/app.js',
  'web/static/app/components.js',
  'web/static/app/quiz-case-utils.js',
  'web/static/app/markdown-utils.js',
  'web/static/app/kv-sync.js',
  'web/static/app/exam-engine.js',
  'web/static/app/vrp-engine.js',
  'web/static/app/lucide-icons.js',
  'web/static/app/data-presets.js',
  'web/static/app/styles.css'
];

const singleWordAllowlist = new Set([
  'hidden', 'block', 'inline', 'flex', 'grid', 'table', 'contents', 'visible',
  'invisible', 'collapse', 'static', 'fixed', 'absolute', 'relative', 'sticky',
  'truncate', 'antialiased', 'italic', 'underline', 'uppercase', 'lowercase',
  'capitalize', 'border', 'rounded', 'shadow', 'ring', 'blur', 'transition',
  'transform', 'grow', 'shrink', 'isolate', 'container', 'group', 'peer',
  'prose', 'dark', 'invert', 'filter', 'resize', 'outline'
]);

const candidateTokens = new Set([
  'dark', 'rk-sepia', 'rk-reduce-motion', 'rk-allow-resize',
  'rk-scale-sm', 'rk-scale-base', 'rk-scale-lg',
  'prose', 'prose-invert', 'dark:prose-invert'
]);

function addToken(tok) {
  if (!tok) return;
  // 去掉末尾误粘连的标点（常见于 JS 表达式分隔），保留合法任意值后缀 ] / )
  const cleaned = tok.trim().replace(/^[,;{(]+|[,;{}]+$/g, '');
  if (!cleaned || cleaned.length > 96) return;
  if (!/^[!@a-zA-Z0-9_:\-\/\[\]\.#%,\(\)\+]+$/.test(cleaned)) return;
  if (
    cleaned.includes('-') ||
    cleaned.includes(':') ||
    cleaned.includes('/') ||
    cleaned.includes('[') ||
    cleaned.startsWith('!') ||
    singleWordAllowlist.has(cleaned)
  ) {
    candidateTokens.add(cleaned);
  }
}

function splitTokensOutsideBrackets(str) {
  const parts = [];
  let cur = '';
  let bracketDepth = 0;
  let parenDepth = 0;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (ch === '[') bracketDepth++;
    else if (ch === ']' && bracketDepth > 0) bracketDepth--;
    else if (ch === '(') parenDepth++;
    else if (ch === ')' && parenDepth > 0) parenDepth--;

    const isSep = /\s/.test(ch) || (ch === ',' && bracketDepth === 0 && parenDepth === 0);
    if (isSep) {
      if (cur) {
        parts.push(cur);
        cur = '';
      }
    } else {
      cur += ch;
    }
  }
  if (cur) parts.push(cur);
  return parts;
}

for (const rel of inputs) {
  const full = path.join(rootDir, rel);
  if (!fs.existsSync(full)) continue;
  const text = fs.readFileSync(full, 'utf8');

  const isHTML = rel.endsWith('.html');
  // 1. HTML 原生 class="..." 及样式属性 prop（如 max-width="max-w-sm"）：严格按空白切分，完整保留 arbitrary values 如 bottom-[calc(4.5rem+env(safe-area-inset-bottom,0px))]
  const reClassAttr = /\b(?:class|max-width)\s*=\s*"([^"]+)"/g;
  let m;
  while ((m = reClassAttr.exec(text)) !== null) {
    for (const part of m[1].split(/\s+/)) addToken(part);
  }

  // 2. 单引号、反引号（以及 JS 中的双引号）字面量中的工具类（仅在 [] 和 () 外按空白与逗号切分，避免破坏 env(...,0px)）
  const reQuoted = isHTML
    ? /(['`])((?:\\.|(?!\1)[^\\\r\n]){1,1000})\1/g
    : /(['"`])((?:\\.|(?!\1)[^\\\r\n]){1,1000})\1/g;
  while ((m = reQuoted.exec(text)) !== null) {
    const inner = m[2].replace(/\$\{[^}]*\}/g, ' ');
    for (const part of splitTokensOutsideBrackets(inner)) addToken(part);
  }
}

let capturedCSS = '';
const styleEl = {
  isConnected: true,
  set textContent(v) { capturedCSS = String(v || ''); },
  get textContent() { return capturedCSS; }
};

const sandbox = {
  console: { warn: () => {}, log: () => {}, error: console.error },
  MutationObserver: class { observe() {} },
  document: {
    documentElement: {},
    body: {},
    head: {
      append(el) {
        if (el && el.textContent) capturedCSS = el.textContent;
      }
    },
    querySelectorAll(sel) {
      if (sel === '[class]') return [{ classList: Array.from(candidateTokens) }];
      return [];
    },
    createElement() { return styleEl; }
  }
};
sandbox.window = sandbox;
sandbox.self = sandbox;
sandbox.globalThis = sandbox;

vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(rootDir, 'web/static/vendor/tailwind.js'), 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(path.join(rootDir, 'web/static/app/tailwind-init.js'), 'utf8'), sandbox);

setTimeout(() => {
  if (!capturedCSS || capturedCSS.length < 10000) {
    console.error('Failed to compile Tailwind CSS cleanly, length =', capturedCSS.length);
    process.exit(1);
  }
  const header = '/* Auto-generated static Tailwind v3 CSS bundle via scripts/build_tailwind.js */\n';
  const outPath = path.join(rootDir, 'web/static/app/tailwind-built.css');
  fs.writeFileSync(outPath, header + capturedCSS, 'utf8');
  console.log(`Built ${outPath}: ${candidateTokens.size} tokens -> ${(header.length + capturedCSS.length)} bytes`);
  for (const check of ['\\!bg-emerald-500', 'lg\\:col-span-7', 'dark\\:bg-slate-800', 'max-h-\\[80dvh\\]', 'print\\:block', 'w-\\[calc\\(100vw-2rem\\)\\]']) {
    if (!capturedCSS.includes(check)) {
      console.error('WARNING: missing expected Tailwind class in bundle:', check);
      process.exitCode = 1;
    }
  }
}, 250);
