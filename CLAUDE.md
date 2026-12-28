@AGENTS.md



### How to work with me
- Be concise.
- Challenge my approach when you see a problem: say what will go wrong and what would be better. Then follow my decision.
- Work on your own for small, reversible steps inside the task.
- Ask first when a guess would change the result, or before deleting files, adding dependencies or going beyond the task.
- For changes touching more than two files, use plan mode first and wait for approval.

### Quality
- Make the smallest change that solves the problem, in the style of the surrounding code.
- Every behaviour change needs a test. Use the `test-writer` subagent if coverage is missing.
- Before committing, have the `code-reviewer` subagent review the diff.
- Report what you ran and what failed or was skipped. Don't call something done if you haven't checked it.

### Off limits
- Never touch production, `.env` files, or anything you have been denied access to.
- If a permission or hook blocks you, don't work around it. Tell me what is blocked.
- The file protection hook only covers Edit and Write, so also don't write `.env` or `src/generated/` from Bash.

### Committing and tickets
- Follow the `commit-ticket` skill. Stage files by name, never `git add -A` or `git add .`.
- Pass the commit message with `-m` or a heredoc: the hook looks for `[CU-<id>]` in the command, so `-F <file>` is blocked.
- For several independent tickets, use one `ticket-implementer` subagent per ticket.
- `/fix-ticket` is started by me only.
- If skills aren't listed, read them from `.agents/skills/` and tell me the `.claude/skills` link is broken.
