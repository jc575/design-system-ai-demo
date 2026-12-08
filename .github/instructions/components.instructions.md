---
applyTo: "src/components/**"
---
Prop names must match Figma property names. Two options is a boolean. More than two is a named union variant. Visible text is always a prop. Swappable decoration is a slot. Never one variant per icon. Prefer fewer props.

A new component needs a story per meaningful state, a Playground story, argTypes with plain language descriptions, an `.mdx` page, and its name added to the `COMPONENTS` list in `scripts/component-tokens.mjs`. Follow `.claude/skills/new-component/SKILL.md`. The accessibility rules are in `docs/ai/accessibility.md`.
