---
type: process
read_when: Before building anything and again before saying it is done
owner: Jeremy
last_reviewed: 2026-12-09
---
# Brief and QC gate

Run this before you build anything, and again before you say it is done. It exists because work kept coming back with mistakes the user had to find: a file that ignored the page framework, a template stacked into a library, a section order changed for no reason. The user is not the quality check. You are.

## Before building: read the map, then write the file brief

First open `docs/ai/ecosystem-map.md` and `docs/ai/source-map.md`. They say what resources exist, which one is the truth for what, and how they connect. Do not build in isolation from them.

### The file brief

Write it in the work itself (a doc, a Figma cover, or the top of the reply). Fill every line from evidence, not from guesses.

| Line | Where the answer comes from |
|---|---|
| Problem | The user's own words in this chat, then earlier chats and project docs |
| Who uses it, from which file or screen, at what moment | The user's journey. Ask nothing you can find |
| Solution in one sentence | Your converge pass |
| Requirements, in the user's words | Search the chat, `conversation_search`, `project_search`, memory, the repo docs. The user usually already said exactly what they want |
| Frameworks that apply | Page structure, naming, token rules, voice, accessibility floor. List each one and where it is written |
| Deliverable and its format | What the user will open or click, not what is easy to produce |
| Out of scope | What you are choosing not to do, and why |
| Best practice | One or two researched sources, cited |

Ask the user only for facts that live in their head and nowhere else.

## While building

- Start from the journey, then diverge and converge (`docs/ai/diverge-converge.md`).
- Reuse what exists before inventing. If a similar file, page or component exists, copy its structure.
- Never reorder, rename or drop something that was already decided without a reason you can state.

## Before saying done: pressure test

1. **Framework diff.** Put the output next to every framework in the brief. List each difference. Each one is either fixed or justified in one line.
2. **Journey run.** Do the user's journey from a clean start. Note every guess, dead end and unwritten rule.
3. **Persona sweep.** New hire, designer, maintainer, engineer, reviewer. Where does each stall?
4. **Look at it.** Screenshot or open every output. Read the words. For a Figma file, also look at its thumbnail (the cover sits in a `Cover` frame, see `docs/ai/figma-file-framework.md`).
5. **Structure audit.** Names, order, counts, bindings, parity, contrast, links. Run the scripts that exist.
6. **Did I change anything I was not asked to change?** Undo it or say so.

## How to report

Lead with what you found wrong yourself and fixed. Then what is still open and who owns it. Never present a limit as done. Never wait for the user to catch it.
