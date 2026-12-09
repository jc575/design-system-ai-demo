# Changelog

All notable changes. Newest first. Versions follow the rules in the Method section: a new token or component is minor, a value change that still passes contrast is a patch, a rename or removal is major.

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
