---
paths:
  - "test/**/*.js"
---

# Test conventions (Claude Code rule, loads only when a test file is touched)

- Use `node:test` and `node:assert/strict` only. No Jest, Mocha or Vitest.
- One behaviour per test, named after the behaviour.
- Use real numbers from the ticket as fixtures (e.g. booking 469).
- Money in fixtures is integer minor units: `7396500` = EUR 73,965.
