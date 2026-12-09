---
type: architecture
read_when: Deciding where a new document should live, or why Storybook has few playbook pages and Notion has many
owner: Jeremy
last_reviewed: 2026-12-08
---
# ADR 0006: Notion is the connective tissue, Storybook is reference only (supersedes 0004)

Status: Accepted
Date: 2026-12-08
Deciders: Jeremy
Supersedes: ADR 0004

## Context
ADR 0004 made Storybook the front door and put the playbook by role there. In practice the documentation became several isolated sets that did not link to each other, and Storybook carried material that people want to discuss and change often.

## Decision
1. Notion is where people start. It holds linked databases: Roles, Products, Components, Decisions, Journeys, Skills and tools, System requests. Everything relates to something else.
2. Storybook is the reference for how the system looks and behaves. It renders the real code. It does not hold the playbook by role.
3. The repo is the machine truth: AGENTS.md, docs/ai, docs/adr, docs/products, the generated catalog and the design spec. AI tools read it through the MCP server.
4. Each Notion Components row links to code, Storybook and Figma. Each Notion Decisions row links to the ADR in the repo. Link, never copy.
5. Journeys are data (docs/journeys/journeys.json), tested against the MCP server, and mirrored in Notion with the latest result.

## Why
People write, discuss and relate things in Notion. AI reads files by location in the repo. Storybook is best at showing behavior. Each tool does what it is best at, and relations in Notion are what make the web.

## Cost
Notion can drift from the repo. The links and the generated catalog and journey tests limit that. Someone owns a monthly review.

## Revisit when
The company standardises on another wiki, or Notion cannot hold the relations at scale.
