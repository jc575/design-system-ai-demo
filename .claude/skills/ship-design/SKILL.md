---
name: ship-design
description: Take a finished design from Figma to reviewed code in this repo, with the safety checks and QA gates. Use when a designer says ship this design, implement this design, turn this Figma into code, or add this screen to Storybook.
---

# Ship a design to production

A designer, or an AI tool a designer directs, can open the change. A person reviews every line. The checks decide whether it can merge. Nobody pushes to `main`.

## Before you build

1. **Read the product file.** Call `list_products` and `get_product`. If the product has no file, stop and ask for one. It holds the problem, the success measures and who approves.
2. **Check the design is ready.** There is a Figma link, the states are drawn (default, hover, focus, disabled, error, loading, empty) in light and dark, and the copy is plain language. If not, send it back. Do not guess states.
3. **Reuse before you build.** Call `list_components` and `find_token`. Most of a screen should already exist. If a token or component is missing, do not invent one. Open the "Request a change" issue form and stop that part.

## Build

4. **Branch.** `design/<product>-<short-name>`. Never `main`. Never force push.
5. **Read the design.** If the Figma tool is connected, use `get_design_context` for the node, then adapt it to this repo's components and tokens. Its output is a reference, not code to paste.
6. **Build the pieces.** New component: follow `.claude/skills/new-component/SKILL.md`. A screen or pattern: compose existing components and add a Storybook story in the right folder, with every state from step 2.
7. **Names match Figma.** Prop names equal Figma property names. `src/docs/FigmaParity.mdx` is the contract.

## Prove it

8. **Run the checks** with `run_checks`, or `npm run check:fast`. Fix every failure at its cause. Never skip, silence or weaken a check, and never use `--no-verify`.
9. **Before the pull request, run `npm run check`.** It builds Storybook and scans every story for accessibility violations.
10. **Collect evidence** for the reviewer: the Storybook preview link, light and dark screenshots, and a one line note on the keyboard walkthrough (tab order, visible focus, Escape).

## Hand over

11. **Open the pull request** with `.github/pull_request_template.md` filled in honestly. Say whether an AI tool drafted it and what it got wrong.
12. **Wait for a code owner.** Humans check what scripts cannot: keyboard only use, plain language, Figma parity, and whether the design does its job for the person using it.
13. **Do not merge your own change.** After merge, Storybook publishes. How the library reaches a product app is the engineering team's release path, and it is not covered by this skill.

## Stop and ask when

- A token, component or state you need does not exist.
- A check fails and the fix is to change a check.
- The design conflicts with a recorded decision. Call `get_decision` and show it to the designer.
- You are about to touch a generated file such as `figma/variables.json`. Change the source and regenerate instead.

## Say what you could not verify

Always end with what a person still has to check. A claim of "done" with no evidence is not done.
