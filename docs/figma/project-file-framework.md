# Project file framework (Figma)

One library file now holds three jobs. Each job has its own section, so the file reads top to bottom like a book.

1. **Library**: Foundations, Components, Patterns, Kits. This is what the code matches.
2. **Asset Library**: the small pieces every project file is made of (badges, link buttons, checklists, file brief, annotations, changelog, decisions table, section headers, placeholders, review summary).
3. **Project Template**: the pages a designer duplicates for real work (Brief, Discovery, Ideation, Designs, Research, Review, Completed, Local components), plus an Archive.

## Page order and naming

- Sections are divided by `---` pages. Sub pages start with an arrow.
- Template pages follow the work: Brief, Discovery, Ideation, Designs, Research, Local components, Ready for review, Completed.
- Archived has Sandbox and Graveyard. Retired work goes there with a date and a one line reason.

## Rules every asset component follows

| Rule | Why |
|---|---|
| Name is `Family | Part`. Private pieces start with `_`. | Search works, the publish list stays short. |
| Variant names are `Property=Value`. No `Property 1`. | Anyone can read the property panel. |
| Colors, space, radius, border, type are bound to Semantic variables and text styles. | Light and Dark work for free. No pasted hex. |
| Things that repeat live in a slot (checklist items, changelog entries, decision rows, link buttons). | No 10 item cap, no nested copies to maintain. |
| Show/hide is a BOOLEAN property, text is a TEXT property, icons are INSTANCE_SWAP. | One component, not one variant per combination. |
| Keep variant matrices under 30. | Annotation went from 70 variants to 14 plus properties. |
| Every component has a description. | Shows in the Assets panel and in the Asset guide. |

## What changed from the original files

| Original | Now |
|---|---|
| Default names like `Property 1`, typos like "Escription" | Named properties, fixed by construction |
| Link buttons copied inside each parent | One `Link | Button` placed through a Links slot |
| Annotation with 70 variants | 14 variants plus Note, Number, Show number, Show line |
| Design decisions "Cells 1 to 10" | `Rows` slot |
| Hex colors | Bound to Semantic variables, Light and Dark |
| Badge colors chosen by eye | Reuse the severity roles that `npm run contrast` already checks |

## Known limits

Figma slots are in beta. Nested overrides and property changes can misbehave after a slot edit (reported in the Figma forum, spring 2026). Reset overrides first, then log it in the changelog.

## Sources

- Figma Help: Slots (article 38231200344599)
- Nathan Curtis: "Configuration Collapse" and "Slots for Repeating Items"
- Scottish Government design system blog on applying slots to the components people detach most
- Figma: file organization best practices (cover, status, archive)

## Genericization

Brand marks, internal link names and team names from the source files are replaced with neutral ones, because this demo is public.
