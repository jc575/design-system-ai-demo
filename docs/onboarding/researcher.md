---
type: process
read_when: A researcher is new, or asks where to put findings, how research links to decisions, or how to check what the system already knows
owner: Jeremy
last_reviewed: 2026-12-08
---
# Researcher: your first week

Finish "day one" first, including step 8. Findings only matter if they change a decision, so every finding here points to one. Words are in `glossary.md`.

## Step 1: Check what is already known
**Do this:** Ask Claude: `What evidence is required before a new color token is added?`
**You will know it worked when:** the answer names the decision "No color token without evidence" and says every color token needs a registered contrast pair or a written exemption.
**If not:** if it says no decision matches, that is a real gap. Note it for step 3.

## Step 2: Find where research is kept
**Do this:** Ask: `Where do research notes and requirements live?`
**You will know it worked when:** the answer points to your company's wiki (shown here as Confluence or Notion) and does not copy it.
**If not:** ask Claude to read `docs/ai/external-sources.md`.

## Step 3: Write a finding the system can use
**Do this:** Tell Claude: `Use the write-knowledge skill to write this up.` Then say what you found, who it affects and how sure you are.
**You will know it worked when:** a file appears with a type, an owner and a date, and Claude tells you where it is.
**If not:** say who owns it. Every file needs one person.

## Step 4: Connect the finding to a decision
**Do this:** If your finding disagrees with a decision, tell Claude: `My finding disagrees with decision (name). Open a pull request that adds my evidence to that decision's "Revisit when" section.`
**You will know it worked when:** a pull request link comes back, and the architect can see your evidence next to the decision.
**If not:** add a row to System requests on the hub and name the decision. The architect picks it up.

## You are done when
You found one thing the system already knew, and wrote one thing it did not.
