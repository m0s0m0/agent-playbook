# Contracts module

Applies when working on anything under `src/contracts/`.

- `diffTerms(before, after)` powers both "Changes vs proposal" and "Changes since previous version".
  Use it for both. Never write a second comparison function.
- A field that exists on only one side is a change: report it as `added` or `removed`, never skip it.
- Every new contract field needs: an entry in `FIELDS`, a label, and a test using real booking numbers.
- Money fields set `money: true` so they are formatted with the currency.
