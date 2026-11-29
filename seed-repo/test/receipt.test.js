import test from 'node:test';
import assert from 'node:assert/strict';
import { receiptLine } from '../src/receipt.js';

test('pads a receipt line', () => {
  assert.equal(receiptLine('Tea', 3.5), 'Tea              $3.50');
});
