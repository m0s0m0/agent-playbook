# agent-playbook

A small sample repo for learning how to set up AI coding agents (Cursor + Claude Code).
The app itself is tiny: it compares hotel proposal terms with contract terms and lists the changes.

## Stack
- Node 20+, plain ES modules, no dependencies
- Tests: built-in `node:test`

## Commands
- Test: `npm test`
- Syntax check: `npm run check`
- Python lint: `ruff check .` (config in `ruff.toml`, needs ruff installed). Hooks run it: `check-syntax.mjs` on each edited `.py` file, `check-commit.mjs` before a commit

## Project layout
- `src/money.js`: money formatting (integer minor units only)
- `src/contracts/`: contract logic. Read `src/contracts/AGENTS.md` before changing it
- `test/`: tests, one file per module
- `.agents/skills/`: skills / slash commands (shared by Cursor and Claude Code)
- `.agents/hooks/`: hook scripts (wired up in `.claude/settings.json` and `.cursor/hooks.json`)
- `.claude/agents/`: subagents (read by both Claude Code and Cursor)

## Conventions
- Money is always an integer in minor units (cents). Never use floats for money.
- Dates are ISO strings (`YYYY-MM-DD`).
- Keep functions pure where possible; no I/O inside `src/contracts/`.

## Workflow
- One ticket = one commit. Message format: `type(scope): summary [CU-<ticket id>]`
- Before finishing: run `npm test` and `npm run check`. Both must pass.
- Don't push, and don't add dependencies, unless asked.
- When working in a git worktree, only change files inside that worktree and only for its ticket.

## Security
- Never read, print or commit `.env`. Use `.env.example` for documentation.
- Never paste tokens or secrets into code, tests or commit messages.

## Gotchas
- `src/generated/` is generated. Don't edit it (a hook blocks this).
