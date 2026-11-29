import test from 'node:test';
import assert from 'node:assert/strict';
import * as U from '../src/utils/index.js';
import { slugify } from '../src/utils/slugify.js';
import { truncate } from '../src/utils/truncate.js';
import { chunk } from '../src/utils/chunk.js';
import { groupBy } from '../src/utils/groupBy.js';
import { deepClone } from '../src/utils/deepClone.js';
import { parseDuration } from '../src/utils/duration.js';

test('index exports', () => { for (const n of ['slugify', 'truncate', 'chunk', 'groupBy', 'deepClone', 'parseDuration']) assert.equal(typeof U[n], 'function', n); });
test('slugify', () => {
  assert.equal(slugify('Hello, World!'), 'hello-world');
  assert.equal(slugify('  --A  b__c--  '), 'a-b-c');
  assert.equal(slugify('x'), 'x');
  assert.equal(slugify('!!!'), '');
  assert.equal(slugify('Ab12 Cd'), 'ab12-cd');
});
test('truncate', () => {
  assert.equal(truncate('hello', 5), 'hello');
  assert.equal(truncate('hello world', 8), 'hello w…');
  assert.equal(truncate('hello world', 8).length, 8);
  assert.equal(truncate('abc', 0), '');
  assert.equal(truncate('abc', 1), '…');
  assert.equal(truncate('', 3), '');
});
test('chunk', () => {
  assert.deepEqual(chunk([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
  assert.deepEqual(chunk([], 3), []);
  assert.deepEqual(chunk([1, 2], 5), [[1, 2]]);
  for (const bad of [0, -1, 1.5, NaN]) assert.throws(() => chunk([1], bad), RangeError);
});
test('groupBy', () => {
  assert.deepEqual(groupBy([1, 2, 3, 4, 5], (n) => n % 2), { 1: [1, 3, 5], 0: [2, 4] });
  assert.deepEqual(groupBy(['a', 'bb', 'cc'], (s) => s.length), { 1: ['a'], 2: ['bb', 'cc'] });
  assert.deepEqual(groupBy([], (x) => x), {});
  assert.equal(Object.getPrototypeOf(groupBy([1], (x) => x)), Object.prototype);
});
test('deepClone', () => {
  const d = new Date(1700000000000);
  const o = { a: 1, b: { c: [1, { d: 2 }] }, d };
  const c = deepClone(o);
  assert.deepEqual(c, o);
  assert.notEqual(c.b, o.b); assert.notEqual(c.b.c, o.b.c); assert.notEqual(c.b.c[1], o.b.c[1]);
  assert.ok(c.d instanceof Date); assert.notEqual(c.d, d); assert.equal(c.d.getTime(), d.getTime());
  assert.equal(deepClone(5), 5); assert.equal(deepClone('x'), 'x'); assert.equal(deepClone(null), null);
  const arr = [[1], [2]]; const ca = deepClone(arr); ca[0].push(9); assert.deepEqual(arr, [[1], [2]]);
});
test('parseDuration', () => {
  assert.equal(parseDuration('1h 30m'), 5400000);
  assert.equal(parseDuration('1.5s'), 1500);
  assert.equal(parseDuration('250ms'), 250);
  assert.equal(parseDuration('2d'), 172800000);
  assert.equal(parseDuration('1m 1s 1ms'), 61001);
  assert.equal(parseDuration('0.5h'), 1800000);
});
test('parseDuration invalid', () => { for (const bad of ['', '5x', 'abc', '1h x', '10']) assert.throws(() => parseDuration(bad), TypeError, bad); });
