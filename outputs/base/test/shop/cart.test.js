import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createCart,
  addItem,
  removeItem,
  cartSubtotal,
  cartCount,
} from '../../src/shop/cart.js';

test('createCart starts empty', () => {
  assert.deepEqual(createCart(), { items: [] });
});

test('addItem appends a new line', () => {
  const cart = addItem(createCart(), { sku: 'A', price: 1000, qty: 2 });
  assert.deepEqual(cart.items, [{ sku: 'A', price: 1000, qty: 2 }]);
});

test('addItem merges quantities for the same sku', () => {
  let cart = addItem(createCart(), { sku: 'A', price: 1000, qty: 2 });
  cart = addItem(cart, { sku: 'A', price: 1000, qty: 3 });
  assert.deepEqual(cart.items, [{ sku: 'A', price: 1000, qty: 5 }]);
});

test('addItem does not mutate the original cart', () => {
  const cart = createCart();
  const next = addItem(cart, { sku: 'A', price: 100, qty: 1 });
  assert.notEqual(cart, next);
  assert.deepEqual(cart.items, []);
  const merged = addItem(next, { sku: 'A', price: 100, qty: 1 });
  assert.deepEqual(next.items, [{ sku: 'A', price: 100, qty: 1 }]);
  assert.deepEqual(merged.items, [{ sku: 'A', price: 100, qty: 2 }]);
});

test('addItem rejects non-positive-integer qty', () => {
  const cart = createCart();
  assert.throws(() => addItem(cart, { sku: 'A', price: 100, qty: 0 }), RangeError);
  assert.throws(() => addItem(cart, { sku: 'A', price: 100, qty: -1 }), RangeError);
  assert.throws(() => addItem(cart, { sku: 'A', price: 100, qty: 1.5 }), RangeError);
  assert.throws(() => addItem(cart, { sku: 'A', price: 100, qty: NaN }), RangeError);
});

test('removeItem removes a whole line when qty omitted', () => {
  let cart = addItem(createCart(), { sku: 'A', price: 100, qty: 5 });
  cart = addItem(cart, { sku: 'B', price: 200, qty: 1 });
  const next = removeItem(cart, 'A');
  assert.deepEqual(next.items, [{ sku: 'B', price: 200, qty: 1 }]);
});

test('removeItem with qty decrements and drops empty lines', () => {
  let cart = addItem(createCart(), { sku: 'A', price: 100, qty: 5 });
  const less = removeItem(cart, 'A', 2);
  assert.deepEqual(less.items, [{ sku: 'A', price: 100, qty: 3 }]);
  const exact = removeItem(cart, 'A', 5);
  assert.deepEqual(exact.items, []);
  const over = removeItem(cart, 'A', 9);
  assert.deepEqual(over.items, []);
});

test('removeItem does not mutate', () => {
  const cart = addItem(createCart(), { sku: 'A', price: 100, qty: 5 });
  removeItem(cart, 'A');
  assert.deepEqual(cart.items, [{ sku: 'A', price: 100, qty: 5 }]);
});

test('cartSubtotal and cartCount', () => {
  let cart = addItem(createCart(), { sku: 'A', price: 1050, qty: 2 });
  cart = addItem(cart, { sku: 'B', price: 999, qty: 3 });
  assert.equal(cartSubtotal(cart), 1050 * 2 + 999 * 3);
  assert.equal(cartCount(cart), 5);
  assert.equal(cartSubtotal(createCart()), 0);
  assert.equal(cartCount(createCart()), 0);
});
