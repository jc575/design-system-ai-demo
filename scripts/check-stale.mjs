// Finds knowledge files nobody has reviewed in a while. A stale file is worse than none.
// Run: npm run check:stale            lists files older than 90 days (exit 1 if any)
//      node scripts/check-stale.mjs --days 30
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib/root.mjs';

const days = Number(process.argv[process.argv.indexOf('--days') + 1]) || 90;
const now = process.env.STALE_NOW ? new Date(process.env.STALE_NOW) : new Date();
const stale = [];
let count = 0;
for (const dir of ['docs/ai', 'docs/adr', 'docs/products']) {
  const base = join(ROOT, dir);
  if (!existsSync(base)) continue;
  for (const f of readdirSync(base).filter((x) => x.endsWith('.md') && !x.startsWith('_'))) {
    const t = readFileSync(join(base, f), 'utf8');
    const date = t.match(/^last_reviewed:\s*(\d{4}-\d{2}-\d{2})/m)?.[1];
    const owner = t.match(/^owner:\s*(.+)$/m)?.[1];
    if (!date) continue;
    count++;
    const age = Math.floor((now - new Date(date)) / 86400000);
    if (age > days) stale.push(`${dir}/${f}  last reviewed ${date} (${age} days ago)  owner: ${owner ?? 'none'}`);
  }
}
if (stale.length) {
  console.log(`${stale.length} of ${count} knowledge files have not been reviewed in over ${days} days:\n- ` + stale.join('\n- '));
  console.log('\nFor each: read it, fix what is wrong, then update last_reviewed. Or delete it if nobody needs it.');
  process.exit(1);
}
console.log(`All ${count} knowledge files were reviewed within ${days} days.`);
