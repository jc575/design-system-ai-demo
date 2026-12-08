# Workflow: from request to merged

Last reviewed: 2026-12-07. Owner: Jeremy.

1. **A person states the goal in plain language.** Not a spec.
2. **Read first.** `AGENTS.md`, then `docs/ai/source-map.md`, then the sources it points to for this task.
3. **The assistant drafts** tokens, component, stories and docs against the rules, using `.claude/skills/new-component/SKILL.md`.
4. **Scripts check what scripts can check.** `npm run check`.
5. **A person checks what scripts cannot.** Screenshots in light, dark and phone width, a keyboard walkthrough, plain language labels.
6. **Record what went wrong** in `src/docs/ProcessLog.mdx`, and any decision in `src/docs/MethodDecisions.mdx`.
7. **A person approves and merges.** The assistant never self approves.

## Figma and code

The contract is in `src/docs/FigmaParity.mdx`: a property in Figma has a twin in code with the same name, and variables map to semantic tokens with the same names. If a name changes in one place, it changes in the other in the same pull request.

Honest status: a generated variables contract exists (`figma/variables.json`, from `npm run export:figma`), and `npm run check:figma-export` fails the build if it drifts from the tokens. No Figma library exists yet, and nothing yet checks that component props match Figma component properties. Until those exist, do not claim parity is verified.

## Keeping this brain honest

Each file here carries a last reviewed date and an owner. Review monthly. Delete rules that no longer matter, because stale rules are worse than none. `npm run check:ai-docs` catches dead links and commands that no longer exist.
