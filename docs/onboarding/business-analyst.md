---
type: process
read_when: A business analyst is new, or asks where requirements live, how to trace a requirement to a component, or what is not yet written down
owner: Jeremy
last_reviewed: 2026-12-08
---
# Business analyst: your first week

Finish "day one" first. The system keeps rules and decisions. It does not keep your requirements. They stay where your company keeps them, and the system tells you where. In this demo, Confluence is a stand in for that place, so the system points at it and does not copy it. Words are in `glossary.md`.

## Step 1: Find where requirements live
**Do this:** Ask Claude: `Where do requirements for triage-security-findings live, and where do research notes live?`
**You will know it worked when:** the answer says they live outside the project, in your company's wiki (shown here as Confluence or Notion), and does not make any up.
**If not:** if Claude writes requirements itself, it guessed. Say `only use list_sources`.

## Step 2: Read the product's success measures
**Do this:** Ask: `What are the success measures, and which are proposed versus measured?`
**You will know it worked when:** each measure is labelled.
**If not:** tell the product owner which one has no label.

## Step 3: Trace a requirement to the pieces that meet it
**Do this:** Pick one requirement. Ask: `Which components and patterns meet this: people must confirm before deleting a finding?` Claude may need a few lookups to answer.
**You will know it worked when:** the answer names the pattern DestructiveConfirmation, a Dialog and a Button set to destructive.
**If not:** the requirement may be too vague. Rewrite it as one job someone must do.

## Step 4: Write down a gap
**Do this:** On the hub, open System requests and add a row. Write the job the system must do, and whether it affects one product, several, or the whole system.
**You will know it worked when:** the row has a name, a job and a reach.
**If not:** ask the product owner whether it affects one product or several.

## You are done when
You found where requirements live, traced one to the pieces that meet it, and filed one gap.
