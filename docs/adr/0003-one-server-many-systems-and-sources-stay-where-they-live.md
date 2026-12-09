---
type: architecture
read_when: Changing how the server finds a project, adding a connector, or deciding whether to copy outside information into the repo
owner: Jeremy
last_reviewed: 2026-12-07
---
# ADR 0003: One server for many systems, and outside sources stay where they live

Status: Accepted
Date: 2026-12-07
Deciders: Jeremy

## Context
The first server only worked inside one design system repo and only knew design tokens. A team has several products, maybe several systems, and requirements and research already live in Confluence, Notion and Figma. Copying those into the repo would create a second truth that goes stale.

## Decision
1. The server finds its project from `DS_ROOT`, or by walking up to the nearest `AGENTS.md`. Knowledge tools work in any project. Token and component tools appear only where the project has `src/tokens` or `src/components`.
2. Product facts live in `docs/products/`, one file per product with the same sections. A check enforces the shape.
3. Outside information stays outside. `docs/ai/external-sources.md` says where each kind of truth lives and how to reach it. The `list_sources` tool returns that table. The vendor connector reads the source.
4. The server runs locally over stdio for now. A hosted version for Claude chat is a separate decision with its own security review.

## Why
- A second copy of a requirements page is wrong within a month. A link is right as long as the page is.
- The same code serves a second product or company without edits.
- Local stdio needs no hosting, no sign in and no security review, which is the right size for a first version.

## What we rejected
- **Syncing Confluence or Notion into the repo.** Creates a stale copy and a sync job someone must own.
- **One repo with every product's design system inside.** Mixes owners and release rhythms.
- **Hosting the server first.** Needs sign in, an audit trail and approval, before anyone has used the local version.

## Revisit when
Several teams need live answers in Claude chat. Then host the server behind sign in and register it as a connector, after a security review.
