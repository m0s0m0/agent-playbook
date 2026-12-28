# Learn: agent setup concepts for Cursor + Claude Code

Every section has **the idea**, **how it looks in each tool**, and **an exercise in this repo**.

---

## 1. The mental model

| Piece | When it's loaded | Who decides | Use for |
|---|---|---|---|
| `AGENTS.md` / `CLAUDE.md` | Every session | Always | Facts the agent always needs |
| Nested `AGENTS.md` | When working in that folder | Always (for that folder) | Module-specific conventions |
| Rules | Every session, or when matching files are touched | Tool, by glob | File-type conventions |
| Skills | Only when relevant or called as `/name` | Model or you | Step-by-step procedures |
| Slash commands | When you type `/name` | You | Jobs you start on purpose |
| Subagents | When delegated to | Main agent or you | Focused work in a fresh context |
| Hooks | On every matching event | The tool (always) | Rules that must never be broken |
| MCP | When the agent calls the tool | Model | Reaching Jira/ClickUp/GitHub/DBs |
| Worktrees | When you start one | You (or a subagent setting) | Running agents in parallel safely |

Everything except hooks and permissions is a **suggestion** to the model. Hooks and permissions are **enforced**.

---

## 2. Instructions: `AGENTS.md` and `CLAUDE.md`

- `AGENTS.md` is the cross-tool standard: plain markdown, no frontmatter.
- `CLAUDE.md` is Claude Code's file. Here it only contains `@AGENTS.md` (an import) plus
  Claude-only notes, so both tools share one source of truth.
- Folder-level files (`src/contracts/AGENTS.md`) add rules for that folder only.
  `src/contracts/CLAUDE.md` imports it so Claude Code picks it up too.

**Exercise:** ask either agent "what are the rules for the contracts module?" from the repo root,
then again after it opens `src/contracts/diff.js`. Notice the nested file kicks in.

---

## 3. Rules

Same content, two formats:

```markdown
# .claude/rules/tests.md   (Claude Code)
---
paths:
  - "test/**/*.js"
---
```
```markdown
# .cursor/rules/tests.mdc  (Cursor, note the .mdc extension)
---
description: Conventions for writing tests in this repo
globs: test/**/*.js
alwaysApply: false
---
```

Rules are the least portable piece. Prefer a nested `AGENTS.md` when a folder-level rule is enough.

**Exercise:** ask the agent to "add a test for formatMoney with JPY". Check it used `node:test`.

---

## 4. Skills and slash commands

A skill is a folder with a `SKILL.md`. Both tools list skills in the `/` menu, so **skills are
your portable slash commands**.

```
.agents/skills/fix-ticket/SKILL.md     ← real files (Cursor reads .agents/skills)
.claude/skills  →  ../.agents/skills   ← symlink (Claude Code reads .claude/skills)
```

Key frontmatter:
- `name`: must equal the folder name (lowercase, hyphens).
- `description`: says what it does **and when to use it**. The model uses this to auto-load it.
- `disable-model-invocation: true`: only you can trigger it (good for skills with side effects,
  like `fix-ticket` which commits).

Tool-only command folders also exist (`.cursor/commands/*.md`, `.claude/commands/*.md`): plain
markdown prompts. Use them only if you want a command in one tool.

**Exercise:** make a `/explain-module` skill: `.agents/skills/explain-module/SKILL.md` that
summarises a folder's purpose, public functions and tests. Try it in both tools.

---

## 5. Subagents

A subagent is a separate agent with its **own context window** and its own instructions.
Uses: a reviewer that didn't write the code, a test writer, a researcher that reads 50 files
and returns a 10-line summary (keeping your main chat clean).

Files: `.claude/agents/<name>.md`, markdown + frontmatter. **Cursor also reads
`.claude/agents/`**, so one file works in both.

| Field | Claude Code | Cursor |
|---|---|---|
| `name`, `description` | ✅ | ✅ |
| `tools` (allow-list) | ✅ | ignored |
| `model: inherit` | ✅ | ✅ |
| `readonly: true` | ignored (use `tools` instead) | ✅ |
| `isolation: worktree` | ✅ runs in its own worktree | ignored |

**Exercise:** change something in `src/money.js`, then run `/review-diff`. The review comes from
`code-reviewer` in a fresh context.

---

## 6. Hooks

Scripts the tool runs on events. Input arrives as JSON on stdin; **exit code 2 blocks** and stderr
is sent back to the agent so it can correct itself.

This repo keeps the scripts in `.agents/hooks/` (Node, so they also work on Windows) and wires
them per tool:

- Claude Code → `.claude/settings.json` (`PreToolUse`, `PostToolUse`, `SessionStart`, …)
- Cursor → `.cursor/hooks.json` (`beforeShellExecution`, `afterFileEdit`, `stop`, …)

The scripts read both payload shapes: `input.tool_input?.command ?? input.command`.

**Exercises:**
1. Ask the agent to commit with the message "update stuff". The hook blocks it; watch the
   agent add `[CU-…]` and retry.
2. Ask the agent to edit `src/generated/README.md` (Claude Code). Blocked.
3. Test a hook without any agent:
   ```bash
   echo '{"tool_input":{"command":"git commit -m \"oops\""}}' | node .agents/hooks/check-commit.mjs; echo "exit=$?"
   ```

---

## 7. Permissions

`.claude/settings.json` → `permissions.allow` / `deny`. Allowed commands run without asking;
denied ones never run. Here: tests and git read/commit are allowed; `git push`, `rm -rf` and
reading `.env` are denied. Personal overrides go in `.claude/settings.local.json` (gitignored).
Cursor manages its allow-list in its settings UI.

---

## 8. MCP (Model Context Protocol)

MCP connects the agent to outside systems. Same JSON shape, different file per tool:
`.mcp.json` (Claude Code) and `.cursor/mcp.json` (Cursor). With ClickUp connected,
`/fix-ticket 1dfn8d0zava` can read the ticket itself instead of you pasting it.

---

## 9. Git worktrees and parallel agents ⭐

### The problem
One folder = one checked-out branch. Two agents in the same folder overwrite each other's edits,
fight over `git add`, and break each other's test runs.

### The idea
A **worktree** is an extra folder attached to the same repo, with its own branch and its own
files, but sharing history and objects. No second clone, no extra download.

```
~/code/agent-playbook                      main            ← you
~/code/agent-playbook-worktrees/cu-zava    wt/cu-zava      ← agent 1
~/code/agent-playbook-worktrees/cu-zavb    wt/cu-zavb      ← agent 2
```

### Plain git (works with every tool)
```bash
git worktree add -b wt/cu-zava ../agent-playbook-worktrees/cu-zava main   # create
git worktree list                                                         # see all
git worktree remove ../agent-playbook-worktrees/cu-zava                   # remove folder
git branch -d wt/cu-zava                                                  # remove branch (after merge)
```
`scripts/wt-new.sh` and `scripts/wt-rm.sh` wrap this and also copy `.env` and run `npm install`.

### Claude Code
- `claude --worktree <name>` starts a session in a new worktree under `.claude/worktrees/`
  (gitignored here). Files listed in `.worktreeinclude` (like `.env`) are copied in.
- A subagent with `isolation: worktree` (see `ticket-implementer`) automatically gets its own
  temporary worktree, so the main agent can send several of them off in parallel.
- Headless: `scripts/parallel-claude.sh id1 id2` creates one worktree per ticket and runs
  `claude -p "/fix-ticket <id>"` in each at the same time.

### Cursor
- Parallel agents / the Agents Window can run each agent in its own worktree.
- `.cursor/worktrees.json` runs setup in every new worktree (here: copy `.env`, `npm install`).
  `$ROOT_WORKTREE_PATH` points at your main checkout.
- Or: create a worktree with `scripts/wt-new.sh` and open it as its own window (`cursor <dir>`).

### The workflow
1. **Plan:** `/plan-parallel id1 id2 id3` groups tickets by the files they touch.
   Same file → same worktree or one after another. Different files → parallel.
2. **Start:** one worktree + one agent per group.
3. **Review** each branch on its own: `git diff main...wt/cu-<id>`.
4. **Merge** in the planned order; rebase later branches if needed.
5. **Clean up:** `scripts/wt-rm.sh cu-<id>`.

### Gotchas
- **Dependencies:** each worktree needs its own `npm install` (setup scripts handle this).
- **Untracked files** (`.env`) aren't copied by git. That's what `.worktreeinclude` /
  `worktrees.json` are for.
- **Shared resources:** two worktrees running dev servers on port 3000, or migrations against
  one local DB, will clash. Give each a different port/DB, or only run tests.
- **Not a security sandbox:** worktrees share one `.git`, so an agent in a worktree can still
  touch repo-wide things like git hooks and config. Use permissions/hooks for safety.
- **Cost:** 3 parallel agents ≈ 3× the tokens. Parallelise independent work, not everything.
- **Same branch twice:** git won't check out one branch in two worktrees. Each worktree gets
  its own branch.

### Exercise: run it for real
```bash
git init && git add -A && git commit -m "chore: initial [CU-setup]"   # if not done yet
scripts/wt-new.sh demo-a
scripts/wt-new.sh demo-b
git worktree list
# Open demo-a in Cursor and demo-b with `claude`. Give each a different small task:
#   A: "add JPY (0 decimals) support to formatMoney, with a test, one commit [CU-demo-a]"
#   B: "add a 'departure' field to diffTerms, with a test, one commit [CU-demo-b]"
# Then:
git log --oneline --all --graph | head -20
git merge wt/demo-a && git merge wt/demo-b
scripts/wt-rm.sh demo-a && scripts/wt-rm.sh demo-b
```

---

## 10. What to explore after this

- **Plan mode** before big changes; **context hygiene** (`/clear`, fresh sessions per ticket).
- **Headless / CI**: run the reviewer subagent on every PR in GitHub Actions.
- **Plugins** (Claude Code): bundle skills, subagents, hooks and MCP config for your whole team.
- **Background / cloud agents**: hand off long tasks and review the PR later.
