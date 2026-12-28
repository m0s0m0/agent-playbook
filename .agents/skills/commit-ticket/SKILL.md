---
name: commit-ticket
description: Writes and makes a single commit for one ticket using the team format with the ClickUp ID. Use whenever committing in this repo, or when the user runs /commit-ticket <ticket-id>.
---

# Commit one ticket

## Format

```
<type>(<scope>): <summary, imperative, max 72 chars> [CU-<ticket id>]

<why the change was needed, 1–3 lines>
<what "fixed" means, taken from the ticket's "Fixed when">
```

- `type`: `fix` | `feat` | `refactor` | `test` | `docs` | `chore`
- `scope`: the module, e.g. `contracts`, `money`

Example:

```
fix(contracts): list rooms, totals and cancellation in changes vs proposal [CU-1dfn8d0zava]

The diff only compared dates, so bookers missed a 5-room cut and a EUR 32,250 guarantee.
Change list now covers rooms, room nights, guarantee, total and cancellation terms.
```

## Steps

1. Run `git status` and `git diff`. Stage **only** files that belong to this ticket,
   by name (`git add path/to/file`). Never `git add -A` or `git add .`.
2. If unrelated changes are present, leave them unstaged and mention them in your report.
3. Commit with the format above. The commit hook rejects messages without `[CU-…]`.
4. Don't amend earlier commits and don't push unless asked.
