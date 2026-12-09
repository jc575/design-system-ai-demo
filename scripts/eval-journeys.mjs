// Runs every journey in docs/journeys/journeys.json against the real MCP server and checks each answer.
// A journey passes when every step answers without error and contains the expected text.
// Run: npm run eval:journeys   (writes docs/journeys/results.json, exit code 1 if any step fails)
import { readFileSync, writeFileSync } from 'node:fs';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const { journeys } = JSON.parse(readFileSync('docs/journeys/journeys.json', 'utf8'));
const client = new Client({ name: 'eval-journeys', version: '0.0.0' });
await client.connect(new StdioClientTransport({ command: 'node', args: ['mcp/server.mjs'], env: { ...process.env } }));
const results = [];
for (const j of journeys) {
  const steps = [];
  for (const s of j.steps) {
    const t0 = Date.now();
    const r = await client.callTool({ name: s.tool, arguments: s.args });
    const text = r.content?.map((c) => c.text).join('\n') ?? '';
    const missing = s.expect.filter((e) => !text.includes(e));
    steps.push({ ask: s.ask, tool: s.tool, ok: !r.isError && !missing.length, missing, ms: Date.now() - t0, chars: text.length });
  }
  results.push({ id: j.id, role: j.role, title: j.title, pass: steps.every((x) => x.ok), steps });
}
await client.close();
const ran = new Date().toISOString().slice(0, 10);
writeFileSync('docs/journeys/results.json', JSON.stringify({ ran, results }, null, 1) + '\n');
for (const r of results) console.log(`${r.pass ? 'PASS' : 'FAIL'} ${r.id} ${r.role}: ${r.title}${r.pass ? '' : ' -> ' + r.steps.filter((s) => !s.ok).map((s) => `${s.tool} missing [${s.missing}]`).join('; ')}`);
const bad = results.filter((r) => !r.pass).length;
console.log(`\n${results.length - bad}/${results.length} journeys pass.`);
process.exit(bad ? 1 : 0);
