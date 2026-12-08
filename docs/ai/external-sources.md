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
| Confluence or Notion | Product requirements, research notes, meeting notes | An organization connector in Claude (Atlassian or Notion). Read only unless told otherwise | Not used in this prototype |
| Figma library | Variables, component properties, the application kit | The Figma MCP server and Code Connect | Not built yet |
| Live Storybook | The published system as a reader sees it | Link, or the Storybook MCP server | Live |
| Jira or another tracker | Work in flight, owners and dates | An organization connector in Claude | Not used in this prototype |
