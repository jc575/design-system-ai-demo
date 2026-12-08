---
applyTo: "**/*.css"
---
Components use semantic tokens only. Never a hex value, a `--ref-*` primitive or a loose pixel or rem value in a component rule. Component specific measurements, such as a min height, may live in a component token. Colors may not.

Token names follow `--color-<property>-<role>[-<emphasis>][-<state>]` with the property first. Do not invent tokens. If none fits, stop and ask, and read `src/docs/MethodWhichToken.mdx` first.

Every new color token needs light and dark values and a registered pair in `scripts/contrast-pairs.mjs`, or a written exemption with a reason. Run `npm run lint:tokens` and `npm run contrast`. Why these rules exist: `src/docs/MethodDecisions.mdx`.

`src/tokens/primitives.color.css` is generated. Never edit it by hand.
