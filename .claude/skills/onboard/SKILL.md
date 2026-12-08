---
name: onboard
description: Get a new designer, product owner, architect or engineer set up and productive with this design system ecosystem. Use when someone says they are new, asks how to get started, how to connect the tools, who owns something, or how to contribute.
---

# Onboard a new person

Read `docs/ai/onboarding.md` first. It has one short path per role.

## Steps

1. **Ask their role** if they have not said: designer, product owner, architect, engineer.
2. **Check the setup, do not assume it.** If you have a shell, run `npm run doctor` and read its output. If you do not, call the `list_knowledge` tool. If that tool is missing, the server is not connected, so say so and give the fix from the doctor list in `docs/ai/onboarding.md`.
3. **Walk their path** from `docs/ai/onboarding.md`, one step at a time. Do not dump the whole file.
4. **Prove it works with a real question.** Ask them to try one with a known answer, such as which token to use for a danger button hover state, using `find_token`. A guess means the tools are not connected.
5. **Show where product facts live.** Call `list_products`, then `get_product` for their product. Call `list_sources` to show where requirements and research live outside the repo.
6. **Offer one small first contribution.** Fix a false line in their product file, or fill a missing product file from `docs/products/_template.md`. Small and real beats a tour.

## Rules

- Never write a person's tool credentials, tokens or passwords into any file.
- If the answer lives in Confluence, Notion or Jira, point to it and use the connector. Do not copy the page into the repo.
- If something in the onboarding file is wrong, say so and fix the file in the same change. A guide that lies is the worst onboarding.
