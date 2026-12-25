# Second Brain Kit for designers (v1)

A working folder that helps a designer keep project context, evidence, decisions, methods and commitments findable, by a person or by an approved AI assistant.

It is not chat history, an AI memory guarantee, a new task tracker, or permission to store restricted information.

## What is in this folder

- `second-brain-kit.html`: the browser hub. Open it in any browser. No internet or server needed. It is also hosted at https://design-system-ai-demo.vercel.app/kit/.
- `journey.svg`: the whole designer journey as one diagram.
- `guides/`: one how-to per step, in journey order.
- [`templates/`](templates/): eight editable records: brief, meeting, research, options, decision, design review, delivery, weekly review.
- [`methods/`](methods/): twelve one page methods, from interviews and usability tests to journey maps and workshops. Each says when to use it, when to skip it, the steps, common mistakes and its sources.
- [`skills/`](skills/): twelve optional assistant skills, one folder each, in the SKILL.md format.
- [`prompts/`](prompts/): eight copy-ready prompts that point at the templates.
- [`example/`](example/): one fictional worked project that shows how the records connect.
- [`SOURCES.md`](SOURCES.md): what each public source supports, its limits, and the organization specific sources you must fill in.
- [`org.config.example.json`](org.config.example.json): the placeholders for your organization. Copy it, fill it in, keep it private.

## How to start

1. Extract the ZIP. The browser page alone is not enough: you need the folder of editable files.
2. Open `second-brain-kit.html` and pick a route on the home page.
3. Open this folder (the one that contains this README) in your editor.

You are done with onboarding when you can find one real saved project record, explain what it is for and where its sources live, and you have verified one useful update. Downloading files or getting a confident AI answer does not count.

## Rules the kit follows

- One fact, one main home. Link to it; do not copy it.
- Separate observed evidence, sourced facts, assumptions, recommendations, proposed decisions, confirmed decisions and actual outcomes.
- Never invent research, quotes, metrics, owners, dates, approvals or impact.
- AI and skills are optional helpers. They are not authorities and they do not grant access.
- A person reviews before anything is saved to a shared place, sent, published, or changes a shared system.
- Your organization's official policies and live product behavior stay authoritative. This kit does not replace them.

## Use it as a Claude Code plugin

The same files also build into one plugin with one skill, `design-practice`. It opens only the file a task needs.

```
claude plugin marketplace add jc575/design-system-ai-demo
claude plugin install design-practice@ds-ecosystem-marketplace
```

## Privacy

The hub makes no network requests, runs no analytics and stores nothing in the browser. Stars and progress live in memory until you close the tab, unless you choose "Save progress file".

## Versions

This is v1. Additions that break nothing update v1 in place and get a line here. A change that renames or removes files goes in a new folder (`dist/v2/`), and v1 stays as it was.

- 1.1.0 (Dec 25, 2026): twelve methods and the `design-practice` plugin.
- 1.0.0 (Dec 21, 2026): first release.
