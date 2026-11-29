import test from 'node:test';
import assert from 'node:assert/strict';
import { shippingCost as S } from '../src/shop/shipping.js';
test('bands', () => { for (const [w, c] of [[1, 499], [500, 499], [501, 999], [2000, 999], [2001, 1999], [10000, 1999], [10001, 2199], [11000, 2199], [11001, 2399], [20000, 3999]]) assert.equal(S(w, 100), c, String(w)); });
test('free', () => { assert.equal(S(5000, 10000), 0); assert.equal(S(5000, 9999), 1999); assert.equal(S(0, 100), 0); assert.equal(S(50000, 20000), 0); });
test('negative', () => { assert.throws(() => S(-1, 100), RangeError); });
