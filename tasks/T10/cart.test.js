import test from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../src/shop/cart.js';
test('add and merge', () => { const c0 = C.createCart(); const c1 = C.addItem(c0, { sku: 'A', price: 100, qty: 2 }); const c2 = C.addItem(c1, { sku: 'A', price: 100, qty: 3 }); assert.deepEqual(c0, { items: [] }); assert.equal(c1.items[0].qty, 2); assert.deepEqual(c2.items, [{ sku: 'A', price: 100, qty: 5 }]); });
test('invalid qty', () => { for (const q of [0, -1, 1.5, undefined]) assert.throws(() => C.addItem(C.createCart(), { sku: 'A', price: 1, qty: q }), RangeError); });
test('remove', () => { let c = C.addItem(C.addItem(C.createCart(), { sku: 'A', price: 100, qty: 5 }), { sku: 'B', price: 50, qty: 1 }); const r1 = C.removeItem(c, 'A', 2); assert.equal(r1.items[0].qty, 3); assert.equal(c.items[0].qty, 5); assert.deepEqual(C.removeItem(c, 'A', 5).items.map((i) => i.sku), ['B']); assert.deepEqual(C.removeItem(c, 'A', 9).items.map((i) => i.sku), ['B']); assert.deepEqual(C.removeItem(c, 'A').items.map((i) => i.sku), ['B']); assert.equal(C.removeItem(c, 'Z').items.length, 2); });
test('totals', () => { const c = C.addItem(C.addItem(C.createCart(), { sku: 'A', price: 100, qty: 5 }), { sku: 'B', price: 50, qty: 2 }); assert.equal(C.cartSubtotal(c), 600); assert.equal(C.cartCount(c), 7); assert.equal(C.cartSubtotal(C.createCart()), 0); });
