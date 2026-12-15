// The part that touches Figma. Reads the file into a snapshot, and applies tokens from code.
// Written to also run through the Figma MCP "use_figma" tool, which is how it is tested without a person clicking.
// Rules: never deletes anything. Sync only creates and updates variables. Styles and components are reported, never rewritten.

import { hash, canon, modeKey } from './compare.js';
const hex = ({ r, g, b, a = 1 }) => '#' + [r, g, b].map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('') + (a < 1 ? Math.round(a * 255).toString(16).padStart(2, '0') : '');
const unhex = (h) => { const m = h.replace('#', ''); return { r: parseInt(m.slice(0, 2), 16) / 255, g: parseInt(m.slice(2, 4), 16) / 255, b: parseInt(m.slice(4, 6), 16) / 255, a: m.length === 8 ? parseInt(m.slice(6, 8), 16) / 255 : 1 }; };
const round = (n) => Math.round(n * 1000) / 1000;

async function loadPages() {
  try { await figma.loadAllPagesAsync(); } catch (e) { /* the use_figma tool does not support this; pages are visited one by one below */ }
}

export async function takeSnapshot({ syncedHash, compact = false } = {}) {
  const cols = await figma.variables.getLocalVariableCollectionsAsync();
  const all = await figma.variables.getLocalVariablesAsync();
  const byId = Object.fromEntries(all.map((v) => [v.id, v]));
  const finalValue = (v, modeId, depth = 0) => {
    const raw = v.valuesByMode[modeId];
    if (raw && typeof raw === 'object' && raw.type === 'VARIABLE_ALIAS' && depth < 8) { const t = byId[raw.id]; const tc = cols.find((c) => c.id === t.variableCollectionId); return finalValue(t, tc.defaultModeId in t.valuesByMode ? Object.keys(t.valuesByMode)[0] : Object.keys(t.valuesByMode)[0], depth + 1); }
    return raw;
  };
  const collections = {};
  for (const c of cols) {
    const vars = {};
    for (const v of all.filter((x) => x.variableCollectionId === c.id)) {
      const rec = { t: v.resolvedType, s: v.scopes, cs: v.codeSyntax?.WEB ?? null, v: {}, a: {} };
      for (const m of c.modes) {
        const raw = v.valuesByMode[m.modeId];
        const isAlias = raw && typeof raw === 'object' && raw.type === 'VARIABLE_ALIAS';
        if (isAlias) rec.a[m.name] = byId[raw.id]?.name ?? null;
        const val = finalValue(v, m.modeId);
        rec.v[m.name] = v.resolvedType === 'COLOR' ? hex(val) : v.resolvedType === 'FLOAT' ? round(val) : val;
      }
      vars[v.name] = rec;
    }
    if (compact) {
      const digests = {};
      for (const [name, r] of Object.entries(vars)) digests[name] = hash(canon({ name, type: r.t, scopes: r.s ?? [], syntax: r.cs ?? '', modes: c.modes.map((m) => (r.a[m.name] ? { alias: r.a[m.name] } : { value: r.v[m.name] })) }));
      collections[c.name] = { modes: c.modes.map((m) => m.name), digests };
    } else collections[c.name] = { modes: c.modes.map((m) => m.name), vars };
  }
  const components = {};
  const visit = (page) => {
    for (const n of page.findAllWithCriteria({ types: ['COMPONENT_SET', 'COMPONENT'] })) {
      if (n.type === 'COMPONENT' && n.parent && n.parent.type === 'COMPONENT_SET') continue;
      const defs = n.componentPropertyDefinitions; // safe: n is a set or a standalone component
      const variants = {}, bools = [];
      for (const [k, d] of Object.entries(defs)) {
        const name = k.split('#')[0];
        if (d.type === 'VARIANT') variants[name] = d.variantOptions;
        if (d.type === 'BOOLEAN') bools.push(name);
      }
      components[n.name] = { id: n.id, page: page.name, variants, bools };
    }
  };
  await loadPages();
  for (const p of figma.root.children) { if (!components) break; try { await figma.setCurrentPageAsync(p); } catch (e) { /* already loaded */ } visit(p); }
  return {
    pluginVersion: '0.1.0',
    syncedHash: syncedHash ?? (figma.root.getSharedPluginData('ds.parity', 'syncedHash') || null),
    collections,
    textStyles: figma.getLocalTextStyles().map((s) => s.name),
    effectStyles: figma.getLocalEffectStyles().map((s) => s.name),
    components,
  };
}

/** Apply tokens from code. dryRun (the default) only lists what would change. */
export async function syncFromCode(spec, { dryRun = true, collectionSuffix = '' } = {}) {
  const changes = [];
  const cols = await figma.variables.getLocalVariableCollectionsAsync();
  const all = await figma.variables.getLocalVariablesAsync();
  const touched = {};
  for (const col of spec.collections) {
    const cname = col.name + collectionSuffix;
    let fc = cols.find((c) => c.name === cname);
    if (!fc) { changes.push({ action: 'create', name: cname, detail: `collection with modes ${col.modes.join(', ')}` }); if (!dryRun) { fc = figma.variables.createVariableCollection(cname); fc.renameMode(fc.modes[0].modeId, col.modes[0]); for (const m of col.modes.slice(1)) fc.addMode(m); cols.push(fc); } }
    // A collection that exists but lacks a mode the code has (for example a new High contrast theme) gets the mode added.
    if (fc) for (const m of col.modes) if (!fc.modes.some((x) => x.name === m)) { changes.push({ action: 'create', name: `${cname} / ${m}`, detail: 'mode' }); if (!dryRun) fc.addMode(m); } // Figma copies the new mode's values from the last mode, not the default one. The loop below sets every value, so that copy never survives.
    touched[col.name] = fc;
  }
  const lookup = (collName, name) => { const fc = touched[collName]; return fc ? all.find((v) => v.variableCollectionId === fc.id && v.name === name) : null; };
  for (const col of spec.collections) {
    const fc = touched[col.name];
    for (const v of col.variables) {
      let fv = lookup(col.name, v.name);
      if (!fv) { changes.push({ action: 'create', name: v.name, detail: `${v.figmaType} in ${col.name}` }); if (dryRun) continue; fv = figma.variables.createVariable(v.name, fc, v.figmaType); all.push(fv); }
      if (!dryRun) { fv.scopes = v.scopes; fv.setVariableCodeSyntax('WEB', `var(${v.cssName})`); }
      for (const m of col.modes) {
        const mode = fc.modes.find((x) => x.name === m);
        const want = col.modes.length === 1 ? v : v[modeKey(m)];
        let value;
        if (want.aliasOf) { const target = lookup('Primitives', want.aliasOf); if (!target) { changes.push({ action: 'skip', name: v.name, detail: `alias target ${want.aliasOf} missing` }); continue; } value = { type: 'VARIABLE_ALIAS', id: target.id }; }
        else if (v.figmaType === 'COLOR') value = unhex(want.figmaValue ?? want.value);
        else if (v.figmaType === 'FLOAT') value = want.figmaValue;
        else value = want.value;
        const cur = fv && mode ? fv.valuesByMode[mode.modeId] : undefined;
        const curStr = cur && typeof cur === 'object' ? (cur.type === 'VARIABLE_ALIAS' ? 'alias:' + cur.id : hex(cur)) : cur;
        const wantStr = value && typeof value === 'object' ? (value.type === 'VARIABLE_ALIAS' ? 'alias:' + value.id : hex(value)) : value;
        if (curStr !== wantStr && !(typeof curStr === 'number' && Math.abs(curStr - wantStr) < 0.01)) { if (cur !== undefined) changes.push({ action: 'update', name: v.name, detail: `${m}: ${curStr} to ${wantStr}` }); if (!dryRun) fv.setValueForMode(mode.modeId, value); }
      }
    }
  }
  return { dryRun, changes, created: changes.filter((c) => c.action === 'create').length, updated: changes.filter((c) => c.action === 'update').length };
}
