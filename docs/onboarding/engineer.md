---
type: process
read_when: An engineer is new, or asks how to build, change or review a component, run the checks or open a pull request
owner: Jeremy
last_reviewed: 2026-12-08
---
# Engineer: your first week

Finish "day one" first, including step 8. You will use the terminal, so the steps give exact commands. Words are in `glossary.md`.

## Step 1: Install and check
**Do this:** In the project folder, run `npm install`, then `npm run doctor`, then `npm run check:fast`.
**You will know it worked when:** doctor ends with "All good" and check:fast ends with a line saying all checks pass, and shows "0 errors" for parity.
**If not:** doctor prints the exact fix for whatever is missing.

## Step 2: Read the one file that matters
**Do this:** Read `AGENTS.md`. Your coding tool already reads it on its own.
**You will know it worked when:** you can say the three token layers (primitive, semantic, component) and what the parity gate does. The gate checks that Figma and the code say the same thing.
**If not:** ask Claude `explain AGENTS.md like I am new`.

## Step 3: Look before you build
**Do this:** Ask Claude: `Before I add a page size selector to Pagination: what does the component look like now, where is it in Figma, and which decisions apply?` Claude uses two lookups, one for the component and one for decisions.
**You will know it worked when:** you get the current props, a Figma link, and a decision such as "components start local, then get promoted".
**If not:** ask for `get_component Pagination` and then `get_decision` with your topic.

## Step 4: Build with the checklist
**Do this:** Tell Claude: `Use the new-component skill`. Follow it. It covers tokens, Figma, accessibility and Storybook.
**You will know it worked when:** `npm run check` is green. It builds Storybook and scans every story, so it takes a few minutes.
**If not:** read the first error. They say what to fix.

## Step 5: Keep Figma and code matching
**Do this:** After you change a token or a prop, run `npm run spec`, which rewrites the list of what the code contains. Then run `npm run parity`, which compares it to Figma.
**You will know it worked when:** parity says "0 errors".
**If not:** the code is the source of truth. Update Figma with the plugin's Preview sync, then Apply sync.

## Step 6: Open the pull request
**Do this:** Tell Claude: `Create a branch, commit my change, push it and open a pull request.`
**You will know it worked when:** the "checks" job turns green and a code owner can approve.
**If not:** open the failing job and read the last red line.

## You are done when
You changed one thing, all checks passed, and Figma still matched.
