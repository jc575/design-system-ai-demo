// Finds the project root: the folder that holds AGENTS.md.
// Order: the DS_ROOT environment variable (lets one server serve several systems), then walk up from this file.
// Needed because the same code runs from scripts/lib/ and from mcp/dist/ (the bundled plugin copy).
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const find = () => {
  if (process.env.DS_ROOT) {
    const r = resolve(process.env.DS_ROOT);
    if (!existsSync(join(r, 'AGENTS.md'))) throw new Error(`DS_ROOT is "${r}" but there is no AGENTS.md there.`);
    return r;
  }
  let dir = dirname(fileURLToPath(import.meta.url));
  while (!existsSync(join(dir, 'AGENTS.md'))) {
    const up = dirname(dir);
    if (up === dir) throw new Error('Could not find the project root (a folder with AGENTS.md). Set DS_ROOT.');
    dir = up;
  }
  return dir;
};
export const ROOT = find();
