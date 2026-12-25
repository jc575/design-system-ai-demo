# Sources and boundaries

The kit has two kinds of guidance. Keep them apart.

1. **Reusable recommendations** backed by public sources. Listed below with what each supports and its limits. They are evidence for a recommendation, not your organization's policy.
2. **Organization specific rules**, which this kit does not know and never assumes. They are placeholders you fill in from your organization's own verified sources.

Links were checked on Dec 21, 2026, and the method sources on Dec 25, 2026. Pages change; check again before you rely on one.

## Public sources

| Source | Supports | Limits |
|---|---|---|
| Diátaxis, Daniele Procida: https://diataxis.fr/ | Splitting docs into tutorials, how-to guides, reference and explanation. The kit uses it: onboarding is the tutorial, step guides are how-tos, the library is reference, the README and this file explain. | A documentation framework, not a design process. |
| Michael Nygard, Documenting Architecture Decisions: https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions | The decision record shape: context, decision, status, consequences, never deleting superseded records. | Written for software architecture. Adapted here for design choices. |
| W3C, WCAG 2.2: https://www.w3.org/TR/WCAG22/ | The accessibility success criteria to check designs against. | A review against WCAG is not a conformance claim. Testing with assistive technology is still needed. |
| W3C WAI, Evaluating accessibility: https://www.w3.org/WAI/test-evaluate/ | What testing a conformance claim needs. | Overview; your organization may require a specific process. |
| W3C WAI, ARIA Authoring Practices: https://www.w3.org/WAI/ARIA/apg/ | Keyboard and screen reader patterns for components. | Patterns, not requirements. |
| Nielsen Norman Group, 10 usability heuristics: https://www.nngroup.com/articles/ten-usability-heuristics/ | A shared vocabulary for experience reviews. | A heuristic review is not user research. |
| Nielsen Norman Group, Design critiques: https://www.nngroup.com/articles/design-critiques/ | Running critique that separates feedback from decisions. | Practice advice, not a study. |
| GOV.UK Service Manual: https://www.gov.uk/service-manual | Plain language, research proportionate to the decision, working in phases. | Written for UK government services. |
| GOV.UK Design System contribution criteria: https://design-system.service.gov.uk/community/contribution-criteria/ | When a repeated need deserves a new shared pattern. | One organization's criteria; adapt them. |
| Design Council, The Double Diamond: https://www.designcouncil.org.uk/resources/the-double-diamond/ | The design process method. | A practice framework. It does not prove quality. |
| Nielsen Norman Group, When to use which research method: https://www.nngroup.com/articles/which-ux-research-methods/ | Choosing a method by question. Each file in `methods/` lists its own NN/g and GOV.UK sources. | Practice guidance. Sample sizes are rules of thumb, not guarantees. |
| Tiago Forte, The PARA method: https://fortelabs.com/blog/para/ | Organizing personal knowledge by how actionable it is. | Practitioner method, not research. The kit keeps the idea (organize by project) and not the full system. |
| Backstage TechDocs: https://backstage.io/docs/features/techdocs/ | Keeping docs next to the work and publishing one front door. | An engineering platform; the kit borrows the pattern only. |
| Anthropic, Agent Skills overview: https://docs.claude.com/en/docs/agents-and-tools/agent-skills/overview | The SKILL.md format used in `skills/`. | Other assistants may load skills differently or not at all. Every skill also works when you follow it by hand. |

## Organization specific sources to fill in

Fill these in `org.config.json` (copied from `org.config.example.json`). Until you do, every step that needs one shows a placeholder in square brackets. Treat any link you add as needing local verification and the right permissions.

- `[organization's onboarding and access guide]`
- `[approved tools list, including which AI tools are allowed]`
- `[storage, privacy and AI use rules]`
- `[current design system: library, tokens, documentation]`
- `[research, consent, recruitment and privacy procedure]`
- `[accessibility procedure and who signs off]`
- `[where project homes live, who has decision authority, how reporting works]`
- `[task tracker and its conventions]`

Never assume these processes. If a source is missing or you cannot open it, write it down as a gap and ask who owns it.

## What was not tested

The kit has not yet been used by designers outside its author. Treat it as a well built plan until it has been.
