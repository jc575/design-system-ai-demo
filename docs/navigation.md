# How people find their way through this ecosystem

This file is the route map. It answers one question for each kind of reader: where do I click first, and where next? The picture of how the pieces depend on each other is in [`docs/ai/ecosystem-map.md`](ai/ecosystem-map.md). This file is about the people who walk through it.

**The rule: if you name it, link it.** A page that says "see the Decision log" without a link is a dead end. `npm run check:links` fails the build when a Storybook docs page, this file, the [README](../README.md) or the [kit README](../kit/README.md) names a page or repo file without linking it, or links to something that does not exist.

## The one sentence

A design change can start in Figma or in code, machines check it, it ships to a live Storybook and a second app, and the people side (onboarding, decisions, a designer's working kit) sits on top, with every surface doing one job.

## The front doors

| Surface | Address | Its one job | Who opens it |
| --- | --- | --- | --- |
| Live Storybook | https://design-system-ai-demo.vercel.app/ | Shows the real components, tokens, patterns and the playbook | Everyone |
| Consumer app | https://design-system-ai-demo.vercel.app/examples/consumer/ | Proves a second app runs on the same tokens | Recruiters, engineers |
| Second Brain Kit | https://design-system-ai-demo.vercel.app/kit/ | A designer's onboarding and project kit, offline, with a ZIP | Designers |
| GitHub repo | https://github.com/jc575/design-system-ai-demo | The source of truth: code, tokens, decisions, skills, checks | Hiring managers, engineers, AI tools |
| Figma library | https://www.figma.com/design/4UcgqVFRIiiG0IpUym8T8Y | Where designers work. Needs Figma access | Designers |
| Notion, Start Here | https://app.notion.com/p/436bf93f5d7181be9274ed11a08459a4 | The front door for people with access. Private, so the link opens only for people who were invited | Jeremy and invited people |
| Northwind hub | https://app.notion.com/p/430bf93f5d7181cc981ac0d9284ef10d | The demo version of the private Notion, for a made up company. Kept separate on purpose. Invite only | Interviewers |
| Prompt library | https://prompt-library-amber.vercel.app/ | Prompts to find, copy and save, and the online home of the Second Brain Kit | Anyone using an AI tool |
| Map | https://design-system-ai-demo.vercel.app/map/ | Every place, and how to get back from it | Everyone |

## Routes by reader

### Recruiter: "is this real?" (2 minutes)

1. [Live Storybook, Introduction](https://design-system-ai-demo.vercel.app/?path=/docs/introduction--docs). Proves: a working system, not a mockup.
2. [Button](https://design-system-ai-demo.vercel.app/?path=/docs/components-button--docs), then switch the Theme control to dark and high contrast. Proves: three themes from one set of tokens.
3. [Consumer app](https://design-system-ai-demo.vercel.app/examples/consumer/). Proves: the system serves more than one product.

### Hiring manager: "how do they think and lead?" (10 minutes)

1. [Ecosystem, How it all connects](https://design-system-ai-demo.vercel.app/?path=/docs/ecosystem-how-it-all-connects--docs). Proves: an operating model, not a component pile.
2. [Decision records](adr/), starting with [ADR 0006](adr/0006-notion-is-the-connective-tissue-and-storybook-is-reference.md) and [ADR 0007](adr/0007-each-surface-has-one-job-and-the-kit-is-a-build-output.md). Proves: choices written down with options, trade offs and what would change the call.
3. [Figma to code parity](https://design-system-ai-demo.vercel.app/?path=/docs/foundations-figma-to-code-parity--docs). Proves: design and code are checked against each other, not trusted.
4. Two changes carried through code and Figma: [high contrast mode (PR 15)](https://github.com/jc575/design-system-ai-demo/pull/15) and [Tabs size (PR 16)](https://github.com/jc575/design-system-ai-demo/pull/16). Proves: the system scales by process.
5. [Pilot log](ai/pilot-log.md), each result labeled Observed or Claimed. Proves: no inflated claims.

### Designer joining the team: "what do I do?" (day one, then week one)

1. [Playbook, Where everything lives](https://design-system-ai-demo.vercel.app/?path=/docs/playbook-where-everything-lives--docs). One answer to "where do I find this?"
2. [Playbook, Designer](https://design-system-ai-demo.vercel.app/?path=/docs/playbook-designer--docs). Week one, day by day.
3. [Day one guide](onboarding/day-one.md). From a closed laptop to a first real answer.
4. [Build your second brain](https://design-system-ai-demo.vercel.app/?path=/docs/playbook-build-your-second-brain--docs), then the [Second Brain Kit](https://prompt-library-amber.vercel.app/kit). Set up a project folder, then work through intake to maintenance with templates and prompts.
5. [Figma library](https://www.figma.com/design/4UcgqVFRIiiG0IpUym8T8Y), checked against [Playbook, Figma library](https://design-system-ai-demo.vercel.app/?path=/docs/playbook-figma-library--docs).
6. To ask for something: the [System request form](https://github.com/jc575/design-system-ai-demo/issues/new?template=system-request.yml), after reading [Intake and requests](https://design-system-ai-demo.vercel.app/?path=/docs/playbook-intake-and-requests--docs).

### Engineer: "does it actually work?"

1. [Use it in code](https://design-system-ai-demo.vercel.app/?path=/docs/use-it-in-code--docs). Install, then link [`/tokens.css`](https://design-system-ai-demo.vercel.app/tokens.css).
2. [`AGENTS.md`](../AGENTS.md). The rules every component and every AI tool follows.
3. [The checks workflow](../.github/workflows/checks.yml). What blocks a merge.
4. [Playbook, Engineer](https://design-system-ai-demo.vercel.app/?path=/docs/playbook-engineer--docs). Week one.

### AI tool or agent

1. [`AGENTS.md`](../AGENTS.md), loaded on its own by Claude Code and Copilot.
2. [`docs/ai/source-map.md`](ai/source-map.md), the index of truths, and [`docs/ai/catalog.md`](ai/catalog.md), every skill and tool.
3. The [MCP server](../mcp/), which answers from the live repo.

## The connective tissue: how a change travels

Each arrow is a real mechanism you can open.

1. A designer proposes a token change in Figma with the [Figma plugin](../figma-plugin/).
2. That opens an issue from the [token proposal form](../.github/ISSUE_TEMPLATE/token-proposal.yml).
3. The [token proposal workflow](../.github/workflows/token-proposal.yml) turns the issue into a pull request.
4. The [checks workflow](../.github/workflows/checks.yml) runs `npm run check`: tokens, contrast, links, Figma parity, the kit, axe. Red blocks the merge.
5. A merge redeploys the [live Storybook](https://design-system-ai-demo.vercel.app/), [`/tokens.css`](https://design-system-ai-demo.vercel.app/tokens.css), the [consumer app](https://design-system-ai-demo.vercel.app/examples/consumer/) and the [kit](https://design-system-ai-demo.vercel.app/kit/). The build step is [`scripts/publish-static.mjs`](../scripts/publish-static.mjs).
6. The Figma plugin syncs the library from [`/design-system.json`](https://design-system-ai-demo.vercel.app/design-system.json), and parity checks it on the next pull request.
7. Why it changed goes into a [decision record](adr/). Notion links to the result and never copies it.

## What links to what

Every trip has a way back. This table is generated from [`ecosystem/ecosystem.json`](../ecosystem/ecosystem.json), and `npm run check:ecosystem` fails when a place has no return. See it drawn on the [map](https://design-system-ai-demo.vercel.app/map/).

<!-- ecosystem:start (generated by npm run build:ecosystem) -->
| No. | Between | Going there | Coming back |
| --- | --- | --- | --- |
| 1 | [Portfolio](https://www.jeremy-candelario.com/sandbox) and [Storybook](https://design-system-ai-demo.vercel.app/) | See the proof behind the case study. Storybook card on the Sandbox page. | Find out who made this. Strip at the bottom of every docs page. |
| 2 | [Portfolio](https://www.jeremy-candelario.com/sandbox) and [Prompt library](https://prompt-library-amber.vercel.app/) | Try the prompt library. Prompt Library card on the Sandbox page. | Find out who made this. Strip at the bottom of every page. |
| 3 | [Portfolio](https://www.jeremy-candelario.com/sandbox) and [UXD Intake System](https://uxd-intake-system.vercel.app/) | Try the intake system. Intake card on the Sandbox page. | Find out who made this. Footer, More by Jeremy. |
| 4 | [Notion, Start Here](https://app.notion.com/p/436bf93f5d7181be9274ed11a08459a4) and [Northwind hub](https://app.notion.com/p/430bf93f5d7181cc981ac0d9284ef10d) | See a demo version for a whole team. Demo section of Start Here. | Return to the real front door. Demo note at the top of the hub. |
| 5 | [Notion, Start Here](https://app.notion.com/p/436bf93f5d7181be9274ed11a08459a4) and [Second Brain Kit](https://prompt-library-amber.vercel.app/kit) | Set up your own working memory. Pick your door in Start Here. | Return to the front door. Strip at the bottom of every page. |
| 6 | [Notion, Start Here](https://app.notion.com/p/436bf93f5d7181be9274ed11a08459a4) and [Storybook](https://design-system-ai-demo.vercel.app/) | Look up how something works. Pick your door in Start Here. | Return to the front door. Strip on every docs page, and Playbook, Where everything lives. |
| 7 | [Prompt library](https://prompt-library-amber.vercel.app/) and [Second Brain Kit](https://prompt-library-amber.vercel.app/kit) | Go from one prompt to the whole method. Second Brain in the header. | Go from the method to every prompt. Library in the header. |
| 8 | [Second Brain Kit](https://prompt-library-amber.vercel.app/kit) and [Offline kit and ZIP](https://design-system-ai-demo.vercel.app/kit/) | Take the kit offline. Take it with you, on the start page. | Use the online version, with search and saving. Strip at the bottom of the offline kit. |
| 9 | [Storybook](https://design-system-ai-demo.vercel.app/) and [Second Brain Kit](https://prompt-library-amber.vercel.app/kit) | Build your second brain as part of onboarding. Onboarding by role, each role page, and Playbook, Build your second brain. | Look up the component or token a step mentions. Strip, and Back to onboarding on the start page. |
| 10 | [Storybook](https://design-system-ai-demo.vercel.app/) and [Website kit](https://design-system-ai-demo.vercel.app/kits/website/) | See the system stretched to a website. Kits, Overview. | Return to the base system. Strip at the bottom of both kit pages. |
| 11 | [Storybook](https://design-system-ai-demo.vercel.app/) and [Figma library](https://www.figma.com/design/4UcgqVFRIiiG0IpUym8T8Y) | Design with the same parts. Playbook, Figma library. | Look up behavior and guidance. Resources page in the Figma file. |
| 12 | [Storybook](https://design-system-ai-demo.vercel.app/) and [GitHub repo](https://github.com/jc575/design-system-ai-demo) | Open the real file behind a page. Every file a docs page names. | See the code rendered. README, Start here. |
| 13 | [Figma library](https://www.figma.com/design/4UcgqVFRIiiG0IpUym8T8Y) and [GitHub repo](https://github.com/jc575/design-system-ai-demo) | Propose a token change from design. Propose change in the Figma plugin. | Bring approved code values into Figma. Sync from code in the Figma plugin. |
| 14 | [GitHub repo](https://github.com/jc575/design-system-ai-demo) and [Example app](https://design-system-ai-demo.vercel.app/examples/consumer/) | A merge updates the example app. README, Start here. | Return to the system it uses. Strip at the bottom of the page. |
<!-- ecosystem:end -->

## Where it is still thin

- Notion, Start Here is private. Public readers who click it see a sign in page, so every link to it says private first.
- The Figma file needs a Figma account with access.
- No designer other than the author has walked these routes yet. Treat them as designed, not tested.
