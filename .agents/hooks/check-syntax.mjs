#!/usr/bin/env node
// After an agent edits a file: syntax-check .js/.mjs with `node --check`, lint .py with ruff.
// Claude Code: PostToolUse (matcher Edit|Write) sends { tool_input: { file_path } }.
//              Exit 2 can't undo the edit, but stderr is shown to Claude so it fixes the file.
// Cursor:      afterFileEdit sends { file_path }. This event only notifies; it can't block.

import { execFileSync } from 'node:child_process';

let raw = '';
process.stdin.on('data', (chunk) => (raw += chunk));
process.stdin.on('end', () => {
  let input = {};
  try { input = JSON.parse(raw || '{}'); } catch { /* not JSON: skip */ }

  const file = input.tool_input?.file_path ?? input.file_path ?? '';
  const isJs = /\.m?js$/.test(file);
  const isPython = /\.py$/.test(file);
  if (!isJs && !isPython) process.exit(0);

  const [tool, args] = isJs
    ? [process.execPath, ['--check', file]]
    : ['ruff', ['check', '--force-exclude', file]];

  try {
    execFileSync(tool, args, { stdio: 'pipe' });
  } catch (err) {
    if (err.code === 'ENOENT') {
      process.stderr.write('ruff is not installed, so Python files are not linted.\n');
      process.exit(0);
    }
    const output = `${err.stdout ?? ''}${err.stderr ?? ''}` || err.message;
    process.stderr.write(`${isJs ? 'Syntax error' : 'Lint errors'} in ${file}:\n${output}\nFix it before continuing.\n`);
    process.exit(2);
  }
  process.exit(0);
});
