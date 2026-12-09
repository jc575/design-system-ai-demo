// Bundles the MCP server and its dependencies into ONE file, so the plugin works without `npm install`.
// Run: npm run build:mcp      Check it is current: npm run build:mcp -- --check
import { build } from 'esbuild';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';

const OUT = 'mcp/dist/server.bundle.mjs';
const r = await build({
  entryPoints: ['mcp/server.mjs'], bundle: true, platform: 'node', format: 'esm', target: 'node20', write: false, outfile: OUT, legalComments: 'none',
  banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" },
});
const built = r.outputFiles[0].text;
if (process.argv.includes('--check')) {
  if (!existsSync(OUT) || readFileSync(OUT, 'utf8') !== built) { console.error(`${OUT} is out of date. Run: npm run build:mcp`); process.exit(1); }
  console.log('MCP bundle is current.');
} else { (mkdirSync('mcp/dist', { recursive: true }), writeFileSync(OUT, built)); console.log(`Wrote ${OUT} (${Math.round(built.length / 1024)} KB).`); }
