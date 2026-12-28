#!/usr/bin/env bash
# Remove a worktree created by wt-new.sh, and its branch if it has been merged.
#
#   scripts/wt-rm.sh <name>
set -euo pipefail

name="${1:?usage: scripts/wt-rm.sh <name>}"
main_root="$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")"
dir="$(dirname "$main_root")/$(basename "$main_root")-worktrees/$name"

if ! git -C "$main_root" worktree remove "$dir" 2>/dev/null; then
  echo "The worktree has uncommitted or untracked files:"
  git -C "$dir" status --short
  echo "Commit or discard them first, or force-remove with:"
  echo "  git worktree remove --force \"$dir\""
  exit 1
fi
if git -C "$main_root" branch -d "wt/$name" 2>/dev/null; then
  echo "Removed worktree and merged branch wt/$name"
else
  echo "Removed worktree. Branch wt/$name is not merged, so it was kept."
  echo "Delete it anyway with: git branch -D wt/$name"
fi
