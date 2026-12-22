---
type: process
read_when: A question spans more than one area, or you need to find where something lives
owner: Jeremy
last_reviewed: 2026-12-07
---
# Source map

Open this only when a question spans more than one area, or you need to find where something lives. It is an index, not a summary. It says what each source is the truth for, so open the source before you answer, and trust the source over any summary.

## In this repo

| Source | Truth for | Open it when |
| --- | --- | --- |
| `AGENTS.md` | The rules no script checks, and the commands | Always read first |
| `src/tokens/semantic.css` | What each semantic token means, light and dark | Choosing or adding a token |
| `scripts/contrast-pairs.mjs` | Every promised color pairing and the written exemptions | Adding or changing a color token |
| `scripts/lint-tokens.mjs` | The exact rules the token lint enforces | A lint failure you do not understand |
| `src/docs/MethodDecisions.mdx` | Why each decision was made and what was rejected | Before suggesting a change to naming, layers or color |
| `src/docs/MethodNaming.mdx` and `src/docs/MethodWhichToken.mdx` | The naming grammar and how to pick a token | Naming or picking a token |
| `src/docs/FigmaParity.mdx` | The contract between Figma properties and code props | Any handoff or prop rename |
| `figma/variables.json` | Generated Figma variables contract. Never hand edit | Importing tokens into Figma |
| `src/docs/ProcessLog.mdx` | What went wrong and how it was caught | Before repeating a kind of work that failed |
| `src/docs/Ecosystem.mdx` | How repo, Storybook, agent layer, checks and Figma connect, and what is not built | Explaining the system to a newcomer |
| `src/docs/MethodTeam.mdx` | Who owns which decision, the contribution path, and the measures for running this as a team | Anything about ownership, review, or scaling to more people |
| `docs/adr/` | Decision records with reasons and revisit triggers | Before reversing a decision. Copy `docs/adr/0000-template.md` for a new one |
| `.github/CODEOWNERS` and `.github/pull_request_template.md` | Who must review what, and the checklist for every change | Opening or reviewing a pull request |
| `mcp/server.mjs` | The MCP server: tools that answer from the live repo (tokens, contrast, decisions, knowledge, components, checks). `.mcp.json` starts it | Lookups instead of guessing |
| `.claude-plugin/` | The plugin and marketplace manifests that package the skills and the server for a team | Distributing this to other people |
| `src/docs/MethodKnowledge.mdx` | How knowledge is written for agents: kinds, shape, delivery, research | Writing or reviewing any knowledge file |
| `docs/products/` | One file per product: problem, who it is for, success measures, scope, decisions, handoff notes | Before designing or building for a product |
| `docs/ai/catalog.md` | Generated list of every skill, tool, knowledge file, form and automation | You do not know what exists or what it is called |
| `docs/ai/external-sources.md` | Where truth lives outside the repo (Confluence, Notion, Figma, tickets) and how to reach it | The repo does not hold the answer |
| `docs/ai/onboarding.md` | A short path per role for someone new | Getting someone set up |
| `docs/ai/maintainers.md` | Roles, the rhythm, how a release works, what happens when an owner leaves | Ownership, review or release questions |
| `docs/ai/portability.md` | What travels to another product, system or company, and how chat reaches the server | Moving, or running more than one system |
| `.github/workflows/` | The checks that run on every pull request and the monthly knowledge review | Why a pull request is red, or how staleness is found |
| `CHANGELOG.md` | What changed in each version | Releasing, or asking what changed |
| `docs/demo/interview-demo.md` | The verified step by step demo | Presenting the ecosystem |
| `ecosystem/ecosystem.json` | Every place in the ecosystem, its job, and the links both ways. Builds the map, the strips and the table in `docs/navigation.md` | Adding or moving a place, or answering "how do I get back" |
| `docs/ai/ecosystem-map.md` | How every resource connects, the dependency direction, and the publish flow | Before building or changing anything |
| `docs/ai/brief-and-qc-gate.md` and `docs/ai/diverge-converge.md` | The file brief, the pressure test and the diverge then converge loop | Before building, and before saying done |
| `docs/ai/figma-file-framework.md` | The three Figma files, their page rules and the designer journey | Touching any Figma file |
| `docs/ai/scope.md` | What we build next and when it is done | Deciding what to work on |
| `docs/ai/evals.md` | Cold start tasks that test whether these files change agent behavior | Changing any context file |
| `src/components/<Name>/` | The real component, stories and docs page | Building something similar |

## Elsewhere

| Source | Truth for | Status |
| --- | --- | --- |
| Live Storybook: https://design-system-ai-demo.vercel.app | The published system as a reader sees it | Live |
| Repo: https://github.com/jc575/design-system-ai-demo | Code and history | Live |
| Figma Library, Asset Library and Project Template | Variables, components, patterns, kits, asset components, the project file | Built as three files (see `docs/ai/figma-file-framework.md`). Not yet published as team libraries |
| Ecosystem roadmap and context file playbook | The plan and the research behind these files | Kept in Jeremy's Claude Project, not in this repo. Ask him for the current copy |

## Which checks prove which claims

| Claim | Proof |
| --- | --- |
| Names follow the grammar, layers hold, no raw values | `npm run lint:tokens` |
| Contrast meets WCAG AA in light and dark | `npm run contrast` |
| No axe violations on any story or docs page | `npm run build-storybook` then `npm run axe` |
| Docs pages are ordered and navigable | `npm run check:pages` |
| These context files point at real things | `npm run check:ai-docs` |
| Figma variables match the tokens | `npm run check:figma-export` |
| The MCP server and its bundle answer correctly | `npm run check:mcp` |
| No knowledge file has gone unreviewed for 90 days | `npm run check:stale` (monthly, in CI) |
| Setup on a new machine works | `npm run doctor` |
| The kit works in an empty folder | `npm run export:kit`, then its own `npm run check` |
