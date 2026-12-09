---
type: architecture
read_when: Adding a kit (website, mobile, admin), changing kit tokens, or asking why a kit may override semantic tokens but never primitives
owner: Jeremy
last_reviewed: 2026-12-08
---
# ADR 0005: Kits get their own Storybook and their own semantic layer

Status: Accepted
Date: 2026-12-08
Deciders: Jeremy

## Context
A product and a marketing site need to feel related but not identical. Putting kit parts inside the base Storybook mixed two audiences and let kit decisions leak into the core.

## Decision
1. Layers: primitives (shared), core semantic (shared), kit semantic (one file per kit). The kit file loads last and wins.
2. A kit may override roles that already exist in the core semantic layer. It may not add primitives, hex values or new role names.
3. Each kit has its own Storybook (`.storybook-website/`), built into `storybook-static/kits/<name>`. The base Storybook links to it from Kits.
4. Components never know which kit they are in. They read roles.
5. Both Storybooks run the same accessibility scan in Light and Dark.

## Why
- It mirrors the token method: shared at the bottom, specific at the top, so control sits where the change happens.
- A change to a kit token cannot break the product. A change to a core token shows in both.
- It keeps each Storybook about one audience.

## What we rejected
- **One Storybook with a Kits section.** Easy, but kit changes and core changes review together and the sidebar fills with unrelated pages.
- **A copy of the system per kit.** Drifts within a month.
- **Kits overriding primitives.** Breaks the guarantee that a theme change touches only the semantic layer (ADR-001).

## Cost
A second build, a second axe run, and one more place to remember when renaming a role.

## Revisit when
A kit needs a role the core does not have in more than two places (promote it to core), or there are more than three kits (move to a kit registry).
