---
name: review-diff
description: Reviews the current uncommitted changes for bugs, missing tests and convention breaks. Use when the user runs /review-diff or asks for a review before committing.
---

# Review the current diff

Hand the review to the `code-reviewer` subagent so it runs in a fresh context and doesn't
grade its own work. If subagents aren't available, do the review yourself with the checklist
in `.claude/agents/code-reviewer.md`.

Show the result grouped as **Blocking / Should fix / Nit**, each with `file:line`.
Don't change any files during the review.
