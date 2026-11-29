import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  toCents,
  fromCents,
  formatMoney,
  addMoney,
  splitMoney,
} from '../../src/shop/money.js';

test('toCents rounds dollars to integer cents', () => {
  assert.equal(toCents(1), 100);
  assert.equal(toCents(12.34), 1234);
  assert.equal(toCents(0.1), 10);
  assert.equal(toCents(1.005), 100); // 1.005*100 is 100.4999... in binary floats
  assert.equal(toCents(2.675), 268); // 2.675*100 is 267.5000...004 -> 268
  assert.equal(toCents(-2.5), -250);
});

test('fromCents converts cents to dollars', () => {
  assert.equal(fromCents(1234), 12.34);
  assert.equal(fromCents(100), 1);
  assert.equal(fromCents(0), 0);
});

test('formatMoney formats plain amounts', () => {
  assert.equal(formatMoney(1234), '$12.34');
  assert.equal(formatMoney(0), '$0.00');
  assert.equal(formatMoney(5), '$0.05');
  assert.equal(formatMoney(10), '$0.10');
});

test('formatMoney groups thousands', () => {
  assert.equal(formatMoney(123450), '$1,234.50');
  assert.equal(formatMoney(100000), '$1,000.00');
  assert.equal(formatMoney(123456789), '$1,234,567.89');
});

test('formatMoney handles negatives', () => {
  assert.equal(formatMoney(-1234), '-$12.34');
  assert.equal(formatMoney(-123450), '-$1,234.50');
});

test('addMoney sums cents', () => {
  assert.equal(addMoney(100, 200, 300), 600);
  assert.equal(addMoney(), 0);
  assert.equal(addMoney(-50, 120), 70);
});

test('splitMoney splits evenly', () => {
  assert.deepEqual(splitMoney(100, 4), [25, 25, 25, 25]);
  assert.deepEqual(splitMoney(0, 3), [0, 0, 0]);
});

test('splitMoney gives leftover cents to the first parts', () => {
  assert.deepEqual(splitMoney(100, 3), [34, 33, 33]);
  assert.deepEqual(splitMoney(10, 4), [3, 3, 2, 2]);
  assert.deepEqual(splitMoney(2, 5), [1, 1, 0, 0, 0]);
  const parts = splitMoney(9999, 7);
  assert.equal(parts.length, 7);
  assert.equal(parts.reduce((a, b) => a + b, 0), 9999);
});

test('splitMoney rejects invalid n', () => {
  assert.throws(() => splitMoney(100, 0), RangeError);
  assert.throws(() => splitMoney(100, -1), RangeError);
  assert.throws(() => splitMoney(100, 1.5), RangeError);
  assert.throws(() => splitMoney(100, NaN), RangeError);
  assert.throws(() => splitMoney(100, '3'), RangeError);
});
