# Design system rules

A React and Storybook design system prototype. A person reviews every change. Never self approve.

This file is short on purpose. It holds only what you cannot learn by reading the code, plus the rules no script checks. Everything else is in the repo, so open it when you need it (see "Read when relevant").

## Commands

- `npm run check:fast` before every commit: token lint, page order, context file links, Figma variables export, contrast.
- `npm run check` adds the Storybook build and the axe scan. Run it before asking for review.
- `npm run storybook` starts the dev server.
- Never hand edit generated files: `src/tokens/primitives.color.css`, `src/tokens/ramps.json`, `src/docs/blocks/componentTokens.json`, `figma/variables.json`. Run `npm run generate:ramps`, `npm run generate:docs` or `npm run export:figma`.

## Component API (mirrors Figma component properties)

- Two options means a boolean prop (`destructive`, `loading`, `error`, `showIcon`). More than two means a named union variant (`emphasis`, `size`, `severity`).
- Every piece of visible text is a prop, never hard coded.
- Anything decorative a team may swap is a slot (`iconStart`, `iconEnd`). Never one variant per icon.
- Prop names in code must match Figma property names. If one changes, the other changes in the same pull request. `npm run parity` is the gate: it fails when Figma and code differ, or when code changed and Figma was not re-synced with the plugin in `figma-plugin/`. Run `npm run spec` after changing tokens or props.
- Prefer fewer props. Solve about 99 percent of cases and leave the rest to composition.

## Tokens

- Three layers, one direction: primitive (`--ref-*`), then semantic, then component. Components use semantic or component tokens only. `npm run lint:tokens` enforces the grammar and the layers.
- Do not invent tokens. If none fits, stop and ask. A new color token needs light and dark values and a registered pair in `scripts/contrast-pairs.mjs`, or a written exemption with a reason.
- Type uses a role (`font: var(--type-body-md)`), never a raw size. Spacing uses words (`--space-md`).
- Action groups: right aligned, tertiary then secondary then primary, primary rightmost. Keep code order the same as visual order.

## Accessibility (WCAG 2.2 AA). Scripts do not check these, so you must

- Every input has a visible label. Placeholder is never a label.
- Errors are text, linked with `aria-describedby`, and say what went wrong and how to fix it in plain language.
- Meaning is never color alone. Status uses a word and an icon shape.
- Decorative icons are `aria-hidden`. Standalone icons need a `label`. Loading states are announced.
- Respect `prefers-reduced-motion`. Every interactive element has a visible focus indicator.
- Do a keyboard only walkthrough and say what you could not verify.

## New component checklist

Use `.claude/skills/new-component/SKILL.md`. In short: a story per meaningful state plus a `Playground`, argTypes with plain language descriptions, an `.mdx` page ending in `<PageNav title="..." />`, light and dark verified, the name added to `COMPONENTS` in `scripts/component-tokens.mjs`, and the page added to `src/docs/pageOrder.ts` and, in the same order, to `.storybook/preview.tsx`.

## Human review

A person checks: prop names match Figma, `npm run check` passes, keyboard walkthrough done, plain language labels, and the process log records what the assistant got wrong.

## Read when relevant (open the source, do not guess)

- Choosing, naming or adding a token: `src/docs/MethodWhichToken.mdx`, `src/docs/MethodNaming.mdx`. Before proposing a change to a decision: `src/docs/MethodDecisions.mdx`.
- Figma handoff or a prop rename: `src/docs/FigmaParity.mdx`.
- Before repeating a kind of work that failed: `src/docs/ProcessLog.mdx`.
- What to build next: `docs/ai/scope.md`.
- Before building anything: `docs/ai/ecosystem-map.md` (what exists and how it connects), then `docs/ai/brief-and-qc-gate.md` and `docs/ai/diverge-converge.md`. Touching Figma files: `docs/ai/figma-file-framework.md`.
- Anything that spans several areas, or "where is X": `docs/ai/source-map.md`.
- Auditing for drift: `.claude/skills/audit-tokens/SKILL.md`.
- Writing or updating knowledge files: `.claude/skills/write-knowledge/SKILL.md`.
- Taking a finished design to reviewed code: `.claude/skills/ship-design/SKILL.md`. Helping someone who is new: `.claude/skills/onboard/SKILL.md`.
- Do not know what exists: `docs/ai/catalog.md`, or call `list_skills`. Where documentation lives and why: ADR 0004.
- Product context before designing for a product: `docs/products/`. Information that lives in Confluence, Notion or Figma: `docs/ai/external-sources.md`.
- If the `design-system` MCP server is connected, use its tools instead of guessing: `find_token`, `check_contrast`, `get_decision`, `list_knowledge`, `list_components`, `get_component`, `list_products`, `get_product`, `list_sources`, `run_checks`.

If you learn something that changes a rule, propose the edit and add it to the Decision log. A person approves it.
