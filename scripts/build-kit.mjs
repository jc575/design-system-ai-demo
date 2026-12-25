// Builds the Second Brain Kit from kit/kit.json and the markdown next to it (ADR 0007).
// npm run build:kit   writes kit/dist/v1/{second-brain-kit.html, journey.svg, second-brain-kit-v1.zip, kit-data.json}
//                     and kit/dist/v1/plugin, the design-practice plugin for Claude Code (one skill that opens the kit's files on demand)
// npm run check:kit   rebuilds in memory and fails if the committed outputs drifted or the manifest is broken.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const KIT = path.join(ROOT, 'kit');
const CHECK = process.argv.includes('--check');
const read = (p) => fs.readFileSync(path.join(KIT, p), 'utf8');
const manifest = JSON.parse(read('kit.json'));
const OUT = path.join(KIT, 'dist', 'v' + manifest.kit.version);
const errors = [];

// ---------- validate ----------
const stepIds = new Set(), resIds = new Set();
for (const s of manifest.steps) { if (stepIds.has(s.id)) errors.push(`duplicate step id ${s.id}`); stepIds.add(s.id); }
for (const r of manifest.resources) { if (resIds.has(r.id)) errors.push(`duplicate resource id ${r.id}`); resIds.add(r.id); }
const stageIds = new Set(manifest.stages.map((s) => s.id));
const tagIds = new Set(manifest.tags);
for (const s of manifest.steps) {
  for (const f of ['why', 'bring', 'actions', 'use', 'save', 'check', 'next']) if (!s[f] || (Array.isArray(s[f]) && !s[f].length)) errors.push(`step ${s.id} is missing ${f}`);
  if (!stageIds.has(s.stage)) errors.push(`step ${s.id} has unknown stage ${s.stage}`);
  for (const u of s.use || []) if (!resIds.has(u)) errors.push(`step ${s.id} uses unknown resource ${u}`);
  for (const n of s.next || []) if (!stepIds.has(n)) errors.push(`step ${s.id} points next to unknown step ${n}`);
  for (const l of s.loop || []) if (!stepIds.has(l.to) || !l.when) errors.push(`step ${s.id} has a broken loop back`);
}
for (const r of manifest.resources) {
  if (!!r.path === !!r.url) errors.push(`resource ${r.id} needs exactly one of path or url`);
  if (r.url && !/^https:\/\//.test(r.url)) errors.push(`resource ${r.id} url must be https`);
  if (r.path && r.path !== 'journey.svg' && !fs.existsSync(path.join(KIT, r.path))) errors.push(`resource ${r.id} file missing: kit/${r.path}`);
  for (const s of r.stages) if (!stageIds.has(s)) errors.push(`resource ${r.id} has unknown stage ${s}`);
  for (const t of r.tags) if (!tagIds.has(t)) errors.push(`resource ${r.id} has unknown tag ${t}`);
}
// Every source file must be listed, so nothing ships that the library cannot find.
const listed = new Set(manifest.resources.filter((r) => r.path).map((r) => r.path));
const walk = (dir) => fs.readdirSync(path.join(KIT, dir), { withFileTypes: true }).flatMap((d) => d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name).split(path.sep).join('/')]);
for (const dir of ['templates', 'methods', 'skills', 'prompts', 'example']) for (const f of walk(dir)) if (!listed.has(f)) errors.push(`kit/${f} is not listed in kit.json resources`);
// Writing rules: no em dashes, no email addresses in anything shipped.
for (const f of [...listed].filter((p) => p !== 'journey.svg')) {
  const t = read(f);
  if (t.includes('\u2014')) errors.push(`kit/${f} contains an em dash`);
  if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(t)) errors.push(`kit/${f} contains an email address`);
}

// ---------- step guides (generated, one per step) ----------
const stageTitle = Object.fromEntries(manifest.stages.map((s) => [s.id, s.title]));
const stepTitle = Object.fromEntries(manifest.steps.map((s) => [s.id, s.title]));
const resById = Object.fromEntries(manifest.resources.map((r) => [r.id, r]));
const pad = (n) => String(n).padStart(2, '0');
const guides = {};
manifest.steps.forEach((s, i) => {
  const p = `guides/${pad(i + 1)}-${s.id}.md`;
  const res = s.use.map((u) => resById[u]).map((r) => `- ${r.title}: ${r.path ? '`' + r.path + '`' : r.url + ' (external, may need access)'}`);
  guides[p] = [
    `# ${pad(i + 1)}. ${s.title}`, '',
    `Stage: ${stageTitle[s.stage]}. Generated from kit.json; edit there, not here.`, '',
    '## Why this matters now', '', s.why, '',
    '## Bring or check first', '', ...s.bring.map((b) => `- ${b}`), '',
    '## Do this', '', ...s.actions.map((a, j) => `${j + 1}. ${a}`), '',
    '## Use these', '', ...res, '',
    '## Save or produce', '', s.save, '',
    '## Ready to move on when', '', s.check, '',
    '## Next', '', ...s.next.map((n) => `- ${stepTitle[n]}`), '',
    ...(s.loop && s.loop.length ? ['## Loop back if', '', ...s.loop.map((l) => `- ${l.when}: go back to ${stepTitle[l.to]}`), ''] : []),
  ].join('\n');
  manifest.resources.push({ id: `guide-${s.id}`, type: 'guide', title: `Guide: ${s.title}`, description: `The ${s.title} step as an editable how-to.`, path: p, stages: [s.stage], tags: s.stage === 'onboard' || s.stage === 'setup' ? ['setup'] : [] });
});

// Journey order for sorting: the first step that uses a resource.
manifest.resources.forEach((r) => {
  const gi = r.id.startsWith('guide-') ? manifest.steps.findIndex((s) => 'guide-' + s.id === r.id) : -1;
  const ui = manifest.steps.findIndex((s) => s.use.includes(r.id));
  r.order = gi >= 0 ? gi : ui >= 0 ? ui : 99;
});

// ---------- journey SVG ----------
function svg(hrefPrefix) {
  const W = 900, NW = 280, NH = 54, CX = 350;
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const pos = {};
  pos['choose-route'] = { x: CX, y: 20 };
  pos['new-to-org'] = { x: 200, y: 120 };
  pos['already-here'] = { x: 500, y: 120 };
  let y = 230;
  for (const s of manifest.steps.slice(3)) { pos[s.id] = { x: CX, y }; y += s.stage === 'setup' && s.id === 'first-update' ? 120 : 90; }
  const H = y + 60;
  // Stage colors match the prompt library's category pills: a -50 fill with a -200 border.
  const fills = { onboard: '#eff6ff', setup: '#ecfdf5', frame: '#fffbeb', shape: '#f5f3ff', ship: '#fff1f2', sustain: '#f0f9ff' };
  const strokes = { onboard: '#bfdbfe', setup: '#a7f3d0', frame: '#fde68a', shape: '#ddd6fe', ship: '#fecdd3', sustain: '#bae6fd' };
  const parts = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" role="group" aria-labelledby="jt jd" font-family="Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif">`);
  parts.push(`<title id="jt">Second Brain Kit: the whole designer journey</title><desc id="jd">Onboarding starts with choosing a route. New to the organization and already works there are two branches that rejoin at second-brain setup. Setup has three steps, then one project runs through twelve steps from intake to maintenance. Dashed arrows on the left show loop backs. Artifacts for each step are on the right.</desc>`);
  parts.push('<style>a rect{transition:stroke .15s}a:focus rect,a:hover rect{stroke:#18181b;stroke-width:2}a:focus{outline:none}text{fill:#18181b}.lbl{font-size:13px;fill:#52525b}.st{font-size:11px;font-weight:600;fill:#71717a;text-transform:uppercase;letter-spacing:.06em}</style>');
  parts.push('<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#a1a1aa"/></marker></defs>');
  // stage labels
  let lastStage = '';
  for (const s of manifest.steps) {
    if (s.stage !== lastStage) { const p = pos[s.id]; parts.push(`<text class="st" x="${s.stage === 'onboard' ? 12 : CX - NW / 2}" y="${p.y - 8}">${esc(stageTitle[s.stage])}</text>`); lastStage = s.stage; }
  }
  const line = (x1, y1, x2, y2) => parts.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#a1a1aa" stroke-width="1.5" marker-end="url(#ah)"/>`);
  // branch and rejoin
  const c = pos['choose-route'], n = pos['new-to-org'], a = pos['already-here'], sf = pos['setup-folder'];
  line(c.x - 40, c.y + NH, n.x, n.y); line(c.x + 40, c.y + NH, a.x, a.y);
  line(n.x, n.y + NH, sf.x - 40, sf.y); line(a.x, a.y + NH, sf.x + 40, sf.y);
  parts.push(`<text class="lbl" x="${sf.x + NW / 2 + 12}" y="${sf.y - 14}">Both routes rejoin here</text>`);
  // sequence
  const seq = manifest.steps.slice(3);
  for (let i = 0; i < seq.length - 1; i++) { const p = pos[seq[i].id], q = pos[seq[i + 1].id]; line(p.x, p.y + NH, q.x, q.y); }
  // loop backs (left lanes), including maintain -> intake
  const loops = [];
  for (const s of manifest.steps) for (const l of s.loop || []) loops.push({ from: s.id, to: l.to, when: l.when });
  loops.push({ from: 'maintain', to: 'intake', when: 'a new project or cycle starts' });
  loops.forEach((l, i) => {
    const p = pos[l.from], q = pos[l.to], left = CX - NW / 2, lane = left - 14 - i * 9;
    parts.push(`<path d="M${left},${p.y + NH / 2} H${lane} V${q.y + NH / 2} H${left}" fill="none" stroke="#a1a1aa" stroke-width="1.3" stroke-dasharray="5 4" marker-end="url(#ah)"><title>Loop back from ${esc(stepTitle[l.from])} to ${esc(stepTitle[l.to])} if ${esc(l.when)}</title></path>`);
  });
  // nodes
  manifest.steps.forEach((s, i) => {
    const p = pos[s.id], w = s.stage === 'onboard' && s.id !== 'choose-route' ? 250 : NW;
    const label = `${i + 1}. ${s.title}`;
    const lines = label.length > 34 ? [label.slice(0, label.lastIndexOf(' ', 34)), label.slice(label.lastIndexOf(' ', 34) + 1)] : [label];
    parts.push(`<a href="${hrefPrefix}#/step/${s.id}" aria-label="Step ${i + 1}: ${esc(s.title)}"><rect x="${p.x - w / 2}" y="${p.y}" width="${w}" height="${NH}" rx="12" fill="${fills[s.stage]}" stroke="${strokes[s.stage]}" stroke-width="1.5"/>` +
      lines.map((t, j) => `<text x="${p.x}" y="${p.y + NH / 2 + 5 + (lines.length === 2 ? (j ? 9 : -9) : 0)}" text-anchor="middle" font-size="14" font-weight="600" letter-spacing="-0.01em">${esc(t)}</text>`).join('') + '</a>');
    if (i < 3) return;
    const arts = s.use.map((u) => resById[u]).filter((r) => r.path && ['template', 'example'].includes(r.type)).slice(0, 2);
    arts.forEach((r, j) => {
      const x = CX + NW / 2 + 20 + j * 190, yy = p.y + 12;
      parts.push(`<a href="${hrefPrefix}#/r/${r.id}" aria-label="Artifact: ${esc(r.title)}"><rect x="${x}" y="${yy}" width="182" height="30" rx="15" fill="#fafafa" stroke="#e4e4e7" stroke-width="1"/><text x="${x + 91}" y="${yy + 20}" text-anchor="middle" font-size="12">${esc(r.type + ': ' + r.path.split('/').pop())}</text></a>`);
    });
  });
  parts.push(`<text class="lbl" x="12" y="${H - 20}">Dashed arrows loop back when evidence or review changes the work. Meetings can happen at any project step.</text>`);
  parts.push('</svg>');
  return parts.join('\n') + '\n';
}
const svgFile = svg('second-brain-kit.html');
const svgInline = svg('');

// ---------- files that ship ----------
const files = {};
for (const p of listed) if (p !== 'journey.svg') files[p] = read(p);
Object.assign(files, guides);
files['journey.svg'] = svgFile;

// ---------- hub ----------
const zipSrc = read('src/zip.js');
const data = JSON.stringify({ manifest, files, svgInline }).replace(/</g, '\\u003c');
const html = read('src/hub.html').replace('__KIT_DATA__', () => data).replace('/*__ZIP_SRC__*/', () => zipSrc);

// ---------- zip ----------
const makeZip = new Function(zipSrc + '\nreturn makeZip;')();
const folder = manifest.kit.folder + '/';
const entries = Object.keys(files).map((p) => ({ path: folder + p, data: files[p] }));
entries.push({ path: folder + 'second-brain-kit.html', data: html });
entries.sort((x, y) => (x.path < y.path ? -1 : x.path > y.path ? 1 : 0));
for (const e of entries) if (e.path.includes('..') || e.path.startsWith('/') || e.path.includes('\\')) errors.push(`unsafe zip path ${e.path}`);
const zip = Buffer.from(makeZip(entries));

// ---------- plugin ----------
// One skill, so an assistant pays for one description per session instead of one per file. The kit's own skills
// ship inside it as lenses/<name>.md, because a nested SKILL.md could be picked up as a skill of its own.
const lens = (t) => t.replace(/skills\/([\w-]+)\/SKILL\.md/g, 'lenses/$1.md');
const plugin = {
  '.claude-plugin/plugin.json': JSON.stringify({ name: 'design-practice', version: manifest.kit.release, description: 'One design practice skill: research, framing, workshops, reviews, decisions and handoff. Opens only the file a task needs.', author: { name: 'Jeremy Candelario' } }, null, 2) + '\n',
  'README.md': '# design-practice\n\nGenerated by `npm run build:kit` from the files in `kit/`. Do not edit here.\n\nInstall in Claude Code:\n\n```\nclaude plugin marketplace add jc575/design-system-ai-demo\nclaude plugin install design-practice@ds-ecosystem-marketplace\n```\n',
  'skills/design-practice/SKILL.md': read('plugin/SKILL.md'),
};
for (const [p, t] of Object.entries(files)) if (/^(templates|methods|guides|example|skills)\/|^SOURCES\.md$/.test(p)) plugin[`skills/design-practice/${lens(p)}`] = lens(t);
// Every file the router names must ship, and every method and lens must be named, so nothing is unreachable.
const router = plugin['skills/design-practice/SKILL.md'];
const shipped = Object.keys(plugin).map((p) => p.replace('skills/design-practice/', ''));
for (const [, p] of router.matchAll(/`((?:methods|lenses)\/[\w-]+\.md)`/g)) if (!shipped.includes(p)) errors.push(`plugin router names a missing file: ${p}`);
for (const p of shipped) if (/^(methods|lenses)\//.test(p) && !router.includes('`' + p + '`')) errors.push(`plugin router does not name ${p}`);
const market = JSON.parse(fs.readFileSync(path.join(ROOT, '.claude-plugin/marketplace.json'), 'utf8')).plugins.find((p) => p.name === 'design-practice');
if (market?.source !== `./kit/dist/v${manifest.kit.version}/plugin`) errors.push('.claude-plugin/marketplace.json does not point design-practice at the built plugin');

if (errors.length) { console.error('Kit manifest problems:\n- ' + errors.join('\n- ')); process.exit(1); }

// kit-data.json is the contract other front ends read (the prompt library at prompt-library-amber.vercel.app/kit).
// They render it in their own design and never copy the files, so this manifest stays the one source.
const shared = JSON.stringify({ schema: 1, source: 'https://github.com/jc575/design-system-ai-demo/tree/main/kit', zip: `https://design-system-ai-demo.vercel.app/kit/${manifest.kit.folder}.zip`, manifest, files: Object.fromEntries(Object.entries(files).filter(([n]) => n !== 'journey.svg')) }, null, 1) + '\n';
const outputs = { 'second-brain-kit.html': Buffer.from(html), 'journey.svg': Buffer.from(svgFile), [manifest.kit.folder + '.zip']: zip, 'kit-data.json': Buffer.from(shared) };
for (const [p, t] of Object.entries(plugin)) outputs[`plugin/${p}`] = Buffer.from(t);
// A plugin file left over from a renamed or deleted source would still install, so it counts as drift.
const pluginDir = path.join(OUT, 'plugin');
const stale = fs.existsSync(pluginDir) ? fs.readdirSync(pluginDir, { recursive: true, withFileTypes: true }).filter((d) => d.isFile()).map((d) => path.relative(OUT, path.join(d.parentPath ?? d.path, d.name)).split(path.sep).join('/')).filter((p) => !outputs[p]) : [];
if (CHECK) {
  const drift = Object.entries(outputs).filter(([n, b]) => { const f = path.join(OUT, n); return !fs.existsSync(f) || !fs.readFileSync(f).equals(b); }).map(([n]) => n).concat(stale);
  if (drift.length) { console.error(`Kit outputs are out of date: ${drift.join(', ')}. Run npm run build:kit and commit kit/dist.`); process.exit(1); }
  console.log(`Kit OK: ${manifest.steps.length} steps, ${manifest.resources.length} resources, ${entries.length} files in the ZIP, outputs match kit/dist/v${manifest.kit.version}.`);
} else {
  fs.mkdirSync(OUT, { recursive: true });
  for (const p of stale) fs.rmSync(path.join(OUT, p));
  for (const [n, b] of Object.entries(outputs)) { fs.mkdirSync(path.dirname(path.join(OUT, n)), { recursive: true }); fs.writeFileSync(path.join(OUT, n), b); }
  console.log(`Built kit/dist/v${manifest.kit.version}: ${entries.length} files in the ZIP, hub ${Math.round(html.length / 1024)} KB.`);
}
