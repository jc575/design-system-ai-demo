// Ask the MCP server one question from the command line. Used by the journey tests and by anyone who wants to try the tools by hand.
// Run: node scripts/mcp-call.mjs list_skills
//      node scripts/mcp-call.mjs get_component '{"name":"Button"}'
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
const [tool, json] = process.argv.slice(2);
const client = new Client({ name: 'mcp-call', version: '0.0.0' });
await client.connect(new StdioClientTransport({ command: 'node', args: ['mcp/server.mjs'], env: { ...process.env } }));
if (!tool) { console.log((await client.listTools()).tools.map((t) => `${t.name}: ${t.description.split('.')[0]}`).join('\n')); process.exit(0); }
const r = await client.callTool({ name: tool, arguments: json ? JSON.parse(json) : {} });
console.log(r.content.map((c) => c.text).join('\n'));
process.exit(r.isError ? 1 : 0);
