---
type: process
read_when: Someone is new and wants to go from "I just opened my laptop" to "I can ask the design system a real question"
owner: Jeremy
last_reviewed: 2026-12-08
---
# Day one: from a closed laptop to your first real answer

Everyone starts here, whatever your job. It takes about 30 minutes. Each step says what to do, how you will know it worked, and what to do if it did not. Do not skip the "you will know" lines. They catch a problem while it is small. Any word you do not know is in `glossary.md`.

## What you need before you start
- The Claude desktop app, signed in, with a Code tab. If you do not see a Code tab, ask your admin to turn it on.
- A Notion account and a Figma account. Both are free.
- A GitHub account (free). Only needed so you can see the project.

## Your links
| What | Link |
| --- | --- |
| The Northwind hub (demo version of the team's Notion, by invite) | https://app.notion.com/p/430bf93f5d7181cc981ac0d9284ef10d |
| Storybook (the real components) | https://design-system-ai-demo.vercel.app |
| Figma library | https://www.figma.com/design/4UcgqVFRIiiG0IpUym8T8Y |
| The project (repo) | https://github.com/jc575/design-system-ai-demo |
| Second Brain Kit (your own project notes) | https://prompt-library-amber.vercel.app/kit |
| Map of every place, and how to get back | https://design-system-ai-demo.vercel.app/map/ |
| Ask the system for something | System requests, a list on the hub page |

If a link says you do not have access, click "Request access" and message the owner, Jeremy. Nobody can open a private page without being invited.

## Step 1: Open the hub
**Do this:** Open the hub link above. Read the section called "Start here", then open the page "How this works, in plain words".
**You will know it worked when:** you can say in one sentence what the hub is for.
**If not:** click "Request access" and wait for the owner to say yes.

## Step 2: Look at a real button in Storybook
**Do this:** Open the Storybook link. In the left list, click Button. In the bar at the top, find the menu called Theme and choose Dark, then choose Light again.
**You will know it worked when:** the page changes colors and the button text is still easy to read both times.
**If not:** if you cannot find Theme, make the browser window wider. Menus hide when it is narrow.

## Step 3: Look at the same button in Figma
**Do this:** Open the Figma link. On the left, find the list of pages. Click the page named "↪ Button".
**You will know it worked when:** you see a grid of buttons in different sizes and states, like Storybook.
**If not:** ask for "can view" access to the file.

## Step 4: Let Claude get the project for you
**Do this:** Open the Claude desktop app and click the Code tab. When it asks for a folder, choose your Documents folder. Then type: `Download the project from https://github.com/jc575/design-system-ai-demo into this folder, then install what it needs. Tell me when it is done.`
**You will know it worked when:** Claude says it is done and you can see a folder named design-system-ai-demo inside Documents.
**If not:** if Claude says git is missing, reply `Help me install git`. If GitHub says it cannot find the project, ask for access.

## Step 5: Work inside that folder
**Do this:** In the Code tab, switch the working folder to design-system-ai-demo. If Claude asks "Do you trust this folder?", say yes. If it asks to start the "design-system" server, say yes.
**You will know it worked when:** you type `What is in this folder?` and Claude mentions AGENTS.md and a docs folder.
**If not:** you probably picked the Documents folder, not the one inside it. Pick design-system-ai-demo.

## Step 6: Let Claude check your setup
**Do this:** Type: `Run the doctor check for me, explain the result in plain words, and fix what you can.`
**You will know it worked when:** Claude says everything is ok, or "All good".
**If not:** Claude tells you what is missing and offers to fix it. The most common first problem is "dependencies not installed", and the fix is to let Claude run the install. The next most common is Node. If Claude asks you to install Node, get the LTS version from nodejs.org, then say `try again`.

## Step 7: Ask your first real question
**Do this:** Type: `Which token should I use for a danger button hover state, and is the text readable on it?`
**You will know it worked when:** the answer names `--color-bg-danger-hover`, says which text token goes on it, and gives contrast numbers (about 10 in Light and about 11 in Dark).
**If not:** if the answer is a guess with no token name, the helper is not connected. Type `/mcp` and look for "design-system" in the list. If it is missing, go back to step 5.

## Step 8: Only if you will change files
**Do this:** If your job means changing files (product owner, engineer, researcher, architect), type: `Help me sign in to GitHub so you can open pull requests for me.` Designers and business analysts can skip this.
**You will know it worked when:** Claude says it is signed in as your GitHub username.
**If not:** ask the owner to give your GitHub account write access to the project.

## Step 9: Give your notes a home
**Do this:** Open https://prompt-library-amber.vercel.app/kit and click "Onboard to your second brain". Follow it until you have one folder with one real project in it.
**You will know it worked when:** you can open that folder and point to the project's goal, its owner and its next step.
**If not:** use the step called "Set up your second-brain folder" on its own, and leave the project for tomorrow.

## You are done when
You did the steps that apply, and step 7's answer named a real token. Now open the guide for your job: designer, product owner, engineer, architect, business analyst or researcher. If you were just moved to a new product, open "moved to a new product" instead.
