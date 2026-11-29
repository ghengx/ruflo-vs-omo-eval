import test from 'node:test';
import assert from 'node:assert/strict';
import { addMoney, formatMoney, fromCents, splitMoney, toCents } from '../../src/shop/money.js';

test('toCents rounds dollars to the nearest cent', () => {
  assert.equal(toCents(19.99), 1999);
  assert.equal(toCents(0), 0);
  assert.equal(toCents(1), 100);
  assert.equal(toCents(-2.5), -250);
});

test('toCents absorbs binary float error in dollar input', () => {
  assert.equal(toCents(0.1 + 0.2), 30);
  assert.equal(toCents(1.11 + 2.22), 333);
});

test('fromCents converts cents back to dollars', () => {
  assert.equal(fromCents(1234), 12.34);
  assert.equal(fromCents(0), 0);
  assert.equal(fromCents(5), 0.05);
  assert.equal(fromCents(-5), -0.05);
});

test('formatMoney groups thousands and always shows two decimals', () => {
  assert.equal(formatMoney(1234), '$12.34');
  assert.equal(formatMoney(123450), '$1,234.50');
  assert.equal(formatMoney(123456789), '$1,234,567.89');
  assert.equal(formatMoney(999), '$9.99');
  assert.equal(formatMoney(100000), '$1,000.00');
  assert.equal(formatMoney(5), '$0.05');
  assert.equal(formatMoney(0), '$0.00');
});

test('formatMoney puts the minus sign in front of the dollar sign', () => {
  assert.equal(formatMoney(-1234), '-$12.34');
  assert.equal(formatMoney(-123450), '-$1,234.50');
});

test('addMoney sums cents', () => {
  assert.equal(addMoney(100, 250, 50), 400);
  assert.equal(addMoney(100, -250), -150);
  assert.equal(addMoney(), 0);
});

test('splitMoney returns n parts that sum to cents', () => {
  assert.deepEqual(splitMoney(1000, 4), [250, 250, 250, 250]);
  assert.deepEqual(splitMoney(100, 3), [34, 33, 33]);
  assert.deepEqual(splitMoney(10, 3), [4, 3, 3]);
  assert.deepEqual(splitMoney(1, 3), [1, 0, 0]);
});

test('splitMoney gives the leading parts the leftover cents', () => {
  for (const cents of [0, 1, 7, 10, 99, 100, 1000, 12345, -10]) {
    for (const n of [1, 2, 3, 7]) {
      const parts = splitMoney(cents, n);
      assert.equal(parts.length, n, `length for ${cents}/${n}`);
      assert.equal(parts.reduce((sum, part) => sum + part, 0), cents, `sum for ${cents}/${n}`);
      assert.equal(
        parts.every((part) => Number.isInteger(part)),
        true,
        `integer parts for ${cents}/${n}`,
      );
      assert.equal(Math.max(...parts) - Math.min(...parts) <= 1, true, `even split for ${cents}/${n}`);
    }
  }
});

test('splitMoney rejects a number of parts that is not a positive integer', () => {
  for (const n of [0, -1, 1.5, NaN, Infinity, '3', null, undefined]) {
    assert.throws(() => splitMoney(100, n), RangeError, `expected RangeError for n=${String(n)}`);
  }
});
