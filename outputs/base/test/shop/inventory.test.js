import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createInventory,
  available,
  reserve,
  release,
  commit,
} from '../../src/shop/inventory.js';

test('createInventory copies stock and starts with no reservations', () => {
  const stock = { A: 10, B: 3 };
  const inv = createInventory(stock);
  assert.deepEqual(inv, { stock: { A: 10, B: 3 }, reserved: {} });
  stock.A = 99;
  assert.equal(inv.stock.A, 10);
});

test('available subtracts reserved, 0 for unknown sku', () => {
  let inv = createInventory({ A: 10 });
  assert.equal(available(inv, 'A'), 10);
  assert.equal(available(inv, 'ZZZ'), 0);
  inv = reserve(inv, 'A', 4);
  assert.equal(available(inv, 'A'), 6);
});

test('reserve adds reservations without mutating', () => {
  const inv = createInventory({ A: 10 });
  const next = reserve(inv, 'A', 3);
  assert.deepEqual(next.reserved, { A: 3 });
  assert.deepEqual(inv.reserved, {});
  const again = reserve(next, 'A', 2);
  assert.deepEqual(again.reserved, { A: 5 });
  assert.deepEqual(next.reserved, { A: 3 });
});

test('reserve throws when qty exceeds available', () => {
  const inv = createInventory({ A: 2 });
  assert.throws(() => reserve(inv, 'A', 3), Error);
  assert.throws(() => reserve(inv, 'B', 1), Error);
});

test('release reduces reservations, floored at 0', () => {
  let inv = createInventory({ A: 10 });
  inv = reserve(inv, 'A', 5);
  const released = release(inv, 'A', 2);
  assert.deepEqual(released.reserved, { A: 3 });
  assert.deepEqual(inv.reserved, { A: 5 });
  assert.deepEqual(release(inv, 'A', 99).reserved, { A: 0 });
});

test('commit reduces stock and reserved', () => {
  let inv = createInventory({ A: 10 });
  inv = reserve(inv, 'A', 4);
  const next = commit(inv, 'A', 4);
  assert.deepEqual(next.stock, { A: 6 });
  assert.deepEqual(next.reserved, { A: 0 });
  assert.equal(available(next, 'A'), 6);
  // original untouched
  assert.deepEqual(inv.stock, { A: 10 });
  assert.deepEqual(inv.reserved, { A: 4 });
});

test('commit throws when qty exceeds reserved', () => {
  let inv = createInventory({ A: 10 });
  inv = reserve(inv, 'A', 3);
  assert.throws(() => commit(inv, 'A', 4), Error);
  assert.throws(() => commit(inv, 'B', 1), Error);
});
