// Every onboarding step must say what to do, how you know it worked, and what to do if it did not.
// A guide that skips those three is a tour, not a path. Also: every guide must end with a "done when".
import { readdirSync, readFileSync } from 'node:fs';
const DIR = 'docs/onboarding';
const errors = [];
let steps = 0;
for (const f of readdirSync(DIR).filter((x) => x.endsWith('.md') && x !== 'glossary.md')) {
  const text = readFileSync(`${DIR}/${f}`, 'utf8');
  const parts = text.split(/^## Step \d+:/m).slice(1);
  if (!parts.length) errors.push(`${f} has no "## Step N:" sections`);
  parts.forEach((p, i) => {
    steps++;
    for (const label of ['**Do this:**', '**You will know it worked when:**', '**If not:**'])
      if (!p.includes(label)) errors.push(`${f} step ${i + 1} is missing ${label}`);
  });
  if (!/^## You are done when/m.test(text)) errors.push(`${f} needs a "## You are done when" section`);
  if (/ — | – /.test(text)) errors.push(`${f} uses dashes as punctuation. Use a full stop or a comma.`);
}
if (errors.length) { console.error('Onboarding check failed:\n' + errors.map((e) => '  ' + e).join('\n')); process.exit(1); }
console.log(`Onboarding: ${readdirSync(DIR).length - 1} guides, ${steps} steps, each with do, know and if-not.`);
