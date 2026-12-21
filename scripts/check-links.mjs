// Link check. If a docs page names a place, the reader must be able to click it.
// Fails when a Storybook docs page (src/**/*.mdx):
//   1. names a repo file or folder in `code` without linking it (use <Repo path="..." />),
//   2. names another docs page by its title without linking it (use <Go to="Section/Page" />),
//   3. links to a docs page, repo file or anchor that does not exist.
// Run: npm run check:links   (add --list to print every finding, not only the count per file)
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';

const REPO = 'https://github.com/jc575/design-system-ai-demo';
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const docsId = (t) => `${t.toLowerCase().replace(/[^a-z0-9/]+/g, '-').replace(/\/+/g, '-').replace(/^-|-$/g, '')}--docs`;
const storyTitle = (dir) => { const f = readdirSync(dir).find((x) => x.endsWith('.stories.tsx')); return f ? readFileSync(join(dir, f), 'utf8').match(/title:\s*'([^']+)'/)?.[1] : null; };

const files = walk('src').filter((x) => x.endsWith('.mdx') && !x.startsWith('src/kits'));
const titles = new Map(); // title -> file
for (const f of files) {
  const s = readFileSync(f, 'utf8');
  const t = s.match(/<Meta title="([^"]+)"/)?.[1] ?? storyTitle(dirname(f));
  if (t) titles.set(t, f);
}
const ids = new Set([...titles.keys()].map(docsId));
for (const f of walk('src').filter((x) => x.endsWith('.stories.tsx'))) {
  const t = readFileSync(f, 'utf8').match(/title:\s*'([^']+)'/)?.[1];
  if (t) ids.add(docsId(t)), ids.add(docsId(t).replace('--docs', '')); // story ids start with the same slug
}

// A repo path is a real file or folder, or a placeholder path whose folder is real (docs/products/<name>.md).
const repoPath = (p) => {
  const clean = p.replace(/[#?].*$/, '').replace(/\/$/, '');
  if (!clean || clean.startsWith('-') || clean.includes(' ')) return null;
  if (existsSync(clean)) return clean;
  if (/<[^>]+>/.test(clean)) { const dir = clean.slice(0, clean.indexOf('<')).replace(/\/$/, ''); if (dir && existsSync(dir) && statSync(dir).isDirectory()) return dir; }
  return null;
};

// Remove what is not prose: fenced code, imports, Meta and PageNav, comments.
const prose = (s) => s
  .replace(/```[\s\S]*?```/g, (m) => m.replace(/[^\n]/g, ' '))
  .replace(/^(import|export) .*$/gm, (m) => ' '.repeat(m.length))
  .replace(/<(Meta|PageNav)[^>]*\/>/g, (m) => ' '.repeat(m.length))
  .replace(/\{\/\*[\s\S]*?\*\/\}/g, (m) => m.replace(/[^\n]/g, ' '));

// Blank out everything already inside a link, so it does not count as an unlinked mention.
const unlinked = (s) => s
  .replace(/\[(?:[^\[\]]|\[[^\]]*\])*\]\([^)]*\)/g, (m) => ' '.repeat(m.length))
  .replace(/<(Go|Repo|DocsLink|a)\b[\s\S]*?(<\/\1>|\/>)/g, (m) => m.replace(/[^\n]/g, ' '));

// Ways prose names a page. "Method, Decision log", "Semantic / Text" and "Method, then Decision log" name it with its
// section, so even one word pages count. A page name of two or more words counts on its own ("Decision log").
// Role names are words people use for people, not pages, so "Product owner" alone is not flagged.
const ROLES = new Set(['Product owner']);
const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const leafCount = new Map();
for (const t of titles.keys()) { const l = t.split('/').pop(); leafCount.set(l, (leafCount.get(l) ?? 0) + 1); }
const patterns = [];
for (const t of titles.keys()) {
  const seg = t.split('/'), leaf = seg.at(-1);
  for (const a of seg.slice(0, -1)) for (const join of [', ', ' / ', ', then ']) patterns.push({ t, re: esc(a + join + leaf) });
  if (leaf.split(' ').length >= 2 && !ROLES.has(leaf)) patterns.push({ t: leafCount.get(leaf) > 1 ? null : t, re: esc(leaf), leaf });
}

const lineOf = (s, i) => s.slice(0, i).split('\n').length;
const report = new Map();
const add = (f, line, msg) => { if (!report.has(f)) report.set(f, []); report.get(f).push(`${f}:${line} ${msg}`); };
// --fix rewrites the plain cases in markdown prose. Mentions inside JSX props or JS strings are left for a person.
const FIX = process.argv.includes('--fix');
const fixes = new Map();
const inProse = (raw, i) => { const ls = raw.lastIndexOf('\n', i - 1) + 1; return !/^\s*[\[{<'"]/.test(raw.slice(ls, i)); };
const fix = (f, raw, i, end, text) => { if (!inProse(raw, i)) return false; if (!fixes.has(f)) fixes.set(f, []); fixes.get(f).push({ i, end, text }); return true; };

for (const f of files) {
  const raw = readFileSync(f, 'utf8');
  const own = [...titles].find(([, file]) => file === f)?.[0];
  const p = prose(raw);
  const u = unlinked(p);

  // 1. `code` that names a repo path, not linked.
  for (const m of u.matchAll(/`([^`\n]+)`/g)) {
    const path = repoPath(m[1]);
    if (path && (m[1].includes('/') || /\.(md|mdx|json|mjs|ts|tsx|css|yml|yaml)$/.test(m[1])))
      if (!(FIX && fix(f, raw, m.index, m.index + m[0].length, `<Repo path="${m[1]}" />`))) add(f, lineOf(raw, m.index), `names \`${m[1]}\` without a link. Use <Repo path="${m[1]}" />`);
  }
  // Same inside JS strings handed to blocks (Steps items, Callout text): plain paths like docs/ai/catalog.md.
  for (const m of u.matchAll(/['"]([^'"\n]*?)['"]/g)) {
    for (const w of m[1].matchAll(/(?:^|\s)((?:docs|src|scripts|kit|mcp|figma-plugin|examples|\.github)\/[\w./<>-]+)/g)) {
      const word = w[1].replace(/[.,;:]$/, '');
      if (repoPath(word)) add(f, lineOf(raw, m.index), `names ${word} in text without a link`);
    }
  }
  // 2. Another page named in prose without a link. Headings and the page's own title are fine.
  const noHeads = u.replace(/^#{1,6} .*$/gm, (m) => ' '.repeat(m.length));
  const hits = [];
  for (const { t, re, leaf } of patterns) {
    if (t === own) continue;
    for (const m of noHeads.matchAll(new RegExp(`(?<![\\w/])${re}(?![\\w])`, 'g'))) hits.push({ t, i: m.index, end: m.index + m[0].length, text: m[0], leaf });
  }
  hits.sort((a, b) => (b.end - b.i) - (a.end - a.i));
  const taken = [];
  for (const h of hits) {
    if (taken.some((x) => h.i < x.end && h.end > x.i)) continue;
    taken.push(h);
    if (FIX && h.t && fix(f, raw, h.i, h.end, `<Go to="${h.t}">${h.text}</Go>`)) continue;
    add(f, lineOf(raw, h.i), h.t ? `names the page "${h.text}" without a link. Use <Go to="${h.t}">${h.text}</Go>` : `names "${h.text}", which more than one page is called, without a link. Say which and link it`);
  }

  // Markdown links do nothing inside JSX (a Steps item, a fragment). Use <Go>, <Repo> or <Ext> there.
  for (const m of p.matchAll(/^\s*\[['"][^\n]*?(\[[^\]\n]+\]\([^)\n]+\))/gm)) add(f, lineOf(raw, m.index), `has the Markdown link ${m[1]} inside JSX, where it shows as plain text. Use <Go>, <Repo> or <Ext>`);
  // A page attached to stories (<Meta of={S} />) only gets the address <title>--docs when its file name matches the
  // stories file. DataGrids.mdx next to DataGrid.stories.tsx became --datagrids, and every link to it broke.
  const of = raw.match(/import \* as \w+ from '\.\/([\w.-]+)\.stories'/);
  if (/<Meta of=/.test(raw) && of && f.split('/').pop() !== `${of[1]}.mdx`) add(f, 1, `is attached to ${of[1]}.stories but named ${f.split('/').pop()}. Rename it ${of[1]}.mdx so its address ends in --docs`);
  // A link component used without its import breaks the whole page at render time.
  for (const c of ['Go', 'Repo', 'Ext']) {
    if (new RegExp(`<${c}\\b`).test(p) && !new RegExp(`import \\{[^}]*\\b${c}\\b[^}]*\\} from '[^']*blocks'`).test(raw)) add(f, 1, `uses <${c}> but does not import it from blocks, so the page fails to render`);
  }
  // 3. Every link must land somewhere real.
  for (const m of p.matchAll(/\]\((\?path=\/(?:docs|story)\/([^)#\s]+))[^)]*\)|href=["'{`]+\?path=\/(?:docs|story)\/([^"'`}\s]+)/g)) {
    const id = (m[2] ?? m[3]).replace(/--docs$/, '') ;
    if (!ids.has(id + '--docs') && ![...ids].some((x) => (m[2] ?? m[3]).startsWith(x.replace('--docs', '') + '--')))
      add(f, lineOf(raw, m.index), `links to ?path=/docs/${m[2] ?? m[3]}, which is not a page`);
  }
  for (const m of p.matchAll(/<Go\s+to="([^"]+)"/g)) if (!titles.has(m[1])) add(f, lineOf(raw, m.index), `<Go to="${m[1]}"> is not a page title`);
  for (const m of p.matchAll(/<Repo\s+path="([^"]+)"/g)) if (!repoPath(m[1])) add(f, lineOf(raw, m.index), `<Repo path="${m[1]}"> does not exist in the repo`);
  for (const m of p.matchAll(new RegExp(`${REPO}/(?:blob|tree)/main/([^)\\s"'#]+)`, 'g'))) if (!repoPath(decodeURIComponent(m[1]))) add(f, lineOf(raw, m.index), `links to ${m[1]}, which is not in the repo`);
}

for (const [f, list] of fixes) {
  let out = readFileSync(f, 'utf8');
  for (const { i, end, text } of list.sort((a, b) => b.i - a.i)) out = out.slice(0, i) + text + out.slice(end);
  const rel = relative(dirname(f), 'src/docs/blocks').replace(/^(?!\.)/, './');
  if (!/import \{[^}]*\bGo\b[^}]*\} from '[^']*blocks'/.test(out)) out = out.replace(/^(import .*\n)/, `$1import { Go, Repo } from '${rel}';\n`);
  writeFileSync(f, out);
  console.log(`Fixed ${list.length} in ${f}`);
}
// The Markdown front doors people open on GitHub: README, the navigation guide and the kit README.
// Same rule: a repo path in `code` must be a link, and every relative link must point at a real file.
const FRONT_DOORS = ['README.md', 'docs/navigation.md', 'kit/README.md'];
for (const f of FRONT_DOORS.filter(existsSync)) {
  const raw = readFileSync(f, 'utf8');
  const p = raw.replace(/```[\s\S]*?```/g, (m) => m.replace(/[^\n]/g, ' '));
  const u = p.replace(/\[(?:[^\[\]]|\[[^\]]*\])*\]\([^)]*\)/g, (m) => ' '.repeat(m.length));
  const base = dirname(f);
  const fromRoot = (x) => (base === '.' ? x : join(base, x));
  for (const m of u.matchAll(/`([^`\n]+)`/g)) {
    const cand = [m[1], fromRoot(m[1])].map(repoPath).find(Boolean);
    if (cand && (m[1].includes('/') || /\.(md|json|mjs|ts|tsx|css|yml)$/.test(m[1]))) add(f, lineOf(raw, m.index), `names \`${m[1]}\` without a link. Write [\`${m[1]}\`](${m[1]})`);
  }
  for (const m of p.matchAll(/\]\(([^)\s]+)\)/g)) {
    const t = m[1];
    if (/^(https?:|mailto:|#)/.test(t)) continue;
    if (!repoPath(decodeURIComponent(fromRoot(t)))) add(f, lineOf(raw, m.index), `links to ${t}, which does not exist`);
  }
}
const all = [...report.values()].flat();
if (all.length) {
  console.error(`Link check FAILED: ${all.length} places name something the reader cannot click.`);
  if (process.argv.includes('--list')) console.error(all.join('\n'));
  else for (const [f, l] of report) console.error(`- ${f}: ${l.length}`);
  console.error('Run npm run check:links -- --list to see each one.');
  process.exit(1);
}
console.log(`Link check passed. ${files.length} docs pages and ${FRONT_DOORS.length} Markdown front doors: every named page and repo file is a working link.`);
