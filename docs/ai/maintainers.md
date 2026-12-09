---
type: process
read_when: Deciding who owns something, who reviews it, how a release happens, or what to do when an owner leaves or the ecosystem goes stale
owner: Jeremy
last_reviewed: 2026-12-07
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

## The rhythm

| How often | What | Who | How it is enforced |
| --- | --- | --- | --- |
| Every pull request | Checks pass, a code owner approves | Code owner | `.github/workflows/checks.yml` runs the checks. Branch protection makes them required (see below) |
| Weekly | Look at new issues from the request and product forms, answer or label each | Core owner | Calendar time. Nothing automates this |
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
- **Organization level skills and plugin distribution in Claude.** Needs an organization owner. See `docs/ai/onboarding.md`.
