import test from "node:test";
import assert from "node:assert/strict";
import {
  createCart,
  addItem,
  removeItem,
  cartSubtotal,
  cartCount,
} from "../../src/shop/cart.js";

test("createCart returns an empty cart", () => {
  const cart = createCart();
  assert.deepEqual(cart, { items: [] });
});

test("addItem adds a new line to an empty cart", () => {
  const cart = createCart();
  const next = addItem(cart, { sku: "A", price: 1500, qty: 2 });
  assert.deepEqual(next.items, [{ sku: "A", price: 1500, qty: 2 }]);
});

test("addItem does not mutate the input cart", () => {
  const cart = createCart();
  addItem(cart, { sku: "A", price: 1500, qty: 2 });
  assert.deepEqual(cart, { items: [] });
});

test("addItem merges duplicate sku into existing qty with a new item object", () => {
  let cart = createCart();
  cart = addItem(cart, { sku: "A", price: 1000, qty: 2 });
  const originalItem = cart.items[0];
  const next = addItem(cart, { sku: "A", price: 1000, qty: 3 });

  assert.equal(next.items.length, 1);
  assert.deepEqual(next.items[0], { sku: "A", price: 1000, qty: 5 });
  // new item object, original untouched
  assert.notEqual(next.items[0], originalItem);
  assert.equal(originalItem.qty, 2);
  // input cart untouched
  assert.equal(cart.items[0].qty, 2);
  assert.notEqual(next.items, cart.items);
});

test("addItem keeps other lines' item objects but replaces the array", () => {
  let cart = createCart();
  cart = addItem(cart, { sku: "A", price: 1000, qty: 1 });
  cart = addItem(cart, { sku: "B", price: 500, qty: 4 });
  const bItem = cart.items[1];
  const next = addItem(cart, { sku: "A", price: 1000, qty: 1 });
  assert.equal(next.items[1], bItem, "untouched line keeps its object");
  assert.notEqual(next.items, cart.items);
  assert.deepEqual(next.items[0], { sku: "A", price: 1000, qty: 2 });
});

test("addItem rejects non-positive-integer qty with RangeError", () => {
  const cart = createCart();
  for (const qty of [0, -1, 1.5, NaN, "2", null, undefined]) {
    assert.throws(
      () => addItem(cart, { sku: "A", price: 100, qty }),
      RangeError,
      `qty=${String(qty)}`,
    );
  }
});

test("addItem rejects negative or non-integer price with RangeError", () => {
  const cart = createCart();
  for (const price of [-1, 1.5, NaN]) {
    assert.throws(
      () => addItem(cart, { sku: "A", price, qty: 1 }),
      RangeError,
      `price=${String(price)}`,
    );
  }
});

test("addItem rejects invalid sku with TypeError", () => {
  const cart = createCart();
  for (const sku of ["", null, undefined, 5]) {
    assert.throws(
      () => addItem(cart, { sku, price: 100, qty: 1 }),
      TypeError,
      `sku=${String(sku)}`,
    );
  }
});

test("removeItem without qty removes the whole line", () => {
  let cart = createCart();
  cart = addItem(cart, { sku: "A", price: 1000, qty: 2 });
  cart = addItem(cart, { sku: "B", price: 500, qty: 1 });
  const next = removeItem(cart, "A");
  assert.deepEqual(next.items, [{ sku: "B", price: 500, qty: 1 }]);
  assert.equal(cart.items.length, 2, "input untouched");
});

test("removeItem with qty decrements the line", () => {
  let cart = createCart();
  cart = addItem(cart, { sku: "A", price: 1000, qty: 5 });
  const next = removeItem(cart, "A", 2);
  assert.deepEqual(next.items, [{ sku: "A", price: 1000, qty: 3 }]);
  assert.equal(cart.items[0].qty, 5, "input untouched");
});

test("removeItem removes the line when qty reaches exactly 0", () => {
  let cart = createCart();
  cart = addItem(cart, { sku: "A", price: 1000, qty: 3 });
  const next = removeItem(cart, "A", 3);
  assert.deepEqual(next.items, []);
});

test("removeItem removes the line when qty goes below 0", () => {
  let cart = createCart();
  cart = addItem(cart, { sku: "A", price: 1000, qty: 2 });
  const next = removeItem(cart, "A", 10);
  assert.deepEqual(next.items, []);
});

test("removeItem on missing sku returns an equivalent cart", () => {
  let cart = createCart();
  cart = addItem(cart, { sku: "A", price: 1000, qty: 2 });
  const next = removeItem(cart, "ZZZ", 1);
  assert.deepEqual(next, cart);
  assert.notEqual(next, cart);
  assert.notEqual(next.items, cart.items);
});

test("removeItem rejects invalid qty with RangeError", () => {
  let cart = createCart();
  cart = addItem(cart, { sku: "A", price: 1000, qty: 2 });
  for (const qty of [0, -1, 1.5, NaN, "1"]) {
    assert.throws(
      () => removeItem(cart, "A", qty),
      RangeError,
      `qty=${String(qty)}`,
    );
  }
});

test("cartSubtotal and cartCount on empty cart", () => {
  const cart = createCart();
  assert.equal(cartSubtotal(cart), 0);
  assert.equal(cartCount(cart), 0);
});

test("cartSubtotal and cartCount sum lines", () => {
  let cart = createCart();
  cart = addItem(cart, { sku: "A", price: 1299, qty: 3 });
  cart = addItem(cart, { sku: "B", price: 5000, qty: 1 });
  assert.equal(cartSubtotal(cart), 1299 * 3 + 5000);
  assert.equal(cartCount(cart), 4);
});
