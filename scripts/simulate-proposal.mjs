// Makes the same proposal the Figma plugin's "Propose change" makes, without opening Figma.
// It builds a Figma file that matches the code exactly, applies the edits you name, and runs buildProposal.
// Use it to test the Figma-to-code lane, to rehearse the demo, or when Figma is down.
//
// Run: npm run propose:sim -- "color/bg/action/hover:Light=blue/900" [more edits] [--note "why"] [--out proposal.json]
//   An edit is  <variable>:<Mode>=<alias or value>.  Modes: Light, Dark, High contrast (Semantic) or Value (Primitives).
//   Alias:  color/text/secondary:Light=slate/500      Raw:  blue/800:Value=#00336a
import { readFileSync, writeFileSync } from 'node:fs';
import { buildProposal, describeChange } from '../figma-plugin/src/propose.js';
import { modeKey } from '../figma-plugin/src/compare.js';

const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args.splice(i, 2)[1] : null; };
const note = opt('--note') ?? '';
const out = opt('--out') ?? 'proposal.json';
const spec = JSON.parse(readFileSync('figma/design-system.json', 'utf8'));

/* A Figma file in the same shape takeSnapshot() reads, matching the code. */
const snap = { syncedHash: spec.hash, collections: {} };
const byName = {};
for (const col of spec.collections) {
  const vars = {};
  for (const v of col.variables) {
    const rec = { t: v.figmaType, s: v.scopes, cs: `var(${v.cssName})`, v: {}, a: {} };
    for (const m of col.modes) {
      const w = col.modes.length === 1 ? v : v[modeKey(m)];
      if (w.aliasOf) rec.a[m] = w.aliasOf;
      rec.v[m] = w.figmaValue;
    }
    vars[v.name] = rec; byName[v.name] = { col, v };
  }
  snap.collections[col.name] = { modes: col.modes, vars };
}

/* The designer's edits */
if (!args.length) { console.error('Name at least one edit, for example "color/bg/action/hover:Light=blue/900".'); process.exit(1); }
for (const e of args) {
  const m = e.match(/^([^:]+):([^=]+)=(.+)$/);
  if (!m) { console.error(`Can't read "${e}". Use <variable>:<Mode>=<alias or value>.`); process.exit(1); }
  const [, name, mode, to] = m;
  const hit = byName[name];
  if (!hit) { console.error(`No variable "${name}" in the spec.`); process.exit(1); }
  const rec = snap.collections[hit.col.name].vars[name];
  if (byName[to]) {
    rec.a[mode] = to;
    const t = byName[to];
    rec.v[mode] = t.col.modes.length === 1 ? t.v.figmaValue : t.v[modeKey(mode)].figmaValue;
  } else {
    delete rec.a[mode];
    rec.v[mode] = /^-?\d*\.?\d+$/.test(to) ? Number(to) : to.toLowerCase();
  }
}

const p = buildProposal(spec, snap, { note });
writeFileSync(out, JSON.stringify(p, null, 2) + '\n');
console.log(`Wrote ${out}: ${p.changes.length} change(s) against code ${p.baseHash}.`);
p.changes.forEach((c) => console.log(`- ${describeChange(c)}`));
p.skipped.forEach((s) => console.log(`skipped: ${s}`));
