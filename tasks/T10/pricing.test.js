import test from 'node:test';
import assert from 'node:assert/strict';
import * as P from '../src/shop/pricing.js';
test('volumeDiscount', () => { for (const [q, d] of [[1, 0], [9, 0], [10, 5], [19, 5], [20, 10], [49, 10], [50, 15], [500, 15]]) assert.equal(P.volumeDiscount(q), d, String(q)); });
test('lineTotal', () => { assert.equal(P.lineTotal(100, 9), 900); assert.equal(P.lineTotal(1000, 10), 9500); assert.equal(P.lineTotal(333, 20), 6660 - 666); assert.equal(P.lineTotal(101, 10), 1010 - 51); });
test('applyCoupon', () => { assert.equal(P.applyCoupon(10000, { type: 'percent', value: 10 }), 1000); assert.equal(P.applyCoupon(999, { type: 'percent', value: 15 }), 150); assert.equal(P.applyCoupon(10000, { type: 'fixed', value: 500 }), 500); assert.equal(P.applyCoupon(300, { type: 'fixed', value: 500 }), 300); assert.equal(P.applyCoupon(4999, { type: 'percent', value: 10, min: 5000 }), 0); assert.equal(P.applyCoupon(5000, { type: 'percent', value: 10, min: 5000 }), 500); assert.throws(() => P.applyCoupon(100, { type: 'bogus', value: 1 }), TypeError); });
