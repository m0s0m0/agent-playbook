import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatMoney } from '../src/money.js';

test('formats minor units with the currency', () => {
  assert.equal(formatMoney(7396500, 'EUR'), 'EUR 73,965');
  assert.equal(formatMoney(1050, 'USD'), 'USD 10.5');
});

test('rejects floats', () => {
  assert.throws(() => formatMoney(10.5), TypeError);
});
