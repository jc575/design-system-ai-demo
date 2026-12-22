---
type: process
read_when: The repo does not hold the answer and you need to know where else to look, or how an agent can reach it
owner: Jeremy
last_reviewed: 2026-12-07
---
# Sources outside the repo

The repo holds rules, decisions and the knowledge files. Other systems hold other truths. This file says which, so nobody copies a page into the repo and lets it go stale. Link to it instead.

Rule: one truth lives in one place. If it lives elsewhere, this table says where and how to reach it.

| Source | Truth for | How to reach it | Status |
| --- | --- | --- | --- |
| Confluence or Notion (company) | Product requirements, research notes, meeting notes | An organization connector in Claude (Atlassian or Notion). Read only unless told otherwise | Not used in this prototype |
| Notion, Start Here (private) | The front door for people with access. Links out, never copies | Notion connector. https://app.notion.com/p/436bf93f5d7181be9274ed11a08459a4 | Live, private |
| Northwind hub (demo version of the private Notion) | Ecosystem hub page and the System requests database | Notion connector. Page: Design System Ecosystem Hub (demo) | Live, private draft |
| Google Sheet (demo intake) | A free version of the request list | https://docs.google.com/spreadsheets/d/1DU76zDEZkyj_CqVha8xpPhOQ0BQ01Z3errAYWkTtovM | Live, private |
| Figma library | Variables, text and effect styles, 11 components, patterns, website kit. Asset Library and Project Template are separate files (see `docs/ai/figma-file-framework.md`) | https://www.figma.com/design/4UcgqVFRIiiG0IpUym8T8Y and the Figma MCP server | Three files built. Not yet published as team libraries. Code Connect not built |
| Hosted MCP endpoint | The same knowledge and token tools as the local server, over HTTP | `/api/mcp` on the Vercel deployment, bearer token in `MCP_TOKEN` | Code written and tested locally. Needs MCP_TOKEN set in Vercel before it answers |
| Live Storybook | The published system as a reader sees it | Link, or the Storybook MCP server | Live |
| Jira or another tracker | Work in flight, owners and dates | An organization connector in Claude | Not used in this prototype |
| Notion skills library | A mirror of repo skills for Notion Agent. The repo copy is canonical | Notion Library, Skills. Upload a SKILL.md or ZIP. Business or Enterprise plan | Not set up. Plan not checked |
