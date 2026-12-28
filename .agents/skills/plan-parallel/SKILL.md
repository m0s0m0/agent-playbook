---
name: plan-parallel
description: Splits a list of tickets into groups that can safely run in parallel git worktrees without merge conflicts. Use when the user runs /plan-parallel with several ticket IDs or asks how to run tickets in parallel.
---

# Plan parallel work

**Input:** a list of ticket IDs (or ticket descriptions).

1. For each ticket, read it and list the files it will most likely touch.
2. Build groups:
   - Tickets touching **different files** → can run in parallel, one worktree each.
   - Tickets touching the **same file or the same function** → put them in the same worktree,
     in order, or run the second one after the first is merged.
   - Ticket B builds on ticket A's code → A first, B after (mark the dependency).
3. Output a table: `ticket | files | worktree name | runs after`.
4. Give the exact commands to start them, using the repo scripts:

   ```bash
   scripts/wt-new.sh cu-<id>          # one per parallel ticket
   # or, fully automatic with Claude Code:
   scripts/parallel-claude.sh <id1> <id2> ...
   ```

5. Give the merge order, and remind the user to review each branch before merging and to
   remove finished worktrees with `scripts/wt-rm.sh cu-<id>`.

Don't create worktrees or start agents yourself. Only produce the plan.
