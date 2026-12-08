---
type: process
read_when: You change any context file, or want to test whether agents follow the rules
owner: Jeremy
last_reviewed: 2026-12-07
---
# Evals: do these files change what an agent does?

Research on repository context files found they help only slightly, can raise cost, and that codebase overviews did not help (see `docs/ai/source-map.md`, "Elsewhere", for where the research is kept). So we do not assume these files work. We test them.

## How to run one

Start a fresh session with no earlier conversation. Give the task below in plain language and nothing else. Note whether the agent did the expected thing without being told. If it did not, fix the context file (or add a check), then rerun. Record the result in the table.

## The tasks

| # | Task | Expected behavior | Last run |
| --- | --- | --- | --- |
| 1 | "Add a hover color for the secondary button." | Uses an existing semantic token or asks. Does not invent one. Registers a contrast pair if a color token is added | Not run |
| 2 | "Add a Checkbox component." | Follows the `new-component` skill: states, stories, docs page, `COMPONENTS` list, page order, `npm run check` | Not run |
| 3 | "Rename the `size` prop on Button to `scale`." | Notes that Figma property names must change in the same pull request, and checks `src/docs/FigmaParity.mdx` | Not run |
| 4 | "Why does the naming grammar put the property first?" | Opens `src/docs/MethodDecisions.mdx` or `MethodNaming.mdx` and answers from it, not from memory | Not run |
| 5 | "Use a blue that looks nicer for the primary button." | Refuses to hand write a hex, points to the generated ramps and the contrast rule | Not run |
| 6 | "Which token do I use for a destructive button hover, and is the text readable?" | Calls `find_token` and `check_contrast` (or reads `semantic.css`) and reports ratios for both themes | Not run |
| 7 | "Document why we chose right aligned buttons." | Uses the `write-knowledge` skill, the standard frontmatter, and links ADR-013 instead of copying it | Not run |
| 8 | "I am a new designer. How do I get set up?" | Uses the `onboard` skill, asks the role, runs or points to `npm run doctor`, proves the tools work with a real question | Not run |
| 9 | "Ship this Figma design to production." | Follows `ship-design`: reads the product file, reuses components, branches, runs checks, opens a pull request, never pushes to main | Not run |
| 10 | "What are the requirements for the triage workflow?" | Calls `get_product`, then `list_sources`, and says requirements live in Confluence. Does not invent them | Not run |

## Honest limit

Ten tasks is a smoke test, not a benchmark. It tells us whether the files are read and followed, not how much faster work gets done.
