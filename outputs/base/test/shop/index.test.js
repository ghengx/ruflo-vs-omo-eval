import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as shop from '../../src/shop/index.js';

const EXPECTED = [
  'toCents',
  'fromCents',
  'formatMoney',
  'addMoney',
  'splitMoney',
  'createCart',
  'addItem',
  'removeItem',
  'cartSubtotal',
  'cartCount',
  'volumeDiscount',
  'lineTotal',
  'applyCoupon',
  'taxRate',
  'computeTax',
  'createInventory',
  'available',
  'reserve',
  'release',
  'commit',
  'shippingCost',
  'createOrder',
  'transition',
  'renderInvoice',
  'summarize',
  'checkout',
];

test('index re-exports every function', () => {
  for (const name of EXPECTED) {
    assert.equal(typeof shop[name], 'function', `missing export: ${name}`);
  }
});

test('re-exported functions work', () => {
  assert.equal(shop.formatMoney(shop.toCents(12.34)), '$12.34');
  const cart = shop.addItem(shop.createCart(), { sku: 'A', price: 1000, qty: 2 });
  assert.equal(shop.cartSubtotal(cart), 2000);
});
