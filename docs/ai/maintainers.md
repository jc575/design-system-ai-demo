---
type: process
read_when: Deciding who owns something, who reviews it, how a release happens, or what to do when an owner leaves or the ecosystem goes stale
owner: Jeremy
last_reviewed: 2026-12-13
---
# Who maintains this, and how it stays alive

A system nobody maintains is a museum. This file says who does what, how often, and what happens when someone leaves.

## Roles

| Role | Does | Today |
| --- | --- | --- |
| Core owner | Owns the standards, the tokens, the rules in `AGENTS.md` and every release | Jeremy |
| Code owner | Reviews pull requests in an area. Listed in `.github/CODEOWNERS` | Jeremy (needs a second person) |
| Product contributor | A designer, product owner or engineer who keeps one product file in `docs/products/` true | Open. One example exists |
| Knowledge steward | Works the monthly review issue: reads each stale file, fixes it or deletes it | Jeremy (rotate when there are more people) |
| Platform admin | Owns the Claude organization settings: the plugin marketplace, the connectors, who can edit what | Needs a named person at the company |

One person can hold several roles at the start. The rule that matters is that nobody holds all of them forever, and every file has an `owner` in its frontmatter.

## What can I change, and who do I ask?

| If you are a | You may change | Ask before changing | Ask |
| --- | --- | --- | --- |
| Designer | Figma files, product knowledge files, your own components in a branch | A token, a component API, a rename | Core owner (Jeremy) |
| Engineer | Component code and stories in a branch, with a pull request | A token or a prop name (it must match Figma) | Core owner, then a code owner reviews |
| Product owner | Your product file in `docs/products/`, requests in the System requests list | Success measures that other products rely on | Core owner |
| Architect | Decision records (new ones as proposals) | Changing an accepted decision | Core owner |
| Business analyst or researcher | Knowledge files through the `write-knowledge` skill | Anything outside your product | Knowledge steward |

Nobody pushes to main. Every change goes through a pull request and the checks. For the demo, one person (Jeremy) holds every role. In a real team the roles above go to different people and this table gets names and a chat channel.

## Triage: two lanes

Every request lands as an issue from a form. The weekly triage puts it in one of two lanes, so a small change never waits behind a big one, and a big one never slips through as small.

| | Fast lane | Full lane |
| --- | --- | --- |
| What qualifies | A token value change or a rebind to an existing primitive. Nothing is added, renamed or removed | A new token, a new component or prop, a rename, a removal, a new pattern |
| How it arrives | "Propose a token change from Figma" form. The bot opens the pull request (`.github/workflows/token-proposal.yml`) | "Request a change to the design system" form (`system-request.yml`) |
| Who decides | The checks, then one code owner | Core owner, after the steps below |
| Steps | On the pull request, press **Approve and run workflows** (GitHub holds checks on pull requests a bot opened, so a person stays in the loop). Checks green, code owner approves, merge, then press **Sync from code** in Figma. First live run: issue 12 to pull request 13, Dec 14 | 1. Clarify the job (what the person needs, not the look). 2. Check reuse: which token or component almost works. 3. Decide: reuse, extend, add, or decline with a reason. 4. Design and build in one pull request with Figma, code, stories and docs together |
| Target time | Within a week | Decision within two weeks. Build time depends on size |
| If it fails | The pull request shows why (contrast, parity, token lint). The designer adjusts in Figma and proposes again | Declined requests stay closed with the reason, so the next person finds the answer |

Why two lanes: EightShapes separates contributions by size (fixes and small enhancements versus new features) and says each needs a different process ([Contributions to design systems](https://eightshapes.com/articles/contributions-to-design-systems/)). Shopify Polaris, GitHub Primer and IBM Carbon all start contributions with an issue and a conversation before code ([Polaris](https://polaris.shopify.com/contributing), [Primer](https://primer.style/contribute), [Carbon](https://carbondesignsystem.com/contributing/design/)). What is our own choice, not from those sources: letting the checks decide the fast lane.

## Team model: how this scales past one person

| Stage | Model | What it looks like here |
| --- | --- | --- |
| Now | Solitary | One person holds every role. Honest for a demo, a known single point of failure |
| First team | Centralized core | A small core team owns tokens, checks and releases. Products request through the forms |
| At scale | Federated contributions, central core | Product designers and engineers contribute through the two lanes. The core team keeps the tokens, the checks and the final say |

Source: Nathan Curtis describes solitary, centralized and federated models and argues a federated model still needs a central owner to stay coherent ([Team models for scaling a design system](https://articles.centercentre.com/?p=860)). Salesforce describes the same tension between a central team and contributors ([The Salesforce team model](https://medium.com/salesforce-ux/the-salesforce-team-model-for-scaling-a-design-system-d89c2a2d404b)). The checks are what make federation safe here: a contributor cannot merge a contrast failure or a Figma mismatch, whoever they are.

## Measuring adoption

Not measured yet. Only 16% of teams in the Sparkbox 2021 survey tracked design system metrics ([Sparkbox](https://designsystemssurvey.seesparkbox.com/2021)), so this is common, but it is still a gap. What we can count today without new tools: proposals opened and merged, median days from issue to merge, and pull requests blocked by each check. Figma library analytics (inserts and detaches) need a plan that has the [Library Analytics API](https://developers.figma.com/docs/rest-api/library-analytics-endpoints).

## The rhythm

| How often | What | Who | How it is enforced |
| --- | --- | --- | --- |
| Every pull request | Checks pass, a code owner approves | Code owner | `.github/workflows/checks.yml` runs the checks. Branch protection makes them required (see below) |
| Weekly | Triage new issues into the fast or full lane (above). Review open token proposal pull requests | Core owner | Calendar time. The token proposal bot opens the pull requests itself |
| Monthly | Review every knowledge file older than 90 days | Knowledge steward | `.github/workflows/knowledge-review.yml` opens one issue listing them |
| Each release | Version, changelog, plugin version, bundle | Core owner | `npm run check` fails if the versions disagree or the changelog has no entry |
| Quarterly | Run the cold start tasks in `docs/ai/evals.md`, revisit any decision whose trigger has fired | Core owner | Calendar time |

## How a release works

1. Decide the size using the rules on the Scaling page: a new token or component is minor, a value change that still passes contrast is a patch, a rename or removal is major with a deprecation alias.
2. Change the version in `package.json` and in `.claude-plugin/plugin.json`. They must match.
3. Add an entry to `CHANGELOG.md`, newest first, in plain words.
4. Run `npm run build:mcp` so the bundled server matches the source.
5. Run `npm run check`. Merge. Tag the version.
6. People on the plugin get the update when they update the marketplace: `claude plugin marketplace update`.

## When the owner is away, moves on, or leaves

- A file's `owner` is a person. When that person moves to another product, they hand the product file to the next owner and write the open risks in its "Handoff notes" section first.
- Every area needs two code owners so one holiday does not freeze the queue. Today it has one. That is a known gap.
- If an owner leaves, the monthly review surfaces their files within 90 days. Each is reassigned or deleted. Deleting is allowed and is better than keeping a false file.

## What gets cut first when time runs out

Half owned systems fail slowly and quietly. If there is not enough time, cut in this order and say so out loud:
1. Product files nobody reads. Delete them.
2. The quarterly eval run. Do it twice a year.
3. Extra skills. Keep the ones people actually trigger.

Do not cut the checks, the changelog or the owner lines. They are what keep the rest honest.

## Not enabled yet, and why

- **Required checks and required code owner review on `main`.** This is a repository setting that needs an admin. Until it is on, the checks advise and do not block.
- **A second code owner.** Needs a second person.
- **The token proposal bot opening pull requests.** Settings, Actions, General: "Allow GitHub Actions to create and approve pull requests". Until it is on, the bot comments a link that opens the pull request in one click.
- **Organization level skills and plugin distribution in Claude.** Needs an organization owner. See `docs/ai/onboarding.md`.
