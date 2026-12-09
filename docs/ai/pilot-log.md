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
| 3 | Community libraries in the Template | Material 3 and Simple Design System are also on the Template. Jeremy chose to keep them (Dec 9). A designer sees them in the Assets panel next to ours, so the How to use page must say which libraries are ours. | Decided. Keep. Add one line to the How to use page | Counted |
| 4 | Fill the cover and brief | Worked through component properties, no detaches. Status changes through an instance swap property. | Pass | Counted |
| 5 | Brief sections with longer text | Section text overlapped the next label and clipped. The sections had a fixed height. | Fixed in the Asset Library. Needs a republish, then accept in the copy | Counted |
| 6 | Footer values (owner, team) | Cut off mid word at the brief width. Fixed so values wrap. | Fixed in the Asset Library. Needs a republish | Counted |
| 7 | Link buttons | Each shows a letter in a box ("L") instead of an icon. | Open. Needs real link, doc and design file icons in the Icon component | Counted |

Guesses or unwritten rules needed: 2 (step 2, step 3). Both belong on the How to use page.

## Journey run 2 (Dec 9): assemble the screens from library parts only

Four screens on the Design page of the project file: findings list, finding detail in a drawer, bulk resolve confirmation, and an error with a resolved toast. Built only from library instances.

Counted: 125 instances, 0 detaches, 0 hand drawn frames except two layout rows (Filters, Bulk actions).

| # | What happened | Status | Label |
| --- | --- | --- | --- |
| 8 | The drawer detail could not hold real content. The body is one text layer, not a slot, so a Select or Tabs cannot be placed in it without detaching. Dialog has the same limit. | Open. Add a slot property to the Body of Drawer and Dialog. Needs a person in Figma, because this connection cannot create slots | Counted |
| 9 | TextField always shows its help line. There is no way to hide it, so a search field sits taller than the selects beside it. | Open. Needs a showHelperText style choice, or the help text only when helperText is set | Counted |
| 10 | DataTable is a fixed 766 wide sample with five rows. It cannot fill a page, and its rows are not a slot. | Open. Decide whether the Figma table is a sample or a real component | Counted |
| 11 | The table sample said "1 of 4 selected" with five rows. | Fixed in the Library. Needs a republish | Counted |
| 12 | Texts had to be changed as overrides, not properties. Labels in TextField, Select, Alert and Toast have no text properties. | Open. Add text properties, so a designer edits a property, not a layer | Counted |

Guesses needed: 3 (which text layer is which, finding 12). Tabs and the new icons are not in the published Library yet, so they were not tested.

Result: the goal was no detaches, and it held, but the drawer detail could not be finished. That is a fail on the system, not on the designer.

## Components the flow needed that the system lacked

| Component | Status |
| --- | --- |
| Drawer (modal) | Built, in Figma, axe 0. ADR-015 |
| `color/bg/scrim` token | Built. Dialog and Drawer use it |
| Toast and inline alert | Built Dec 9. Alert has info, success, warning and danger. Toast has info, success and warning. Success tokens added Dec 9 (green ramp, same shape as danger, contrast checked in both themes). Decided without review because it follows the existing danger pattern. |
| Tabs, loading skeleton, tooltip, form field wrapper | Built Dec 9, in Figma, axe 0 |
| Link, doc and design file icons | Built Dec 9 (8 icons). Asset Library `_Link icon` swap waits on a Library republish |

## Process findings about the ecosystem itself

- The parity gate could not see a component that was in code but not mapped to Figma. It now fails on it.
- The accessibility scan could not start on this machine because its browser version was missing. It was run with the older one that was installed. Worth a line in the onboarding guide.
- The spec hash changes when a component is added, so every component or token change needs a snapshot export and a stamp. That is the plugin's job, and it was run through the Figma connection this time.
