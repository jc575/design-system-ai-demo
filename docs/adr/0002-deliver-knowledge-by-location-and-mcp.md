---
type: architecture
read_when: Changing how agents get knowledge, adding a new tool or door, or explaining the ecosystem
owner: Jeremy
last_reviewed: 2026-12-07
---
# ADR 0002: Deliver knowledge by file location, an MCP server and a plugin

Status: Accepted
Date: 2026-12-07
Deciders: Jeremy

## Context
Knowledge written in markdown is only useful if the right reader gets it at the right moment. Different readers use different tools: Claude Code in a terminal, Copilot in an editor, Claude chat in a browser.

## Decision
Three delivery paths, one source in the repo.
1. **By location.** Tools load `AGENTS.md`, `CLAUDE.md`, `.github/instructions/` and `.claude/skills/` on their own. Nobody has to ask.
2. **By MCP server.** `mcp/server.mjs` answers questions from the live repo: find a token, check contrast, read a decision, list components, run the checks. `.mcp.json` lets Claude Code start it automatically.
3. **By plugin.** `plugin/` packages the skills and the MCP server so an organization can distribute them to everyone, including people who do not have the repo open.

## Why
- Files load for free but only inside the folder. The MCP server reaches tools that are not in the folder and returns small, exact answers instead of whole files, which keeps context short.
- A plugin is the way an organization distributes skills and servers to a team without each person copying files.
- The server reads the repo each time, so it cannot go stale the way a pasted summary can.

## What we rejected
- Copying knowledge into each person's Claude Project. It goes stale and does not scale to a team.
- A long always on instruction file. See ADR 0001.

## Revisit when
The team's real tools are known. If they use no MCP capable tools, drop path 2. If they do not use Claude chat, the plugin matters less.
