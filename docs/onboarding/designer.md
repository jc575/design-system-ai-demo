---
type: process
read_when: A designer is new, or asks what to do first, how to use the system while designing, or how to ship a design
owner: Jeremy
last_reviewed: 2026-12-08
---
# Designer: your first week

Finish "day one" first. These are the jobs you will do most. Words are in `glossary.md`.

## Step 1: Learn what the system gives you
**Do this:** In Claude, type: `List every component and tell me in plain words what each one is for.`
**You will know it worked when:** you get 11 components, from Button to StatusBadge, each with a one line purpose.
**If not:** the helper is not connected. Go back to day one, step 6.

## Step 2: Find the right color without guessing
**Do this:** Ask Claude: `I need the background for a delete button when someone hovers it. Which token, and is the text readable on it?`
**You will know it worked when:** the answer names `--color-bg-danger-hover`, names the text token that goes on it, and says the contrast passes in Light and Dark.
**If not:** if Claude makes up a color code, say `use the find_token tool`. The system never invents tokens.

## Step 3: Design a flow without reinventing it
**Do this:** Ask Claude: `I am designing a confirmation before deleting a finding. Which pattern and components should I use?`
**You will know it worked when:** the answer names the pattern DestructiveConfirmation, a Dialog, and a Button set to destructive, and says the main action sits last, on the right.
**If not:** ask `list the patterns` and pick the closest one.

## Step 4: Check that Figma still matches the code
**Do this:** First time only: ask Claude `Build the Figma plugin for me.` Then in the Figma desktop app, open the menu Plugins, then Development, then Import plugin from manifest, and choose the file figma-plugin/manifest.json inside the project folder. After that, run the plugin called "Design system parity" and click Audit. Audit only reads. It changes nothing.
**You will know it worked when:** it shows "0 errors". It may also list "accepted differences". Those are fine. They are choices that were written down on purpose.
**If not:** it lists each real difference in plain words. Do not fix them in Figma. Tell the engineer which line, and they decide whether the code or Figma is right.

## Step 5: Turn a finished design into code
**Do this:** In Claude settings, check that the Figma connector is on. Then tell Claude: `Ship this design`, and paste the Figma link.
**You will know it worked when:** Claude follows a short checklist and asks you to confirm before it changes anything.
**If not:** say `use the ship-design skill`.

## Step 6: Add something you learned
**Do this:** Tell Claude: `Use the write-knowledge skill to write this up`, then say what you learned.
**You will know it worked when:** Claude saves a short file with an owner and a date, and tells you where it is.
**If not:** add a row to System requests on the hub instead and say what you learned. Someone will move it.

## You are done when
You asked for a token and a pattern, you ran the parity Audit, and you wrote one thing down. That is a real first week.
