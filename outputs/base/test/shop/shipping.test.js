import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shippingCost } from '../../src/shop/shipping.js';

test('free shipping at or above 10000 subtotal', () => {
  assert.equal(shippingCost(5000, 10000), 0);
  assert.equal(shippingCost(5000, 20000), 0);
});

test('zero weight ships free', () => {
  assert.equal(shippingCost(0, 5000), 0);
});

test('weight tiers', () => {
  assert.equal(shippingCost(1, 5000), 499);
  assert.equal(shippingCost(500, 5000), 499);
  assert.equal(shippingCost(501, 5000), 999);
  assert.equal(shippingCost(2000, 5000), 999);
  assert.equal(shippingCost(2001, 5000), 1999);
  assert.equal(shippingCost(10000, 5000), 1999);
});

test('surcharge per started kilogram over 10000 g', () => {
  assert.equal(shippingCost(10001, 5000), 2199); // 1999 + 200
  assert.equal(shippingCost(11000, 5000), 2199);
  assert.equal(shippingCost(11001, 5000), 2399); // 1999 + 400
  assert.equal(shippingCost(12500, 5000), 2599); // 1999 + 600
});

test('negative weight throws', () => {
  assert.throws(() => shippingCost(-1, 5000), RangeError);
  assert.throws(() => shippingCost(-1, 20000), RangeError);
});
