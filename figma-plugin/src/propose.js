// Pure. Turns what a designer changed in Figma into a token proposal the repo can apply.
// No Figma API in here, so it runs in the plugin, in Node and in tests (same rule as compare.js).
//
// buildProposal(spec, snap) compares a FULL snapshot (takeSnapshot() without compact) with the spec
// and lists every variable whose alias or value differs, per mode.
// The proposal carries Figma's own digest for each changed variable. After the repo applies the change,
// `npm run parity` recomputes the digest from the code. If the two disagree, the translation was wrong
// and the pull request is blocked. That is what makes "Figma proposes, code decides" checkable.

import { hash, canon, modeKey } from './compare.js';

const norm = (v) => (typeof v === 'string' ? v.toLowerCase() : v);
const same = (a, b) => (typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < 0.01 : norm(a) === norm(b));

export const PROPOSAL_KIND = 'ds-token-proposal';

/** Figma's digest for one variable, built exactly the way takeSnapshot({ compact: true }) builds it. */
export const figmaDigest = (name, rec, modes) =>
  hash(canon({ name, type: rec.t, scopes: rec.s ?? [], syntax: rec.cs ?? '', modes: modes.map((m) => (rec.a?.[m] ? { alias: rec.a[m] } : { value: rec.v?.[m] })) }));

export function buildProposal(spec, snap, { note = '' } = {}) {
  const changes = [];
  const digests = {};
  const skipped = [];
  for (const col of spec.collections) {
    const sc = snap.collections?.[col.name];
    if (!sc?.vars) { skipped.push(`${col.name}: no full snapshot for this collection`); continue; }
    for (const v of col.variables) {
      const f = sc.vars[v.name];
      if (!f) continue; // missing in Figma is a parity problem, not a proposal
      if (f.t !== v.figmaType) { skipped.push(`${v.name}: type changed in Figma (${v.figmaType} to ${f.t}). Types change in code only.`); continue; }
      let changed = false;
      for (const mode of col.modes) {
        const want = col.modes.length === 1 ? { aliasOf: v.aliasOf ?? null, figmaValue: v.figmaValue } : v[modeKey(mode)];
        const aliasHave = f.a?.[mode] ?? null;
        const aliasWant = want.aliasOf ?? null;
        if (aliasHave !== aliasWant) {
          changes.push(aliasHave
            ? { collection: col.name, name: v.name, cssName: v.cssName, mode, from: aliasWant ?? want.figmaValue, to: { alias: aliasHave } }
            : { collection: col.name, name: v.name, cssName: v.cssName, mode, from: aliasWant ?? want.figmaValue, to: { value: f.v?.[mode] } });
          changed = true;
        } else if (!aliasHave && v.figmaType !== 'STRING' && !same(f.v?.[mode], want.figmaValue)) {
          changes.push({ collection: col.name, name: v.name, cssName: v.cssName, mode, from: want.figmaValue, to: { value: f.v?.[mode] } });
          changed = true;
        }
      }
      if (changed) (digests[col.name] ??= {})[v.name] = figmaDigest(v.name, f, col.modes);
    }
  }
  return { kind: PROPOSAL_KIND, version: 1, baseHash: spec.hash, note, changes, digests, skipped };
}

/** One line per change, for the plugin UI, the issue and the pull request body. */
export const describeChange = (c) =>
  `${c.name} (${c.mode}): ${c.from ?? 'nothing'} to ${c.to.alias ?? c.to.value}`;
