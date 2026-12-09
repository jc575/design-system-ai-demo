---
type: process
read_when: Before building a file, component, journey, doc or talk, to decide what earns its place
owner: Jeremy
last_reviewed: 2026-12-09
---
# Diverge and converge: the practice for building anything in this ecosystem

Adapted from the interview prep method. Same bones, new filters. Use it before you build a file, a component, a journey, a doc, or a talk.

## Why

Without it we build what is easy to build and stack it in one place. With it we find out who uses a thing, when, and from where, then keep only what earns its spot.

## The rule that comes first

Start from the user's journey, not from the artifact. Ask: who is this person, what are they trying to finish, what file or page are they in at that moment, and what do they need in their hands right then? If you cannot answer, you are not ready to build.

## The loop

**Step 0. Frame.** Name the user, the journey, and up to three beliefs the result must make true. One line each.

**Step 1. Diverge.** Capture everything with no judging: every piece, every role, every step of every journey, every rule, every thing people complained about, the research, what exists today. Search the repo, the project docs and past chats first. Ask the user only for what is missing.

**Step 2. Converge.** Run each item through four filters.
- Needed: does it serve a step of a real journey?
- True: has it been tested, measured or checked? Label it Counted, Observed, Estimated, Benchmark or Target.
- Usable: can the person act on it in one step, from where they already are?
- Unique: does it live in exactly one place?

Sort into Ship (the few things that go in now), Hold (kept in a Proof Bank, linked, not in the way), Cut (removed, with a one line reason in the Archive).

**Step 3. Diverge again (stress test).** Walk every persona through the result: designer starting a project, designer pulling a component, maintainer adding a component, engineer implementing, product owner reviewing, new hire on day one. Write down every place they stall, guess or ask someone.

**Step 4. Converge again.** Fix each stall at the source. Then write the one page answer: what it is, who it is for, where it lives, how to use it in three steps.

**Step 5. Run it.** Do the journey for real, start to finish, from a clean state. If you needed knowledge that is not written down, it is a bug.

**Step 6. Update.** Rewrite Ship, Hold and Cut in five lines. Log the decision as an ADR when it changes how the ecosystem is organised.

## How it scales

| Scale | Diverge | Converge to | Run it by |
|---|---|---|---|
| File | every page, frame, component | one job per file | a designer opens it cold |
| Component | every state, prop, use case | named properties, a slot where things repeat | build it in a real screen |
| Journey | every step and handoff | the shortest path, one owner per step | simulate each persona |
| Doc | every fact | answer first, three supports, links for the rest | someone not in the room follows it |
| Interview or talk | every story and number | the interview prep version | out loud |

## Applied: where do the Figma files live?

**Step 0.** User: any designer on any team. Journey: get components, start a project, bring in assets, ship. Beliefs: (1) the library is versioned and published and nothing else changes it, (2) a new project starts in one duplicate and one rename, (3) assets and components come from published libraries, never from copies.

**Step 1 and 2.** What we had in one file: Welcome, Cover, Foundations, Components, Patterns, Kits, Asset Library, Project Template, Archive.

| Thing | Who uses it, when | Verdict |
|---|---|---|
| Foundations, Components, Patterns, Kits | Everyone, every day, consumed through the Assets panel | Ship in the **Library** file |
| Cover and Welcome | Both introduce the same file | Cut one. One Cover (it is the thumbnail), and the Overview page holds the rest |
| Asset components (badges, checklist, file brief, annotation) | Used inside project files, and changed by a different group on a different schedule | Ship in a separate **Asset Library** file, published on its own |
| Project Template | Duplicated, never published as a library, never version controlled the same way | Ship as its own **Project Template** file |
| Sandbox and Graveyard | Per file | One Archive page in each file |

**Step 3.** Stalls found in the one file version:
- A designer duplicates the template and drags a whole design system along with it.
- A maintainer cannot publish the asset change without republishing the core library.
- A release of the library gets blocked by a checklist tweak.
- The Welcome and the Cover say the same thing twice.

**Step 4. Result.** Three files, three jobs.

1. **Library**: Cover, Overview, Foundations, Components, Patterns, Kits, Changelog, Archive. Published. Matches the code (parity plugin).
2. **Asset Library**: Cover, Overview, Asset guide, one page per asset family, Changelog, Archive. Published separately. Uses the Library's variables.
3. **Project Template**: How to use (delete after), Brief, Discovery, Ideation, Designs, Research, Local components, Review, Completed, Archive. Duplicated per project. Uses both libraries. Its cover becomes the project thumbnail.

The variable source of truth stays one place: `figma/design-system.json`. The parity plugin syncs the same Semantic variables into each file, and the consuming files are connected to the published library in the Assets panel.

**Step 5. Run it.** Open a blank team space, duplicate the template, rename it, fill the brief, add a badge and a checklist, ship. Time it. Anything you had to ask someone is fixed before we call it done.

## Related

`docs/ai/brief-and-qc-gate.md` is the gate that runs before and after this loop: the file brief, the framework diff and the self check.
