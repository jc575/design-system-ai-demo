// Checks that the context files point at real things.
// A context file that links to a deleted file or a missing npm script is worse than none.
// Run: npm run check:ai-docs     Exit code 1 if anything is wrong.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const ROOTS = ['AGENTS.md', 'CLAUDE.md', 'README.md', 'docs/ai', 'docs/adr', '.github', '.claude/skills'];
const PATH_START = /^(AGENTS\.md|CLAUDE\.md|README\.md|src\/|scripts\/|docs\/|\.github\/|\.claude\/|\.storybook\/)/;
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
  // docs/ai files must say when they were last reviewed
  if (f.startsWith('docs/ai/') && !/^Last reviewed: \d{4}-\d{2}-\d{2}/m.test(text)) {
    errors.push(`${f} is missing a "Last reviewed: YYYY-MM-DD" line`);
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

// the source map must exist
if (!existsSync('docs/ai/source-map.md')) errors.push('docs/ai/source-map.md is missing');

if (errors.length) {
  console.error(`AI context check failed (${errors.length}):\n- ` + errors.join('\n- '));
  process.exit(1);
}
console.log(`AI context check passed. ${files.length} files, every path and npm command is real.`);
