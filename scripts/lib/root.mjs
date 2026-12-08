// Finds the repo root by walking up from wherever this file (or the bundle that contains it) lives.
// Needed because the same code runs from scripts/lib/ and from mcp/ (the bundled plugin copy).
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

let dir = dirname(fileURLToPath(import.meta.url));
while (!existsSync(join(dir, 'src', 'tokens', 'semantic.css'))) {
  const up = dirname(dir);
  if (up === dir) throw new Error('Could not find the design system repo root (src/tokens/semantic.css).');
  dir = up;
}
export const ROOT = dir;
