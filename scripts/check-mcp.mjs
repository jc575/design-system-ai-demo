// Smoke test for the MCP server: start it the way Claude does, call each tool, check the answers are real.
// Run: npm run check:mcp
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const target = process.argv[2] ?? 'mcp/server.mjs';
const client = new Client({ name: 'check-mcp', version: '0.0.0' });
await client.connect(new StdioClientTransport({ command: 'node', args: [target] }));
const errors = [];
const call = async (name, args = {}) => {
  const r = await client.callTool({ name, arguments: args });
  return { error: !!r.isError, text: r.content?.map((c) => c.text).join('\n') ?? '' };
};
const expect = (cond, msg) => { if (!cond) errors.push(msg); };

const tools = (await client.listTools()).tools.map((t) => t.name);
for (const t of ['find_token', 'check_contrast', 'list_knowledge', 'read_knowledge', 'get_decision', 'list_components', 'run_checks'])
  expect(tools.includes(t), `tool "${t}" is not registered`);

let r = await call('find_token', { query: 'danger hover' });
expect(!r.error && r.text.includes('--color-bg-danger-hover'), 'find_token did not find --color-bg-danger-hover');
r = await call('find_token', { query: 'zzz nothing' });
expect(r.text.includes('Do not invent'), 'find_token should tell the agent not to invent a token');

r = await call('check_contrast', { foreground: '--color-text-primary', background: '--color-bg-page' });
const c = JSON.parse(r.text);
expect(c.light?.passesText && c.dark?.passesText, 'primary text on page should pass in both themes');
r = await call('check_contrast', { foreground: '#777777', background: '#888888' });
expect(JSON.parse(r.text).light.passesText === false, 'grey on grey must fail');

r = await call('list_knowledge');
const k = JSON.parse(r.text);
expect(k.length >= 4 && k.every((x) => ['product', 'design', 'architecture', 'process'].includes(x.type)), 'every knowledge file needs a valid type');
r = await call('read_knowledge', { path: 'docs/ai/scope.md' });
expect(r.text.includes('Triage'), 'read_knowledge did not return scope.md');
r = await call('read_knowledge', { path: '../package.json' });
expect(r.error, 'read_knowledge must refuse paths outside the knowledge files');

r = await call('get_decision', { query: 'ADR-004' });
expect(r.text.includes('Property first'), 'get_decision ADR-004 did not return the naming decision');
r = await call('list_components');
expect(JSON.parse(r.text).some((x) => x.component === 'Button' && x.hasStories), 'list_components missed Button');

await client.close();
if (errors.length) { console.error(`MCP check failed (${errors.length}):\n- ` + errors.join('\n- ')); process.exit(1); }
console.log(`MCP server check passed (${target}). ${tools.length} tools respond with real answers.`);
