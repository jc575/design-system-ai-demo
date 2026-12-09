// Writes a clean copy of the ecosystem method for a NEW project or company: the server, checks, skills,
// forms, workflows and templates. No tokens, components, decisions or product content come along.
// Run: npm run export:kit -- ../acme-ds --name "Acme Design System" --owner "Jane Doe"
import { existsSync, mkdirSync, readdirSync, copyFileSync, writeFileSync, readFileSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { ROOT } from './lib/root.mjs';

const arg = (k) => { const i = process.argv.indexOf(k); return i > -1 ? process.argv[i + 1] : undefined; };
const target = process.argv[2] && !process.argv[2].startsWith('--') ? resolve(process.argv[2]) : null;
if (!target) { console.error('Usage: npm run export:kit -- <new folder> --name "Project name" --owner "Person name" [--handle @github-handle]'); process.exit(1); }
if (existsSync(target) && readdirSync(target).length) { console.error(`${target} is not empty. Pick a new folder so nothing is overwritten.`); process.exit(1); }
const name = arg('--name') ?? 'My Design System';
const owner = arg('--owner') ?? 'Your Name';
const handle = arg('--handle') ?? '@your-github-handle';
const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const today = new Date().toISOString().slice(0, 10);

const srcPkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
const version = (d) => { const v = srcPkg.dependencies?.[d] ?? srcPkg.devDependencies?.[d]; if (!v) throw new Error(`${d} is not in package.json, so the kit cannot pin it.`); return v; };
const copy = (rel) => {
  const from = join(ROOT, rel), to = join(target, rel);
  if (statSync(from).isDirectory()) { for (const f of readdirSync(from)) copy(join(rel, f)); return; }
  mkdirSync(dirname(to), { recursive: true }); copyFileSync(from, to);
};
const put = (rel, text) => { mkdirSync(dirname(join(target, rel)), { recursive: true }); writeFileSync(join(target, rel), text); };
const fm = (type, when) => `---\ntype: ${type}\nread_when: ${when}\nowner: ${owner}\nlast_reviewed: ${today}\n---\n`;

// 1. files that travel unchanged
for (const p of ['mcp/server.mjs', 'scripts/lib', 'scripts/check-ai-docs.mjs', 'scripts/check-stale.mjs', 'scripts/check-mcp.mjs', 'scripts/build-mcp.mjs', 'scripts/doctor.mjs', 'scripts/export-kit.mjs',
  '.github/ISSUE_TEMPLATE', '.github/workflows/knowledge-review.yml',
  'docs/adr/0000-template.md', 'docs/products/_template.md']) copy(p);
// the bundle is rebuilt from the copied source so it can never disagree with it
// 2. files written fresh for the new project

put('.claude/skills/write-knowledge/SKILL.md', `---
name: write-knowledge
description: Write or update a knowledge file about product, design or architecture in the standard shape so AI tools can find and trust it. Use when asked to document a decision, a product, a principle, or to add anything to docs/ai, docs/adr or docs/products.
---

# Write knowledge

## Choose the kind

| Kind | Answers | Where it lives |
| --- | --- | --- |
| product | What are we building, for whom, what is out of scope | \`docs/products/\`, one file per product, from \`docs/products/_template.md\` |
| design | What is the principle, and where is the reason | \`docs/ai/\` |
| architecture | How is it built, and why this way | \`docs/adr/\`, one numbered file per decision, from \`docs/adr/0000-template.md\` |
| process | How do we work and check | \`docs/ai/\` |

## Steps

1. Check it is needed. Call \`list_knowledge\` first. If a file covers it, edit that file.
2. Write the frontmatter: \`type\`, \`read_when\` (one sentence), \`owner\` (a person), \`last_reviewed\` (today).
3. Write the decision and the reason, not a summary. Say what was rejected and when to revisit.
4. Link the real source. Never paste a long copy of another page.
5. Keep it short. Past about 60 lines, split it.
6. Run \`npm run check\`. It fails on a missing field or a path that does not exist.
7. Say what you could not verify. A person approves before it counts.

## Standard frontmatter

\\\`\\\`\\\`
---
type: product | design | architecture | process
read_when: One sentence saying when an agent should open this file
owner: A person's name
last_reviewed: YYYY-MM-DD
---
\\\`\\\`\\\`
`);
put('.claude/skills/onboard/SKILL.md', `---
name: onboard
description: Get a new designer, product owner, architect or engineer set up and productive. Use when someone says they are new, asks how to get started, how to connect the tools, who owns something, or how to contribute.
---

# Onboard a new person

1. Ask their role if they have not said: designer, product owner, architect or engineer.
2. Check the setup, do not assume it. With a shell, run \`npm run doctor\`. Without one, call \`list_knowledge\`. If that tool is missing, the server is not connected: say so and give the fix.
3. Prove it works with a real question that has a known answer, using the tools. A guess means the tools are not connected.
4. Call \`list_products\`, then \`get_product\` for their product. Call \`list_sources\` to show where requirements and research live outside the repo.
5. Offer one small real first contribution: fix a false line in a product file, or add a missing product file from \`docs/products/_template.md\`.

Never write credentials into any file. If the answer lives in Confluence, Notion or Jira, point to it. Do not copy it into the repo.
`);
put('.github/pull_request_template.md', `## What changed and why

(One or two plain sentences. Link the issue or the decision record.)

## Checks (the scripts decide, not me)

- [ ] \`npm run check\` passes

## What a person must check

- [ ] A person read every line
- [ ] Anything new has an owner and a last_reviewed date

## Did an AI tool draft any of this

- [ ] No
- [ ] Yes. What did the tool get wrong?
`);
put('AGENTS.md', `# ${name}\n\nThe rules AI tools must follow in this project. Keep this file short. Write only what a tool cannot learn by reading the code.\n\n## Commands\n- \`npm run check\`: run before saying work is done\n- \`npm run doctor\`: checks a new person's setup\n\n## Rules\n- (Write the three to five rules that matter most here.)\n\n## Read when relevant\n- \`docs/ai/scope.md\`: what this is for\n- \`docs/ai/source-map.md\`: where each kind of truth lives\n- \`docs/ai/external-sources.md\`: where information lives outside this repo\n- \`docs/ai/maintainers.md\`: who owns what\n- \`.claude/skills/write-knowledge/SKILL.md\`: how to write a knowledge file\n`);
put('CLAUDE.md', `@AGENTS.md\n`);
put('docs/ai/scope.md', fm('product', 'Before deciding what to build or what is out of scope') + `# Scope\n\nWhat ${name} is for, who it serves, and what it will not do. Replace this text.\n`);
put('docs/ai/source-map.md', fm('process', 'A question spans more than one area, or you need to find where something lives') + `# Source map\n\nAn index, not a summary. It says what each source is the truth for.\n\n| Source | Truth for | Open it when |\n| --- | --- | --- |\n| \`AGENTS.md\` | The rules and the commands | Always read first |\n| \`docs/adr/\` | Decision records with reasons | Before reversing a decision |\n| \`docs/products/\` | One file per product | Before designing or building for a product |\n`);
put('docs/ai/external-sources.md', fm('process', 'The repo does not hold the answer and you need to know where else to look') + `# Sources outside the repo\n\nOne truth lives in one place. Link to it. Do not copy it here.\n\n| Source | Truth for | How to reach it | Status |\n| --- | --- | --- | --- |\n| (Confluence or Notion) | Requirements, research, meeting notes | An organization connector in Claude | Not set up |\n| (Figma) | Variables and components | The Figma MCP server | Not set up |\n| (Jira or similar) | Work in flight | An organization connector in Claude | Not set up |\n`);
put('docs/ai/maintainers.md', fm('process', 'Deciding who owns something, who reviews it, or how a release happens') + `# Who maintains this\n\n| Role | Does | Today |\n| --- | --- | --- |\n| Core owner | Standards, rules and every release | ${owner} |\n| Code owner | Reviews pull requests. Listed in \`.github/CODEOWNERS\` | ${owner} (add a second person) |\n| Knowledge steward | Works the monthly review issue | ${owner} |\n\nRhythm: checks on every pull request, an issue triage weekly, a knowledge review monthly (\`.github/workflows/knowledge-review.yml\`), a release when something changes.\n`);
put('.github/CODEOWNERS', `# Who must approve a change. One handle today. Add a second person so one holiday does not freeze the queue.\n*                    ${handle}\n/AGENTS.md           ${handle}\n/docs/ai/            ${handle}\n/.github/            ${handle}\n/scripts/            ${handle}\n`);
put('.github/workflows/checks.yml', `name: checks\non:\n  pull_request:\n  push:\n    branches: [main]\npermissions:\n  contents: read\njobs:\n  checks:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4\n        with:\n          node-version: 20\n      - run: npm install\n      - run: npm run check\n`);
put('.mcp.json', JSON.stringify({ mcpServers: { [slug]: { command: 'node', args: ['mcp/server.mjs'] } } }, null, 2) + '\n');
put('.claude-plugin/plugin.json', JSON.stringify({ name: slug, version: '0.1.0', description: `Knowledge and tools for ${name}.`, author: { name: owner }, skills: './.claude/skills', mcpServers: { [slug]: { command: 'node', args: ['${CLAUDE_PLUGIN_ROOT}/mcp/dist/server.bundle.mjs'] } } }, null, 2) + '\n');
put('.claude-plugin/marketplace.json', JSON.stringify({ name: `${slug}-marketplace`, owner: { name: owner }, plugins: [{ name: slug, source: './', description: `Knowledge and tools for ${name}.` }], description: `Knowledge and tools for ${name}.` }, null, 2) + '\n');
put('CHANGELOG.md', `# Changelog\n\nNewest first. A new token or component is minor, a value change is a patch, a rename or removal is major.\n\n## 0.1.0 (${today})\n\n- First release, made from the ecosystem kit.\n`);
put('package.json', JSON.stringify({
  name: slug, version: '0.1.0', private: true, type: 'module',
  scripts: {
    'check': 'npm run check:ai-docs && npm run check:mcp', 'check:ai-docs': 'node scripts/check-ai-docs.mjs', 'check:stale': 'node scripts/check-stale.mjs',
    'check:mcp': 'node scripts/build-mcp.mjs --check && node scripts/check-mcp.mjs && node scripts/check-mcp.mjs mcp/dist/server.bundle.mjs',
    'build:mcp': 'node scripts/build-mcp.mjs', 'mcp': 'node mcp/server.mjs', 'doctor': 'node scripts/doctor.mjs',
  },
  devDependencies: Object.fromEntries(['@modelcontextprotocol/sdk', 'zod', 'esbuild'].map((d) => [d, version(d)])),
}, null, 2) + '\n');
put('README.md', `# ${name}\n\nMade from the ecosystem kit.\n\n1. \`npm install\`\n2. \`npm run build:mcp\` (writes the bundled server the plugin uses)\n3. \`npm run doctor\`\n4. Fill in \`AGENTS.md\`, \`docs/ai/scope.md\` and \`docs/ai/external-sources.md\`\n5. \`npm run check\`\n`);
console.log(`Wrote the kit to ${target}\n\nNext:\n  cd ${target}\n  npm install\n  npm run build:mcp\n  npm run check\n  npm run doctor`);
