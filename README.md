# Design system AI demo

A working prototype that shows a method: **give the AI your system's rules, then review what it makes.** Design changes start in Figma or in code, machines check them, and they ship to a live Storybook and a second app. The people side (onboarding, decisions, a designer's working kit) sits on top, and every surface has one job.

## Start here

| If you want to... | Open |
| --- | --- |
| See it working in two minutes | The [live Storybook](https://design-system-ai-demo.vercel.app/) and the [consumer app](https://design-system-ai-demo.vercel.app/examples/consumer/) that uses the same tokens |
| Go back to where you started | [Portfolio](https://www.jeremy-candelario.com/sandbox), or [Notion, Start Here](https://app.notion.com/p/436bf93f5d7181be9274ed11a08459a4) (private, opens if you were invited) |
| Follow a route made for you (recruiter, hiring manager, designer, engineer, AI tool) | [`docs/navigation.md`](docs/navigation.md): every step is a link, with what it proves |
| See how the pieces connect | [`docs/ai/ecosystem-map.md`](docs/ai/ecosystem-map.md) |
| See every place in the ecosystem, and how to get back | The [map](https://design-system-ai-demo.vercel.app/map/), built from [`ecosystem/ecosystem.json`](ecosystem/ecosystem.json) |
| Read why it is built this way | The decision records in [`docs/adr/`](docs/adr/) |
| Use the designer's working kit | The [Second Brain Kit](https://prompt-library-amber.vercel.app/kit) in the [prompt library](https://prompt-library-amber.vercel.app/), or the [offline copy](https://design-system-ai-demo.vercel.app/kit/). Both are built from [`kit/`](kit/README.md) |

## What is in the repo

- [`AGENTS.md`](AGENTS.md) is the context layer (component rules, token rules, accessibility floor, review checklist). [`CLAUDE.md`](CLAUDE.md) and [`.github/copilot-instructions.md`](.github/copilot-instructions.md) point to it. [`docs/ai/`](docs/ai/) is the team's second brain, starting at [`docs/ai/source-map.md`](docs/ai/source-map.md).
- Three token layers, primitive, semantic and component, with a written naming grammar and a decision log (the Method section in Storybook).
- Foundations: a 12 hue color wheel generated from contrast targets, semantic color, typography, iconography, space and radius, elevation, borders and motion.
- 18 components and 6 patterns, in light, dark and high contrast.
- A Figma library kept in step with the code, checked by `npm run parity` on every pull request.

| Piece | Where | What it does |
| --- | --- | --- |
| Rules for agents | [`AGENTS.md`](AGENTS.md), [`CLAUDE.md`](CLAUDE.md), [`.github/`](.github/) | Loaded by Claude Code and Copilot on their own |
| Skills | [`.claude/skills/`](.claude/skills/) | Steps for building components, auditing tokens, writing knowledge, shipping a design |
| Knowledge | [`docs/ai/`](docs/ai/), [`docs/adr/`](docs/adr/) | Product, design and architecture files in one standard shape |
| MCP server | [`mcp/server.mjs`](mcp/server.mjs), started by [`.mcp.json`](.mcp.json) | Answers from the live repo: tokens, contrast, decisions, checks |
| Plugin | [`.claude-plugin/`](.claude-plugin/) | Packages skills and the server for a team |
| Figma plugin | [`figma-plugin/`](figma-plugin/) | Proposes token changes from Figma and syncs the library from code |
| Second Brain Kit | [`kit/`](kit/README.md) | A designer's onboarding and project kit, generated from one manifest |
| Checks | `npm run check`, run by [the checks workflow](.github/workflows/checks.yml) | Proves the rules, the links, the server, the plugin bundle and the Figma contract. A pull request cannot merge while it fails |
| Demo | [`docs/demo/interview-demo.md`](docs/demo/interview-demo.md) | A verified four minute walkthrough |

Install as a plugin: `/plugin marketplace add jc575/design-system-ai-demo`, then `/plugin install ds-ecosystem@ds-ecosystem-marketplace`.

This is a prototype built and checked by one person, not production work. One brand, one product example.

## Run it

```
npm install
npm run storybook
```

## Build and check

```
npm run check:fast   # tokens, pages, links, knowledge files, Figma export, contrast
npm run check        # everything, including the Storybook build and axe
```

## Deploy (free)

Push to GitHub, import the repo in Vercel, set the build command to `npm run build-storybook` and the output directory to `storybook-static`.
