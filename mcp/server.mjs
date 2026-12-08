#!/usr/bin/env node
// Design system MCP server. A small program that Claude (or any MCP client) starts and asks questions.
// It reads the real repo files each time, so its answers cannot go stale the way a copied summary can.
// Start by hand with: node mcp/server.mjs   (Claude Code starts it for you through .mcp.json)
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, resolve, relative, sep } from 'node:path';
import { spawnSync } from 'node:child_process';
import { light, dark, resolve as resolveToken, lightDecls, darkDecls, sharedDecls } from '../scripts/lib/tokens.mjs';
import { contrast } from '../scripts/lib/color.mjs';
import { ROOT } from '../scripts/lib/root.mjs';

const text = (s) => ({ content: [{ type: 'text', text: typeof s === 'string' ? s : JSON.stringify(s, null, 2) }] });
const fail = (s) => ({ isError: true, content: [{ type: 'text', text: s }] });

/* ---------- knowledge files: docs/ai and docs/adr, with a small frontmatter ---------- */
const KNOWLEDGE_DIRS = ['docs/ai', 'docs/adr'];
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
const knowledgeFiles = () =>
  KNOWLEDGE_DIRS.flatMap((d) => (existsSync(join(ROOT, d)) ? readdirSync(join(ROOT, d)).filter((f) => f.endsWith('.md')).map((f) => `${d}/${f}`) : []));

/* ---------- design decisions: the ADR sections in MethodDecisions.mdx ---------- */
const decisions = () => {
  const src = readFileSync(join(ROOT, 'src/docs/MethodDecisions.mdx'), 'utf8');
  return src.split(/^## /m).slice(1).filter((s) => /^ADR-\d+/.test(s)).map((s) => {
    const title = s.split('\n')[0].trim();
    return { id: title.match(/^ADR-\d+/)[0], title, body: s.replace(/\n---\s*$/, '').trim() };
  });
};

const server = new McpServer({ name: 'design-system', version: '0.1.0' });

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

server.registerTool('list_knowledge', {
  description: 'List the knowledge files (product, design, architecture) with what each is for and when to read it. Start here when a question spans several areas.',
  inputSchema: {},
}, async () => text(knowledgeFiles().map((p) => {
  const { meta } = parseFrontmatter(readFileSync(join(ROOT, p), 'utf8'));
  return { path: p, type: meta.type ?? 'missing', read_when: meta.read_when ?? 'missing', owner: meta.owner, last_reviewed: meta.last_reviewed };
})));

server.registerTool('read_knowledge', {
  description: 'Read one knowledge file listed by list_knowledge, or AGENTS.md.',
  inputSchema: { path: z.string().describe('For example docs/ai/scope.md') },
}, async ({ path }) => {
  const clean = path.replace(/^\/+/, '');
  if (clean !== 'AGENTS.md' && !knowledgeFiles().includes(clean)) return fail(`"${path}" is not a knowledge file. Call list_knowledge to see the real ones.`);
  return text(readFileSync(join(ROOT, clean), 'utf8'));
});

server.registerTool('get_decision', {
  description: 'Search the design decision records (why the system is the way it is, what was rejected, when to revisit). Use this before suggesting a change to naming, layers, color or action groups.',
  inputSchema: { query: z.string().describe('A topic like "naming", "dark mode", "action groups", or an id like ADR-004') },
}, async ({ query }) => {
  const q = query.toLowerCase(); const all = decisions();
  const words = q.split(/\s+/).filter(Boolean);
  const hits = all.filter((d) => d.id.toLowerCase() === q || words.every((w) => d.body.toLowerCase().includes(w)));
  if (!hits.length) return text({ message: `No decision matches "${query}".`, available: all.map((d) => d.title) });
  return text(hits.slice(0, 3).map((d) => d.body).join('\n\n---\n\n'));
});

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

server.registerTool('run_checks', {
  description: 'Run the design system checks and report pass or fail. "fast" runs token lint, page order, context files, Figma export drift and contrast. Run this before you say work is done.',
  inputSchema: { scope: z.enum(['fast']).default('fast') },
}, async () => {
  const r = spawnSync('npm', ['run', 'check:fast'], { cwd: ROOT, encoding: 'utf8', timeout: 120000 });
  const out = `${r.stdout}\n${r.stderr}`.trim().split('\n').slice(-25).join('\n');
  return { isError: r.status !== 0, content: [{ type: 'text', text: `${r.status === 0 ? 'PASS' : 'FAIL'}\n${out}` }] };
});

await server.connect(new StdioServerTransport());
