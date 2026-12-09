---
type: product
read_when: Before designing or building anything for the findings triage workflow, or deciding what the system builds next
owner: Jeremy
last_reviewed: 2026-12-07
status: active
---
# Triage security findings

A showcase workflow that forces the design system to prove itself on realistic screens. It uses no employer data and no employer screens.

## Problem
A library of unrelated components shows nothing. One realistic workflow exposes missing components, weak states and rules that do not hold together.

## Who it is for
A security analyst who must sort a long list of findings, understand one, assign it and close it out.

## Success measures
Not defined by users yet. Proposed: time to complete a triage task in a usability test, and the number of workflow steps that need a component the system does not have. The system's own measures (accessibility scan at 0, contrast passing, 0 one-off detaches) are in `docs/ai/scope.md`.

## Scope and non-goals
In: the flow and the components it forces, in the order listed in `docs/ai/scope.md`. Out: anything that does not serve this workflow, and any real security data.

## Decisions
- One workflow instead of many components: `docs/ai/scope.md`.
- Action groups are right aligned, primary last: ADR-013 in `src/docs/MethodDecisions.mdx`.

## Where the rest lives
- The build order and done criteria: `docs/ai/scope.md`.
- The components built so far: the Components section of the Storybook.
- Everything outside the repo: `docs/ai/external-sources.md`.

## Handoff notes
Nothing outside this repo is needed to continue. The Drawer is built (modal, see ADR-015). Toast and inline alert are built (no success tone yet, which needs new tokens and a decision). Tabs, loading skeleton, tooltip and form field wrapper are built too, so the forced component list is complete. What is left is assembling the screens from library parts and counting detaches (see `docs/ai/pilot-plan.md`). Use the `new-component` skill if a screen needs something new.
