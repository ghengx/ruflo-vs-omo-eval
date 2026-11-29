import test from 'node:test';
import assert from 'node:assert/strict';
import { shippingCost } from '../../src/shop/shipping.js';

test('free shipping when subtotal >= 10000', () => {
  assert.equal(shippingCost(5000, 10000), 0);
  assert.equal(shippingCost(99999, 10001), 0);
  assert.equal(shippingCost(500, 20000), 0);
});

test('free shipping when weight is 0', () => {
  assert.equal(shippingCost(0, 0), 0);
  assert.equal(shippingCost(0, 5000), 0);
});

test('flat rate tiers', () => {
  assert.equal(shippingCost(1, 5000), 499);
  assert.equal(shippingCost(500, 5000), 499); // boundary
  assert.equal(shippingCost(501, 5000), 999);
  assert.equal(shippingCost(2000, 5000), 999); // boundary
  assert.equal(shippingCost(2001, 5000), 1999);
  assert.equal(shippingCost(10000, 5000), 1999); // boundary
});

test('overweight surcharge per started kg over 10000g', () => {
  assert.equal(shippingCost(10001, 5000), 2199); // 1999 + 200*1
  assert.equal(shippingCost(11000, 5000), 2199); // exactly 1 kg over
  assert.equal(shippingCost(11001, 5000), 2399); // started 2nd kg
  assert.equal(shippingCost(12500, 5000), 2599); // 1999 + 200*3
  assert.equal(shippingCost(20000, 5000), 3999); // 1999 + 200*10
});

test('negative weight throws RangeError', () => {
  assert.throws(() => shippingCost(-1, 5000), RangeError);
  assert.throws(() => shippingCost(-100, 0), RangeError);
  // even with free-shipping subtotal, negative weight is rejected
  assert.throws(() => shippingCost(-1, 10000), RangeError);
});

test('subtotal just below threshold is not free', () => {
  assert.equal(shippingCost(500, 9999), 499);
});
