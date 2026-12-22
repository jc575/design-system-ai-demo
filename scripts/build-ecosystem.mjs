// Builds the ecosystem map from its one source, ecosystem/ecosystem.json, and checks that nothing is a one way trip.
//   npm run build:ecosystem   writes ecosystem/dist/map.svg, ecosystem/dist/index.html and the table in docs/navigation.md
//   npm run check:ecosystem   fails if outputs drifted, a place has no way back, or a link's proof is missing in the repo
//   npm run check:ecosystem -- --live   also opens the live pages and looks for each promised link
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
const E = JSON.parse(readFileSync('ecosystem/ecosystem.json', 'utf8'));
const S = Object.fromEntries(E.surfaces.map((s) => [s.id, s]));
const L = Object.fromEntries(E.layers.map((l) => [l.id, l]));
const check = process.argv.includes('--check'), live = process.argv.includes('--live');
const errors = [];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ---------- rules ---------- */
for (const s of E.surfaces) {
  if (!L[s.layer]) errors.push(`${s.id}: unknown layer ${s.layer}`);
  for (const k of ['name', 'url', 'access', 'question', 'job', 'for', 'not']) if (!s[k]) errors.push(`${s.id}: missing ${k}`);
  if (!E.connections.some((c) => c.a === s.id || c.b === s.id)) errors.push(`${s.id}: nothing connects to it`);
}
for (const [i, c] of E.connections.entries()) {
  const n = `connection ${i + 1} (${c.a} and ${c.b})`;
  if (!S[c.a] || !S[c.b]) { errors.push(`${n}: unknown place`); continue; }
  if (!c.there || !c.back || !c.thereAt || !c.backAt) errors.push(`${n}: one way trip. Say how you get there and how you get back`);
  for (const p of [c.thereProof, c.backProof]) {
    if (!p) errors.push(`${n}: a direction has no proof`);
  }
}
const joined = (a, b) => E.connections.some((c) => (c.a === a && c.b === b) || (c.a === b && c.b === a));
for (const j of E.journeys) j.path.forEach((id, i) => {
  if (!S[id]) errors.push(`${j.who}: unknown place ${id}`);
  // A step may use a drawn connection, or the strip when the next place is on it.
  else if (i && !joined(j.path[i - 1], id) && !S[id].strip) errors.push(`${j.who}: no link from ${j.path[i - 1]} to ${id}`);
});

/* ---------- the drawing ---------- */
const CW = 236, CH = 132, GX = 104, GY = 96, X0 = 150, Y0 = 24;
const cx = (c) => X0 + (c - 1) * (CW + GX), ry = (r) => Y0 + (r - 1) * (CH + GY);
const POS = { intake: [1, 1], portfolio: [2, 1], notion: [3, 1], northwind: [4, 1], prompts: [2, 2], 'second-brain': [3, 2], 'offline-kit': [4, 2], 'website-kit': [1, 3], storybook: [2, 3, 2], figma: [4, 3], consumer: [1, 4], repo: [2, 4, 2] };
const box = (id) => { const [c, r, span = 1] = POS[id]; const x = cx(c), y = ry(r), w = CW * span + GX * (span - 1); return { x, y, w, r: x + w, b: y + CH, mx: x + w / 2, my: y + CH / 2 }; };
const TINT = { arrive: ['#eff6ff', '#bfdbfe', '#1d4ed8'], learn: ['#f5f3ff', '#ddd6fe', '#6d28d9'], use: ['#ecfdf5', '#a7f3d0', '#047857'], source: ['#fffbeb', '#fde68a', '#92400e'] };
const W = X0 + 4 * CW + 3 * GX + 48, H = Y0 + 4 * CH + 3 * GY + 24;
const wrap = (t, n) => t.split(' ').reduce((a, w) => { const l = a[a.length - 1]; if ((l + ' ' + w).trim().length > n) a.push(w); else a[a.length - 1] = (l + ' ' + w).trim(); return a; }, ['']);
const across = (a, b) => { const p = box(a), q = box(b); return { d: `M${p.r} ${p.my}H${q.x}`, n: [(p.r + q.x) / 2, p.my] }; };
const down = (a, b, x) => { const p = box(a), q = box(b); return { d: `M${x} ${p.b}V${q.y}`, n: [x, (p.b + q.y) / 2] }; };
const route = (a, b) => {
  const k = `${a}>${b}`, P = box('portfolio'), N = box('notion'), SB = box('storybook'), F = box('figma'), R = box('repo');
  if (k === 'portfolio>storybook') { const gx = P.x - GX / 2, y1 = P.b + GY / 2, y2 = SB.y - GY / 2; return { d: `M${P.x + 48} ${P.b}V${y1}H${gx}V${y2}H${SB.x + 48}V${SB.y}`, n: [gx, (y1 + y2) / 2] }; }
  if (k === 'notion>storybook') { const ox = box('offline-kit').r + 26, y1 = N.b + GY / 2, y2 = SB.y - GY / 2; return { d: `M${N.r - 48} ${N.b}V${y1}H${ox}V${y2}H${SB.r - 48}V${SB.y}`, n: [ox, (y1 + y2) / 2] }; }
  if (k === 'figma>repo') return { d: `M${F.mx} ${F.b}V${R.my}H${R.r}`, n: [F.mx, F.b + GY / 2] };
  if (k === 'portfolio>intake') return across('intake', 'portfolio');
  if (k === 'storybook>website-kit') return across('website-kit', 'storybook');
  if (k === 'repo>consumer') return across('consumer', 'repo');
  const [ca, ra] = POS[a], [cb, rb] = POS[b];
  if (ra === rb) return across(a, b);
  if (k === 'storybook>second-brain') return down('second-brain', 'storybook', box('second-brain').mx - 20);
  if (k === 'storybook>repo') return down(a, b, SB.mx);
  return down(a, b, box(ca >= cb ? b : a).mx);
};
const card = (s) => {
  const b = box(s.id), [bg, line, ink] = TINT[s.layer], big = b.w > CW, q = wrap(s.question, big ? 60 : 30);
  return `<a href="${esc(s.url)}" target="_blank" rel="noopener"><title>${esc(s.name)}: ${esc(s.job)}</title><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${CH}" rx="14" fill="${s.demo ? '#fff' : bg}" stroke="${s.demo ? '#71717a' : line}" stroke-width="1.5"${s.demo ? ' stroke-dasharray="6 5"' : ''}/>`
    + `<text x="${b.x + 18}" y="${b.y + 33}" font-size="17" font-weight="650" fill="#18181b">${esc(s.name)}</text>`
    + q.map((l, i) => `<text x="${b.x + 18}" y="${b.y + 57 + i * 18}" font-size="13.5" fill="#3f3f46">${esc(l)}</text>`).join('')
    + `<text x="${b.x + 18}" y="${b.y + CH - 15}" font-size="12" font-weight="600" fill="${s.demo ? '#52525b' : ink}">${s.demo ? 'Demo only, ' + s.access.toLowerCase() : esc(s.access)}</text></a>`;
};
const missing = E.surfaces.filter((s) => !POS[s.id]);
if (missing.length) errors.push(`no position on the drawing for ${missing.map((s) => s.id).join(', ')}`);
if (errors.length) fail();
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="group" aria-label="Map of ${E.surfaces.length} places in four layers with ${E.connections.length} numbered two way connections. The same information is in the lists after it." font-family="Inter,ui-sans-serif,system-ui,sans-serif">`
  + `<defs><marker id="eco-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#71717a"/></marker></defs><rect width="${W}" height="${H}" fill="#fff"/>`
  + E.layers.map((l, i) => `<text x="8" y="${ry(i + 1) + 28}" font-size="16" font-weight="650" fill="${TINT[l.id][2]}">${l.title}</text>` + wrap(l.question, 17).map((t, k) => `<text x="8" y="${ry(i + 1) + 50 + k * 17}" font-size="12.5" fill="#52525b">${t}</text>`).join('')).join('')
  + E.connections.map((c) => `<path d="${route(c.a, c.b).d}" fill="none" stroke="#71717a" stroke-width="1.6" marker-start="url(#eco-arrow)" marker-end="url(#eco-arrow)"/>`).join('')
  + E.surfaces.map(card).join('')
  + E.connections.map((c, i) => { const [x, y] = route(c.a, c.b).n; return `<a href="#connection-${i + 1}" aria-label="Connection ${i + 1}: ${esc(S[c.a].name)} and ${esc(S[c.b].name)}"><circle cx="${x}" cy="${y}" r="13" fill="#18181b" stroke="#fff" stroke-width="3"/><text x="${x}" y="${y + 4.5}" font-size="12.5" font-weight="650" text-anchor="middle" fill="#fff">${i + 1}</text></a>`; }).join('') + '</svg>\n';

/* ---------- the page ---------- */
const ext = (u, t) => `<a href="${esc(u)}">${esc(t)}</a>`;
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Map and search: the ecosystem</title>
<meta name="description" content="Every place in the design system ecosystem, what each one is for, and how to get there and back.">
<style>
:root{--ink:#18181b;--muted:#52525b;--line:#e4e4e7}*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:#fafafa;color:var(--ink);font:16px/1.6 Inter,ui-sans-serif,system-ui,sans-serif}
main{max-width:88rem;margin:0 auto;padding:3rem 1.25rem 5rem}h1{font-size:clamp(1.9rem,4vw,2.75rem);line-height:1.1;letter-spacing:-.03em;margin:0 0 .75rem;text-wrap:balance}h2{font-size:1.5rem;letter-spacing:-.02em;margin:4rem 0 .5rem}h3{font-size:1rem;margin:0}p{max-width:44rem;margin:.4rem 0;color:var(--muted)}
a{color:#1d4ed8;text-underline-offset:.15em}:focus-visible{outline:2px solid #2563eb;outline-offset:3px;border-radius:.3rem}.map{margin:2rem 0 0;border:1px solid var(--line);border-radius:1rem;background:#fff;padding:1rem;overflow-x:auto}.map svg{display:block;min-width:68rem;width:100%;height:auto}.map a rect{transition:stroke .15s}.map a:hover rect{stroke:#18181b}
.key{font-size:.9rem}.wrap{overflow-x:auto;border:1px solid var(--line);border-radius:.75rem;background:#fff;margin-top:1rem}table{border-collapse:collapse;width:100%;min-width:56rem}th,td{text-align:left;vertical-align:top;padding:.8rem 1rem;border-bottom:1px solid var(--line);font-size:.9rem}thead th{background:#fafafa;font-size:.8rem;color:var(--muted)}tbody tr:last-child>*{border-bottom:0}tr:target{background:#eff6ff}td small{display:block;color:var(--muted);font-size:.8rem}
.num{display:inline-grid;place-items:center;width:1.6rem;height:1.6rem;border-radius:50%;background:var(--ink);color:#fff;font-size:.78rem;font-weight:650}.two{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr));gap:1.5rem 2.5rem;margin-top:1.25rem}.two p{font-size:.95rem}.path{display:flex;flex-wrap:wrap;gap:.35rem .5rem;padding:0;margin:.4rem 0;list-style:none}.path li+li::before{content:"\\2192";color:var(--muted);margin-right:.5rem}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}*{transition:none!important}}
.find{max-width:44rem;margin:1.75rem 0 0}.find label{display:block;font-weight:600;margin-bottom:.4rem}.find input{font:inherit;width:100%;min-height:3rem;padding:.6rem .9rem;border:1px solid #71717a;border-radius:.6rem;background:#fff;color:var(--ink)}.find input:focus{outline:2px solid #2563eb;outline-offset:2px}
#status{font-size:.9rem;min-height:1.6em}#results{list-style:none;margin:.5rem 0 0;padding:0}#results li{padding:.75rem 0;border-top:1px solid var(--line)}#results a{font-weight:600}#results span{font-size:.8rem;color:var(--muted);margin-left:.5rem}#results p{font-size:.9rem;margin:.15rem 0 0}#more{font:inherit;font-weight:600;min-height:2.75rem;padding:.4rem 1rem;border:1px solid #71717a;border-radius:.6rem;background:#fff;color:var(--ink);cursor:pointer}[hidden]{display:none!important}
</style></head><body><main>
<h1>Every place, and how to get back</h1>
<p>${esc(E.rule)}</p>
<form class="find" role="search" id="find"><label for="q">Search every public place at once</label><input id="q" name="q" type="search" autocomplete="off" aria-describedby="status"><p id="status" role="status"></p><ol id="results"></ol><button type="button" id="more" hidden>Show all results</button></form>
<p class="key" style="margin-top:2rem">Click a card to open it. Click a number to read that connection. Every line has two arrows because every trip has a return. A dashed card is a demo.</p>
<div class="map" tabindex="0" role="region" aria-label="Ecosystem map, scrolls sideways on small screens">${svg}</div>
<h2>How each connection works</h2><p>The numbers match the map. Each row says why you would go, and what brings you back.</p>
<div class="wrap" tabindex="0" role="region" aria-label="Connections"><table><thead><tr><th scope="col">No.</th><th scope="col">Between</th><th scope="col">Going there</th><th scope="col">Coming back</th></tr></thead><tbody>
${E.connections.map((c, i) => `<tr id="connection-${i + 1}"><td><span class="num">${i + 1}</span></td><td>${ext(S[c.a].url, S[c.a].name)} and ${ext(S[c.b].url, S[c.b].name)}</td><td>${esc(c.there)}<small>${esc(c.thereAt)}</small></td><td>${esc(c.back)}<small>${esc(c.backAt)}</small></td></tr>`).join('\n')}
</tbody></table></div>
<h2>What each place is for</h2><p>One question each. The last column matters as much as the others: it says what to look for somewhere else.</p>
<div class="wrap" tabindex="0" role="region" aria-label="Places"><table><thead><tr><th scope="col">Place</th><th scope="col">The question it answers</th><th scope="col">Its job</th><th scope="col">Who it is for</th><th scope="col">What it is not</th></tr></thead><tbody>
${E.surfaces.map((s) => `<tr><th scope="row">${ext(s.url, s.name)}<small style="font-weight:400;display:block;color:var(--muted)">${L[s.layer].title}. ${esc(s.access)}</small></th><td>${esc(s.question)}</td><td>${esc(s.job)}</td><td>${esc(s.for)}</td><td>${esc(s.not)}</td></tr>`).join('\n')}
</tbody></table></div>
<h2>Five people, five round trips</h2><div class="two">
${E.journeys.map((j) => `<section><h3>${esc(j.who)}, ${esc(j.time.toLowerCase())}</h3><ol class="path">${j.path.map((id) => `<li>${ext(S[id].url, S[id].name)}</li>`).join('')}</ol><p>Leaves thinking: ${esc(j.leaves)}</p></section>`).join('\n')}
</div>
<h2>The information architecture behind it</h2><p>The map follows the four systems used to structure information spaces. Each one answers a question, and each one is a choice made here.</p><div class="two">
${E.method.map((m) => `<section><h3>${esc(m.name)}: ${esc(m.asks.toLowerCase())}</h3><p>${esc(m.here)}</p><p>${ext(m.url, m.source)}</p></section>`).join('\n')}
</div>
<h2>How this stays true</h2><p>This page is generated from ${ext('https://github.com/jc575/design-system-ai-demo/blob/main/ecosystem/ecosystem.json', 'one file in the repo')}. The build fails if a place has no way back, or if a promised link in the repo is missing. Links inside Notion, Figma and the intake system are checked by hand, last on ${E.checkedByHand}. These routes are designed, not yet tested with other people.</p>
</main>
<script>
/* Search: a match in the title counts most, then the summary, then how often the page uses the word.
   One word may be missing, but only when another word is in the title. */
(function () {
  var q = document.getElementById('q'), status = document.getElementById('status'), list = document.getElementById('results'), more = document.getElementById('more');
  var PROMPTS = 'https://prompt-library-amber.vercel.app/prompts.json';
  var items = null, loading = null, missing = '', all = false, timer;
  function get(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  function load() {
    return loading || (loading = Promise.allSettled([get('./search.json'), get(PROMPTS)]).then(function (r) {
      items = (r[0].value || []).concat(r[1].value || []);
      missing = !r[0].value ? ' The main index did not load. Reload the page to try again.' : !r[1].value ? ' Prompts could not be loaded, so they are not in these results.' : '';
      if (!r[0].value) loading = null;
    }));
  }
  /* Small words in a typed question ("how do I request a") say nothing about the topic, and a plural should find the singular. */
  var SMALL = ' a an and are at can do does for from how i in is it me my of on or our the there this to we what when where which who why with ';
  function wordsOf(text) {
    var w = text.toLowerCase().replace(/[^a-z0-9.\\-]+/g, ' ').split(' ').filter(Boolean), k = w.filter(function (x) { return SMALL.indexOf(' ' + x + ' ') < 0; });
    return (k.length ? k : w).map(function (x) { return x.length > 4 && /[^s]s$/.test(x) ? x.slice(0, -1) : x; });
  }
  function score(it, words) {
    var t = it.t.toLowerCase(), d = it.d.toLowerCase(), n = 0, miss = 0, title = 0;
    for (var i = 0; i < words.length; i++) {
      var w = words[i], at = (' ' + t.replace(/[^a-z0-9]+/g, ' ')).indexOf(' ' + w);
      if (at === 0) { n += 12; title++; } else if (at > 0) { n += 9; title++; } else if (t.indexOf(w) >= 0) { n += 6; title++; } else { var c = (it.x || '').split(w).length - 1, s = (d.indexOf(w) >= 0 ? 3 : 0) + (it.p.toLowerCase().indexOf(w) >= 0 ? 1 : 0) + Math.min(c, 10) * 0.4; if (!s) miss++; n += s; }
    }
    if (miss && (miss > 1 || !title)) return 0;
    if (miss) n *= 0.75;
    if (it.p === 'GitHub') n *= 0.8;
    if (t === words.join(' ')) n += 20;
    return n;
  }
  function show() {
    var text = q.value.trim(), words = wordsOf(text);
    list.textContent = ''; more.hidden = true;
    history.replaceState(null, '', text ? '?q=' + encodeURIComponent(text) : location.pathname + location.hash);
    if (!words.length) { status.textContent = ''; return; }
    if (!items) status.textContent = 'Loading the index.';
    load().then(function () {
      if (q.value.trim() !== text) return;
      var hits = items.map(function (it) { return [score(it, words), it]; }).filter(function (h) { return h[0]; }).sort(function (a, b) { return b[0] - a[0] || a[1].t.length - b[1].t.length; });
      list.textContent = '';
      hits.slice(0, all ? hits.length : 8).forEach(function (h) {
        var li = document.createElement('li'), a = document.createElement('a'), s = document.createElement('span'), p = document.createElement('p');
        a.href = h[1].u; a.textContent = h[1].t; s.textContent = h[1].p; p.textContent = h[1].d;
        li.append(a, s, p); list.append(li);
      });
      more.hidden = all || hits.length <= 8;
      status.textContent = (hits.length ? hits.length + (hits.length === 1 ? ' result.' : ' results.') : 'Nothing matches "' + text + '". Try one shorter word, or use the map below.') + missing;
    });
  }
  q.addEventListener('focus', load);
  q.addEventListener('input', function () { all = false; clearTimeout(timer); timer = setTimeout(show, 150); });
  more.addEventListener('click', function () { var n = list.children.length; all = true; show(); load().then(function () { setTimeout(function () { var l = list.children[n]; if (l) l.querySelector('a').focus(); }, 0); }); });
  document.getElementById('find').addEventListener('submit', function (e) { e.preventDefault(); clearTimeout(timer); show(); });
  var start = new URLSearchParams(location.search).get('q');
  if (start) { q.value = start; show(); }
})();
</script>
</body></html>
`;
const START = '<!-- ecosystem:start (generated by npm run build:ecosystem) -->', END = '<!-- ecosystem:end -->';
const nav = readFileSync('docs/navigation.md', 'utf8');
if (!nav.includes(START)) { errors.push('docs/navigation.md is missing the ecosystem markers'); fail(); }
const table = ['| No. | Between | Going there | Coming back |', '| --- | --- | --- | --- |', ...E.connections.map((c, i) => `| ${i + 1} | [${S[c.a].name}](${S[c.a].url}) and [${S[c.b].name}](${S[c.b].url}) | ${c.there} ${c.thereAt}. | ${c.back} ${c.backAt}. |`)].join('\n');
const navOut = nav.slice(0, nav.indexOf(START)) + START + '\n' + table + '\n' + nav.slice(nav.indexOf(END));
// The strip for pages that are plain HTML. React pages build theirs from the same file (EcosystemStrip, and the prompt library's footer).
const strip = (id) => `<footer class="eco"><nav aria-label="Elsewhere in this ecosystem"><p><strong>You are in: ${esc(S[id].name)}.</strong> ${esc(S[id].job)}</p><ul><li>${ext(E.mapUrl, 'Map and search')}</li>${E.surfaces.filter((s) => s.strip).map((s) => `<li>${ext(s.url, s.strip)}${s.access === 'Public' ? '' : ` ${esc(s.access[0].toLowerCase() + s.access.slice(1))}`}</li>`).join('')}</ul></nav></footer>`;
const withStrip = (f, id) => readFileSync(f, 'utf8').replace(/<!--ecosystem:strip-->[\s\S]*?<!--\/ecosystem:strip-->/, () => `<!--ecosystem:strip-->${strip(id)}<!--/ecosystem:strip-->`);
const out = {
  'examples/consumer/index.html': withStrip('examples/consumer/index.html', 'consumer'),
  'kit/src/hub.html': withStrip('kit/src/hub.html', 'offline-kit'),
  'ecosystem/dist/map.svg': svg, 'ecosystem/dist/index.html': html, 'docs/navigation.md': navOut };
if (check) { for (const [f, t] of Object.entries(out)) if (!existsSync(f) || readFileSync(f, 'utf8') !== t) errors.push(`${f} is out of date. Run npm run build:ecosystem`); }
else { mkdirSync('ecosystem/dist', { recursive: true }); for (const [f, t] of Object.entries(out)) writeFileSync(f, t); }
if (check) for (const [i, c] of E.connections.entries()) for (const p of [c.thereProof, c.backProof])
  if (p.file && !(existsSync(p.file) && readFileSync(p.file, 'utf8').includes(p.text))) errors.push(`connection ${i + 1}: ${p.file} does not contain ${p.text}`);
if (live) {
  const seen = {};
  const get = (u) => (seen[u] ??= fetch(u).then((r) => (r.ok ? r.text() : `HTTP ${r.status}`)).catch((e) => String(e)));
  for (const c of E.connections) for (const p of [c.thereProof, c.backProof]) if (p.page && !(await get(p.page)).includes(p.text)) errors.push(`${p.page} has no link containing ${p.text}`);
}
if (errors.length) fail();
const hand = E.connections.flatMap((c) => [c.thereProof, c.backProof]).filter((p) => p.hand).length;
console.log(`Ecosystem OK: ${E.surfaces.length} places, ${E.connections.length} two way connections, no dead ends. ${hand} directions are checked by hand (${E.checkedByHand})${live ? ', live pages checked' : ''}.`);
function fail() { console.error('Ecosystem check failed:\n' + errors.map((e) => '  ' + e).join('\n')); process.exit(1); }
