import test from 'node:test';
import assert from 'node:assert/strict';
import { invoiceText } from '../src/invoice.js';

test('renders an invoice with a discount', () => {
  const text = invoiceText({ items: [{ name: 'Book', price: 20, qty: 2 }], discountPct: 25 });
  assert.equal(text, 'Book: $40.00\nTOTAL: $30.00');
});
