import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../src/shop/index.js';
test('exports', () => { for (const n of ['toCents', 'fromCents', 'formatMoney', 'addMoney', 'splitMoney', 'createCart', 'addItem', 'removeItem', 'cartSubtotal', 'cartCount', 'volumeDiscount', 'lineTotal', 'applyCoupon', 'taxRate', 'computeTax', 'createInventory', 'available', 'reserve', 'release', 'commit', 'shippingCost', 'createOrder', 'transition', 'renderInvoice', 'summarize', 'checkout']) assert.equal(typeof S[n], 'function', n); });
