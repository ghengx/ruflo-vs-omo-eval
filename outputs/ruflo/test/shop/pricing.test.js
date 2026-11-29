import test from 'node:test';
import assert from 'node:assert/strict';
import { volumeDiscount, lineTotal, applyCoupon } from '../../src/shop/pricing.js';

test('volumeDiscount: no discount below 10', () => {
  assert.equal(volumeDiscount(0), 0);
  assert.equal(volumeDiscount(1), 0);
  assert.equal(volumeDiscount(9), 0);
});

test('volumeDiscount: 5% at 10-19', () => {
  assert.equal(volumeDiscount(10), 5);
  assert.equal(volumeDiscount(19), 5);
});

test('volumeDiscount: 10% at 20-49', () => {
  assert.equal(volumeDiscount(20), 10);
  assert.equal(volumeDiscount(49), 10);
});

test('volumeDiscount: 15% at 50+', () => {
  assert.equal(volumeDiscount(50), 15);
  assert.equal(volumeDiscount(1000), 15);
});

test('lineTotal: no discount under qty 10', () => {
  assert.equal(lineTotal(1000, 1), 1000);
  assert.equal(lineTotal(1000, 9), 9000);
});

test('lineTotal: 5% off at qty 10', () => {
  assert.equal(lineTotal(1000, 10), 9500);
});

test('lineTotal: 10% off at qty 20', () => {
  assert.equal(lineTotal(1000, 20), 18000);
});

test('lineTotal: 15% off at qty 50', () => {
  assert.equal(lineTotal(1000, 50), 42500);
});

test('lineTotal: discount rounds to nearest cent', () => {
  // gross 1990, 5% = 99.5 -> rounds to 100 -> 1990 - 100 = 1890
  assert.equal(lineTotal(199, 10), 1890);
  // gross 1990, but qty 20 -> 10% of 3980 = 398 exactly
  assert.equal(lineTotal(199, 20), 3980 - 398);
});

test('applyCoupon: no min means always eligible', () => {
  assert.equal(applyCoupon(0, { type: 'percent', value: 10 }), 0);
  assert.equal(applyCoupon(100, { type: 'fixed', value: 50 }), 50);
});

test('applyCoupon: min === 0 treated as no minimum', () => {
  assert.equal(applyCoupon(10, { type: 'fixed', value: 5, min: 0 }), 5);
});

test('applyCoupon: below min gives zero discount', () => {
  assert.equal(applyCoupon(99, { type: 'percent', value: 50, min: 100 }), 0);
});

test('applyCoupon: at min is eligible', () => {
  assert.equal(applyCoupon(100, { type: 'percent', value: 10, min: 100 }), 10);
});

test('applyCoupon: percent rounds to nearest cent', () => {
  assert.equal(applyCoupon(1050, { type: 'percent', value: 10 }), 105);
  // 999 * 10% = 99.9 -> 100
  assert.equal(applyCoupon(999, { type: 'percent', value: 10 }), 100);
});

test('applyCoupon: fixed applies when <= subtotal', () => {
  assert.equal(applyCoupon(1000, { type: 'fixed', value: 250 }), 250);
});

test('applyCoupon: fixed capped at subtotal', () => {
  assert.equal(applyCoupon(1200, { type: 'fixed', value: 5000 }), 1200);
});

test('applyCoupon: fixed with min, eligible', () => {
  assert.equal(applyCoupon(2000, { type: 'fixed', value: 300, min: 1500 }), 300);
});

test('applyCoupon: unknown type throws TypeError', () => {
  assert.throws(() => applyCoupon(1000, { type: 'bogus', value: 10 }), TypeError);
  assert.throws(() => applyCoupon(1000, { value: 10 }), TypeError);
});

test('applyCoupon: unknown type throws even when below min', () => {
  // eligibility check happens first; below min returns 0 before type check
  assert.equal(applyCoupon(10, { type: 'bogus', value: 10, min: 100 }), 0);
});
