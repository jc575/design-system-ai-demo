---
type: architecture
read_when: Deciding where a new document should live, or whether to move the playbook to Confluence, Notion or a separate docs site
owner: Jeremy
last_reviewed: 2026-12-08
---
# ADR 0004: Storybook is the front door, the repo holds what AI reads, and everything links

Status: Superseded by ADR 0006 (Notion is the connective tissue, Storybook is reference only)
Date: 2026-12-08
Deciders: Jeremy

## Context
The ecosystem had many files and no single way to find them. People ask where documentation should live: Confluence, Notion or its own website. Each fails a different test.

## Decision
1. Storybook is the front door for people. It holds the reference and the Playbook pages by role.
2. The repo holds what AI tools read: `AGENTS.md`, `docs/ai`, `docs/adr`, `docs/products`, and the generated `docs/ai/catalog.md`.
3. Confluence or Notion holds requirements, research and meeting notes. Jira, Microsoft Lists or GitHub Issues holds work in flight. One system of record per kind of truth.
4. Link, never copy. `docs/ai/external-sources.md` says where each truth lives.
5. The catalog is generated and checked in CI, so the map cannot drift from the territory.

## Why
- Storybook renders the real code, so behavior pages cannot describe something that does not exist.
- AI tools find files by location, and the repo gives review and history.
- Non engineers write best in tools they already use.
- A fourth separate site would be one more place to keep current.

## What we rejected
- **Everything in Confluence or Notion.** Drifts from code. AI tools cannot find its files by location.
- **A separate docs website.** Duplicates what Storybook already is.
- **Everything in the repo only.** Product owners and researchers will not write there.

## Revisit when
- More than a few non engineers must edit the playbook weekly.
- The company has a docs platform with search across all sources.
- Storybook build or hosting becomes a burden.
