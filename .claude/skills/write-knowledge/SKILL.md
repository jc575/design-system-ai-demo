---
name: write-knowledge
description: Write or update a knowledge file about product, design or architecture for this design system, in the standard shape so AI tools can find and trust it. Use when asked to document a decision, a product scope, a principle, or to add anything to docs/ai or docs/adr.
---

# Write knowledge

Read first: `src/docs/MethodKnowledge.mdx` (the method) and one existing example of the kind you are writing.

## Choose the kind

| Kind | Answers | Where it lives | Example |
| --- | --- | --- | --- |
| product | What are we building, for whom, what is out of scope | `docs/ai/` | `docs/ai/scope.md` |
| design | What is the principle, and where is the reason | `docs/ai/` plus a decision in `src/docs/MethodDecisions.mdx` | `docs/ai/design.md` |
| architecture | How is it built, and why this way | `docs/adr/`, one numbered file per decision | `docs/adr/0002-deliver-knowledge-by-location-and-mcp.md` |
| process | How do we work and check | `docs/ai/` | `docs/ai/evals.md` |

## Steps

1. **Check it is needed.** Search first with `list_knowledge` or the folders. If a file covers it, edit that file. Do not add an overview of something the code already shows.
2. **Start from the template.** Architecture: copy `docs/adr/0000-template.md`. Others: use the standard frontmatter below.
3. **Write the frontmatter.** `type`, `read_when` (one sentence that says when to open this file), `owner` (a person), `last_reviewed` (today).
4. **Write the decision and the reason, not a summary.** State the rule, then why, in plain language. Say what was rejected and when to revisit.
5. **Link the real source.** Every claim points to the file, page or evidence behind it. Never paste a long copy.
6. **Keep it short.** If it passes about 60 lines, split it or move detail to its source.
7. **Run** `npm run check:ai-docs`. It fails on a missing field or a path that does not exist.
8. **Say what you could not verify.** A person approves before it counts.

## Standard frontmatter

```
---
type: product | design | architecture | process
read_when: One sentence saying when an agent should open this file
owner: A person's name
last_reviewed: YYYY-MM-DD
---
```
