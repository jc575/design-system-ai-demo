// Bundles the Figma plugin into figma-plugin/dist (code.js and ui.html). Run: npm run build:plugin
import { build } from 'esbuild';
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
mkdirSync('figma-plugin/dist', { recursive: true });
await build({ entryPoints: ['figma-plugin/src/main.js'], bundle: true, format: 'iife', target: 'es2019', outfile: 'figma-plugin/dist/code.js', legalComments: 'none' });
copyFileSync('figma-plugin/src/ui.html', 'figma-plugin/dist/ui.html');
const v = JSON.parse(readFileSync('figma-plugin/package.json', 'utf8')).version;
console.log(`Built figma-plugin/dist (v${v}). In Figma: Plugins, Development, Import plugin from manifest, choose figma-plugin/manifest.json.`);
