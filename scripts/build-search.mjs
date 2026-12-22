// One search index for every public place in the ecosystem, used by the search box on the Storybook introduction and on the map.
// Runs from publish-static.mjs after both Storybooks are built, so the index always matches the deploy. Nothing to commit.
//   Storybook and Website kit pages, Second Brain Kit steps and files, repo knowledge files, Figma pages, and the places themselves.
// The prompt library's own prompts are not here: the page reads them live from its /prompts.json, so they are never copied.
// Private pages are never indexed. Only the names already on the public map appear.
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const read = (f) => readFileSync(f, 'utf8');
const SITE = 'https://design-system-ai-demo.vercel.app/';
const KIT = 'https://prompt-library-amber.vercel.app/kit';
const REPO = 'https://github.com/jc575/design-system-ai-demo/blob/main/';

/** Plain words from MDX or Markdown: no imports, tags, code marks or link addresses. */
export const plain = (s) => s
  .replace(/^---\n[\s\S]*?\n---\n/, '').replace(/^(import|export) .*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
  .replace(/\]\([^)]*\)/g, ' ').replace(/<[^>]+>/g, ' ').replace(/[`*#|[\]{}<>=]/g, ' ').replace(/-{3,}/g, ' ').replace(/\s+/g, ' ').trim();
const firstSentence = (s) => { const m = s.match(/^.{20,}?[.?!](?=\s|$)/); const t = m ? m[0] : s; return t.length > 170 ? t.slice(0, 167).replace(/\s\S*$/, '') + '...' : t; };
/** The first paragraph after the title, for the line under a result. */
const summary = (raw) => {
  const body = raw.replace(/^---\n[\s\S]*?\n---\n/, '').split(/^# .*$/m).slice(1).join('\n') || raw;
  const para = body.split(/\n\s*\n/).map((p) => p.trim()).find((p) => p && !/^(#|<|\||import|export|-|\{|Status:)/.test(p));
  return para ? firstSentence(plain(para)) : '';
};

export function buildSearch(out) {
  const items = [];
  const add = (title, url, place, desc, text = '') => items.push({ t: title, u: url, p: place, d: desc, x: text.toLowerCase().slice(0, 6000) });

  const eco = JSON.parse(read('ecosystem/ecosystem.json'));
  for (const s of eco.surfaces) add(s.name, s.url, s.demo ? 'Demo, invite only' : s.access === 'Public' ? 'Place' : `Place, ${s.access[0].toLowerCase() + s.access.slice(1)}`, s.job, `${s.question} ${s.for}`);

  for (const [index, base, place] of [[`${out}/index.json`, SITE, 'Storybook'], [`${out}/kits/website/index.json`, `${SITE}kits/website/`, 'Website kit']]) {
    for (const e of Object.values(JSON.parse(read(index)).entries)) {
      if (e.type !== 'docs') continue;
      const [section, ...rest] = e.title.split('/');
      const raw = read(e.importPath);
      add(rest.join('/') || section, `${base}?path=/docs/${e.id}`, rest.length && section !== place ? `${place}, ${section}` : place, summary(raw), plain(raw));
    }
  }

  const kit = JSON.parse(read('kit/dist/v1/kit-data.json'));
  for (const s of kit.manifest.steps) add(s.title, `${KIT}/step/${s.id}`, 'Second Brain, step', s.why, [...s.actions, s.check, s.save].join(' '));
  for (const r of kit.manifest.resources) add(r.title, `${KIT}/r/${r.id}`, `Second Brain, ${r.type}`, r.description, `${r.tags.join(' ')} ${plain(kit.files[r.path] ?? '')}`);

  for (const dir of ['docs/ai', 'docs/adr', 'docs/onboarding', 'docs/products']) for (const f of readdirSync(dir)) {
    if (!f.endsWith('.md') || /template/i.test(f)) continue;
    const raw = read(`${dir}/${f}`);
    const title = raw.match(/^# (.+)$/m)?.[1] ?? f;
    add(title, `${REPO}${dir}/${f}`, 'GitHub', raw.match(/^read_when: (.+)$/m)?.[1] ?? summary(raw), plain(raw));
  }
  for (const f of ['README.md', 'AGENTS.md', 'CHANGELOG.md', 'docs/navigation.md']) if (existsSync(f)) add(f, REPO + f, 'GitHub', summary(read(f)), plain(read(f)));

  const map = JSON.parse(read('figma/components.map.json'));
  for (const [name, c] of Object.entries(map.components)) if (c.nodeId) add(name, `${map.figmaFile}?node-id=${c.nodeId.replace(':', '-')}`, 'Figma, needs access', `The ${name} component in the Figma library.`, 'figma component design');

  const bad = items.filter((i) => !i.t || !i.u);
  if (bad.length) throw new Error(`Search index has ${bad.length} entries with no title or address`);
  return items;
}
