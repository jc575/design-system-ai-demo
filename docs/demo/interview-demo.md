# Interview demo: the ecosystem, end to end (about 4 minutes)

Everything below was run for real. The outputs shown are what the tools returned.

## Before you start (once, 2 minutes)

```
git clone https://github.com/jc575/design-system-ai-demo && cd design-system-ai-demo
git checkout ecosystem-agent-layer     # or main once merged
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
Expected: `run_checks` returns PASS, with 199 primitives, 86 semantic tokens, 102 contrast checks (51 pairs in two themes), 61 docs pages, context files and Figma export all current.

**6. Show that it can break, and the check catches it (45 seconds).**
Break a link in `docs/ai/source-map.md`, run `npm run check:ai-docs`, show it fail, then undo. Say: "Files advise. Scripts enforce."

## What to say about what is not done

- The Figma library is not built. The variables file it will import is generated and drift checked.
- The five cold start tasks in `docs/ai/evals.md` have not been run yet.
- No team has used this. The plan for scaling it is in the Palo Alto scale-up doc.

## What a tester should expect if something fails

- `/mcp` shows the server failed: run `npm install`, then `npm run check:mcp`.
- Claude does not call a tool: ask it directly, "use the design-system find_token tool". Tool choice is up to the model, which is why `AGENTS.md` names the tools.
