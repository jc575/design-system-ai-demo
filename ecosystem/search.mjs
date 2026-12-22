// The search used by every search box in this ecosystem: Storybook (EcosystemSearch in src/docs/blocks) and the map page.
// scripts/build-ecosystem.mjs copies this file into the map page, so both boxes always rank the same way. No imports here.
export const PROMPTS = 'https://prompt-library-amber.vercel.app/prompts.json';
export const LABEL = 'Search everything: docs, prompts, kits and Figma';
/* Loads both lists. A list that fails is named in the note, and the other one still works. */
export function loadIndex(mainUrl) {
  const get = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
  return Promise.allSettled([get(mainUrl), get(PROMPTS)]).then(([main, prompts]) => ({
    ok: !!main.value,
    items: (main.value || []).concat(prompts.value || []),
    note: !main.value ? ' The main index did not load. Reload the page to try again.' : !prompts.value ? ' Prompts could not be loaded, so they are not in these results.' : '',
  }));
}
/* Small words in a typed question ("how do I request a") say nothing about the topic, and a plural should find the singular. */
const SMALL = ' a an and are at can do does for from how i in is it me my of on or our the there this to we what when where which who why with ';
export function wordsOf(text) {
  const w = text.toLowerCase().replace(/[^a-z0-9.\-]+/g, ' ').split(' ').filter(Boolean), k = w.filter((x) => !SMALL.includes(' ' + x + ' '));
  return (k.length ? k : w).map((x) => (x.length > 4 && /[^s]s$/.test(x) ? x.slice(0, -1) : x));
}
/* A match in the title counts most, then the summary, then how often the page uses the word.
   One word may be missing, but only when another word is in the title. */
function score(it, words) {
  const t = it.t.toLowerCase(), d = it.d.toLowerCase();
  let n = 0, miss = 0, title = 0;
  for (const w of words) {
    const at = (' ' + t.replace(/[^a-z0-9]+/g, ' ')).indexOf(' ' + w);
    if (at === 0) { n += 12; title++; } else if (at > 0) { n += 9; title++; } else if (t.includes(w)) { n += 6; title++; } else {
      const s = (d.includes(w) ? 3 : 0) + (it.p.toLowerCase().includes(w) ? 1 : 0) + Math.min((it.x || '').split(w).length - 1, 10) * 0.4;
      if (!s) miss++;
      n += s;
    }
  }
  if (miss && (miss > 1 || !title)) return 0;
  if (miss) n *= 0.75;
  if (it.p === 'GitHub') n *= 0.8;
  if (t === words.join(' ')) n += 20;
  return n;
}
export function rank(items, text) {
  const words = wordsOf(text);
  if (!words.length) return [];
  return items.map((it) => [score(it, words), it]).filter((h) => h[0]).sort((a, b) => b[0] - a[0] || a[1].t.length - b[1].t.length).map((h) => h[1]);
}
export function summary(count, text, note) {
  return (count ? count + (count === 1 ? ' result.' : ' results.') : 'Nothing matches "' + text + '". Try one shorter word.') + note;
}
