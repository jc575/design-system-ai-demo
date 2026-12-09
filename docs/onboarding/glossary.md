---
type: process
read_when: Someone meets a word in an onboarding guide or in the design system and does not know it
owner: Jeremy
last_reviewed: 2026-12-08
---
# Glossary: every word, in plain language

| Word | What it means |
| --- | --- |
| Repo | The project folder of files that Claude reads. Short for repository. |
| Server (the design system server) | A small helper that runs in the background so Claude can look things up in the repo, like a librarian. |
| MCP | The name of the plug that connects Claude to a helper like that. You only need to know it exists. |
| `/mcp` | A command you type in Claude's Code tab to see which helpers are connected. |
| Token | A named value for a color, space or font size, like `--color-bg-danger-hover`. Designers pick tokens, not hex codes. |
| Primitive, semantic, kit token | Three layers. Primitives are raw colors. Semantic tokens say what a color is for. Kit tokens are one product's own choices. |
| Component | A reusable piece of the screen, like a Button or a Dialog. |
| Pattern | A recipe that uses several components, like "ask before deleting something". |
| Skill | A saved checklist that Claude follows for a repeatable job, such as shipping a design. |
| Plugin | A small tool inside Figma. Ours is called "Design system parity". |
| Parity | Whether Figma and the code say the same thing. |
| Accepted difference | A place where Figma and code differ on purpose, and the reason is written down. Not an error. |
| ADR | A short written record of one decision: what, why, what it costs, when to revisit. |
| Kit | A set of choices for one kind of product, like the Website kit. |
| Hub | The home page in Notion. |
| Pull request | A proposal to change files. Someone reviews it before it becomes real. |
| Doctor | A program that checks your setup and tells you what is missing. |
| Node | A free program the helper needs to run. Get the version marked LTS (it means long term support, the stable one) from nodejs.org. |
| Contrast | How different two colors are. Higher is easier to read. Text needs at least 4.5. |
| Journey | One job a person needs to do, written down and tested so we know it works. |
