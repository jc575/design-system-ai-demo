// Consumer check. An app that uses the system writes semantic tokens only.
// Fails if examples/consumer uses a primitive (--ref-*), a raw colour, or a token that does not exist.
// It also checks that light and dark both define every token the page uses (high contrast falls back to light by design).
// Run: npm run check:consumer
import { readFileSync } from 'node:fs';
import { lightDecls, darkDecls, sharedDecls } from './lib/tokens.mjs';

const FILE = 'examples/consumer/index.html';
const html = readFileSync(FILE, 'utf8');
const css = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1].replace(/\/\*[\s\S]*?\*\//g, '')).join('\n');
const errors = [];
const used = [...new Set([...css.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]))];
for (const t of used) {
  if (t.startsWith('--ref-')) errors.push(`${t}: a primitive. Use the semantic token that names the job.`);
  else if (!(t in sharedDecls) && !(t in lightDecls && t in darkDecls)) errors.push(`${t}: not defined in both themes in src/tokens/semantic.css.`);
}
if (/#[0-9a-f]{3,8}\b|\brgba?\(|\bhsla?\(/i.test(css)) errors.push('A raw colour in the page styles. Use a semantic colour token.');
if (!/href="\.\.\/\.\.\/tokens\.css"/.test(html)) errors.push('The page must load the published ../../tokens.css, not a copy.');
if (errors.length) { console.log(`Consumer check failed (${FILE}):\n${errors.map((e) => '  ✗ ' + e).join('\n')}`); process.exit(1); }
console.log(`Consumer check passed. ${FILE} uses ${used.length} semantic tokens, no primitives, no raw colours.`);
