#!/usr/bin/env node
// Blocks edits to .env files and to generated code.
// Claude Code: PreToolUse (matcher Edit|Write) sends { tool_input: { file_path } }

let raw = '';
process.stdin.on('data', (chunk) => (raw += chunk));
process.stdin.on('end', () => {
  let input = {};
  try { input = JSON.parse(raw || '{}'); } catch { /* not JSON: allow */ }

  const file = String(input.tool_input?.file_path ?? input.file_path ?? '').replace(/\\/g, '/');
  const name = file.split('/').pop();

  const isEnvFile = /^\.env(\..+)?$/.test(name) && name !== '.env.example';
  const isGenerated = /(^|\/)src\/generated\//.test(file);

  if (isEnvFile) {
    process.stderr.write(`Blocked by hook: ${name} holds secrets and must not be edited by an agent. Update .env.example instead.\n`);
    process.exit(2);
  }
  if (isGenerated) {
    process.stderr.write('Blocked by hook: src/generated/ is generated code. Change the source it is generated from instead.\n');
    process.exit(2);
  }
  process.exit(0);
});
