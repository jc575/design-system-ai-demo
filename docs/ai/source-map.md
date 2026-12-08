# Source map

Last reviewed: 2026-12-07. Owner: Jeremy.

This file is the front door to the second brain. It does not repeat what the sources say. It tells you what each source is the truth for, how to open it, and when to read it. Open the source before you answer. If a source and a summary disagree, trust the source and fix the summary.

## In this repo

| Source | Truth for | Read it when |
| --- | --- | --- |
| `AGENTS.md` | The hard rules, commands and definition of done | Always, first |
| `src/tokens/semantic.css` | What each semantic token means and its light and dark values | Choosing or adding a token |
| `src/tokens/primitives.css` and `src/tokens/primitives.color.css` | Raw values. The color file is generated from `scripts/generate-ramps.mjs` | Only to trace where a value comes from. Components never use these |
| `scripts/contrast-pairs.mjs` | Every color pairing the system promises, and the written exemptions | Adding or changing any color token |
| `scripts/lint-tokens.mjs` | The exact rules the token lint enforces | A lint failure you do not understand |
| `src/docs/MethodDecisions.mdx` | Why each decision was made, and what was rejected | Before suggesting a change to naming, layers or color |
| `src/docs/MethodNaming.mdx` and `src/docs/MethodWhichToken.mdx` | The naming grammar and how to pick a token | Naming or picking a token |
| `src/docs/MethodScaling.mdx` | How a newcomer contributes | Writing contribution or onboarding guidance |
| `src/docs/MethodResearch.mdx` | The sources behind the method | Citing or checking a claim |
| `figma/variables.json` | The generated Figma variables contract: same names as the tokens, Light and Dark modes. Never hand edit. Regenerate with `npm run export:figma` | Importing tokens into Figma or checking name parity |
| `src/docs/Ecosystem.mdx` | The reader facing map of how repo, Storybook, agent layer, checks and Figma connect, with honest status | Explaining the whole system to a newcomer |
| `src/docs/FigmaParity.mdx` | The contract between Figma properties and code props | Any handoff, prop rename or Figma question |
| `src/docs/ProcessLog.mdx` | What went wrong and how it was caught | Before repeating a kind of work that failed before |
| `src/components/<Name>/` | The real component, its stories and its docs page | Building something similar |
| `src/patterns/` | Composition rules (form footer, destructive confirmation, empty state) | Building any flow |
| `src/docs/pageOrder.ts` | The reading order of every docs page | Adding a docs page |

## Elsewhere (not in this repo)

| Source | Truth for | Status |
| --- | --- | --- |
| Live Storybook: https://design-system-ai-demo.vercel.app | The published system, as a reader sees it | Live |
| Repo: https://github.com/jc575/design-system-ai-demo | The code and its history | Live |
| Figma library mirroring the components | Variables, component properties, the application kit | Not built yet. Planned. The variables contract (`figma/variables.json`) exists. Do not claim the library exists |
| Ecosystem roadmap and context file playbook | The plan, the bridges (tokens, Code Connect, MCP) and the method | Kept in Jeremy's Claude Project, not in this repo. Ask him for the current copy |

## Which checks prove which claims

| Claim | Proof |
| --- | --- |
| Names follow the grammar, layers hold, no raw values | `npm run lint:tokens` |
| Contrast meets WCAG AA in light and dark | `npm run contrast` |
| No axe violations on any story or docs page | `npm run build-storybook` then `npm run axe` |
| Docs pages are ordered and navigable | `npm run check:pages` |
| These context files point at real things | `npm run check:ai-docs` |
| Figma variables match the tokens (names, modes, values) | `npm run check:figma-export` |
