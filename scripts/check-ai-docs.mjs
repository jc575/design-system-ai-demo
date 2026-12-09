// Checks that the context files point at real things.
// A context file that links to a deleted file or a missing npm script is worse than none.
// Run: npm run check:ai-docs     Exit code 1 if anything is wrong.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOTS = ['AGENTS.md', 'CLAUDE.md', 'README.md', 'docs/ai', 'docs/adr', 'docs/products', 'docs/onboarding', 'docs/demo', 'docs/playbook', '.github', '.claude/skills'];
const PATH_START = /^(AGENTS\.md|CLAUDE\.md|README\.md|src\/|scripts\/|docs\/|\.github\/|\.claude\/|\.storybook\/|mcp\/|\.claude-plugin\/)/;
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const errors = [];

const walk = (p) => {
  if (!existsSync(p)) return [];
  if (statSync(p).isFile()) return /\.md$/.test(p) ? [p] : [];
  return readdirSync(p).flatMap((n) => walk(join(p, n)));
};
const files = ROOTS.flatMap(walk);

for (const f of files) {
  const text = readFileSync(f, 'utf8');
  const lines = text.split('\n');
  lines.forEach((line, i) => {
    for (const m of line.matchAll(/`([^`]+)`/g)) {
      const raw = m[1].trim();
      // npm commands
      const npm = raw.match(/^npm run ([\w:.-]+)/);
      if (npm && !pkg.scripts[npm[1]]) errors.push(`${f}:${i + 1} npm script "${npm[1]}" is not in package.json`);
      // paths (skip globs, placeholders and template strings)
      if (PATH_START.test(raw) && !/[*<>$]/.test(raw) && !/\s/.test(raw)) {
        if (!existsSync(raw.replace(/\/$/, ''))) errors.push(`${f}:${i + 1} path "${raw}" does not exist`);
      }
    }
  });
  // knowledge files must carry the standard frontmatter: type, read_when, owner, last_reviewed
  if (f.startsWith('docs/ai/') || f.startsWith('docs/adr/') || f.startsWith('docs/products/') || f.startsWith('docs/onboarding/')) {
    const fm = text.match(/^---\n([\s\S]*?)\n---/);
    const get = (k) => fm?.[1].match(new RegExp(`^${k}:\\s*(.+)$`, 'm'))?.[1].trim();
    if (!fm) errors.push(`${f} is missing frontmatter (type, read_when, owner, last_reviewed)`);
    else {
      if (!['product', 'design', 'architecture', 'process'].includes(get('type'))) errors.push(`${f} needs type: product, design, architecture or process`);
      if (!get('read_when')) errors.push(`${f} needs a read_when line that says when to open it`);
      if (!get('owner')) errors.push(`${f} needs an owner`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(get('last_reviewed') ?? '')) errors.push(`${f} needs last_reviewed: YYYY-MM-DD`);
      // product files must have the standard sections, so every product reads the same way
      if (f.startsWith('docs/products/')) {
        if (!['idea', 'active', 'paused', 'shipped', 'retired'].includes(get('status'))) errors.push(`${f} needs status: idea, active, paused, shipped or retired`);
        for (const h of ['Problem', 'Who it is for', 'Success measures', 'Scope and non-goals', 'Decisions', 'Where the rest lives', 'Handoff notes'])
          if (!new RegExp(`^## ${h}\\s*$`, 'm').test(text)) errors.push(`${f} is missing the "## ${h}" section`);
      }
    }
  }
  // scoped instruction files need applyTo
  if (f.startsWith('.github/instructions/') && !/^applyTo:/m.test(text)) errors.push(`${f} is missing applyTo`);
  // skills need name and description
  if (f.includes('.claude/skills/') && !(/^name:/m.test(text) && /^description:/m.test(text))) errors.push(`${f} is missing name or description`);
}

// CODEOWNERS must point at real paths, or reviews are silently never requested
if (existsSync('.github/CODEOWNERS')) {
  readFileSync('.github/CODEOWNERS', 'utf8').split('\n').forEach((line, i) => {
    const t = line.trim();
    if (!t || t.startsWith('#')) return;
    const pat = t.split(/\s+/)[0];
    if (pat === '*') return;
    if (!existsSync(pat.replace(/^\//, '').replace(/\/$/, ''))) errors.push(`.github/CODEOWNERS:${i + 1} path "${pat}" does not exist`);
  });
} else errors.push('.github/CODEOWNERS is missing');
if (!existsSync('.github/pull_request_template.md')) errors.push('.github/pull_request_template.md is missing');

// one version everywhere: package.json, the plugin, and the changelog
if (existsSync('.claude-plugin/plugin.json')) {
  const pv = JSON.parse(readFileSync('.claude-plugin/plugin.json', 'utf8')).version;
  if (pv !== pkg.version) errors.push(`.claude-plugin/plugin.json version ${pv} does not match package.json ${pkg.version}`);
}
if (!existsSync('CHANGELOG.md')) errors.push('CHANGELOG.md is missing');
else if (!readFileSync('CHANGELOG.md', 'utf8').includes(`## ${pkg.version} `)) errors.push(`CHANGELOG.md has no entry for version ${pkg.version}`);

// the source map must exist
if (!existsSync('docs/ai/source-map.md')) errors.push('docs/ai/source-map.md is missing');

if (errors.length) {
  console.error(`AI context check failed (${errors.length}):\n- ` + errors.join('\n- '));
  process.exit(1);
}
console.log(`AI context check passed. ${files.length} files, every path and npm command is real.`);
