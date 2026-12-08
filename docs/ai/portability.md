---
type: architecture
read_when: Moving to another product or company, running more than one design system, or reusing this setup anywhere else
owner: Jeremy
last_reviewed: 2026-12-07
---
# Portability: another product, several systems, another company

The ecosystem is built so that the rules and the method travel, and the content stays behind.

## What travels and what does not

| Travels | Stays |
| --- | --- |
| The method: kinds of knowledge, frontmatter, ownership, the monthly review | Any tokens, components, decisions and product facts |
| The skills for writing knowledge and onboarding | The product files and decision records |
| The MCP server and its checks | Links to a company's own Confluence, Figma or tickets |
| The issue forms, pull request template and workflows | Names, owners and codeowner handles |

Nothing in the kit contains employer content. Run `npm run export:kit` to copy only what travels.

## Moving to another product inside the same company

1. Hand your product file to the next owner. Fill "Handoff notes" first: open risks, who to ask.
2. Change `owner` in the frontmatter and in `.github/CODEOWNERS`.
3. Start a product file for the new product from `docs/products/_template.md`.

## Several design systems

One server serves one system, selected by the `DS_ROOT` environment variable. To serve two, give each system its own folder with its own `AGENTS.md`, and register two servers in `.mcp.json`:

```json
{ "mcpServers": {
  "core-ds": { "command": "node", "args": ["mcp/server.mjs"], "env": { "DS_ROOT": "../core-ds" } },
  "security-ds": { "command": "node", "args": ["mcp/server.mjs"], "env": { "DS_ROOT": "../security-ds", "DS_NAME": "security-ds" } }
} }
```

Tools that need tokens or components only appear where that system has them, so a system with no tokens (a content standard, say) still gets the knowledge tools.

The harder problem is not tooling. Two systems must say how they relate: which one is the parent, which tokens are shared, and which decisions bind both. Write that as one decision record in each repo.

## A new company

1. Run `npm run export:kit`. It writes a clean project with the method, the server, the checks and no one else's content.
2. Fill `AGENTS.md`, `docs/ai/scope.md` and `docs/ai/external-sources.md`. The last one is where that company's Confluence or Notion goes.
3. Keep personal learning in a personal repo and company knowledge in the company's repo. Do not copy company decisions into a personal one.
4. Check what the company allows before connecting any outside tool. Some regulated environments do not allow an outside server to reach internal pages.

## Reaching Claude chat

Claude chat cannot start a program on a person's laptop. It reaches outside systems through connectors, which are remote servers. So there are three honest paths:
- **Claude Code and Cursor:** the server runs locally from `.mcp.json`. Works today.
- **Chat, files only:** the GitHub integration or Project knowledge. Reads selected files and does not update by itself.
- **Chat, live answers:** host the server at a web address and add it as a custom connector (an organization owner does this). Not built here. It needs hosting, sign in and a review by the company's security team.

For Confluence, Jira or Notion, use the vendor connector, and keep `docs/ai/external-sources.md` as the map of what lives where.
