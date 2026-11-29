import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../src/shop/money.js';
test('toCents/fromCents', () => { assert.equal(M.toCents(12.34), 1234); assert.equal(M.toCents(0.29), 29); assert.equal(M.toCents(1.005 * 1), 100); assert.equal(M.fromCents(1234), 12.34); });
test('formatMoney', () => { assert.equal(M.formatMoney(1234), '$12.34'); assert.equal(M.formatMoney(123450), '$1,234.50'); assert.equal(M.formatMoney(-1234), '-$12.34'); assert.equal(M.formatMoney(5), '$0.05'); assert.equal(M.formatMoney(0), '$0.00'); assert.equal(M.formatMoney(123456789), '$1,234,567.89'); });
test('addMoney', () => { assert.equal(M.addMoney(1, 2, 3), 6); assert.equal(M.addMoney(), 0); });
test('splitMoney', () => { assert.deepEqual(M.splitMoney(100, 3), [34, 33, 33]); assert.deepEqual(M.splitMoney(10, 5), [2, 2, 2, 2, 2]); assert.deepEqual(M.splitMoney(2, 3), [1, 1, 0]); for (const b of [0, -1, 1.5]) assert.throws(() => M.splitMoney(10, b), RangeError); });
