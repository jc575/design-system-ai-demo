// Smoke test for the MCP server: start it the way Claude does, call each tool, check the answers are real.
// Run: npm run check:mcp                          (the design system in this repo)
//      DS_ROOT=/path/to/project node scripts/check-mcp.mjs [server file]   (any project made from the kit)
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { resolve } from 'node:path';

const target = resolve(process.argv[2] ?? 'mcp/server.mjs');
const client = new Client({ name: 'check-mcp', version: '0.0.0' });
await client.connect(new StdioClientTransport({ command: 'node', args: [target], env: { ...process.env } }));
const errors = [];
const call = async (name, args = {}) => {
  const r = await client.callTool({ name, arguments: args });
  return { error: !!r.isError, text: r.content?.map((c) => c.text).join('\n') ?? '' };
};
const expect = (cond, msg) => { if (!cond) errors.push(msg); };

const tools = (await client.listTools()).tools.map((t) => t.name);
// Core tools exist in every project. Design system tools only exist where the project has tokens and components.
for (const t of ['list_knowledge', 'read_knowledge', 'get_decision', 'list_products', 'get_product', 'list_sources', 'run_checks'])
  expect(tools.includes(t), `tool "${t}" is not registered`);
const isDS = tools.includes('find_token');

// core: knowledge
let r = await call('list_knowledge');
const k = JSON.parse(r.text);
expect(k.length >= 2 && k.every((x) => ['product', 'design', 'architecture', 'process'].includes(x.type)), 'every knowledge file needs a valid type');
r = await call('read_knowledge', { path: '../package.json' });
expect(r.error, 'read_knowledge must refuse paths outside the knowledge files');
r = await call('read_knowledge', { path: 'AGENTS.md' });
expect(!r.error && r.text.length > 50, 'read_knowledge should return AGENTS.md');
r = await call('get_decision', { query: 'zzz no such decision' });
expect(r.text.includes('No decision matches'), 'get_decision should say when nothing matches');

// core: products and sources
r = await call('list_products');
const prods = JSON.parse(r.text);
expect(Array.isArray(prods), 'list_products should return a list');
if (prods.length) {
  r = await call('get_product', { name: prods[0].name });
  expect(!r.error && r.text.includes('## Handoff notes'), 'get_product should return the whole product file');
}
r = await call('get_product', { name: 'zzz-not-a-product' });
expect(r.error, 'get_product must refuse an unknown product');
r = await call('list_sources');
expect(!r.error, 'list_sources should answer');

// design system tools, only where the project has them
if (isDS) {
  expect(k.length >= 4, 'the design system should have at least 4 knowledge files');
  r = await call('read_knowledge', { path: 'docs/ai/scope.md' });
  expect(r.text.includes('Triage'), 'read_knowledge did not return scope.md');
  r = await call('find_token', { query: 'danger hover' });
  expect(!r.error && r.text.includes('--color-bg-danger-hover'), 'find_token did not find --color-bg-danger-hover');
  r = await call('find_token', { query: 'zzz nothing' });
  expect(r.text.includes('Do not invent'), 'find_token should tell the agent not to invent a token');
  r = await call('check_contrast', { foreground: '--color-text-primary', background: '--color-bg-page' });
  const c = JSON.parse(r.text);
  expect(c.light?.passesText && c.dark?.passesText, 'primary text on page should pass in both themes');
  r = await call('check_contrast', { foreground: '#777777', background: '#888888' });
  expect(JSON.parse(r.text).light.passesText === false, 'grey on grey must fail');
  r = await call('get_decision', { query: 'ADR-004' });
  expect(r.text.includes('Property first'), 'get_decision ADR-004 did not return the naming decision');
  r = await call('get_component', { name: 'Button' });
  expect(!r.error && r.text.includes('"nodeId"') && r.text.includes('destructive'), 'get_component should return Button with its Figma node and props');
  r = await call('get_component', { name: 'zzz' });
  expect(r.error, 'get_component must refuse an unknown component');
  r = await call('list_components');
  expect(JSON.parse(r.text).some((x) => x.component === 'Button' && x.hasStories), 'list_components missed Button');
}

await client.close();
if (errors.length) { console.error(`MCP check failed (${errors.length}):\n- ` + errors.join('\n- ')); process.exit(1); }
console.log(`MCP server check passed (${target}). ${tools.length} tools respond with real answers.`);
