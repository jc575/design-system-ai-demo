---
type: product
read_when: Deciding what to build next, or whether a component or doc belongs in the system
owner: Jeremy
last_reviewed: 2026-12-07
---
# Scope: the slice we build next

## Decision

Everything we add serves one workflow: **Triage security findings.** If a component or doc does not serve it, it waits.

This is a personal showcase of a method (context files, parity, checks). It uses no employer data and no employer screens.

## Why one workflow

A library of unrelated components shows nothing. A single realistic workflow forces the components, their states and their relationships, and shows whether the system holds together. It also shows where the current library is thin.

## The flow

Land on a findings list. Search and filter. Open a finding in a detail drawer. Assign an owner. Change status. Bulk resolve with a destructive confirmation. See a toast. Handle empty and error states.

## What already exists

Button, TextField, StatusBadge (severity and status), Icon, and the patterns Form footer, Destructive confirmation and Empty state.

## What the flow forces, in priority order

1. Data table (a wrapper that owns the AG Grid theme)
2. Select and combobox (filter and assign)
3. Checkbox (row and bulk selection)
4. Dialog
5. Drawer or side panel (finding detail)
6. Toast and inline alert
7. Tabs
8. Pagination and a loading skeleton
9. Tooltip
10. Form field wrapper (label, help, error)

## Done for each one

Keyboard behavior and focus management written down. States covered: default, hover, focus, disabled, error, loading. Empty and error variants where they apply. Light and dark. Phone width. Axe at zero. A story per state, a Playground, a docs page and a Tokens used table. Prop names ready to match Figma. Follow `.claude/skills/new-component/SKILL.md`.

## Success measures

Components with full state coverage. Axe violations (target 0). Contrast checks passing. The workflow assembled from library parts only, with a count of one off detaches (target 0).

## Out of scope for now

A second brand. Production hardening. Anything that needs a Fidelity license decision (which AG Grid features are licensed) is marked CHECK and not designed around.

## Honest status

Built so far (18 components, 6 patterns, a Website kit): items 1 to 4 and 8 (pagination) are built, each with stories per state, a docs page and a passing accessibility scan. Drawer (modal) was added on Dec 9 as the first pilot component, with a Figma component. Toast and inline alert were added the same day, also with Figma components. Tabs, skeleton, tooltip and form field wrapper followed, so the forced list is complete (18 components). The Figma library exists and `npm run parity` checks it against the code. Run `npm run catalog` or ask the `get_component` tool for the current state of any one component. Prefer those over this paragraph, which can age.
