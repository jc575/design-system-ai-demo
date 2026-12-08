---
name: new-component
description: Build or change a design system component in this repo, following the token rules, Figma parity, accessibility floor and Storybook requirements. Use when asked to add, extend or rework any component.
---

# New component

Read first: `AGENTS.md`, then `src/docs/MethodWhichToken.mdx` and `docs/ai/scope.md`. Look at an existing component (`src/components/Button/`) as the pattern.

## Steps

1. **State the API before writing code.** List each prop and say why it is a boolean (two options), a variant (more than two), a text prop, or a slot. Names must be ones a Figma property can have too. Ask the person to confirm.
2. **Reuse tokens.** Use semantic tokens. If none fits, start with a component token. Do not invent tokens or use `--ref-*`. If a new color token is truly needed, add light and dark values and register a pair in `scripts/contrast-pairs.mjs`.
3. **Build** `src/components/<Name>/<Name>.tsx` and `<Name>.css`. Cover default, hover, focus, disabled, error and loading where they apply. Write the keyboard behavior and focus management down before coding it.
4. **Register it.** Add the name to `COMPONENTS` in `scripts/component-tokens.mjs`.
5. **Stories.** One per meaningful state, plus a `Playground`. Every prop gets an argType with a plain language description.
6. **Docs page.** `<Name>.mdx` with when to use, do and don't, the generated Tokens used table, props and every state. End with `<PageNav title="..." />`. Add the page to `src/docs/pageOrder.ts` and, in the same order, to `.storybook/preview.tsx`.
7. **Run** `npm run check:fast` while you work and `npm run check` before review. Fix every failure. Do not weaken a check to pass it.
8. **Verify what scripts cannot.** Keyboard only walkthrough, light and dark, phone width. Say plainly what you could not verify.
9. **Record** what you got wrong in `src/docs/ProcessLog.mdx` and any decision in `src/docs/MethodDecisions.mdx`.
10. **Stop for a person to review.** Never self approve.

## Definition of done

`npm run check` passes, story and docs page exist and are ordered, axe is at zero in both themes, prop names are ready to match Figma, and the review checklist in `AGENTS.md` section 5 is filled in by a person.
