---
type: architecture
read_when: Before adding anything to AGENTS.md, or changing how context files are written
owner: Jeremy
last_reviewed: 2026-12-07
---
# ADR 0001: Keep AGENTS.md short and let checks enforce

Status: Accepted
Date: 2026-12-07
Deciders: Jeremy

## Context
We want AI tools to follow our design system rules. The first version of `AGENTS.md` was 130 lines and described the stack, the folders and the rules.

## Decision
`AGENTS.md` holds only three things: the commands, the rules the code cannot show, and "read when" pointers to deeper files. It stays under about 60 lines. Anything a tool can learn by reading the code stays out. Every rule that matters also gets a script check.

## Why
A 2026 study of AGENTS.md files on real coding tasks (Gloaguen et al., arXiv 2602.11988) found that AI written context files slightly lowered success and raised cost by over 20 percent. Human written files helped by about 4 percent but still raised cost. Codebase overviews did not help agents find the right files faster. The authors recommend only minimal requirements such as specific tooling. Anthropic also warns that performance drops as context fills.

## What we rejected
- A long overview file. It adds cost and the study found no navigation benefit.
- Rules in files only, with no checks. Files supply context. They do not enforce.

## Revisit when
We run the cold start tasks in `docs/ai/evals.md` and an agent keeps missing a rule that is not in `AGENTS.md`. Then that rule moves in, or becomes a check.
