#!/usr/bin/env bash
# Run several tickets at once: one worktree + one headless Claude Code session per ticket.
#
#   scripts/parallel-claude.sh <ticket-id> [<ticket-id> ...]
#   scripts/parallel-claude.sh 1dfn8d0zava 1dfn8d0zavb
#
# Each session runs /fix-ticket <id> in its own worktree and commits on branch wt/cu-<id>.
# Logs go to .agent-logs/<id>.log. Nothing is pushed or merged: you review every branch.
#
# Only parallelise tickets that touch DIFFERENT files (run /plan-parallel first).
# Every session uses tokens, so 3 sessions cost about 3x one session.
set -euo pipefail
[ $# -ge 1 ] || { echo "usage: scripts/parallel-claude.sh <ticket-id> [...]"; exit 1; }
command -v claude >/dev/null || { echo "Claude Code CLI ('claude') not found"; exit 1; }

main_root="$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")"
wt_parent="$(dirname "$main_root")/$(basename "$main_root")-worktrees"
mkdir -p "$main_root/.agent-logs"

for id in "$@"; do
  "$main_root/scripts/wt-new.sh" "cu-$id" >/dev/null
  dir="$wt_parent/cu-$id"
  (
    cd "$dir"
    # --permission-mode acceptEdits: file edits are auto-approved; shell commands still
    # follow the allow/deny list in .claude/settings.json, and hooks still run.
    claude -p "/fix-ticket $id" --permission-mode acceptEdits
  ) > "$main_root/.agent-logs/$id.log" 2>&1 &
  echo "started $id  →  $dir  (log: .agent-logs/$id.log)"
done

wait
echo
echo "All sessions finished. Review each branch, e.g.:"
for id in "$@"; do echo "  git log --oneline -3 wt/cu-$id && git diff main...wt/cu-$id"; done
echo "Merge the ones you approve, then clean up with scripts/wt-rm.sh cu-<id>"
