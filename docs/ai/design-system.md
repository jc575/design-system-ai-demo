# Design system

Last reviewed: 2026-12-07. Owner: Jeremy.

The rules are in `AGENTS.md`, sections 1 and 2. This file points to the evidence behind them and to the things people get wrong.

## Read these before you touch a token

- Naming grammar and why: `src/docs/MethodNaming.mdx`
- How to pick a token: `src/docs/MethodWhichToken.mdx`
- Every decision and what was rejected: `src/docs/MethodDecisions.mdx`
- How a newcomer adds to the system: `src/docs/MethodScaling.mdx`
- The sources behind the method: `src/docs/MethodResearch.mdx`

## The shape

Three layers, one direction. Primitives (`--ref-*`) are raw values and components never use them. Semantic tokens carry meaning in words and are the only layer that changes per theme. Component tokens name one component's decisions and point at semantic tokens.

## The color primitives are generated

Each step is defined by its contrast against white, so the same step number has the same luminance on every hue. The trade-off is that yellow and amber look olive in the middle steps. That cost is written in the Decision log. Change `STEP_CONTRAST` in `scripts/generate-ramps.mjs` and regenerate. Never edit the output.

## Mistakes already made (so you do not repeat them)

Read `src/docs/ProcessLog.mdx` for the full account. The short version: components once read primitives directly and nothing checked it, token names were inconsistent about property position, and an early lint skipped any line containing `var()`. Each is now covered by `npm run lint:tokens`.

## Before adding a token

Reuse a semantic token first. Otherwise start with a component token and promote to semantic when about three components need it. Every new color token needs light and dark values and a registered pair in `scripts/contrast-pairs.mjs`, or a written exemption. Then run `npm run lint:tokens` and `npm run contrast`.
