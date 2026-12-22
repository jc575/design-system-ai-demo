---
type: process
read_when: Planning or running the pilot project that pressure tests the whole ecosystem, or deciding what the demo should show
owner: Jeremy
last_reviewed: 2026-12-09
---
# Pilot plan: one real project to pressure test the ecosystem

## File brief

| Line | Answer |
| --- | --- |
| Problem | The ecosystem (code, Library, Asset Library, Template, skills, MCP, Notion) has only been tested by the people who built it. A system validated by its own demos is untested. |
| Who uses it, when | A designer starts a project by duplicating the Template, designs with Library components and Asset Library assets, hits a gap, files a request, and ships to code. This is also the story told in an interview. |
| Solution in one sentence | Run one real, bounded project through the whole loop, and record every gap, guess and dead end as the output. |
| Requirements, in Jeremy's words | Use the methodology as templated resources. Create a use case from these artifacts, see if it works, pressure test it, use the plugins, research best practice, and base it on the operations style admin tool. |
| Frameworks that apply | Brief and QC gate (`docs/ai/brief-and-qc-gate.md`), diverge and converge (`docs/ai/diverge-converge.md`), file framework (`docs/ai/figma-file-framework.md`), ecosystem map (`docs/ai/ecosystem-map.md`), the `new-component` and `ship-design` skills, the System request flow. |
| Deliverable | A project Figma file made from the Template, a short pilot log, and the screens running in Storybook with the axe scan at 0. |
| Out of scope | A second brand, real data of any employer, production hardening. |
| Best practice | Pilots work when they use one carefully chosen team and one shippable surface, run long enough to hit real problems, and have a support channel and candid feedback (Dan Mall and Brad Frost on pilots and scorecards, https://bradfrost.com/?p=10348; piloting steps, https://your.wa.gov/cx-resources/piloting/). A clean slate rebuild of a whole security platform failed in a published account (https://uxdesign.cc/i-tried-three-ways-to-ship-a-design-system-heres-what-actually-worked-313228ca8e69). |

## Diverge: what the pilot could be

1. A new admin platform modelled on the operations case study.
2. The existing Triage security findings workflow (`docs/products/triage-security-findings.md`).
3. A marketing website kit demo.
4. A second internal tool, such as a user and access management console.
5. Re-skin one real past screen set.

## Converge: what earns its place

Pick 2, the findings triage console. Reasons:

- **It is already the decided scope** (`docs/ai/scope.md`). A second domain splits the story and adds a scope decision nobody asked to reopen.
- **It is the same shape as the operations admin work.** Search a list, open a record, assign an owner, change status, take a bulk action with a safe confirmation, handle empty and error states. The interview story is "same pattern, new domain", which shows the system is reusable and not a one-off.
- **It fits security product work** (network security design systems) without using any employer data.
- **It forces the gaps we already know about**: drawer, toast and inline alert, tabs, loading skeleton, tooltip, form field wrapper.
- **It stays small.** One shippable surface, as pilots should.

Cut: option 1 and 4 (a second domain, same lessons, more cost), 3 (does not test the Template or the request loop), 5 (uses real employer screens, which this repo avoids).

What option 1 is good for: the portfolio case study. It stays there, not here.

## The pilot loop

1. **Duplicate the Template** and name it. This is the first real test of the designer journey. A person does this click.
2. **Fill the file brief and Strategy** from this plan.
3. **Discovery and Designs** with Library components and Asset Library assets only. Count every detach and every plain frame.
4. **Hit a gap**, file a System request (Notion database), and build the missing part with the `new-component` skill. Parity, publish, accept the update in the project file.
5. **Ship to code** with the `ship-design` skill. Screens run in Storybook, axe at 0.
6. **Write the pilot log** and fix what broke in the ecosystem itself.

## Scorecard (labels follow the evidence rules)

| Measure | How it is counted | Label |
| --- | --- | --- |
| Steps of the journey that needed a guess or an unwritten rule | Count in the pilot log | Counted |
| Detaches and plain frames in the project file | Audit script on the file | Counted |
| Components the flow needed that the system lacked | List from step 3 | Counted |
| Requests filed and closed | Notion database | Counted |
| Time to complete the triage task in a walkthrough | Stopwatch with one reviewer | Observed |
| Axe violations on the pilot stories | `npm run axe` | Counted |

## Risks, and what would make this plan wrong

- It is a showcase with one user (Jeremy), so adoption claims must say so. Do not present pilot numbers as team adoption.
- If the gaps are mostly missing components, the pilot tests the build loop more than the design loop. That is still useful, and the log should say it.
- Figma has no API to duplicate a file or publish a library, so two steps stay manual. The log should time them.
