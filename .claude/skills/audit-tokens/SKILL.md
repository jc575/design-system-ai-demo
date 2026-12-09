---
name: audit-tokens
description: Audit tokens, components or a pull request for drift from the design system rules. Use when asked to review, audit or check consistency, or before merging token or component changes.
---

# Audit tokens

Read first: `AGENTS.md` and `src/docs/MethodDecisions.mdx`.

## Steps

1. Run `npm run lint:tokens` and `npm run contrast`. Report the exact output.
2. Search component CSS for anything the lint might miss: hex values, `--ref-` references, loose pixel or rem values, colors set in a component token. Report each with file and line.
3. Check that each new color token has a registered pair in `scripts/contrast-pairs.mjs` or a written exemption with a reason.
4. Check prop names against `src/docs/FigmaParity.mdx` rules (boolean, variant, text, slot).
5. Check each component is listed in `COMPONENTS` in `scripts/component-tokens.mjs` and each docs page is in `src/docs/pageOrder.ts`.
6. Compare any proposed new token to `src/docs/MethodDecisions.mdx` and say if it contradicts a decision.

## Report

Group findings as: breaks a rule, drift risk, and fine. For each, give the file, the rule it breaks, and the exact fix. State what you could not check. Never fix silently and never self approve.
