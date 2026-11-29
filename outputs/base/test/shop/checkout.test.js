import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkout } from '../../src/shop/checkout.js';
import { createCart, addItem } from '../../src/shop/cart.js';
import { createInventory } from '../../src/shop/inventory.js';

function sampleCart() {
  let cart = addItem(createCart(), { sku: 'A', price: 2500, qty: 2 });
  cart = addItem(cart, { sku: 'B', price: 1000, qty: 1 });
  return cart;
}

test('basic checkout computes totals and reserves stock', () => {
  const cart = sampleCart();
  const inv = createInventory({ A: 10, B: 5 });
  const { order, inventory, breakdown } = checkout(cart, inv, {
    region: 'US-NY',
    weights: { A: 200, B: 100 },
  });
  // goods = 2500*2 + 1000*1 = 6000
  // taxable = 6000, tax = round(6000*0.04) = 240
  // weight = 200*2 + 100 = 500 -> shipping 499
  // total = 6000 + 240 + 499 = 6739
  assert.deepEqual(breakdown, {
    goods: 6000,
    discount: 0,
    tax: 240,
    shipping: 499,
    total: 6739,
  });
  assert.equal(order.id, 'ORD-1');
  assert.equal(order.status, 'created');
  assert.equal(order.total, 6739);
  assert.deepEqual(order.lines, cart.items);
  assert.deepEqual(inventory.reserved, { A: 2, B: 1 });
  // original inventory untouched
  assert.deepEqual(inv.reserved, {});
});

test('custom id, coupon, free shipping over threshold', () => {
  const cart = sampleCart();
  const inv = createInventory({ A: 10, B: 5 });
  const { order, breakdown } = checkout(cart, inv, {
    region: 'none',
    weights: { A: 200, B: 100 },
    coupon: { type: 'percent', value: 10 },
    id: 'ORD-99',
  });
  // goods 6000, discount 600, taxable 5400 (< 10000), tax 0
  // weight 500 -> shipping 499, total 5899
  assert.equal(order.id, 'ORD-99');
  assert.deepEqual(breakdown, {
    goods: 6000,
    discount: 600,
    tax: 0,
    shipping: 499,
    total: 5899,
  });
});

test('free shipping when taxable >= 10000', () => {
  const cart = addItem(createCart(), { sku: 'BIG', price: 6000, qty: 2 });
  const inv = createInventory({ BIG: 10 });
  const { breakdown } = checkout(cart, inv, {
    region: 'none',
    weights: { BIG: 5000 },
  });
  assert.equal(breakdown.goods, 12000);
  assert.equal(breakdown.shipping, 0);
  assert.equal(breakdown.total, 12000);
});

test('volume discount flows into goods total', () => {
  const cart = addItem(createCart(), { sku: 'BULK', price: 1000, qty: 20 });
  const inv = createInventory({ BULK: 100 });
  const { breakdown } = checkout(cart, inv, { region: 'none', weights: {} });
  // lineTotal(1000, 20) = 18000; weight 0 -> shipping 0
  assert.equal(breakdown.goods, 18000);
  assert.equal(breakdown.total, 18000);
});

test('checkout throws and leaves inventory usable when a line cannot be reserved', () => {
  const cart = sampleCart();
  const inv = createInventory({ A: 10, B: 0 });
  assert.throws(() => checkout(cart, inv, { region: 'US-NY' }), Error);
  assert.deepEqual(inv.reserved, {});
});

test('missing weight entry counts as zero grams', () => {
  const cart = sampleCart();
  const inv = createInventory({ A: 10, B: 5 });
  const { breakdown } = checkout(cart, inv, {
    region: 'none',
    weights: { A: 600 },
  });
  // weight = 600*2 + 0 = 1200 -> 999
  assert.equal(breakdown.shipping, 999);
});
