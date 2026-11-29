import test from 'node:test';
import assert from 'node:assert/strict';
import * as I from '../src/shop/inventory.js';
test('create and available', () => { const s = { A: 5 }; const inv = I.createInventory(s); s.A = 99; assert.equal(I.available(inv, 'A'), 5); assert.equal(I.available(inv, 'Z'), 0); });
test('reserve', () => { const inv = I.createInventory({ A: 5 }); const r = I.reserve(inv, 'A', 3); assert.equal(I.available(r, 'A'), 2); assert.equal(I.available(inv, 'A'), 5); assert.throws(() => I.reserve(r, 'A', 3), Error); assert.throws(() => I.reserve(inv, 'Z', 1), Error); assert.equal(I.available(I.reserve(r, 'A', 2), 'A'), 0); });
test('release', () => { const r = I.reserve(I.createInventory({ A: 5 }), 'A', 3); assert.equal(I.available(I.release(r, 'A', 2), 'A'), 4); assert.equal(I.available(I.release(r, 'A', 10), 'A'), 5); });
test('commit', () => { const r = I.reserve(I.createInventory({ A: 5 }), 'A', 3); const c = I.commit(r, 'A', 2); assert.equal(c.stock.A, 3); assert.equal(c.reserved.A, 1); assert.equal(I.available(c, 'A'), 2); assert.equal(r.stock.A, 5); assert.throws(() => I.commit(r, 'A', 4), Error); });
