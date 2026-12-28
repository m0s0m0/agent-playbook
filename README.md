# agent-playbook

A small working repo that shows **every piece of an AI-agent setup** for a team that uses both
**Cursor** and **Claude Code**: instructions, rules, skills/slash commands, subagents, hooks,
MCP, permissions, and git worktrees for parallel agents.

The app is tiny on purpose (a "changes vs proposal" diff with tests), so the setup is the focus.
Read [`docs/LEARN.md`](docs/LEARN.md) for the concepts and hands-on exercises.

## Quick start

```bash
cd agent-playbook
bash scripts/setup-links.sh      # creates .claude/skills -> .agents/skills, chmods scripts
git init && git add -A && git commit -m "chore: initial playbook [CU-setup]"
npm test                         # 5 tests pass
```

Then open the folder in Cursor, or run `claude` in it, and try `/review-diff`, `/plan-parallel`, `/fix-ticket <id>`.

## Map: what each file does and who reads it

| Concept | File(s) | Claude Code | Cursor |
|---|---|---|---|
| Project instructions | `AGENTS.md` | via `CLAUDE.md` → `@AGENTS.md` | ✅ reads directly |
| Folder instructions | `src/contracts/AGENTS.md` (+ `CLAUDE.md` importing it) | ✅ when working in that folder | ✅ |
| Rules (file-scoped) | `.claude/rules/tests.md` / `.cursor/rules/tests.mdc` | `.claude/rules/` | `.cursor/rules/` |
| Skills = slash commands | `.agents/skills/*/SKILL.md` | via symlink `.claude/skills` | ✅ reads `.agents/skills` |
| Subagents | `.claude/agents/*.md` | ✅ | ✅ (reads `.claude/agents` for compatibility) |
| Hook scripts (shared) | `.agents/hooks/*.mjs` | wired in `.claude/settings.json` | wired in `.cursor/hooks.json` |
| Permissions | `.claude/settings.json` → `permissions` | ✅ | (Cursor: set in its settings UI) |
| MCP servers | `.mcp.json` / `.cursor/mcp.json` | `.mcp.json` | `.cursor/mcp.json` |
| Worktree setup | `.worktreeinclude` / `.cursor/worktrees.json` | `.worktreeinclude` | `.cursor/worktrees.json` |
| Worktree scripts | `scripts/wt-new.sh`, `wt-rm.sh`, `parallel-claude.sh` | any terminal | any terminal |

**Rule of thumb:** shared content lives in `AGENTS.md`, `.agents/` and `.claude/agents/`.
Only the *wiring* (hook config, MCP config, rules format, worktree setup) is per tool.

## Slash commands in this repo

| Command | What it does |
|---|---|
| `/fix-ticket <id>` | Reads the ticket, writes a failing test, fixes, reviews, makes one commit |
| `/commit-ticket <id>` | One commit in the team format with `[CU-<id>]` |
| `/review-diff` | Fresh-context review of the current diff by the `code-reviewer` subagent |
| `/plan-parallel <ids…>` | Groups tickets so they can run in parallel worktrees without conflicts |

## Hooks in this repo

| Hook script | Claude Code event | Cursor event | Effect |
|---|---|---|---|
| `check-commit.mjs` | PreToolUse · Bash | beforeShellExecution | Blocks commits without `[CU-…]` |
| `protect-files.mjs` | PreToolUse · Edit\|Write | (not wired) | Blocks edits to `.env` and `src/generated/` |
| `check-syntax.mjs` | PostToolUse · Edit\|Write | afterFileEdit | Syntax-checks edited JS files |
| `session-context.mjs` | SessionStart | (not wired) | Tells the agent its branch / worktree |

## Commit or not?

Commit everything in this repo **except** what `.gitignore` lists: `.env`,
`.claude/settings.local.json`, `CLAUDE.local.md`, `.claude/worktrees/`, `.agent-logs/`.

## Notes

- `.mcp.json` points at ClickUp's hosted MCP server. Check ClickUp's docs for the current URL
  and sign in when the tool prompts you.
- Windows: symlinks need Developer Mode and `git config core.symlinks true`; the bash scripts
  need Git Bash or WSL. Hook scripts are Node, so they work everywhere.
- Tool formats change often. If something doesn't load, check the tool's current docs first.
