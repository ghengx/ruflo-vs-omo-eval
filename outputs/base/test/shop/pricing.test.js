import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  volumeDiscount,
  lineTotal,
  applyCoupon,
} from '../../src/shop/pricing.js';

test('volumeDiscount tiers', () => {
  assert.equal(volumeDiscount(0), 0);
  assert.equal(volumeDiscount(9), 0);
  assert.equal(volumeDiscount(10), 5);
  assert.equal(volumeDiscount(19), 5);
  assert.equal(volumeDiscount(20), 10);
  assert.equal(volumeDiscount(49), 10);
  assert.equal(volumeDiscount(50), 15);
  assert.equal(volumeDiscount(1000), 15);
});

test('lineTotal without discount', () => {
  assert.equal(lineTotal(1000, 3), 3000);
  assert.equal(lineTotal(999, 9), 8991);
});

test('lineTotal applies volume discount', () => {
  assert.equal(lineTotal(1000, 10), 9500); // 5% off 10000
  assert.equal(lineTotal(1000, 20), 18000); // 10% off 20000
  assert.equal(lineTotal(1000, 50), 42500); // 15% off 50000
});

test('lineTotal rounds the discount', () => {
  // 999 * 10 = 9990; round(9990*5/100)=round(499.5)=500
  assert.equal(lineTotal(999, 10), 9490);
});

test('applyCoupon percent', () => {
  assert.equal(applyCoupon(10000, { type: 'percent', value: 10 }), 1000);
  assert.equal(applyCoupon(999, { type: 'percent', value: 15 }), 150); // round(149.85)
});

test('applyCoupon fixed is capped at subtotal', () => {
  assert.equal(applyCoupon(10000, { type: 'fixed', value: 500 }), 500);
  assert.equal(applyCoupon(300, { type: 'fixed', value: 500 }), 300);
});

test('applyCoupon respects min', () => {
  assert.equal(applyCoupon(999, { type: 'percent', value: 50, min: 1000 }), 0);
  assert.equal(applyCoupon(1000, { type: 'percent', value: 50, min: 1000 }), 500);
  assert.equal(applyCoupon(0, { type: 'fixed', value: 100 }), 0);
});

test('applyCoupon rejects unknown types', () => {
  assert.throws(
    () => applyCoupon(1000, { type: 'bogus', value: 10 }),
    TypeError,
  );
});
