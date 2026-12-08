---
type: process
read_when: Someone new joins, someone asks how to get set up, how to find product information, or how to contribute
owner: Jeremy
last_reviewed: 2026-12-07
---
# Onboarding

Pick your role. Each path is short on purpose. Finish it, then run `npm run doctor` if you use the repo, which tells you what is missing and the exact fix.

## Everyone, first 15 minutes

1. Open the live Storybook and read "Introduction" and "Method / Start here".
2. Read `docs/ai/external-sources.md`. It says where each kind of truth lives (requirements, research, Figma, tickets). The repo holds rules and decisions. It does not copy those pages.
3. Find your product in `docs/products/`. If it is not there, that is your first contribution (see below).

## Designer

You mostly work in Claude chat and Figma, not in the repo.

1. In Claude, check that the design system plugin and its connectors are available. If they are not, ask the platform admin. In Claude Code you can add it yourself: `claude plugin marketplace add jc575/design-system-ai-demo`, then `claude plugin install ds-ecosystem@ds-ecosystem-marketplace`.
2. Ask: "Which token should I use for a danger button hover state?" You should get a real token with light and dark values. If you get a guess, the server is not connected. Run `npm run doctor`.
3. Ask: "List the products and who owns them." Then read yours.
4. To ship a design, follow the skill `.claude/skills/ship-design/SKILL.md`, or ask Claude to "ship this design".

## Product owner

1. Read your product file. Fix anything false in it and open a pull request, or use the "Product knowledge" issue form if you do not use git.
2. Success measures must be marked measured or proposed. Never write a number nobody measured.
3. When a decision is made in a meeting, one line in the "Decisions" section and a link to the record is the whole job.

## Architect

1. Read `docs/adr/` newest first. Each record says what was rejected and when to revisit it.
2. To propose a change, copy `docs/adr/0000-template.md`. Say the constraint, the options and the revisit trigger.
3. Read `docs/ai/portability.md` before proposing anything that changes how the ecosystem is packaged or reaches Claude.

## Engineer

1. `npm install`, then `npm run doctor`, then `npm run check:fast`.
2. Read `AGENTS.md`. Your coding tool reads it on its own. The skill `.claude/skills/new-component/SKILL.md` is the build checklist.
3. A pull request runs `.github/workflows/checks.yml`. Green checks and a code owner approval are the bar.

## Contribute product knowledge (anyone)

1. Copy `docs/products/_template.md`, or fill in the Product knowledge issue form.
2. Fill every section. `npm run check:ai-docs` fails if one is missing, so every product reads the same way.
3. Set `owner` to a person and `last_reviewed` to today. A stale file is worse than none, so the monthly review will find yours.

## How to know it is working

- You can answer "which token, which decision, which product owner" without asking a person.
- The tool you use cites a file or a tool result, not a guess.
- If it guesses, that is a bug in the knowledge, not in you. Open an issue.
