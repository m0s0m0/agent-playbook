#!/usr/bin/env bash
# Create a git worktree for one task, on its own branch, ready to open in Cursor or Claude Code.
#
#   scripts/wt-new.sh <name> [base-branch]
#   scripts/wt-new.sh cu-1dfn8d0zava main
#
# Result: ../<repo>-worktrees/<name>  on branch  wt/<name>
set -euo pipefail

name="${1:?usage: scripts/wt-new.sh <name> [base-branch]}"
base="${2:-HEAD}"

# Main checkout root (works even when run from inside another worktree)
main_root="$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")"
dir="$(dirname "$main_root")/$(basename "$main_root")-worktrees/$name"

git -C "$main_root" worktree add -b "wt/$name" "$dir" "$base"

# Copy untracked local files listed in .worktreeinclude (plain paths only in this script)
if [ -f "$main_root/.worktreeinclude" ]; then
  while IFS= read -r path || [ -n "$path" ]; do
    [[ -z "$path" || "$path" == \#* ]] && continue
    if [ -e "$main_root/$path" ]; then
      mkdir -p "$dir/$(dirname "$path")"
      cp -R "$main_root/$path" "$dir/$path"
    fi
  done < "$main_root/.worktreeinclude"
fi

# Each worktree needs its own dependencies
( cd "$dir" && npm install --silent )

echo
echo "Worktree ready: $dir"
echo "Branch:         wt/$name"
echo "Open in Cursor: cursor \"$dir\""
echo "Or Claude Code: cd \"$dir\" && claude"
