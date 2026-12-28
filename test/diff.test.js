import { test } from 'node:test';
import assert from 'node:assert/strict';
import { diffTerms } from '../src/contracts/diff.js';

// Numbers from QA 103, booking 469
const proposal = { arrival: '2026-10-19', rooms: 50, nights: 5, currency: 'EUR' };
const contract = {
  arrival: '2026-10-18',
  rooms: 45,
  nights: 6,
  currency: 'EUR',
  total: 7396500,
  eventsGuarantee: 3225000,
  cancellation: [{ percent: 100, daysBefore: 30 }],
};

test('lists every changed field, not just the arrival date', () => {
  assert.deepEqual(
    diffTerms(proposal, contract).map((c) => c.text),
    [
      'Arrival: 2026-10-19 → 2026-10-18',
      'Rooms: 50 → 45',
      'Nights: 5 → 6',
      'Room nights: 250 → 270',
      'Total added: EUR 73,965',
      'Events guarantee added: EUR 32,250',
      'Cancellation terms added: 100% within 30 days',
    ],
  );
});

test('reports a field that disappears as removed', () => {
  const [change] = diffTerms({ total: 100000 }, {});
  assert.equal(change.type, 'removed');
  assert.equal(change.text, 'Total removed (was EUR 1,000)');
});

test('returns nothing when the terms are identical', () => {
  assert.deepEqual(diffTerms(contract, structuredClone(contract)), []);
});
