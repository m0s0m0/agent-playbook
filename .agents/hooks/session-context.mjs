#!/usr/bin/env node
// Claude Code SessionStart hook: plain text printed to stdout is added to Claude's context.
// Tells the agent which branch it's on and whether it's inside a git worktree.

import { execSync } from 'node:child_process';
import { resolve } from 'node:path';

const git = (args) => {
  try { return execSync(`git ${args}`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); }
  catch { return ''; }
};

const branch = git('rev-parse --abbrev-ref HEAD');
if (!branch) process.exit(0); // not a git repo

const top = git('rev-parse --show-toplevel');
const gitDir = git('rev-parse --git-dir');
const commonDir = git('rev-parse --git-common-dir');
const inWorktree = gitDir && commonDir && resolve(gitDir) !== resolve(commonDir);

console.log(
  inWorktree
    ? `Session context: you are in a git worktree at ${top} on branch "${branch}". ` +
        'Keep every change inside this worktree and only for this branch\'s ticket.'
    : `Session context: you are in the main checkout on branch "${branch}".`,
);
