import test from 'node:test';
import assert from 'node:assert/strict';
import { salesSummary } from '../src/report.js';

test('summarises sales', () => {
  assert.equal(salesSummary([{ amount: 10 }, { amount: 5.25 }]), 'Sales: $15.25 across 2 orders');
});
