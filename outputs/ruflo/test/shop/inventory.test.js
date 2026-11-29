import test from "node:test";
import assert from "node:assert/strict";
import {
  createInventory,
  available,
  reserve,
  release,
  commit,
} from "../../src/shop/inventory.js";

test("createInventory copies stock and starts with no reservations", () => {
  const stock = { A: 10, B: 3 };
  const inv = createInventory(stock);
  assert.deepEqual(inv, { stock: { A: 10, B: 3 }, reserved: {} });
  assert.notEqual(inv.stock, stock);
  stock.A = 99;
  assert.equal(inv.stock.A, 10, "copy is independent of source");
});

test("available = stock - reserved; 0 for unknown sku", () => {
  let inv = createInventory({ A: 10 });
  assert.equal(available(inv, "A"), 10);
  assert.equal(available(inv, "UNKNOWN"), 0);
  inv = reserve(inv, "A", 4);
  assert.equal(available(inv, "A"), 6);
});

test("reserve increases reserved and does not mutate input", () => {
  const inv = createInventory({ A: 10 });
  const next = reserve(inv, "A", 3);
  assert.deepEqual(next.reserved, { A: 3 });
  assert.deepEqual(next.stock, { A: 10 });
  assert.deepEqual(inv.reserved, {}, "input untouched");
  assert.notEqual(next, inv);
  assert.notEqual(next.stock, inv.stock);
  assert.notEqual(next.reserved, inv.reserved);
});

test("reserve accumulates over multiple calls", () => {
  let inv = createInventory({ A: 10 });
  inv = reserve(inv, "A", 3);
  inv = reserve(inv, "A", 4);
  assert.deepEqual(inv.reserved, { A: 7 });
  assert.equal(available(inv, "A"), 3);
});

test("reserve can take all available stock", () => {
  const inv = createInventory({ A: 5 });
  const next = reserve(inv, "A", 5);
  assert.equal(available(next, "A"), 0);
});

test("reserve throws Error when qty exceeds available", () => {
  let inv = createInventory({ A: 5 });
  assert.throws(() => reserve(inv, "A", 6), Error);
  inv = reserve(inv, "A", 5);
  assert.throws(() => reserve(inv, "A", 1), /only 0 available/);
});

test("reserve throws Error for unknown sku", () => {
  const inv = createInventory({ A: 5 });
  assert.throws(() => reserve(inv, "MISSING", 1), Error);
});

test("reserve rejects invalid qty with RangeError", () => {
  const inv = createInventory({ A: 5 });
  for (const qty of [0, -1, 1.5, NaN, "1"]) {
    assert.throws(() => reserve(inv, "A", qty), RangeError, `qty=${String(qty)}`);
  }
});

test("release reduces reserved without touching stock", () => {
  let inv = createInventory({ A: 10 });
  inv = reserve(inv, "A", 4);
  const next = release(inv, "A", 2);
  assert.deepEqual(next.reserved, { A: 2 });
  assert.deepEqual(next.stock, { A: 10 });
  assert.deepEqual(inv.reserved, { A: 4 }, "input untouched");
});

test("release never goes below 0 (over-release clamps to 0)", () => {
  let inv = createInventory({ A: 10 });
  inv = reserve(inv, "A", 3);
  const next = release(inv, "A", 100);
  assert.equal(available(next, "A"), 10);
  assert.equal(next.reserved.A ?? 0, 0);
});

test("release on unknown or unreserved sku is a no-op", () => {
  const inv = createInventory({ A: 10 });
  const next = release(inv, "A", 2);
  assert.deepEqual(next.stock, { A: 10 });
  assert.equal(next.reserved.A ?? 0, 0);
  const other = release(inv, "MISSING", 2);
  assert.deepEqual(other, inv);
  assert.notEqual(other, inv);
});

test("release rejects invalid qty with RangeError", () => {
  const inv = createInventory({ A: 5 });
  for (const qty of [0, -1, 1.5, NaN, "1"]) {
    assert.throws(() => release(inv, "A", qty), RangeError, `qty=${String(qty)}`);
  }
});

test("commit reduces stock and reserved together", () => {
  let inv = createInventory({ A: 10, B: 2 });
  inv = reserve(inv, "A", 4);
  const next = commit(inv, "A", 4);
  assert.deepEqual(next.stock, { A: 6, B: 2 });
  assert.deepEqual(next.reserved, {});
  assert.deepEqual(inv.stock, { A: 10, B: 2 }, "input untouched");
  assert.equal(available(next, "A"), 6);
});

test("commit partial leaves remaining reservation", () => {
  let inv = createInventory({ A: 10 });
  inv = reserve(inv, "A", 5);
  const next = commit(inv, "A", 2);
  assert.equal(next.stock.A, 8);
  assert.equal(next.reserved.A, 3);
  assert.equal(available(next, "A"), 5);
});

test("commit throws Error when qty exceeds reserved", () => {
  let inv = createInventory({ A: 10 });
  assert.throws(() => commit(inv, "A", 1), Error);
  inv = reserve(inv, "A", 2);
  assert.throws(() => commit(inv, "A", 3), /only 2 reserved/);
  assert.throws(() => commit(inv, "MISSING", 1), Error);
});

test("commit rejects invalid qty with RangeError", () => {
  const inv = createInventory({ A: 5 });
  for (const qty of [0, -1, 1.5, NaN, "1"]) {
    assert.throws(() => commit(inv, "A", qty), RangeError, `qty=${String(qty)}`);
  }
});
