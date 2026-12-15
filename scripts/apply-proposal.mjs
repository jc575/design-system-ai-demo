// Applies a designer's token proposal (made by the Figma plugin's "Propose change") to the code.
// This is the Figma-to-code lane. Code stays the source of truth: the change lands as a pull request,
// and the normal checks (token lint, contrast, parity) decide whether it can merge.
//
// Run: npm run apply:proposal -- proposal.json [--summary out.md]
//      npm run apply:proposal -- --issue issue-body.md   (pulls the JSON block out of a Token proposal issue)
//
// What it does, in order:
// 1. Refuses a proposal made against an older version of the code (baseHash must match figma/design-system.json).
// 2. Edits src/tokens: primitives get a raw value, semantic tokens get var(--ref-...) for an alias.
//    A raw value on a semantic token is written as is, so token lint blocks it with the reason.
// 3. Regenerates everything derived from the tokens (Figma export, spec, catalog, component docs, MCP bundle).
// 4. Writes Figma's own digest for each changed variable into figma/snapshot.json, then compares.
//    Only if every variable matches does it stamp the snapshot as synced to the new code.
//    If the code edit doesn't reproduce what the designer did in Figma, parity fails and the PR is blocked.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { PROPOSAL_KIND, describeChange } from '../figma-plugin/src/propose.js';
import { compare } from '../figma-plugin/src/compare.js';

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const fail = (msg, code = 1) => { console.error(`PROPOSAL NOT APPLIED. ${msg}`); process.exit(code); };

/* 1. Read the proposal */
let text;
if (flag('--issue')) {
  const body = readFileSync(flag('--issue'), 'utf8');
  const m = body.match(/```(?:json)?\s*([\s\S]*?)```/) ?? body.match(/(\{[\s\S]*"kind"\s*:\s*"ds-token-proposal"[\s\S]*\})/);
  if (!m) fail('No proposal JSON found in the issue. Paste the text from the plugin\'s "Propose change" into the Proposal field.');
  text = m[1];
} else {
  const file = args.find((a) => !a.startsWith('--') && a !== flag('--summary'));
  if (!file || !existsSync(file)) fail('Give the proposal file: npm run apply:proposal -- proposal.json');
  text = readFileSync(file, 'utf8');
}
let p;
try { p = JSON.parse(text); } catch (e) { fail(`The proposal is not valid JSON (${e.message}). Copy it again from the plugin.`); }
if (p.kind !== PROPOSAL_KIND) fail(`This is not a token proposal (kind is "${p.kind}").`);
if (!p.changes?.length) fail('The proposal has no changes. Figma already matches the code.');

const spec0 = JSON.parse(readFileSync('figma/design-system.json', 'utf8'));
if (p.baseHash !== spec0.hash) fail(`The proposal was made against code ${p.baseHash}, but the code is now ${spec0.hash}. In Figma run "Sync from code" first, redo the change, then Propose again.`, 2);

/* 2. Edit the token CSS */
const TOK = 'src/tokens';
const prims = Object.fromEntries(spec0.collections.find((c) => c.name === 'Primitives').variables.map((v) => [v.name, v]));
const sems = Object.fromEntries(spec0.collections.find((c) => c.name === 'Semantic').variables.map((v) => [v.name, v]));
const files = {};
const load = (f) => (files[f] ??= readFileSync(`${TOK}/${f}`, 'utf8'));

/** Finds a rule block by selector and returns the start and end of its body in the raw text. */
const findBlock = (css, test) => {
  for (const m of css.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
    const sel = m[1].replace(/\/\*[\s\S]*?\*\//g, '').trim();
    if (test(sel)) { const start = m.index + m[0].indexOf('{') + 1; return { start, end: start + m[2].length, body: m[2] }; }
  }
  return null;
};
const setDecl = (file, test, cssName, value, { insert = false } = {}) => {
  const css = load(file);
  const b = findBlock(css, test);
  if (!b) fail(`Could not find the right block in ${file} for ${cssName}.`);
  const re = new RegExp(`(${cssName.replace(/[-]/g, '\\-')}\\s*:\\s*)([^;]+)(;)`);
  let body;
  if (re.test(b.body)) body = b.body.replace(re, `$1${value}$3`);
  else if (insert) body = b.body.replace(/\s*$/, `\n  ${cssName}: ${value}; /* from a Figma proposal */\n`);
  else return false;
  files[file] = css.slice(0, b.start) + body + css.slice(b.end);
  return true;
};
const unitLike = (old, n) => (/rem$/.test(old) ? `${+(n / 16).toFixed(4)}rem` : /px$/.test(old) ? `${n}px` : /ms$/.test(old) ? `${n}ms` : String(n));
const cssValueFor = (c) => {
  if (c.to.alias) {
    if (prims[c.to.alias]) return `var(${prims[c.to.alias].cssName})`;
    if (sems[c.to.alias]) return `var(${sems[c.to.alias].cssName})`;
    fail(`${c.name} points at "${c.to.alias}", which is not a token in code. Add that token in code first.`);
  }
  return c.to.value;
};

const applied = [];
for (const c of p.changes) {
  if (c.collection === 'Primitives') {
    if (c.to.alias) fail(`${c.name}: a primitive can't point at another variable. Primitives hold raw values.`);
    const file = ['primitives.color.css', 'primitives.css'].find((f) => new RegExp(`${c.cssName}\\s*:`).test(load(f)));
    if (!file) fail(`${c.cssName} was not found in the primitive token files.`);
    const old = load(file).match(new RegExp(`${c.cssName}\\s*:\\s*([^;]+);`))[1].trim();
    const value = typeof c.to.value === 'number' ? unitLike(old, c.to.value) : String(c.to.value).toLowerCase();
    setDecl(file, (s) => s === ':root', c.cssName, value);
  } else if (c.collection === 'Semantic') {
    const value = cssValueFor(c);
    // Each Figma mode has its own block in semantic.css: Light is :root plus [data-theme='light'], Dark and High contrast override it.
    const theme = c.mode.toLowerCase().replace(/\s+/g, '-');
    const modeTest = (s) => s.includes(`[data-theme='${theme}']`);
    if (!setDecl('semantic.css', modeTest, c.cssName, value)) {
      // Declared once for both modes. Change it there if this proposal changes both modes the same way, else add a mode override.
      const both = p.changes.filter((x) => x.name === c.name);
      const sameBoth = both.length > 1 && both.every((x) => JSON.stringify(x.to) === JSON.stringify(both[0].to));
      if (sameBoth) { if (c.mode === 'Light') setDecl('semantic.css', (s) => s === ':root', c.cssName, value); }
      else setDecl('semantic.css', modeTest, c.cssName, value, { insert: true });
    }
  } else fail(`Unknown collection "${c.collection}".`);
  applied.push(describeChange(c));
}
for (const [f, css] of Object.entries(files)) writeFileSync(`${TOK}/${f}`, css);

/* 3. Regenerate what the tokens feed */
const run = (cmd) => execSync(cmd, { stdio: ['ignore', 'pipe', 'pipe'] }).toString();
try { run('npm run --silent export:figma'); run('npm run --silent spec'); } catch (e) { fail(`Regenerating the Figma export or spec failed: ${e.stderr?.toString() || e.message}`); }
for (const cmd of ['npm run --silent catalog', 'npm run --silent generate:docs', 'npm run --silent build:mcp']) { try { run(cmd); } catch { /* a failing generator shows up in the checks, with its own message */ } }

/* 4. Bring Figma's digests into the snapshot and verify */
const spec = JSON.parse(readFileSync('figma/design-system.json', 'utf8'));
const snap = JSON.parse(readFileSync('figma/snapshot.json', 'utf8'));
for (const [col, d] of Object.entries(p.digests ?? {})) Object.assign(snap.collections[col].digests, d);
const varErrors = compare(spec, { ...snap, syncedHash: spec.hash }).filter((f) => f.level === 'error' && f.area === 'variables');
const verified = varErrors.length === 0;
if (verified) { snap.syncedHash = spec.hash; snap.proposal = { baseHash: p.baseHash, appliedHash: spec.hash, changes: p.changes.length }; }
// Same format as the saved plugin export: two-space indent, non-ASCII escaped (\u21aa), so the diff shows only real changes.
writeFileSync('figma/snapshot.json', JSON.stringify(snap, null, 2).replace(/[\u007f-\uffff]/g, (ch) => '\\u' + ch.charCodeAt(0).toString(16).padStart(4, '0')));

/* Report */
const lines = [
  `## Token proposal from Figma`,
  p.note ? `\n> ${p.note}\n` : '',
  `Code ${p.baseHash} to ${spec.hash}. ${p.changes.length} change(s):`,
  ...applied.map((a) => `- ${a}`),
  '',
  verified
    ? 'Figma and code agree on every changed variable (digests match), so the snapshot is stamped to the new code. After merge, run the plugin\'s **Sync from code** once so the Figma file carries the same stamp.'
    : `Figma and code do **not** agree on ${varErrors.length} variable(s), so parity will block this pull request:\n${varErrors.map((e) => `- ${e.name}: ${e.message}`).join('\n')}`,
  '',
  'Checks decide from here: token lint, contrast, parity, accessibility. Nothing merges red.',
];
const summary = lines.filter((l) => l !== '').join('\n');
if (flag('--summary')) writeFileSync(flag('--summary'), summary + '\n');
console.log(summary);
