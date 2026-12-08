# Accessibility

Last reviewed: 2026-12-07. Owner: Jeremy.

The floor is WCAG 2.2 AA, written in `AGENTS.md`, section 3. This file says how it is proven and where proof stops.

## What scripts prove

- `npm run contrast` checks every registered pair in light and dark against the minimum (4.5:1 for text, 3:1 for UI and focus). The registry is `scripts/contrast-pairs.mjs`.
- `npm run axe` scans every story and docs page in both themes (after `npm run build-storybook`). The script is `scripts/axe.mjs`.

## What scripts do not prove

Keyboard order, focus management inside dialogs and drawers, screen reader announcements, and whether an error message is understandable. These need a person. Do the keyboard only walkthrough and note it in the pull request.

A clean axe scan was never trusted on its own. The scanner was tested with known defects first. See `src/docs/ProcessLog.mdx`.

## For the data table specifically

Grid keyboard navigation and focus order must be tested with real assistive technology, not only axe. CHECK what AG Grid's accessibility documentation covers for the version we use before making any claim.

## Rules people forget

Meaning is never color alone, so status uses a word and an icon shape. Decorative icons are `aria-hidden`. Standalone icons need a `label`. Errors are text, linked with `aria-describedby`, and say what went wrong and how to fix it. Respect `prefers-reduced-motion`.
