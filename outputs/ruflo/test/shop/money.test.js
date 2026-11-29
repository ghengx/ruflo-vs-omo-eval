import test from 'node:test';
import assert from 'node:assert/strict';
import {
  toCents,
  fromCents,
  formatMoney,
  addMoney,
  splitMoney,
} from '../../src/shop/money.js';

test('toCents rounds to nearest cent', () => {
  assert.equal(toCents(1), 100);
  assert.equal(toCents(12.34), 1234);
  assert.equal(toCents(0.1), 10);
  assert.equal(toCents(0), 0);
  assert.equal(toCents(19.99), 1999);
  // 1.005*100 === 100.4999... in binary floats; spec is Math.round(x*100)
  assert.equal(toCents(1.005), 100);
  assert.equal(toCents(-2.5), -250);
  assert.equal(toCents(0.07), 7); // 0.07*100 === 7.000000000000001
});

test('fromCents converts cents to dollars', () => {
  assert.equal(fromCents(100), 1);
  assert.equal(fromCents(1234), 12.34);
  assert.equal(fromCents(0), 0);
  assert.equal(fromCents(-50), -0.5);
  assert.equal(fromCents(1), 0.01);
});

test('toCents and fromCents round-trip', () => {
  for (const c of [0, 1, 99, 100, 1234, 999999, -4321]) {
    assert.equal(toCents(fromCents(c)), c);
  }
});

test('formatMoney basic formatting', () => {
  assert.equal(formatMoney(0), '$0.00');
  assert.equal(formatMoney(1), '$0.01');
  assert.equal(formatMoney(1234), '$12.34');
  assert.equal(formatMoney(120), '$1.20'); // always 2 decimals
  assert.equal(formatMoney(100), '$1.00');
  assert.equal(formatMoney(5), '$0.05');
});

test('formatMoney thousands separators', () => {
  assert.equal(formatMoney(123450), '$1,234.50');
  assert.equal(formatMoney(100000), '$1,000.00');
  assert.equal(formatMoney(123456789), '$1,234,567.89');
  assert.equal(formatMoney(99999), '$999.99'); // no separator below 1000 dollars
});

test('formatMoney negatives have minus before dollar sign', () => {
  assert.equal(formatMoney(-1234), '-$12.34');
  assert.equal(formatMoney(-123450), '-$1,234.50');
  assert.equal(formatMoney(-1), '-$0.01');
});

test('addMoney sums cents', () => {
  assert.equal(addMoney(), 0);
  assert.equal(addMoney(100), 100);
  assert.equal(addMoney(100, 200, 300), 600);
  assert.equal(addMoney(100, -50), 50);
});

test('splitMoney splits evenly', () => {
  assert.deepEqual(splitMoney(900, 3), [300, 300, 300]);
  assert.deepEqual(splitMoney(0, 3), [0, 0, 0]);
  assert.deepEqual(splitMoney(100, 1), [100]);
});

test('splitMoney remainder goes to first parts', () => {
  assert.deepEqual(splitMoney(100, 3), [34, 33, 33]);
  assert.deepEqual(splitMoney(10, 4), [3, 3, 2, 2]);
  assert.deepEqual(splitMoney(1, 3), [1, 0, 0]);
});

test('splitMoney parts always sum exactly to cents', () => {
  for (let cents = -50; cents <= 50; cents++) {
    for (let n = 1; n <= 7; n++) {
      const parts = splitMoney(cents, n);
      assert.equal(parts.length, n, `len for ${cents}/${n}`);
      assert.equal(parts.reduce((a, b) => a + b, 0), cents, `${cents}/${n}`);
      for (const p of parts) {
        assert.equal(Number.isInteger(p), true, `${cents}/${n} integer parts`);
      }
    }
  }
});

test('splitMoney handles negatives sanely', () => {
  assert.deepEqual(splitMoney(-100, 3), [-34, -33, -33]);
  assert.equal(splitMoney(-100, 3).reduce((a, b) => a + b, 0), -100);
  assert.deepEqual(splitMoney(-900, 3), [-300, -300, -300]);
});

test('splitMoney rejects non-positive-integer n', () => {
  assert.throws(() => splitMoney(100, 0), RangeError);
  assert.throws(() => splitMoney(100, -1), RangeError);
  assert.throws(() => splitMoney(100, 1.5), RangeError);
  assert.throws(() => splitMoney(100, NaN), RangeError);
  assert.throws(() => splitMoney(100, '3'), RangeError);
  assert.throws(() => splitMoney(100, Infinity), RangeError);
});
