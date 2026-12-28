#!/usr/bin/env bash
# Run once after cloning/unzipping. Creates the skills symlink and makes scripts executable.
#   .claude/skills  ->  ../.agents/skills   (Claude Code reads .claude/skills; Cursor reads .agents/skills)
set -euo pipefail
cd "$(dirname "$0")/.."

mkdir -p .claude
if [ -L .claude/skills ]; then
  echo ".claude/skills link already exists"
elif [ -e .claude/skills ]; then
  echo ".claude/skills is a real folder. Move its skills into .agents/skills/, delete it, then re-run."
  exit 1
else
  ln -s ../.agents/skills .claude/skills
  echo "Linked .claude/skills -> ../.agents/skills"
fi

chmod +x scripts/*.sh .agents/hooks/*.mjs
echo "Scripts are executable. Done."
