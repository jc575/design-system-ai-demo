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
const KNOWLEDGE_DIRS = ['docs/ai', 'docs/adr', 'docs/products'];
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

server.registerTool('read_knowledge', {
  description: 'Read one knowledge file listed by list_knowledge, or AGENTS.md.',
  inputSchema: { path: z.string().describe('For example docs/ai/scope.md') },
}, async ({ path }) => {
  const clean = path.replace(/^\/+/, '');
  if (clean !== 'AGENTS.md' && !knowledgeFiles().includes(clean)) return fail(`"${path}" is not a knowledge file. Call list_knowledge to see the real ones.`);
  return text(read(clean));
});

server.registerTool('get_decision', {
  description: 'Search the decision records (why things are the way they are, what was rejected, when to revisit). Use this before suggesting a change to something that was decided.',
  inputSchema: { query: z.string().describe('A topic like "naming" or "dark mode", or an id like ADR-004 or 0002') },
}, async ({ query }) => {
  const q = query.toLowerCase(); const all = decisions();
  const words = q.split(/\s+/).filter(Boolean);
  const hits = all.filter((d) => d.id.toLowerCase().includes(q) || words.every((w) => d.body.toLowerCase().includes(w)));
  if (!hits.length) return text({ message: `No decision matches "${query}".`, available: all.map((d) => d.title) });
  return text(hits.slice(0, 3).map((d) => d.body).join('\n\n---\n\n'));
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
    const words = query.toLowerCase().split(/[\s,_-]+/).filter(Boolean);
    const names = Object.keys({ ...sharedDecls, ...lightDecls });
    const hits = names.filter((n) => words.every((w) => n.toLowerCase().includes(w))).slice(0, limit)
      .map((n) => ({ token: n, light: resolveToken(light, n), dark: resolveToken(dark, n), aliasOf: (darkDecls[n] ?? lightDecls[n] ?? sharedDecls[n]) }));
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
      return { component: d, folder: `src/components/${d}/`, hasStories: files.some((f) => f.endsWith('.stories.tsx')), hasDocsPage: files.some((f) => f.endsWith('.mdx')) };
    }));
  });
}

if (has('figma/design-system.json')) {
  server.registerTool('get_component', {
    description: 'Everything about one component in one answer: its props and variants, where the code is, its Storybook page, its Figma node, and any written-down differences between code and Figma. Use this before changing, using or documenting a component.',
    inputSchema: { name: z.string().describe('A component name from list_components, such as Button') },
  }, async ({ name }) => {
    const spec = JSON.parse(read('figma/design-system.json'));
    const c = spec.components.find((x) => x.name.toLowerCase() === name.toLowerCase());
    if (!c) return fail(`No component called "${name}". Call list_components. Known: ${spec.components.map((x) => x.name).join(', ')}.`);
    return text({ ...c, spec_version: spec.hash, storybook_site: spec.storybook, note: 'Figma node ids are in figma.nodeId. Differences listed under figma.deviations are accepted and written down.' });
  });
}

return server;
}

/* Run over stdio unless something else (the hosted endpoint) imports this file. */
if (process.env.DS_HOSTED !== '1') await (await createServer()).connect(new StdioServerTransport());
