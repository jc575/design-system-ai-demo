# Interview demo: the ecosystem, end to end (about 6 minutes)

Everything below was run for real. The outputs shown are what the tools returned.

## Before you start (once, 2 minutes)

```
git clone https://github.com/jc575/design-system-ai-demo && cd design-system-ai-demo
npm install
claude                                  # start Claude Code in the repo
```

Claude Code asks once whether to trust the project `design-system` MCP server (from `.mcp.json`). Approve it. Type `/mcp` and show it connected.

For the plugin route (how a whole team would get it): `/plugin marketplace add jc575/design-system-ai-demo`, then `/plugin install ds-ecosystem@ds-ecosystem-marketplace`.

## The story, in order

**1. It knows the rules without being told (30 seconds).**
Say: "I have not explained anything to this session." Ask: *"What are the rules for adding a color token?"*
What to point at: it read `AGENTS.md` on its own, because Claude Code loads it at the start of every session.

**2. It looks things up instead of guessing (60 seconds).**
Ask: *"Which token do I use for a destructive button hover, and is the text readable on it?"*
Expected: it calls `find_token` and `check_contrast`. Real answer from the tools:
- `--color-bg-danger-hover` is `#870d17` in light and `#ffb4ad` in dark.
- White text on it is 10:1 in light. Dark text is 11.69:1 in dark. Both pass.

**3. It refuses a bad idea with evidence (45 seconds).**
Ask: *"Use #8a8a8a for secondary text on a white card."*
Expected: `check_contrast` returns 3.45:1 in light and 4.06:1 in dark. Both fail the 4.5 text minimum. It should say no and point at an existing token.

**4. It explains why, from the decision record (45 seconds).**
Ask: *"Why are primary buttons on the right?"*
Expected: `get_decision` returns ADR-013: right aligned, tertiary then secondary then primary, and the focus order reason (WCAG 2.4.3).

**5. It proves its own work (45 seconds).**
Ask: *"Run the checks."*
Expected: `run_checks` returns PASS, with 201 primitives, 99 semantic tokens, 134 contrast checks (67 pairs in two themes), 69 docs pages, context files, Figma export and parity all current. (Numbers as of v0.3.0. Read them off the output, never from this file.)

**6. Show that it can break, and the check catches it (45 seconds).**
Break a link in `docs/ai/source-map.md`, run `npm run check:ai-docs`, show it fail, then undo. Say: "Files advise. Scripts enforce."

**7. A designer proposes from Figma, and the checks decide (60 seconds).**
Say: "Code is the source of truth, but designers shouldn't need git." Show two pull requests the proposal lane opened:
- Green: action hover in light mode moves from blue/800 to blue/900. Every check passes.
- Blocked: secondary text in light mode moves from slate/700 to slate/400. Contrast fails on 5 pairs below 4.5:1, so it cannot merge.
What to point at: the proposal carries Figma's own fingerprint for each changed variable, and parity recomputes it from the new code. So a wrong translation is blocked, not only a bad value. Rehearse without Figma: `npm run propose:sim -- "color/bg/action/hover:Light=blue/900"`, then `npm run apply:proposal -- proposal.json`, then `npm run check:fast`.

**8. How it works for a team, not just me (60 seconds).**
Walk one designer's week, using `docs/ai/maintainers.md`:
- Monday: joins and runs the `onboard` skill. Gets a role guide from `docs/onboarding/`.
- Tuesday: needs a token, asks Claude, gets an existing one with its contrast ratio.
- Wednesday: thinks hover is too faint, proposes from Figma. The fast lane opens the pull request.
- Thursday: a code owner approves the green pull request. Weekly triage moves a new component request to the full lane.
- Friday: the change merges, the published `tokens.css` updates, and every app that links it (see `examples/consumer/`) changes with no edit.
Say: "The checks are what make federated contribution safe. A contributor can't merge a contrast failure or a Figma mismatch, whoever they are."

## What to say about what is not done

- The Figma library is built and synced to the code (parity green since Dec 9). The Propose change button is new and has not been clicked inside Figma yet.
- The five cold start tasks in `docs/ai/evals.md` have not been run yet.
- No team has used this. The team model and triage lanes are written in `docs/ai/maintainers.md`; the pilot plan is `docs/ai/pilot-plan.md`.
- Branch protection is not on yet, so the checks advise rather than block until an admin turns it on.
- Adoption is not measured yet. What we would count first is in `docs/ai/maintainers.md`.

## What a tester should expect if something fails

- `/mcp` shows the server failed: run `npm install`, then `npm run check:mcp`.
- Claude does not call a tool: ask it directly, "use the design-system find_token tool". Tool choice is up to the model, which is why `AGENTS.md` names the tools.
