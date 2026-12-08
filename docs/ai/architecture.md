# Architecture

Last reviewed: 2026-12-07. Owner: Jeremy.

## Stack

React 18, TypeScript, Vite 5, Storybook 8.6 with the react-vite framework, plain CSS with custom properties. Fonts come from `@fontsource-variable/inter`. There is no app, only the component library and its docs.

## How tokens reach a component

Storybook's `.storybook/preview.tsx` imports `src/tokens/primitives.css`, `primitives.color.css`, `semantic.css` and `base.css`. Light is the default. The toolbar sets `data-theme` on the document, and `semantic.css` swaps values for dark. A component's own CSS declares component tokens that point at semantic tokens, and the rules use only those.

Change flows one way: primitive, then semantic, then component.

## Generated files (do not hand edit)

- `src/tokens/primitives.color.css` and `src/tokens/ramps.json`, from `npm run generate:ramps`. The source is `scripts/generate-ramps.mjs`.
- `figma/variables.json`, from `npm run export:figma`. It is the Figma variables contract. `npm run check:figma-export` fails if it is stale.
- `src/docs/blocks/componentTokens.json`, from `npm run generate:docs`. It feeds the Tokens used table on each component page and runs before every Storybook build.

## Facts that trip people up

- A new component must be added to the `COMPONENTS` list in `scripts/component-tokens.mjs`, or its Tokens used table will be missing.
- A new docs page must be added to `src/docs/pageOrder.ts` and, in the same order, to `.storybook/preview.tsx`.
- `scripts/axe.mjs` uses Playwright and serves `storybook-static` with `python3 -m http.server`. Playwright is not listed in `package.json`, so a fresh machine needs it installed before `npm run axe` will run. This is a known gap.
- CHECK before relying on it: the Storybook MCP and Code Connect need a components manifest and specific framework versions. Verify against the current docs when we add them.

Read next: `docs/ai/design-system.md` for the token rules, and `docs/ai/workflow.md` for how work moves.
