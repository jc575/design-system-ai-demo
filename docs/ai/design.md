---
type: design
read_when: Before proposing a change to naming, layers, color, states or action groups, and when writing any new component
owner: Jeremy
last_reviewed: 2026-12-07
---
# Design intent

This is a map, not a copy. The reasons live in the decision records. Open them before you suggest a change.

## What the design system is for

Make the right choice the easy one, for designers and for AI tools alike. Names carry meaning so nobody has to guess. Checks catch what a reviewer would.

## The principles, and where the reason lives

| Principle | The short rule | Read the reason |
| --- | --- | --- |
| Three layers | Components use semantic tokens. Only the semantic layer changes per theme | `get_decision` ADR-001, or `src/docs/MethodDecisions.mdx` |
| Words for meaning, numbers for values | A semantic name never contains a number | ADR-002 |
| Property first color names | `--color-<property>-<role>[-emphasis][-state]` | ADR-004 |
| Colors come from contrast targets | Ramps are generated, never hand picked | ADR-005 |
| One step per interaction state | Hover and active each move one whole step | ADR-006 |
| No color token without evidence | A token needs a registered contrast pair, or a written exemption | ADR-010 |
| Action groups | Right aligned, tertiary then secondary then primary, primary last | ADR-013 |

## How to use this file

1. Find the principle that touches your task.
2. Call the `get_decision` tool with its ADR id, or open `src/docs/MethodDecisions.mdx`.
3. If the decision's "Revisit when" condition is now true, say so and propose the change. Otherwise follow it.
