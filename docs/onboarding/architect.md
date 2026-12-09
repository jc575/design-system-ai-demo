---
type: process
read_when: An architect is new, or asks why something was decided, how to propose a change, or how the ecosystem could be reused elsewhere
owner: Jeremy
last_reviewed: 2026-12-08
---
# Architect: your first week

Finish "day one" first, including step 8. Your job is to protect the reasons behind the system, not just the system. Words are in `glossary.md`.

## Step 1: Learn why it is built this way
**Do this:** Ask Claude: `Why are there three token layers, and what does that cost us?`
**You will know it worked when:** the answer names the decision, the cost, and when to revisit it.
**If not:** ask `search decisions for token layers`. If it says nothing matches, nobody decided it, and you may be the first.

## Step 2: Check how kits fit in
**Do this:** Ask Claude: `Why can a kit change semantic tokens but not primitives?`
**You will know it worked when:** the answer points to ADR 0005 and gives the rule and its revisit trigger.
**If not:** say it is a gap. Write the decision in step 3.

## Step 3: Propose a change the right way
**Do this:** Tell Claude: `Create a new decision record from the template. Number it next. The decision is: (what).` Then fill the problem, the decision, why, what it costs, what you rejected, and when to revisit.
**You will know it worked when:** a teammate can read it in two minutes and disagree with a specific line.
**If not:** cut it shorter. A decision nobody reads is not a decision.

## Step 4: Look for drift
**Do this:** Run `npm run parity`, then `npm run eval:journeys`.
**You will know it worked when:** parity says "0 errors" and every journey passes.
**If not:** a failing journey means a real person would get a wrong answer. Fix the knowledge, then run it again.

## Step 5: Think about reuse
**Do this:** Read `docs/ai/portability.md`.
**You will know it worked when:** you can say what travels to another company and what stays.
**If not:** ask Claude `what would I have to change to reuse this elsewhere?`

## You are done when
You asked one "why" and got a real answer, and either confirmed a decision or wrote a new one.
