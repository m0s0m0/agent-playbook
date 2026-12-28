---
name: fix-ticket
description: Implements one ClickUp ticket end to end and makes exactly one commit for it. Use when the user runs /fix-ticket <ticket-id>.
disable-model-invocation: true
---

# Fix one ticket

**Input:** the ticket ID typed after the command, e.g. `/fix-ticket 1dfn8d0zava`
(Claude Code also exposes it as $ARGUMENTS). If no ID was given, ask for it and stop.

## Steps

1. **Read the ticket.** If a ClickUp tool (MCP) is available, fetch the ticket and read its
   name, description and "Fixed when" section. Otherwise ask the user to paste the ticket.
2. **Check the tree is clean** with `git status`. If there are uncommitted changes that
   don't belong to this ticket, stop and ask.
3. **Write the acceptance checklist.** Turn "Fixed when" into a short checklist and show it.
4. **Find the code.** Locate the relevant files and read the `AGENTS.md` in every folder you
   will touch.
5. **Test first.** Add or update a test that fails because of the bug. Run it and see it fail.
6. **Fix.** Make the smallest change that makes the test pass. Stay inside the ticket's scope.
7. **Verify.** Run `npm test` and `npm run check`. Both must pass.
8. **Review.** Ask the `code-reviewer` subagent to review the diff. Fix anything marked Blocking.
9. **Commit.** Follow the `commit-ticket` skill: one commit, ID in the message.
10. **Report** in 3–5 lines: what changed, which tests prove it, the commit hash.
    Don't push.
