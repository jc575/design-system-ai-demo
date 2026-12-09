---
type: process
read_when: You want the findings from running the pilot (triage security findings) through the whole ecosystem, or you are about to fix something it found
owner: Jeremy
last_reviewed: 2026-12-09
---
# Pilot log: triage security findings

The plan is `docs/ai/pilot-plan.md`. This log records what the pilot found, in order. Labels follow the evidence rules: Counted, Observed, Estimated. Nothing here is team adoption. There is one user.

## Journey run 1 (Dec 9): duplicate the Template and fill the brief

| # | Step | What happened | Status | Label |
| --- | --- | --- | --- | --- |
| 1 | Duplicate the Template | Done by Jeremy. Figma has no API for it, so this stays a person's click. | Manual by design | Observed |
| 2 | Libraries connected in the copy | The copy lists only two community kits (Material 3, Simple Design System). The Design System Library and the Asset Library are not listed, and the file reports zero available library variable collections. The original lists both team libraries. Components still import by key. | Open. Needs Jeremy to check the file's location and the Assets panel | Counted |
| 3 | Stray community libraries in the Template | Material 3 and Simple Design System are also on the original Template. A designer sees them in the Assets panel next to ours. | Open. Remove in Assets, Libraries. No API for it | Counted |
| 4 | Fill the cover and brief | Worked through component properties, no detaches. Status changes through an instance swap property. | Pass | Counted |
| 5 | Brief sections with longer text | Section text overlapped the next label and clipped. The sections had a fixed height. | Fixed in the Asset Library. Needs a republish, then accept in the copy | Counted |
| 6 | Footer values (owner, team) | Cut off mid word at the brief width. Fixed so values wrap. | Fixed in the Asset Library. Needs a republish | Counted |
| 7 | Link buttons | Each shows a letter in a box ("L") instead of an icon. | Open. Needs real link, doc and design file icons in the Icon component | Counted |

Guesses or unwritten rules needed: 2 (step 2, step 3). Both belong on the How to use page once their cause is known.

## Components the flow needed that the system lacked

| Component | Status |
| --- | --- |
| Drawer (modal) | Built, in Figma, axe 0. ADR-015 |
| `color/bg/scrim` token | Built. Dialog and Drawer use it |
| Toast and inline alert | Built Dec 9. Alert has info, warning and danger. Toast has info and warning only. No success tone yet, because there are no success color tokens. Needs a decision. |
| Tabs, loading skeleton, tooltip, form field wrapper | Built Dec 9, in Figma, axe 0 |
| Link, doc and design file icons | Built Dec 9 (8 icons). Asset Library `_Link icon` swap waits on a Library republish |

## Process findings about the ecosystem itself

- The parity gate could not see a component that was in code but not mapped to Figma. It now fails on it.
- The accessibility scan could not start on this machine because its browser version was missing. It was run with the older one that was installed. Worth a line in the onboarding guide.
- The spec hash changes when a component is added, so every component or token change needs a snapshot export and a stamp. That is the plugin's job, and it was run through the Figma connection this time.
