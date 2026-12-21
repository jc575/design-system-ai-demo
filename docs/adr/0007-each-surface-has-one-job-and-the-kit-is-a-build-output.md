---
type: architecture
read_when: Deciding where a guide, template, skill or onboarding kit should live, or whether something belongs in Notion, the repo, Storybook or a downloadable file
owner: Jeremy
last_reviewed: 2026-12-21
---
# ADR 0007: Each surface has one job, and the onboarding kit is a build output (refines 0006)

Status: Accepted
Date: 2026-12-21
Deciders: Jeremy
Refines: ADR 0006 (Notion starts people, Storybook is reference, the repo is machine truth). Nothing in 0006 is reversed.

## Context
A designer built an onboarding kit as one offline HTML file with a ZIP: three ways in, a clickable flow diagram, a searchable and filterable library, stars, and real downloads. It works. It is also written by hand for one organization, so it cannot be reused, and its facts can drift from the guides it packages. The question was whether the kit should move into Notion instead.

Evidence checked on Dec 21, 2026 (all from the vendors' own help pages unless marked):
- Notion workspace search reads page content, but results favor titles and recent edits. The search bar inside a database matches titles and property values, not page content. The API search matches titles and may lag behind edits.
- Notion databases filter, sort and group well, with saved views and relations. That is better than a static page for live status.
- Notion has skills: a page marked as a skill, with a Files field, can be uploaded as SKILL.md or a ZIP, shared with a team and used by Notion Agent. It needs a Business or Enterprise plan, and a copy can be downloaded for local agents such as Claude Code or Cursor.
- Not verified by me: offline use, per person stars inside a shared database, and a single "download everything" control.
- Leading developer portals (Backstage) keep Markdown docs next to the code, build them into one searchable front door, and pair them with a catalog and starter templates. Diátaxis, used by Canonical and others, separates tutorials, how-to guides, reference and explanation because mixing them serves none of the readers. GOV.UK and Atlassian publish contribution criteria and keep the public reference apart from the team playbook.

## Decision
1. The repo holds the source. Guides are Markdown. The kit's journey, steps and resource list live in one manifest, `kit/kit.json`. It is separate from `docs/journeys/journeys.json`, which tests the MCP tools, because the two answer different questions.
2. The kit (one HTML file and one ZIP) is generated from that source, versioned, and never edited by hand. It exists for people who are offline, outside the workspace, or in an organization that does not share tools.
3. Notion stays the place people start (ADR 0006). It gets a Resources view with fixed properties: stage, type (tutorial, how-to, reference, explanation), task tag, evidence label, owner, last reviewed, and where the main copy lives. It links to the current kit release. It does not copy guide text.
4. Skills are canonical in the repo as SKILL.md folders. Notion skill pages are a mirror for Notion Agent, uploaded from the repo and not edited in Notion.
5. Storybook stays reference for how things look and behave.
6. The engine is generic. Any organization's names, links and policies live in a separate instance config and are never committed here.

## Why
Each job needs something different. Learning needs a path and works offline. Live work needs relations, status and comments. Reference needs the real code. AI tools need files by location. One surface cannot do all four well, and the leading portals split them the same way and connect them with one front door and one rule: link, never copy.

## What it costs
Two outputs to keep in step (the kit and Notion). Generated files need a build and a check that fails on drift: `npm run build:kit` and `npm run check:kit` (in `check:fast` and CI), added Dec 21, 2026. A person still has to publish the kit and the Notion views.

## What we rejected
- Notion only: search favors titles, database search skips page content, and there is no verified offline or single download. Nobody outside the workspace can use it.
- The HTML file only: no comments, no relations, no live status, no ownership view.
- A company wiki only: not under our control, and links cannot be verified from outside.
- Adopting Backstage: right pattern, too heavy for one maintainer. We take the pattern (one front door, docs next to code, starter templates), not the product.

## Revisit when
A second maintainer joins and wants one surface only. Or Notion search can filter on page content and tags together. Or the kit has been used by at least five designers and the scorecard says the offline file is not being opened.
