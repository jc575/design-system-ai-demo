// "Is my setup working?" for a new person. Prints what is fine, what is missing, and the exact fix.
// Run: npm run doctor
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROOT } from './lib/root.mjs';

let bad = 0;
const ok = (m) => console.log(`  ok   ${m}`);
const no = (m, fix) => { bad++; console.log(`  FIX  ${m}\n       -> ${fix}`); };
const warn = (m) => console.log(`  info ${m}`);
const run = (cmd, args) => spawnSync(cmd, args, { cwd: ROOT, encoding: 'utf8', env: { ...process.env, DS_ROOT: ROOT } });

console.log(`Checking setup in ${ROOT}\n`);
const major = Number(process.versions.node.split('.')[0]);
major >= 20 ? ok(`Node ${process.versions.node}`) : no(`Node ${process.versions.node} is too old`, 'Install Node 20 or newer');
existsSync(join(ROOT, 'node_modules')) ? ok('Dependencies installed') : no('Dependencies are not installed', 'Run: npm install');
existsSync(join(ROOT, 'AGENTS.md')) ? ok('AGENTS.md found (Claude Code reads it on its own)') : no('AGENTS.md is missing', 'You are in the wrong folder, or the file was deleted');
existsSync(join(ROOT, '.mcp.json')) ? ok('.mcp.json found (Claude Code will offer to start the MCP server)') : no('.mcp.json is missing', 'Restore it from the repo');

const smoke = run('node', ['scripts/check-mcp.mjs']);
smoke.status === 0 ? ok('MCP server starts and answers') : no('MCP server did not pass its check', `Run: npm run check:mcp   (${(smoke.stderr || smoke.stdout).split('\n').slice(0, 2).join(' ').trim()})`);

const ctx = run('node', ['scripts/check-ai-docs.mjs']);
ctx.status === 0 ? ok('Knowledge files are well formed') : no('Knowledge files have problems', 'Run: npm run check:ai-docs');

const claude = run('claude', ['--version']);
if (claude.status === 0) {
  ok(`Claude Code ${claude.stdout.trim()}`);
  const v = run('claude', ['plugin', 'validate', '.']);
  v.status === 0 ? ok('Plugin manifest is valid') : no('Plugin manifest has problems', 'Run: claude plugin validate .');
} else warn('Claude Code is not installed here. Designers using Claude chat do not need it. Engineers: see the onboarding guide.');

const git = run('git', ['remote', 'get-url', 'origin']);
git.status === 0 ? ok(`Git remote: ${git.stdout.trim()}`) : warn('No git remote. Fine for a local copy, but nothing will be shared.');

console.log(bad ? `\n${bad} thing(s) to fix. Do them in order, then run npm run doctor again.` : '\nAll good. Open Claude Code in this folder and type /mcp to see the server connected.');
process.exit(bad ? 1 : 0);
