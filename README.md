# Design system AI demo

A small prototype that shows a method: **give the AI your system's rules, then review what it makes.**

- `AGENTS.md` is the context layer (component rules, token rules, accessibility floor, review checklist). `CLAUDE.md` and `.github/copilot-instructions.md` point to it. `docs/ai/` is the second brain, starting at `docs/ai/source-map.md`.
- Three token layers: primitive, semantic, component, with a written naming grammar and decision log (Method section in Storybook).
- Foundations: a 12-hue color wheel generated from contrast targets, semantic color, typography, iconography, space and radius, elevation, borders and motion.
- Components: Button, TextField, StatusBadge, Icon.
- Usage guidance with a decision matrix and an interactive button picker.
- Light and dark themes.
- Scripts: `npm run generate:ramps`, `npm run lint:tokens`, `npm run contrast`, `npm run axe`, `npm run check:ai-docs`, `npm run export:figma`, `npm run check:figma-export`.
- Process log inside Storybook (Process, Process log).

## The ecosystem, in one list

| Piece | Where | What it does |
| --- | --- | --- |
| Rules for agents | `AGENTS.md`, `CLAUDE.md`, `.github/` | Loaded by Claude Code and Copilot on their own |
| Skills | `.claude/skills/` | Steps for building components, auditing tokens, writing knowledge |
| Knowledge | `docs/ai/`, `docs/adr/` | Product, design and architecture files in one standard shape |
| MCP server | `mcp/server.mjs`, started by `.mcp.json` | Answers from the live repo: tokens, contrast, decisions, checks |
| Plugin | `.claude-plugin/` | Packages skills and the server for a team |
| Checks | `npm run check` | Proves the rules, the server, the plugin bundle and the Figma contract |
| Demo | `docs/demo/interview-demo.md` | A verified four minute walkthrough |

Install as a plugin: `/plugin marketplace add jc575/design-system-ai-demo`, then `/plugin install ds-ecosystem@ds-ecosystem-marketplace`.


This is a prototype, not production work. Four components, one brand, no Figma file attached.

## Run it

```
npm install
npm run storybook
```

## Build and check

```
npm run lint:tokens
npm run contrast
npm run build-storybook
npm run axe
# or all four: npm run check
```

## Deploy (free)

Push to GitHub, import the repo in Vercel, set the build command to `npm run build-storybook` and the output directory to `storybook-static`.
