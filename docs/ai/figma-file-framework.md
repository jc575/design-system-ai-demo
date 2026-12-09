---
type: process
read_when: Creating, changing or reviewing any of the three Figma files (Library, Asset Library, Project Template)
owner: Jeremy
last_reviewed: 2026-12-09
---
# Project file framework (Figma)

Three files, three jobs. This came out of the diverge and converge pass in `docs/ai/diverge-converge.md`. One file doing all three jobs meant a designer duplicating the template dragged the whole design system along, and a checklist tweak blocked a core release.

| File | Job | Published as a library? | Who opens it |
|---|---|---|---|
| **Library** (`4UcgqVFRIiiG0IpUym8T8Y`) | Foundations, Components, Patterns, Kits. Matches the code. | Yes, versioned | Everyone, through the Assets panel |
| **Asset Library** (`ZsxUNPGmmQ2qBVu13wVZT4`) | Badges, link button, checklist, file brief, annotation, changelog widget, decisions table, section header, placeholders, review summary | Yes, on its own | Everyone, through the Assets panel. Maintainers edit it |
| **Project Template** (`ZuirTfREwKJ7RAVEJzmTEv`) | File brief (cover plus brief), How to use, Strategy, Discovery, Ideation, Designs, Research, Local components, Review, Completed, Archived | No. Designers duplicate it | A designer starting a project |

Each file has the same Primitives and Semantic variables and the same text styles, created from `figma/design-system.json`. Only the Library is checked by the parity plugin today.

## Designer journey

1. Duplicate Project Template and rename it `Project name and release`.
2. Fill the File brief page (the cover is the file thumbnail and the brief sits beside it), then Strategy.
3. In the Assets panel turn on Library and Asset Library.
4. Design with components and assets. Log decisions. Move reviewed work to Ready for review, then Completed.

## Project or documentation: how to tell at a glance

- **Project files** (the Template and every copy of it) use the blue cover and the Project mode of the File brief.
- **Documentation files** (Library, Asset Library) use the charcoal cover and the Document mode. Charcoal is the `color/bg/neutral` role with `color/text/on/neutral` text. Status chips keep their meaning colors on purpose.

## How the files consume each other

The Library owns the variables and text styles. The Asset Library and the Template hold no variables or text styles of their own. They use the published Library's, so one Dark mode switch works everywhere and a token change reaches every file after publish. The Template uses Asset Library instances for its banners, checklists, tasks and placeholders. Plain frames remain only for things no asset covers yet (the Strategy boxes, the how-to steps, the Goals and Sign off callouts).

## Open items

- The Asset Library's charcoal bindings point at its own copy of the two new neutral variables until the Library is republished with them. Then rebind and delete the Asset Library's local collections.
- The parity plugin has not yet synced the two neutral variables to the Library (`npm run parity` fails until it does, by design).

## Page rules inside each file

- Same structure in all three files. A section page is ALL CAPS with an emoji in front (`🎨 FOUNDATIONS`) and holds one Section header frame that lists its pages. Child pages start with an arrow (`↪ Color`). Sections are divided by `---` pages.
- Every file starts with one page, `🗂️ FILE BRIEF`. The cover frame and the brief card sit side by side on it. There is no separate Cover page. The thumbnail only looks right if the cover component sits inside a frame named `Cover`, 980 by 500, with the instance set to fill it. A bare component gives a poor crop. Then right click that frame and choose Set as thumbnail (a script can do it with `figma.setFileThumbnailNodeAsync(frame)`). Do this in every file you create, and check the thumbnail before calling a file done. A duplicate keeps the frame, so check it after duplicating too. Every file uses the Asset Library File brief component: Document mode (charcoal) in the Library and Asset Library, Project mode (blue) in the Template.
- Template section order is the original one: File brief, Brief, Completed, Ready for review, Discovery, Ideation, Designs, Research, Local components, Archived.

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
