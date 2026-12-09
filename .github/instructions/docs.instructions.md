---
applyTo: "**/*.mdx"
---
Every docs page ends with `<PageNav title="..." />` and is listed in `src/docs/pageOrder.ts` and, in the same order, in `.storybook/preview.tsx`. `npm run check:pages` fails if not. Write token names out in full, never `var(--space-${n})`, and only use tokens that exist. `npm run lint:tokens` checks it. Write in plain language for a newcomer.
