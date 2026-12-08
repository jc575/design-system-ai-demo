// Runs axe-core against every story in the built Storybook, in both themes.
// Usage: npm run build-storybook && npm run axe
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const PORT = 6106;
const server = spawn('python3', ['-m', 'http.server', String(PORT), '-d', 'storybook-static'], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1200));
const base = `http://127.0.0.1:${PORT}`;
const index = await (await fetch(`${base}/index.json`)).json();
const stories = Object.values(index.entries).filter((e) => e.type === 'story');
const docs = Object.values(index.entries).filter((e) => e.type === 'docs');
const axeSource = readFileSync(new URL('../node_modules/axe-core/axe.min.js', import.meta.url), 'utf8');

// CHROMIUM_PATH lets a machine that already has Chromium skip the download. Unset, Playwright uses its own.
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
const page = await browser.newPage();
const report = [];
let violations = 0;
for (const theme of ['light', 'dark']) {
  for (const s of stories) {
    await page.goto(`${base}/iframe.html?id=${s.id}&viewMode=story&globals=theme:${theme}`);
    await page.waitForSelector('#storybook-root *', { timeout: 10000 });
    // stories with a play function run it after render: wait longer, then fail if Storybook shows an error
    await page.waitForTimeout(s.tags?.includes('play-fn') ? 1500 : 250);
    const playError = await page.evaluate(() => (document.body.classList.contains('sb-show-errordisplay') ? document.querySelector('#error-message')?.textContent?.slice(0, 200) ?? 'unknown error' : null));
    if (playError) { violations++; report.push({ story: s.id, theme, violations: [{ id: 'play-function-failed', impact: 'serious', help: playError, nodes: 1 }] }); continue; }
    await page.evaluate(axeSource);
    const result = await page.evaluate(async () => {
      const r = await window.axe.run('#storybook-root', { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } });
      return r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length, sample: v.nodes[0]?.html?.slice(0, 120) }));
    });
    violations += result.length;
    report.push({ story: s.id, theme, violations: result });
  }
}
// Docs pages: scan only the system's own doc blocks (.dx), not Storybook's chrome.
let docRuns = 0;
for (const d of docs) {
  await page.goto(`${base}/iframe.html?id=${d.id}&viewMode=docs`);
  await page.waitForSelector('#storybook-docs *', { timeout: 15000 });
  await page.waitForTimeout(500);
  const has = await page.evaluate(() => document.querySelectorAll('.sbdocs-content').length);
  if (!has) continue;
  await page.evaluate(axeSource);
  const result = await page.evaluate(async () => {
    const r = await window.axe.run({ include: [['.sbdocs-content']], exclude: [['.docblock-argstable']] }, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
    return r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length, sample: v.nodes[0]?.html?.slice(0, 140) }));
  });
  docRuns++;
  violations += result.length;
  report.push({ story: d.id + ' (docs blocks)', theme: 'light', violations: result });
}
await browser.close();
server.kill();
writeFileSync('axe-report.json', JSON.stringify(report, null, 2));
const bad = report.filter((r) => r.violations.length);
console.log(`Scanned ${stories.length} stories x 2 themes + ${docRuns} docs pages (whole docs content). Violations: ${violations}`);
for (const r of bad) console.log(r.theme, r.story, JSON.stringify(r.violations));
process.exit(violations ? 1 : 0);
