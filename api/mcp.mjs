// Hosted MCP endpoint on Vercel. Same tools as the local server, over HTTP, stateless.
// Auth: send "Authorization: Bearer <MCP_TOKEN>". The token is set in the Vercel project settings.
// With no MCP_TOKEN set, the endpoint refuses everything (fail closed).
// Not hosted: run_checks (it runs scripts, so it only makes sense on a developer machine).
import { timingSafeEqual } from 'node:crypto';

process.env.DS_HOSTED = '1';

const ok = (given, expected) => {
  const a = Buffer.from(given), b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
};

export default async function handler(req, res) {
  const expected = process.env.MCP_TOKEN;
  if (!expected) return res.status(503).json({ error: 'Not configured. Set MCP_TOKEN in the Vercel project settings.' });
  const given = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!given || !ok(given, expected)) return res.status(401).json({ error: 'Missing or wrong token.' });
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST. This endpoint is stateless.' });

  const { createServer } = await import('../mcp/server.mjs');
  const { StreamableHTTPServerTransport } = await import('@modelcontextprotocol/sdk/server/streamableHttp.js');
  const server = await createServer({ hosted: true });
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  res.on('close', () => { transport.close(); server.close(); });
  await server.connect(transport);
  await transport.handleRequest(req, res, req.body);
}
