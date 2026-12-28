#!/usr/bin/env node
// Blocks `git commit` when the message has no ClickUp ID like [CU-1dfn8d0zava],
// or when ruff finds problems in changed Python files.
// Claude Code: PreToolUse (matcher Bash) sends { tool_input: { command } }
// Cursor:      beforeShellExecution sends   { command }
// Exit 2 = block; stderr is passed back to the agent so it can fix and retry.

import { execFileSync } from 'node:child_process';

const block = (message) => {
  process.stderr.write(`Blocked by hook: ${message}\n`);
  process.exit(2);
};

// Staged files. If the same command also stages (`git add`, `commit -a`), nothing is
// staged yet when this runs, so include modified and new files too.
const changedPythonFiles = (command, cwd) => {
  const git = (...args) => {
    try {
      return execFileSync('git', args, { cwd, encoding: 'utf8', stdio: 'pipe' }).split('\0').filter(Boolean);
    } catch { return []; } // not a git repo
  };
  const files = git('diff', '--cached', '--name-only', '--relative', '--diff-filter=ACMR', '-z');
  if (/\bgit\s+add\b|\bcommit\s+(-\w*a|--all\b)/.test(command)) {
    files.push(...git('diff', '--name-only', '--relative', '--diff-filter=ACMR', '-z'));
    files.push(...git('ls-files', '--others', '--exclude-standard', '-z'));
  }
  return [...new Set(files)].filter((file) => file.endsWith('.py'));
};

let raw = '';
process.stdin.on('data', (chunk) => (raw += chunk));
process.stdin.on('end', () => {
  let input = {};
  try { input = JSON.parse(raw || '{}'); } catch { /* not JSON: allow */ }

  const command = input.tool_input?.command ?? input.command ?? '';
  if (!/\bgit\s+commit\b/.test(command)) process.exit(0);

  if (!/\[CU-[A-Za-z0-9]+\]/.test(command)) {
    block(
      'the commit message must contain the ClickUp ID, ' +
        'e.g. "fix(contracts): list totals in changes vs proposal [CU-1dfn8d0zava]". ' +
        'Add it and run the commit again.',
    );
  }

  const cwd = input.cwd || process.cwd();
  const files = changedPythonFiles(command, cwd);
  if (files.length === 0) process.exit(0);

  try {
    execFileSync('ruff', ['check', '--force-exclude', '--', ...files], { cwd, stdio: 'pipe' });
  } catch (err) {
    if (err.code === 'ENOENT') {
      process.stderr.write('ruff is not installed, so Python files are not linted.\n');
      process.exit(0);
    }
    block(`fix these lint errors, then commit again.\n${err.stdout ?? ''}${err.stderr ?? ''}`);
  }
  process.exit(0);
});
