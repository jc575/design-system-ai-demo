---
type: process
read_when: A product owner is new, owns a product, or asks how to record a decision, a success measure or a handoff
owner: Jeremy
last_reviewed: 2026-12-08
---
# Product owner: your first week

Finish "day one" first, including step 8. Your job here is to keep the truth about your product short, honest and findable. Words are in `glossary.md`.

## Step 1: Read what the system already says about your product
**Do this:** Ask Claude: `Tell me about the product "triage-security-findings": the problem, who it is for, the success measures, what has been decided, and what is still open in the handoff notes.`
**You will know it worked when:** you get those five parts. Success measures are marked "Proposed" or "Measured".
**If not:** ask `list the products`. If yours is missing, that is your first job, see step 5.

## Step 2: Fix anything that is wrong
**Do this:** Tell Claude: `On the product file for triage-security-findings, this line is wrong: (say which line and what is true). Fix it and open a pull request.`
**You will know it worked when:** Claude gives you a link to a pull request. A pull request is a proposal someone reviews before the change becomes real.
**If not:** if Claude cannot sign in to GitHub, redo day one, step 8. As a fallback, add a row to System requests on the hub and say what is wrong.

## Step 3: Never write a number nobody measured
**Do this:** Ask Claude: `Which success measures on my product have no label?` Then tell Claude to label each one "Proposed" or "Measured".
**You will know it worked when:** no number stands alone.
**If not:** a number nobody can source stays "Proposed" until someone measures it.

## Step 4: Record a decision from a meeting
**Do this:** Tell Claude: `Add this to the Decisions section of my product file: (what was decided, the date, and a link to the notes).`
**You will know it worked when:** a teammate can ask Claude "what was decided about this product?" and your line comes back.
**If not:** check that the line is under the Decisions heading, not another one.

## Step 5: Add a product that is missing
**Do this:** Tell Claude: `Create a new product file from the product template. The product is (name). I am the owner. Fill what I tell you and leave the rest marked as not decided.`
**You will know it worked when:** Claude runs the document check and it passes.
**If not:** the check names the missing section. Tell Claude to fill that one.

## Step 6: Ask the system for something it does not have
**Do this:** On the hub, open System requests and add a row. Write the job it must do, what you tried first, and whether it affects one product, several, or the whole system.
**You will know it worked when:** the owner replies within 5 working days, even if the answer is "not now".
**If not:** message the owner named on the hub.

## You are done when
Your product file is true, every number is labelled, and one real decision is recorded.
