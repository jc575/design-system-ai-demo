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
| `docs/demo/interview-demo.md` | The verified step by step demo | Presenting the ecosystem |
| `docs/ai/scope.md` | What we build next and when it is done | Deciding what to work on |
| `docs/ai/evals.md` | Cold start tasks that test whether these files change agent behavior | Changing any context file |
| `src/components/<Name>/` | The real component, stories and docs page | Building something similar |

## Elsewhere

| Source | Truth for | Status |
| --- | --- | --- |
| Live Storybook: https://design-system-ai-demo.vercel.app | The published system as a reader sees it | Live |
| Repo: https://github.com/jc575/design-system-ai-demo | Code and history | Live |
| Figma library mirroring the components | Variables, component properties, the application kit | Not built yet. The variables contract exists. Do not claim the library exists |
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
