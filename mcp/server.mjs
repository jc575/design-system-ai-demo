#!/usr/bin/env node
// Design system MCP server. A small program that Claude (or any MCP client) starts and asks questions.
// It reads the real project files each time, so its answers cannot go stale the way a copied summary can.
//
// One server, many systems: set DS_ROOT to the folder that holds a system's AGENTS.md.
// Tools that need design tokens or components only appear if the project has them, so the same server works for a bare knowledge kit.
// Start by hand with: node mcp/server.mjs   (Claude Code starts it for you through .mcp.json)
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT } from '../scripts/lib/root.mjs';

const text = (s) => ({ content: [{ type: 'text', text: typeof s === 'string' ? s : JSON.stringify(s, null, 2) }] });
const fail = (s) => ({ isError: true, content: [{ type: 'text', text: s }] });
const has = (p) => existsSync(join(ROOT, p));
const pkg = has('package.json') ? JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')) : {};
const NAME = process.env.DS_NAME || pkg.name || 'design-system';

/* ---------- knowledge files: docs/ai, docs/adr, docs/products, with a small frontmatter ---------- */
const KNOWLEDGE_DIRS = ['docs/ai', 'docs/adr', 'docs/products', 'docs/onboarding'];
const parseFrontmatter = (src) => {
  const m = src.match(/^---\n([\s\S]*?)\n---\n?/);
  if (!m) return { meta: {}, body: src };
  const meta = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([\w_]+):\s*(.*)$/);
    if (kv) meta[kv[1]] = kv[2].trim();
  }
  return { meta, body: src.slice(m[0].length) };
};
const filesIn = (d) => (has(d) ? readdirSync(join(ROOT, d)).filter((f) => f.endsWith('.md') && !f.startsWith('_')).map((f) => `${d}/${f}`) : []);
const knowledgeFiles = () => KNOWLEDGE_DIRS.flatMap(filesIn);
const read = (p) => readFileSync(join(ROOT, p), 'utf8');

/* ---------- decisions: ADR files in docs/adr, plus ADR sections in MethodDecisions.mdx if the project has them ---------- */
const decisions = () => {
  const out = filesIn('docs/adr').filter((p) => !p.includes('0000-template')).map((p) => ({ id: p.split('/').pop().replace(/\.md$/, ''), title: read(p).split('\n').find((l) => l.startsWith('# ')) ?? p, body: read(p) }));
  if (has('src/docs/MethodDecisions.mdx')) {
    const src = read('src/docs/MethodDecisions.mdx');
    for (const s of src.split(/^## /m).slice(1).filter((x) => /^ADR-\d+/.test(x))) {
      const title = s.split('\n')[0].trim();
      out.push({ id: title.match(/^ADR-\d+/)[0], title, body: s.replace(/\n---\s*$/, '').trim() });
    }
  }
  return out;
};

/** Build a fresh server. The stdio entry builds one. The hosted endpoint (api/mcp.mjs) builds one per request, so no state is shared between callers. */
export async function createServer({ hosted = false } = {}) {
const server = new McpServer({ name: NAME, version: pkg.version ?? '0.0.0' });

/* ---------- core tools (every project) ---------- */
server.registerTool('list_knowledge', {
  description: 'List the knowledge files (product, design, architecture, process) with what each is for and when to read it. Start here when a question spans several areas.',
  inputSchema: {},
}, async () => text(knowledgeFiles().map((p) => {
  const { meta } = parseFrontmatter(read(p));
  return { path: p, type: meta.type ?? 'missing', read_when: meta.read_when ?? 'missing', owner: meta.owner, last_reviewed: meta.last_reviewed };
})));

/* Everything an assistant may read through read_knowledge. Anything else is refused, so a caller cannot wander the disk. */
const readable = () => [
  ...knowledgeFiles(),
  ...['AGENTS.md', 'CLAUDE.md', 'CHANGELOG.md', 'docs/products/_template.md'].filter(has),
  ...(has('.claude/skills') ? readdirSync(join(ROOT, '.claude/skills')).filter((d) => has(`.claude/skills/${d}/SKILL.md`)).map((d) => `.claude/skills/${d}/SKILL.md`) : []),
  ...(has('src/docs') ? readdirSync(join(ROOT, 'src/docs')).filter((f) => f.endsWith('.mdx')).map((f) => `src/docs/${f}`) : []),
  ...(has('docs/journeys') ? readdirSync(join(ROOT, 'docs/journeys')).filter((f) => f.endsWith('.json')).map((f) => `docs/journeys/${f}`) : []),
];
const resolveReadable = (raw) => {
  const q = raw.trim().replace(/^\/+/, '').toLowerCase();
  const all = readable();
  const exact = all.find((f) => f.toLowerCase() === q);
  if (exact) return { file: exact };
  const stem = (f) => f.split('/').slice(-1)[0].replace(/\.(md|mdx|json)$/i, '').toLowerCase();
  const exactStem = all.filter((f) => stem(f) === q || (stem(f) === 'skill' && f.toLowerCase().includes(`/${q}/`)));
  if (exactStem.length) return { file: exactStem.sort((a, b) => a.length - b.length)[0] };
  const byName = all.filter((f) => stem(f) === q || (stem(f) === 'skill' && f.toLowerCase().includes(`/${q}/`)) || f.toLowerCase().includes(q));
  if (byName.length === 1) return { file: byName[0] };
  if (byName.length > 1) return { options: byName.slice(0, 8) };
  return {};
};

server.registerTool('read_knowledge', {
  description: 'Read one file by path or by short name. Works for knowledge files (docs/ai, docs/adr, docs/products), AGENTS.md, skills (use the skill name, such as new-component), and the docs pages in src/docs (such as MethodDecisions or FigmaParity). Call list_knowledge or list_skills if unsure.',
  inputSchema: { path: z.string().optional().describe('A path like docs/ai/scope.md, or a short name like AGENTS, onboarding, new-component, MethodDecisions'), name: z.string().optional().describe('Same as path. Accepted so a wrong guess still works.') },
}, async ({ path, name }) => {
  const raw = path ?? name;
  if (!raw) return fail('Give a path or a short name, for example {"path":"docs/ai/scope.md"} or {"path":"new-component"}.');
  const r = resolveReadable(raw);
  if (r.file) return text(read(r.file));
  if (r.options) return fail(`"${raw}" matches several files. Pick one path: ${r.options.join(', ')}`);
  return fail(`"${raw}" is not something this tool reads. Call list_knowledge for knowledge files or list_skills for skills.`);
});

server.registerTool('get_decision', {
  description: 'Search the decision records (why things are the way they are, what was rejected, what it costs, when to revisit). Matches on meaning words, not exact titles. Use this before suggesting a change to something that was decided. Try plain words such as "dark mode", "kit override", "why three layers".',
  inputSchema: { query: z.string().describe('A topic in plain words, or an id like ADR-004 or 0002') },
}, async ({ query }) => {
  const q = query.toLowerCase().trim(); const all = decisions();
  const stop = new Set(['the', 'and', 'for', 'why', 'are', 'there', 'what', 'how', 'can', 'does', 'with', 'that', 'this', 'when', 'but', 'not', 'such', 'decision', 'decisions', 'about', 'from', 'into', 'should', 'would']);
  const words = [...new Set(q.split(/[^a-z0-9-]+/).filter((w) => w.length > 2 && !stop.has(w)))];
  const stem = (w) => w.replace(/(ing|es|s|ed)$/, '');
  const scored = all.map((d) => {
    const id = d.id.toLowerCase(), title = d.title.toLowerCase(), body = d.body.toLowerCase();
    let score = id.includes(q) || (q.length > 2 && id.replace(/^adr-0*/, 'adr-') === q.replace(/^adr-0*/, 'adr-')) ? 100 : 0;
    for (const w of words) { const st = stem(w); score += (title.includes(st) ? 5 : 0) + Math.min(4, body.split(st).length - 1); }
    return { d, score };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score);
  if (!scored.length) return text({ message: `No decision matches "${query}".`, available: all.map((d) => d.title) });
  return text(scored.slice(0, 3).map((x) => x.d.body).join('\n\n---\n\n'));
});

server.registerTool('list_products', {
  description: 'List the products and efforts that have knowledge files: what each is, its status and owner. Use this to find product context before designing or deciding.',
  inputSchema: {},
}, async () => text(filesIn('docs/products').map((p) => {
  const { meta } = parseFrontmatter(read(p));
  return { name: p.split('/').pop().replace(/\.md$/, ''), path: p, status: meta.status ?? 'unknown', owner: meta.owner, read_when: meta.read_when, last_reviewed: meta.last_reviewed };
})));

server.registerTool('get_product', {
  description: 'Read the knowledge file for one product or effort: the problem, who it is for, success measures, decisions, and where the rest of the information lives.',
  inputSchema: { name: z.string().describe('A name from list_products') },
}, async ({ name }) => {
  const f = filesIn('docs/products').find((p) => p.split('/').pop().replace(/\.md$/, '') === name.toLowerCase());
  return f ? text(read(f)) : fail(`No product called "${name}". Call list_products.`);
});

server.registerTool('list_skills', {
  description: 'List the skills in this project (.claude/skills) with when to use each. Use this to find the right skill before starting a repeatable job such as onboarding, shipping a design or writing knowledge.',
  inputSchema: {},
}, async () => {
  if (!has('.claude/skills')) return text('This project has no .claude/skills folder.');
  const skills = readdirSync(join(ROOT, '.claude/skills')).filter((d) => has(`.claude/skills/${d}/SKILL.md`)).map((d) => ({ skill: d, ...parseFrontmatter(read(`.claude/skills/${d}/SKILL.md`)).meta, path: `.claude/skills/${d}/SKILL.md` }));
  return text(skills.map(({ skill, description, path }) => ({ skill, use_when: description, path })));
});

server.registerTool('list_sources', {
  description: 'List where information lives OUTSIDE the repo (Confluence, Notion, Figma, Jira, a docs site) and how to reach it. Use this when the repo does not hold the answer, then use the matching connector to read the source.',
  inputSchema: {},
}, async () => {
  if (!has('docs/ai/external-sources.md')) return text('This project has no docs/ai/external-sources.md.');
  const rows = parseFrontmatter(read('docs/ai/external-sources.md')).body.split('\n').filter((l) => l.startsWith('|'));
  const cells = rows.map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
  const [head, , ...data] = cells;
  return text(data.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]]))));
});

if (!hosted) server.registerTool('run_checks', {
  description: 'Run the project checks and report pass or fail. Run this before you say work is done.',
  inputSchema: {},
}, async () => {
  const script = pkg.scripts?.['check:fast'] ? 'check:fast' : 'check';
  const r = spawnSync('npm', ['run', script], { cwd: ROOT, encoding: 'utf8', timeout: 180000, env: { ...process.env, DS_ROOT: ROOT } });
  const out = `${r.stdout}\n${r.stderr}`.trim().split('\n').slice(-25).join('\n');
  return { isError: r.status !== 0, content: [{ type: 'text', text: `${r.status === 0 ? 'PASS' : 'FAIL'} (npm run ${script})\n${out}` }] };
});

/* ---------- design system tools (only if the project has tokens or components) ---------- */
if (has('src/tokens/semantic.css')) {
  const { light, dark, resolve: resolveToken, lightDecls, darkDecls, sharedDecls } = await import('../scripts/lib/tokens.mjs');
  const { contrast } = await import('../scripts/lib/color.mjs');

  server.registerTool('find_token', {
    description: 'Find design tokens by name or meaning. Use this BEFORE inventing or hard coding any color, spacing or type value. Returns each match with its light and dark values and which primitive it points at.',
    inputSchema: { query: z.string().describe('Words to look for, such as "danger hover" or "text secondary"'), limit: z.number().int().min(1).max(40).optional() },
  }, async ({ query, limit = 15 }) => {
    // Plain questions should work: drop filler words, and map everyday words to the words tokens actually use.
    const FILLER = new Set(['a', 'an', 'the', 'for', 'when', 'what', 'which', 'is', 'it', 'to', 'of', 'on', 'in', 'use', 'token', 'tokens', 'color', 'colour', 'button', 'state', 'should', 'i', 'need', 'and', 'with', 'readable', 'someone', 'anyone', 'this', 'that', 'my', 'me', 'we', 'do', 'does', 'are', 'be', 'tell', 'give', 'make', 'how', 'can', 'there', 'any', 'one']);
    const SYNONYMS = { delete: 'danger', destructive: 'danger', remove: 'danger', hovered: 'hover', hovering: 'hover', background: 'bg', backgrounds: 'bg', pressed: 'active', focused: 'focus', disabled: 'disabled' };
    const raw = query.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
    const stem = (w) => (w.length > 4 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);
    let words = raw.filter((w) => !FILLER.has(w)).map((w) => SYNONYMS[stem(w)] ?? SYNONYMS[w] ?? stem(w));
    if (!words.length) words = raw;
    const names = Object.keys({ ...sharedDecls, ...lightDecls });
    const score = (n) => words.filter((w) => n.toLowerCase().includes(w)).length;
    let hits = names.filter((n) => score(n) === words.length);
    if (!hits.length && words.length > 1) {
      const best = Math.max(0, ...names.map(score));
      if (best >= Math.ceil(words.length / 2) && best > 0) hits = names.filter((n) => score(n) === best);
    }
    hits = hits.slice(0, limit).map((n) => {
      const row = { token: n, light: resolveToken(light, n), dark: resolveToken(dark, n), aliasOf: (darkDecls[n] ?? lightDecls[n] ?? sharedDecls[n]) };
      // For a background, name the text token that goes on it and say if it is readable.
      const m = n.match(/^--color-bg-(.+?)(?:-(?:hover|active|disabled|subtle))*$/);
      const cand = m && !n.includes('subtle') ? [`--color-text-on-${m[1]}`] : [];
      for (const t of cand) {
        if (!names.includes(t)) continue;
        const r = (map) => Math.round(contrast(resolveToken(map, t), resolveToken(map, n)) * 100) / 100;
        const lr = r(light), dr = r(dark);
        if (Number.isFinite(lr) && Number.isFinite(dr)) row.readable_text = { use: t, contrast_light: lr, contrast_dark: dr, passes_text: lr >= 4.5 && dr >= 4.5 };
      }
      return row;
    });
    if (!hits.length) return text(`No token matches "${query}". Do not invent one. Ask the person, or see the "Which token do I use" page.`);
    return text(hits);
  });

  server.registerTool('check_contrast', {
    description: 'Check the WCAG contrast ratio between two color tokens (or two hex values) in light and dark mode. 4.5 is the minimum for text, 3 for icons and control borders.',
    inputSchema: { foreground: z.string().describe('A token like --color-text-primary, or a hex like #1a2b3c'), background: z.string() },
  }, async ({ foreground, background }) => {
    const one = (map, v) => (v.startsWith('#') ? v : resolveToken(map, v.startsWith('--') ? v : `--${v}`));
    const out = {};
    for (const [mode, map] of [['light', light], ['dark', dark]]) {
      const f = one(map, foreground), b = one(map, background);
      if (!/^#[0-9a-f]{6}$/i.test(f ?? '') || !/^#[0-9a-f]{6}$/i.test(b ?? '')) return fail(`Could not resolve "${foreground}" or "${background}" to a hex color in ${mode} mode.`);
      const ratio = Math.round(contrast(f, b) * 100) / 100;
      out[mode] = { foreground: f, background: b, ratio, passesText: ratio >= 4.5, passesUi: ratio >= 3 };
    }
    return text(out);
  });
}

if (has('src/components')) {
  server.registerTool('list_components', {
    description: 'List the components in the system with their files, story file and docs page. Use this before building a component, to see whether one already exists.',
    inputSchema: {},
  }, async () => {
    const base = join(ROOT, 'src/components');
    return text(readdirSync(base).filter((d) => statSync(join(base, d)).isDirectory()).map((d) => {
      const files = readdirSync(join(base, d));
      const mdx = files.find((f) => f.endsWith('.mdx'));
      const para = mdx ? readFileSync(join(base, d, mdx), 'utf8').split(/\n/).map((l) => l.trim()).filter(Boolean) : [];
      const h = para.findIndex((l) => l === `# ${d}`);
      const summary = h >= 0 ? (para.slice(h + 1).find((l) => !l.startsWith('<') && !l.startsWith('import ') && !l.startsWith('#')) ?? '').replace(/\*\*/g, '') : '';
      return { component: d, what_it_is_for: summary, folder: `src/components/${d}/`, hasStories: files.some((f) => f.endsWith('.stories.tsx')), hasDocsPage: files.some((f) => f.endsWith('.mdx')) };
    }));
  });
}

if (has('src/patterns')) {
  server.registerTool('list_patterns', {
    description: 'List the patterns (how components work together for a job): form footer, destructive confirmation, empty state, data grids, date entry, findings review. Use this before designing a flow, such as a delete confirmation.',
    inputSchema: {},
  }, async () => text(readdirSync(join(ROOT, 'src/patterns')).filter((f) => f.endsWith('.mdx')).map((f) => ({ pattern: f.replace('.mdx', ''), file: `src/patterns/${f}`, title: read(`src/patterns/${f}`).match(/^# (.+)$/m)?.[1] ?? f, summary: (read(`src/patterns/${f}`).split('\n').find((l) => l.length > 60 && !l.startsWith('import') && !l.startsWith('<') && !l.startsWith('#')) ?? '').slice(0, 220) }))));
}

if (has('figma/design-system.json')) {
  server.registerTool('get_component', {
    description: 'Everything about one component in one answer: its props and variants, where the code is, its Storybook page, its Figma node, and any written-down differences between code and Figma. Use this before changing, using or documenting a component.',
    inputSchema: { name: z.string().describe('A component name from list_components, such as Button') },
  }, async ({ name }) => {
    const spec = JSON.parse(read('figma/design-system.json'));
    const c = spec.components.find((x) => x.name.toLowerCase() === name.toLowerCase());
    if (!c) return fail(`No component called "${name}". Call list_components. Known: ${spec.components.map((x) => x.name).join(', ')}.`);
    const dir = `src/components/${c.name}`;
    const files = has(dir) ? readdirSync(join(ROOT, dir)) : [];
    const patterns = has('src/patterns') ? readdirSync(join(ROOT, 'src/patterns')).filter((f) => /\.(mdx|tsx)$/.test(f) && read(`src/patterns/${f}`).includes(c.name)).map((f) => `src/patterns/${f}`) : [];
    return text({ ...c, figma_url: c.figma?.nodeId ? `${JSON.parse(read('figma/components.map.json')).figmaFile}?node-id=${String(c.figma.nodeId).replace(':', '-')}` : undefined, code_folder: dir + '/', has_stories: files.some((f) => f.endsWith('.stories.tsx')), has_docs_page: files.some((f) => f.endsWith('.mdx')), used_in_patterns: patterns, spec_version: spec.hash, storybook_site: spec.storybook, note: 'Figma node ids are in figma.nodeId. Differences listed under figma.deviations are accepted and written down.' });
  });
}

return server;
}

/* Run over stdio unless something else (the hosted endpoint) imports this file. */
if (process.env.DS_HOSTED !== '1') await (await createServer()).connect(new StdioServerTransport());
