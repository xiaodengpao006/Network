#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const legacyDir = path.join(rootDir, 'frontend', 'src', 'legacy');
const distDir = path.join(rootDir, 'web', 'dist');

let failures = 0;
function fail(msg) {
  console.error('[FAIL]', msg);
  failures++;
}
function ok(msg) {
  console.log('[OK]', msg);
}

// 1. Syntax check all legacy JS modules
const jsFiles = fs.readdirSync(legacyDir).filter((f) => f.endsWith('.js'));
for (const f of jsFiles) {
  const full = path.join(legacyDir, f);
  try {
    execFileSync(process.execPath, ['--check', full], { stdio: 'pipe' });
  } catch (err) {
    fail(`Syntax error in ${f}: ${err.stderr ? err.stderr.toString() : err.message}`);
  }
}
ok(`Syntax check passed for ${jsFiles.length} legacy JS modules`);

const appJs = fs.readFileSync(path.join(legacyDir, 'app.js'), 'utf8');
const appTemplate = fs.readFileSync(path.join(legacyDir, 'app-template.html'), 'utf8');
const feIndex = fs.readFileSync(path.join(rootDir, 'frontend', 'index.html'), 'utf8');
const fePkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'frontend', 'package.json'), 'utf8'));
const versionGo = fs.readFileSync(path.join(rootDir, 'internal', 'version', 'version.go'), 'utf8');

// 2. Check factory destructuring vs module exports
function checkFactoryContract(moduleFile, factoryName) {
  const modSrc = fs.readFileSync(path.join(legacyDir, moduleFile), 'utf8');
  const marker = `= window.RKQuiz.${factoryName}(`;
  const mIdx = appJs.indexOf(marker);
  if (mIdx < 0) {
    fail(`Could not find destructuring of window.RKQuiz.${factoryName} in app.js`);
    return;
  }
  const declIdx = appJs.lastIndexOf('const {', mIdx);
  const closeIdx = appJs.lastIndexOf('}', mIdx);
  if (declIdx < 0 || closeIdx < declIdx) {
    fail(`Could not parse destructuring block for window.RKQuiz.${factoryName} in app.js`);
    return;
  }
  const destructured = appJs
    .slice(declIdx + 7, closeIdx)
    .replace(/\/\/.*$/gm, '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const retIdx = modSrc.lastIndexOf('\n    return {');
  const retEnd = modSrc.indexOf('\n    };', retIdx);
  if (retIdx < 0 || retEnd < 0) {
    fail(`Could not find top-level return { ... } in ${moduleFile}`);
    return;
  }
  const retBody = modSrc.slice(retIdx + 13, retEnd).replace(/\/\/.*$/gm, '');
  const exportedKeys = new Set();
  for (const part of retBody.split(',')) {
    const clean = part.trim();
    if (!clean) continue;
    const colonIdx = clean.indexOf(':');
    if (colonIdx > 0) {
      exportedKeys.add(clean.slice(0, colonIdx).trim());
    } else if (/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(clean)) {
      exportedKeys.add(clean);
    }
  }

  for (const k of destructured) {
    if (!exportedKeys.has(k)) {
      fail(`${factoryName}: app.js destructures "${k}" which is NOT exported by ${moduleFile}`);
    }
  }
}

checkFactoryContract('kv-sync.js', 'createKvSync');
checkFactoryContract('markdown-utils.js', 'createMarkdownUtils');
checkFactoryContract('exam-engine.js', 'createExamEngine');
checkFactoryContract('vrp-engine.js', 'createVrpLabEngine');
ok('Factory export <-> app.js destructuring contracts verified');

// 3. Check setup() return keys are all declared in app.js
const setupRetIdx = appJs.lastIndexOf('    return {');
const setupRetEnd = appJs.indexOf('    };', setupRetIdx);
if (setupRetIdx < 0 || setupRetEnd < 0) {
  fail('Could not find setup() return { ... } in app.js');
} else {
  const retBody = appJs.slice(setupRetIdx + 12, setupRetEnd).replace(/\/\/.*$/gm, '');
  const tokens = retBody.split(/[\s,]+/).map((s) => s.trim()).filter(Boolean);
  for (const tok of tokens) {
    if (tok.endsWith(':')) continue;
    const declRe = new RegExp(`\\b(const|let|var|function)\\s+${tok}\\b|[\\{,]\\s*${tok}\\b`);
    if (!declRe.test(appJs.slice(0, setupRetIdx))) {
      fail(`app.js setup() returns "${tok}" which was not found as a declaration in app.js`);
    }
  }
  ok(`app.js setup() return bindings verified (${tokens.length} symbols)`);
}

// 4. Check for unguarded .split( on potentially undefined template properties
const unsafeSplits = [/activeLab\.title\.split\(/, /\blab\.title\.split\(/, /\bquizSubnetIP\.split\(/];
for (const re of unsafeSplits) {
  if (re.test(appTemplate)) {
    fail(`Found unguarded .split() matching ${re} in app-template.html`);
  }
}
ok('Template .split() null-guards verified');

// 5. Check version consistency across version.go, frontend/package.json, and frontend/index.html
const verMatch = versionGo.match(/Version\s*=\s*"([^"]+)"/);
if (!verMatch) {
  fail('Could not parse Version from internal/version/version.go');
} else {
  const ver = verMatch[1];
  if (fePkg.version !== ver) {
    fail(`frontend/package.json version (${fePkg.version}) != version.go (${ver})`);
  }
  if (!feIndex.includes(`v${ver}`)) {
    fail(`frontend/index.html title does not match version v${ver}`);
  }
  ok(`Version v${ver} is synchronized across version.go, package.json, and frontend/index.html`);
}

// 6. Verify web/dist output exists & contains no redundant .ttf / .woff fonts
const distAssets = path.join(distDir, 'assets');
if (!fs.existsSync(distAssets) || !fs.existsSync(path.join(distDir, 'sw.js'))) {
  fail('web/dist/assets or web/dist/sw.js is missing — run frontend build first');
} else {
  const legacyFonts = fs.readdirSync(distAssets).filter((f) => /\.(?:ttf|woff)$/i.test(f));
  if (legacyFonts.length > 0) {
    fail(`Found ${legacyFonts.length} redundant .woff/.ttf fonts in web/dist/assets: ${legacyFonts.slice(0, 5).join(', ')}`);
  } else {
    ok('web/dist/assets contains zero redundant .woff/.ttf fonts (woff2-only)');
  }
}

if (failures > 0) {
  console.error(`\nFrontend verification failed with ${failures} error(s).`);
  process.exit(1);
}
console.log('\nAll frontend verification checks passed!');
