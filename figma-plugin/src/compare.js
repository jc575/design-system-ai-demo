// Pure comparison. No Figma API in here, so it runs in the plugin, in Node (npm run parity) and in tests.
// compare(spec, snapshot) returns findings: { level: 'error' | 'warn' | 'info', area, name, message }.
// error = Figma and code disagree and one of them is wrong. warn = worth a look. info = an accepted, written down difference.

const norm = (v) => (typeof v === 'string' ? v.toLowerCase() : v);
const same = (a, b) => (typeof a === 'number' && typeof b === 'number' ? Math.abs(a - b) < 0.01 : norm(a) === norm(b));
const sameList = (a = [], b = []) => a.length === b.length && [...a].sort().every((x, i) => x === [...b].sort()[i]);

/** A short fingerprint of one variable: name, type, scopes, code syntax and each mode's alias or value.
 *  Figma side and code side build the same string, so a big file can be checked with a few KB instead of a full dump. */
/** The key a mode's values live under in figma/variables.json: Light to light, High contrast to high-contrast (same as the data-theme value). */
export const modeKey = (m) => m.toLowerCase().replace(/\s+/g, '-');
export const hash = (str) => { let h = 5381; for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0; return h.toString(36); };
const num = (n) => String(+Number(n).toFixed(3));
export const canon = ({ name, type, scopes, syntax, modes }) =>
  [name, type, [...scopes].sort().join('+'), syntax, modes.map((m) => (m.alias ? 'a:' + m.alias : 'v:' + (type === 'STRING' ? '' : type === 'FLOAT' ? num(m.value) : String(m.value).toLowerCase()))).join(',')].join('|');
export const expectedDigest = (col, v) =>
  hash(canon({ name: v.name, type: v.figmaType, scopes: v.scopes, syntax: `var(${v.cssName})`, modes: col.modes.map((m) => { const w = col.modes.length === 1 ? v : v[modeKey(m)]; return { alias: w.aliasOf ?? null, value: w.figmaValue }; }) }));

export function compare(spec, snap) {
  const out = [];
  const add = (level, area, name, message) => out.push({ level, area, name, message });

  /* Is Figma synced to this version of the code? */
  if (!snap.syncedHash) add('error', 'version', 'snapshot', 'The snapshot does not say which code version it was synced to. Run Sync from code, then export a new snapshot.');
  else if (snap.syncedHash !== spec.hash) add('error', 'version', 'snapshot', `Figma was last synced to code ${snap.syncedHash}, but the code is now ${spec.hash}. Run the plugin: Sync from code, then Export snapshot.`);

  /* Variables */
  for (const col of spec.collections) {
    const sc = snap.collections?.[col.name];
    if (!sc) { add('error', 'variables', col.name, `The collection "${col.name}" is missing in Figma.`); continue; }
    if (!sameList(sc.modes, col.modes)) add('error', 'variables', col.name, `Modes differ. Code: ${col.modes.join(', ')}. Figma: ${sc.modes.join(', ')}.`);
    if (sc.digests) {
      for (const v of col.variables) {
        const got = sc.digests[v.name];
        if (!got) add('error', 'variables', v.name, `Missing in Figma (${col.name}).`);
        else if (got !== expectedDigest(col, v)) add('error', 'variables', v.name, `Differs from code in type, scopes, code syntax, alias or value (${col.name}). Run the plugin audit for the detail.`);
      }
      const names = new Set(col.variables.map((v) => v.name));
      for (const n of Object.keys(sc.digests)) if (!names.has(n)) add('warn', 'variables', n, `In Figma ("${col.name}") but not in code.`);
      continue;
    }
    for (const v of col.variables) {
      const f = sc.vars[v.name];
      if (!f) { add('error', 'variables', v.name, `Missing in Figma (${col.name}).`); continue; }
      if (f.t !== v.figmaType) { add('error', 'variables', v.name, `Type differs. Code expects ${v.figmaType}, Figma has ${f.t}.`); continue; }
      if (!sameList(f.s, v.scopes)) add('warn', 'variables', v.name, `Scopes differ. Code: [${v.scopes}]. Figma: [${f.s}].`);
      if (!f.cs || f.cs !== `var(${v.cssName})`) add('warn', 'variables', v.name, `Code syntax should be var(${v.cssName}). Figma has "${f.cs ?? ''}".`);
      if (v.figmaType === 'STRING') continue; // strings are checked by name only
      for (const mode of col.modes) {
        const key = col.modes.length === 1 ? 'value' : modeKey(mode);
        const want = col.modes.length === 1 ? v : v[key];
        const aliasWant = want.aliasOf ?? null;
        const aliasHave = f.a?.[mode] ?? null;
        if (aliasWant && aliasHave !== aliasWant) add('error', 'variables', v.name, `${mode}: should point at ${aliasWant}, Figma points at ${aliasHave ?? 'a raw value'}.`);
        const wantVal = col.modes.length === 1 ? v.figmaValue : want.figmaValue;
        if (!aliasWant && !same(f.v?.[mode], wantVal)) add('error', 'variables', v.name, `${mode}: code ${wantVal}, Figma ${f.v?.[mode]}.`);
        if (aliasWant && aliasHave === aliasWant && wantVal !== undefined && !same(f.v?.[mode], wantVal)) add('error', 'variables', v.name, `${mode}: resolves to ${f.v?.[mode]} in Figma but ${wantVal} in code.`);
      }
    }
    const names = new Set(col.variables.map((v) => v.name));
    for (const n of Object.keys(sc.vars)) if (!names.has(n)) add('warn', 'variables', n, `In Figma ("${col.name}") but not in code. Add it to the tokens, or remove it from Figma.`);
  }

  /* Styles */
  for (const n of spec.textStyles) if (!snap.textStyles?.includes(n)) add('error', 'styles', n, 'Text style missing in Figma.');
  for (const n of spec.effectStyles) if (!snap.effectStyles?.includes(n)) add('error', 'styles', n, 'Effect style missing in Figma.');

  /* Components: names, props, states */
  for (const c of spec.components) {
    const f = snap.components?.[c.figma.name];
    if (!f) { add('error', 'components', c.name, `No component set named "${c.figma.name}" in Figma.`); continue; }
    if (f.id !== c.figma.nodeId) add('warn', 'components', c.name, `Figma node is ${f.id}, but the map says ${c.figma.nodeId}. Update figma/components.map.json.`);
    for (const [prop, opts] of Object.entries(c.props.variants)) {
      const fp = f.variants?.[prop];
      if (!fp) { if (c.figma.deviations[prop]) add('info', 'components', `${c.name}.${prop}`, `Accepted difference: ${c.figma.deviations[prop].reason}`); else add('error', 'components', `${c.name}.${prop}`, `Code has the prop "${prop}" (${opts.join(' | ')}) but Figma has no property with that name.`); continue; }
      if (!sameList(fp, opts)) add('error', 'components', `${c.name}.${prop}`, `Options differ. Code: ${opts.join(', ')}. Figma: ${fp.join(', ')}.`);
    }
    for (const b of c.props.booleans) {
      const covered = c.figma.stateCovers[b];
      if (covered) { if (!(f.variants?.state ?? []).includes(covered)) add('error', 'components', `${c.name}.${b}`, `Code prop "${b}" should appear as state=${covered} in Figma. It does not.`); }
      else if (f.variants?.[b] || f.bools?.includes(b)) { /* matched by name */ }
      else if (c.figma.deviations[b]) add('info', 'components', `${c.name}.${b}`, `Accepted difference: ${c.figma.deviations[b].reason}`);
      else add('error', 'components', `${c.name}.${b}`, `Code has the boolean "${b}". Figma has no matching property or state.`);
    }
    for (const p of Object.keys(f.variants ?? {})) if (!c.props.variants[p] && !c.props.booleans.includes(p) && !(c.props.named ?? []).includes(p) && !(spec.figmaOnlyProps ?? ['state']).includes(p)) add('warn', 'components', `${c.name}.${p}`, `Figma has the property "${p}" but code does not. Rename it to match code, or add the prop.`);
  }
  return out;
}

export const summarize = (findings) => ({
  error: findings.filter((f) => f.level === 'error').length,
  warn: findings.filter((f) => f.level === 'warn').length,
  info: findings.filter((f) => f.level === 'info').length,
});
