import test from 'node:test';
import assert from 'node:assert/strict';
import { total, describeLine } from '../src/cart.js';

test('sums line totals', () => {
  assert.equal(total([{ price: 10, qty: 2 }, { price: 5, qty: 1 }]), 25);
});

test('applies a percentage discount', () => {
  assert.equal(total([{ price: 200, qty: 1 }], 10), 180);
});

test('describes a line', () => {
  assert.equal(describeLine({ name: 'Pen', qty: 3, price: 1.5 }), 'Pen x3 @ $1.50');
});
