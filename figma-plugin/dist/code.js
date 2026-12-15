"use strict";
(() => {
  // figma-plugin/src/compare.js
  var norm = (v) => typeof v === "string" ? v.toLowerCase() : v;
  var same = (a, b) => typeof a === "number" && typeof b === "number" ? Math.abs(a - b) < 0.01 : norm(a) === norm(b);
  var sameList = (a = [], b = []) => a.length === b.length && [...a].sort().every((x, i) => x === [...b].sort()[i]);
  var modeKey = (m) => m.toLowerCase().replace(/\s+/g, "-");
  var hash = (str) => {
    let h = 5381;
    for (let i = 0; i < str.length; i++) h = (h << 5) + h + str.charCodeAt(i) >>> 0;
    return h.toString(36);
  };
  var num = (n) => String(+Number(n).toFixed(3));
  var canon = ({ name, type, scopes, syntax, modes }) => [name, type, [...scopes].sort().join("+"), syntax, modes.map((m) => m.alias ? "a:" + m.alias : "v:" + (type === "STRING" ? "" : type === "FLOAT" ? num(m.value) : String(m.value).toLowerCase())).join(",")].join("|");
  var expectedDigest = (col, v) => hash(canon({ name: v.name, type: v.figmaType, scopes: v.scopes, syntax: `var(${v.cssName})`, modes: col.modes.map((m) => {
    var _a;
    const w = col.modes.length === 1 ? v : v[modeKey(m)];
    return { alias: (_a = w.aliasOf) != null ? _a : null, value: w.figmaValue };
  }) }));
  function compare(spec, snap) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p, _q, _r, _s, _t;
    const out = [];
    const add = (level, area, name, message) => out.push({ level, area, name, message });
    if (!snap.syncedHash) add("error", "version", "snapshot", "The snapshot does not say which code version it was synced to. Run Sync from code, then export a new snapshot.");
    else if (snap.syncedHash !== spec.hash) add("error", "version", "snapshot", `Figma was last synced to code ${snap.syncedHash}, but the code is now ${spec.hash}. Run the plugin: Sync from code, then Export snapshot.`);
    for (const col of spec.collections) {
      const sc = (_a = snap.collections) == null ? void 0 : _a[col.name];
      if (!sc) {
        add("error", "variables", col.name, `The collection "${col.name}" is missing in Figma.`);
        continue;
      }
      if (!sameList(sc.modes, col.modes)) add("error", "variables", col.name, `Modes differ. Code: ${col.modes.join(", ")}. Figma: ${sc.modes.join(", ")}.`);
      if (sc.digests) {
        for (const v of col.variables) {
          const got = sc.digests[v.name];
          if (!got) add("error", "variables", v.name, `Missing in Figma (${col.name}).`);
          else if (got !== expectedDigest(col, v)) add("error", "variables", v.name, `Differs from code in type, scopes, code syntax, alias or value (${col.name}). Run the plugin audit for the detail.`);
        }
        const names2 = new Set(col.variables.map((v) => v.name));
        for (const n of Object.keys(sc.digests)) if (!names2.has(n)) add("warn", "variables", n, `In Figma ("${col.name}") but not in code.`);
        continue;
      }
      for (const v of col.variables) {
        const f = sc.vars[v.name];
        if (!f) {
          add("error", "variables", v.name, `Missing in Figma (${col.name}).`);
          continue;
        }
        if (f.t !== v.figmaType) {
          add("error", "variables", v.name, `Type differs. Code expects ${v.figmaType}, Figma has ${f.t}.`);
          continue;
        }
        if (!sameList(f.s, v.scopes)) add("warn", "variables", v.name, `Scopes differ. Code: [${v.scopes}]. Figma: [${f.s}].`);
        if (!f.cs || f.cs !== `var(${v.cssName})`) add("warn", "variables", v.name, `Code syntax should be var(${v.cssName}). Figma has "${(_b = f.cs) != null ? _b : ""}".`);
        if (v.figmaType === "STRING") continue;
        for (const mode of col.modes) {
          const key = col.modes.length === 1 ? "value" : modeKey(mode);
          const want = col.modes.length === 1 ? v : v[key];
          const aliasWant = (_c = want.aliasOf) != null ? _c : null;
          const aliasHave = (_e = (_d = f.a) == null ? void 0 : _d[mode]) != null ? _e : null;
          if (aliasWant && aliasHave !== aliasWant) add("error", "variables", v.name, `${mode}: should point at ${aliasWant}, Figma points at ${aliasHave != null ? aliasHave : "a raw value"}.`);
          const wantVal = col.modes.length === 1 ? v.figmaValue : want.figmaValue;
          if (!aliasWant && !same((_f = f.v) == null ? void 0 : _f[mode], wantVal)) add("error", "variables", v.name, `${mode}: code ${wantVal}, Figma ${(_g = f.v) == null ? void 0 : _g[mode]}.`);
          if (aliasWant && aliasHave === aliasWant && wantVal !== void 0 && !same((_h = f.v) == null ? void 0 : _h[mode], wantVal)) add("error", "variables", v.name, `${mode}: resolves to ${(_i = f.v) == null ? void 0 : _i[mode]} in Figma but ${wantVal} in code.`);
        }
      }
      const names = new Set(col.variables.map((v) => v.name));
      for (const n of Object.keys(sc.vars)) if (!names.has(n)) add("warn", "variables", n, `In Figma ("${col.name}") but not in code. Add it to the tokens, or remove it from Figma.`);
    }
    for (const n of spec.textStyles) if (!((_j = snap.textStyles) == null ? void 0 : _j.includes(n))) add("error", "styles", n, "Text style missing in Figma.");
    for (const n of spec.effectStyles) if (!((_k = snap.effectStyles) == null ? void 0 : _k.includes(n))) add("error", "styles", n, "Effect style missing in Figma.");
    for (const c of spec.components) {
      const f = (_l = snap.components) == null ? void 0 : _l[c.figma.name];
      if (!f) {
        add("error", "components", c.name, `No component set named "${c.figma.name}" in Figma.`);
        continue;
      }
      if (f.id !== c.figma.nodeId) add("warn", "components", c.name, `Figma node is ${f.id}, but the map says ${c.figma.nodeId}. Update figma/components.map.json.`);
      for (const [prop, opts] of Object.entries(c.props.variants)) {
        const fp = (_m = f.variants) == null ? void 0 : _m[prop];
        if (!fp) {
          if (c.figma.deviations[prop]) add("info", "components", `${c.name}.${prop}`, `Accepted difference: ${c.figma.deviations[prop].reason}`);
          else add("error", "components", `${c.name}.${prop}`, `Code has the prop "${prop}" (${opts.join(" | ")}) but Figma has no property with that name.`);
          continue;
        }
        if (!sameList(fp, opts)) add("error", "components", `${c.name}.${prop}`, `Options differ. Code: ${opts.join(", ")}. Figma: ${fp.join(", ")}.`);
      }
      for (const b of c.props.booleans) {
        const covered = c.figma.stateCovers[b];
        if (covered) {
          if (!((_o = (_n = f.variants) == null ? void 0 : _n.state) != null ? _o : []).includes(covered)) add("error", "components", `${c.name}.${b}`, `Code prop "${b}" should appear as state=${covered} in Figma. It does not.`);
        } else if (((_p = f.variants) == null ? void 0 : _p[b]) || ((_q = f.bools) == null ? void 0 : _q.includes(b))) {
        } else if (c.figma.deviations[b]) add("info", "components", `${c.name}.${b}`, `Accepted difference: ${c.figma.deviations[b].reason}`);
        else add("error", "components", `${c.name}.${b}`, `Code has the boolean "${b}". Figma has no matching property or state.`);
      }
      for (const p of Object.keys((_r = f.variants) != null ? _r : {})) if (!c.props.variants[p] && !c.props.booleans.includes(p) && !((_s = c.props.named) != null ? _s : []).includes(p) && !((_t = spec.figmaOnlyProps) != null ? _t : ["state"]).includes(p)) add("warn", "components", `${c.name}.${p}`, `Figma has the property "${p}" but code does not. Rename it to match code, or add the prop.`);
    }
    return out;
  }
  var summarize = (findings) => ({
    error: findings.filter((f) => f.level === "error").length,
    warn: findings.filter((f) => f.level === "warn").length,
    info: findings.filter((f) => f.level === "info").length
  });

  // figma-plugin/src/figma.js
  var hex = ({ r, g, b, a = 1 }) => "#" + [r, g, b].map((x) => Math.round(x * 255).toString(16).padStart(2, "0")).join("") + (a < 1 ? Math.round(a * 255).toString(16).padStart(2, "0") : "");
  var unhex = (h) => {
    const m = h.replace("#", "");
    return { r: parseInt(m.slice(0, 2), 16) / 255, g: parseInt(m.slice(2, 4), 16) / 255, b: parseInt(m.slice(4, 6), 16) / 255, a: m.length === 8 ? parseInt(m.slice(6, 8), 16) / 255 : 1 };
  };
  var round = (n) => Math.round(n * 1e3) / 1e3;
  async function loadPages() {
    try {
      await figma.loadAllPagesAsync();
    } catch (e) {
    }
  }
  async function takeSnapshot({ syncedHash, compact = false } = {}) {
    var _a, _b, _c, _d, _e, _f;
    const cols = await figma.variables.getLocalVariableCollectionsAsync();
    const all = await figma.variables.getLocalVariablesAsync();
    const byId = Object.fromEntries(all.map((v) => [v.id, v]));
    const finalValue = (v, modeId, depth = 0) => {
      const raw = v.valuesByMode[modeId];
      if (raw && typeof raw === "object" && raw.type === "VARIABLE_ALIAS" && depth < 8) {
        const t = byId[raw.id];
        const tc = cols.find((c) => c.id === t.variableCollectionId);
        return finalValue(t, tc.defaultModeId in t.valuesByMode ? Object.keys(t.valuesByMode)[0] : Object.keys(t.valuesByMode)[0], depth + 1);
      }
      return raw;
    };
    const collections = {};
    for (const c of cols) {
      const vars = {};
      for (const v of all.filter((x) => x.variableCollectionId === c.id)) {
        const rec = { t: v.resolvedType, s: v.scopes, cs: (_b = (_a = v.codeSyntax) == null ? void 0 : _a.WEB) != null ? _b : null, v: {}, a: {} };
        for (const m of c.modes) {
          const raw = v.valuesByMode[m.modeId];
          const isAlias = raw && typeof raw === "object" && raw.type === "VARIABLE_ALIAS";
          if (isAlias) rec.a[m.name] = (_d = (_c = byId[raw.id]) == null ? void 0 : _c.name) != null ? _d : null;
          const val = finalValue(v, m.modeId);
          rec.v[m.name] = v.resolvedType === "COLOR" ? hex(val) : v.resolvedType === "FLOAT" ? round(val) : val;
        }
        vars[v.name] = rec;
      }
      if (compact) {
        const digests = {};
        for (const [name, r] of Object.entries(vars)) digests[name] = hash(canon({ name, type: r.t, scopes: (_e = r.s) != null ? _e : [], syntax: (_f = r.cs) != null ? _f : "", modes: c.modes.map((m) => r.a[m.name] ? { alias: r.a[m.name] } : { value: r.v[m.name] }) }));
        collections[c.name] = { modes: c.modes.map((m) => m.name), digests };
      } else collections[c.name] = { modes: c.modes.map((m) => m.name), vars };
    }
    const components = {};
    const visit = (page) => {
      for (const n of page.findAllWithCriteria({ types: ["COMPONENT_SET", "COMPONENT"] })) {
        if (n.type === "COMPONENT" && n.parent && n.parent.type === "COMPONENT_SET") continue;
        const defs = n.componentPropertyDefinitions;
        const variants = {}, bools = [];
        for (const [k, d] of Object.entries(defs)) {
          const name = k.split("#")[0];
          if (d.type === "VARIANT") variants[name] = d.variantOptions;
          if (d.type === "BOOLEAN") bools.push(name);
        }
        components[n.name] = { id: n.id, page: page.name, variants, bools };
      }
    };
    await loadPages();
    for (const p of figma.root.children) {
      if (!components) break;
      try {
        await figma.setCurrentPageAsync(p);
      } catch (e) {
      }
      visit(p);
    }
    return {
      pluginVersion: "0.1.0",
      syncedHash: syncedHash != null ? syncedHash : figma.root.getSharedPluginData("ds.parity", "syncedHash") || null,
      collections,
      textStyles: figma.getLocalTextStyles().map((s) => s.name),
      effectStyles: figma.getLocalEffectStyles().map((s) => s.name),
      components
    };
  }
  async function syncFromCode(spec, { dryRun = true, collectionSuffix = "" } = {}) {
    var _a;
    const changes = [];
    const cols = await figma.variables.getLocalVariableCollectionsAsync();
    const all = await figma.variables.getLocalVariablesAsync();
    const touched = {};
    for (const col of spec.collections) {
      const cname = col.name + collectionSuffix;
      let fc = cols.find((c) => c.name === cname);
      if (!fc) {
        changes.push({ action: "create", name: cname, detail: `collection with modes ${col.modes.join(", ")}` });
        if (!dryRun) {
          fc = figma.variables.createVariableCollection(cname);
          fc.renameMode(fc.modes[0].modeId, col.modes[0]);
          for (const m of col.modes.slice(1)) fc.addMode(m);
          cols.push(fc);
        }
      }
      if (fc) {
        for (const m of col.modes) if (!fc.modes.some((x) => x.name === m)) {
          changes.push({ action: "create", name: `${cname} / ${m}`, detail: "mode" });
          if (!dryRun) fc.addMode(m);
        }
      }
      touched[col.name] = fc;
    }
    const lookup = (collName, name) => {
      const fc = touched[collName];
      return fc ? all.find((v) => v.variableCollectionId === fc.id && v.name === name) : null;
    };
    for (const col of spec.collections) {
      const fc = touched[col.name];
      for (const v of col.variables) {
        let fv = lookup(col.name, v.name);
        if (!fv) {
          changes.push({ action: "create", name: v.name, detail: `${v.figmaType} in ${col.name}` });
          if (dryRun) continue;
          fv = figma.variables.createVariable(v.name, fc, v.figmaType);
          all.push(fv);
        }
        if (!dryRun) {
          fv.scopes = v.scopes;
          fv.setVariableCodeSyntax("WEB", `var(${v.cssName})`);
        }
        for (const m of col.modes) {
          const mode = fc.modes.find((x) => x.name === m);
          const want = col.modes.length === 1 ? v : v[modeKey(m)];
          let value;
          if (want.aliasOf) {
            const target = lookup("Primitives", want.aliasOf);
            if (!target) {
              changes.push({ action: "skip", name: v.name, detail: `alias target ${want.aliasOf} missing` });
              continue;
            }
            value = { type: "VARIABLE_ALIAS", id: target.id };
          } else if (v.figmaType === "COLOR") value = unhex((_a = want.figmaValue) != null ? _a : want.value);
          else if (v.figmaType === "FLOAT") value = want.figmaValue;
          else value = want.value;
          const cur = fv && mode ? fv.valuesByMode[mode.modeId] : void 0;
          const curStr = cur && typeof cur === "object" ? cur.type === "VARIABLE_ALIAS" ? "alias:" + cur.id : hex(cur) : cur;
          const wantStr = value && typeof value === "object" ? value.type === "VARIABLE_ALIAS" ? "alias:" + value.id : hex(value) : value;
          if (curStr !== wantStr && !(typeof curStr === "number" && Math.abs(curStr - wantStr) < 0.01)) {
            if (cur !== void 0) changes.push({ action: "update", name: v.name, detail: `${m}: ${curStr} to ${wantStr}` });
            if (!dryRun) fv.setValueForMode(mode.modeId, value);
          }
        }
      }
    }
    return { dryRun, changes, created: changes.filter((c) => c.action === "create").length, updated: changes.filter((c) => c.action === "update").length };
  }

  // figma-plugin/src/propose.js
  var norm2 = (v) => typeof v === "string" ? v.toLowerCase() : v;
  var same2 = (a, b) => typeof a === "number" && typeof b === "number" ? Math.abs(a - b) < 0.01 : norm2(a) === norm2(b);
  var PROPOSAL_KIND = "ds-token-proposal";
  var figmaDigest = (name, rec, modes) => {
    var _a, _b;
    return hash(canon({ name, type: rec.t, scopes: (_a = rec.s) != null ? _a : [], syntax: (_b = rec.cs) != null ? _b : "", modes: modes.map((m) => {
      var _a2, _b2;
      return ((_a2 = rec.a) == null ? void 0 : _a2[m]) ? { alias: rec.a[m] } : { value: (_b2 = rec.v) == null ? void 0 : _b2[m] };
    }) }));
  };
  function buildProposal(spec, snap, { note = "" } = {}) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j;
    const changes = [];
    const digests = {};
    const skipped = [];
    for (const col of spec.collections) {
      const sc = (_a = snap.collections) == null ? void 0 : _a[col.name];
      if (!(sc == null ? void 0 : sc.vars)) {
        skipped.push(`${col.name}: no full snapshot for this collection`);
        continue;
      }
      for (const v of col.variables) {
        const f = sc.vars[v.name];
        if (!f) continue;
        if (f.t !== v.figmaType) {
          skipped.push(`${v.name}: type changed in Figma (${v.figmaType} to ${f.t}). Types change in code only.`);
          continue;
        }
        let changed = false;
        for (const mode of col.modes) {
          const want = col.modes.length === 1 ? { aliasOf: (_b = v.aliasOf) != null ? _b : null, figmaValue: v.figmaValue } : v[modeKey(mode)];
          const aliasHave = (_d = (_c = f.a) == null ? void 0 : _c[mode]) != null ? _d : null;
          const aliasWant = (_e = want.aliasOf) != null ? _e : null;
          if (aliasHave !== aliasWant) {
            changes.push(aliasHave ? { collection: col.name, name: v.name, cssName: v.cssName, mode, from: aliasWant != null ? aliasWant : want.figmaValue, to: { alias: aliasHave } } : { collection: col.name, name: v.name, cssName: v.cssName, mode, from: aliasWant != null ? aliasWant : want.figmaValue, to: { value: (_f = f.v) == null ? void 0 : _f[mode] } });
            changed = true;
          } else if (!aliasHave && v.figmaType !== "STRING" && !same2((_g = f.v) == null ? void 0 : _g[mode], want.figmaValue)) {
            changes.push({ collection: col.name, name: v.name, cssName: v.cssName, mode, from: want.figmaValue, to: { value: (_h = f.v) == null ? void 0 : _h[mode] } });
            changed = true;
          }
        }
        if (changed) ((_j = digests[_i = col.name]) != null ? _j : digests[_i] = {})[v.name] = figmaDigest(v.name, f, col.modes);
      }
    }
    return { kind: PROPOSAL_KIND, version: 1, baseHash: spec.hash, note, changes, digests, skipped };
  }
  var describeChange = (c) => {
    var _a, _b;
    return `${c.name} (${c.mode}): ${(_a = c.from) != null ? _a : "nothing"} to ${(_b = c.to.alias) != null ? _b : c.to.value}`;
  };

  // figma-plugin/src/main.js
  var PROPOSAL_FORM = "https://github.com/jc575/design-system-ai-demo/issues/new?template=token-proposal.yml";
  figma.showUI(__html__, { width: 460, height: 560, themeColors: true });
  figma.ui.onmessage = async (msg) => {
    try {
      if (msg.type === "snapshot") {
        const snap = await takeSnapshot({ compact: true });
        figma.ui.postMessage({ type: "snapshot", snapshot: snap });
      }
      if (msg.type === "audit") {
        const snap = await takeSnapshot();
        const findings = compare(msg.spec, snap);
        figma.ui.postMessage({ type: "audit", findings, summary: summarize(findings), specHash: msg.spec.hash, snapshotHash: snap.syncedHash });
      }
      if (msg.type === "propose") {
        const snap = await takeSnapshot();
        const proposal = buildProposal(msg.spec, snap, { note: msg.note || "" });
        figma.ui.postMessage({ type: "propose", proposal, lines: proposal.changes.map(describeChange) });
      }
      if (msg.type === "open-form") figma.openExternal(PROPOSAL_FORM);
      if (msg.type === "sync") {
        const result = await syncFromCode(msg.spec, { dryRun: !msg.apply });
        if (msg.apply) {
          figma.root.setSharedPluginData("ds.parity", "syncedHash", msg.spec.hash);
          await logSync(msg.spec, result);
        }
        figma.ui.postMessage({ type: "sync", result, applied: !!msg.apply });
      }
    } catch (e) {
      figma.ui.postMessage({ type: "error", message: String(e && e.message ? e.message : e) });
    }
  };
  async function logSync(spec, result) {
    const page = figma.root.children.find((p) => p.name === "\u21AA Changelog");
    if (!page) return;
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
    let log = page.findOne((n) => n.type === "TEXT" && n.name === "Sync log");
    if (!log) {
      log = figma.createText();
      log.name = "Sync log";
      log.characters = "Sync log";
      log.x = 0;
      log.y = 800;
      page.appendChild(log);
    }
    log.characters += `
${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}  code ${spec.hash} (v${spec.version}): ${result.created} created, ${result.updated} updated`;
  }
})();
