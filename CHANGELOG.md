# Changelog

All notable changes. Newest first. Versions follow the rules in the Method section: a new token or component is minor, a value change that still passes contrast is a patch, a rename or removal is major.

## 0.3.0 (2026-12-13)

Figma can now propose, and the checks decide. Closes the last open step of the design to production loop.

- Figma to code lane: the plugin's **Propose change** (plugin 0.2.0), the "Propose a token change from Figma" form, and a bot workflow (`.github/workflows/token-proposal.yml`) that applies the proposal on a branch and opens a pull request. No git needed for designers.
- `npm run apply:proposal` edits the token CSS, regenerates the Figma export, spec, catalog and docs, and brings Figma's digest for each changed variable into `figma/snapshot.json`. Parity then proves the code reproduces exactly what the designer did, or blocks the pull request.
- `npm run propose:sim` makes the same proposal without opening Figma, for tests and demos.
- Fix: token lint checked a merged map of the light and dark blocks, so a raw colour in light mode hid behind its dark value. Each block is now checked on its own.
- Published files: every Storybook build now serves `/design-system.json` (the Figma plugin's default address returned 404 before), `/tokens.css` (all tokens, light and dark, in one file any app can link) and `/examples/consumer/`.
- Consumer example: a plain HTML page outside the system with a light, dark and match-my-device switcher, using only semantic tokens. `npm run check:consumer` fails on a primitive, a raw colour or an undefined token.
- Team lane: triage in two lanes (fast for token value changes, full for anything new), the team model from solitary to federated, and what adoption we would count first, in `docs/ai/maintainers.md`, with sources.
- Interview demo: two new beats (a Figma proposal, one designer's week on a team) and stale lines fixed.
- The checks workflow can be started by hand (the bot starts it, because pull requests opened by a workflow token don't trigger workflows).

## 0.2.0 (2026-12-07)

Made the ecosystem usable by a team, not just one person.

- Product knowledge: one file per product in `docs/products/`, a template, a shape check, and the `list_products` and `get_product` tools.
- Outside sources: `docs/ai/external-sources.md` and the `list_sources` tool say where Confluence, Notion, Figma and tickets fit, instead of copying them.
- The server now works in any project. Set `DS_ROOT`. Token and component tools appear only where the project has them.
- Onboarding: `docs/ai/onboarding.md`, the `onboard` skill and `npm run doctor`.
- Maintenance: `docs/ai/maintainers.md`, a monthly knowledge review workflow and `npm run check:stale`.
- CI: a checks workflow runs the same checks as `npm run check`. Versions in `package.json`, the plugin and this file must agree.
- Design to production: the `ship-design` skill and the "From design to production" page.
- Portability: `npm run export:kit` writes a clean project for another product or company. `docs/ai/portability.md` explains what travels.
- Issue forms for system requests and product knowledge.
- Decision record 0003.

## 0.1.0 (2026-12-07)

- First release of the ecosystem: agent rules (`AGENTS.md`), three skills, an MCP server, a plugin and marketplace, knowledge files with a standard frontmatter, ownership and review files, and the checks that enforce them.
