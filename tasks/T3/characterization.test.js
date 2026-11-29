import test from 'node:test';
import assert from 'node:assert/strict';
import { describeLine } from '../src/cart.js';
import { invoiceText } from '../src/invoice.js';
import { receiptLine } from '../src/receipt.js';
import { salesSummary } from '../src/report.js';
import { orderEmail } from '../src/email.js';
import { formatMoney } from '../src/format.js';

test('formatMoney matches the old behaviour', () => {
  assert.equal(formatMoney(1234.5), '$1234.50');
  assert.equal(formatMoney(0), '$0.00');
  assert.equal(formatMoney(-5), '$-5.00');
  assert.equal(formatMoney('7'), '$7.00');
  assert.equal(formatMoney(2.675), '$2.67');
});

test('cart describeLine', () => {
  assert.equal(describeLine({ name: 'Pen', qty: 2, price: 0.1 + 0.2 }), 'Pen x2 @ $0.30');
});

test('invoice text', () => {
  const text = invoiceText({
    items: [{ name: 'A', price: 19.99, qty: 3 }, { name: 'B', price: 0.5, qty: 1 }],
    discountPct: 15,
  });
  assert.equal(text, 'A: $59.97\nB: $0.50\nTOTAL: $51.40');
});

test('receipt line alignment', () => {
  assert.equal(receiptLine('Coffee', 1234.5), 'Coffee        $1234.50');
});

test('report summary', () => {
  assert.equal(salesSummary([{ amount: 1.005 }, { amount: 2 }]), 'Sales: $3.00 across 2 orders');
  assert.equal(salesSummary([]), 'Sales: $0.00 across 0 orders');
});

test('order email', () => {
  assert.deepEqual(orderEmail({ id: 42, customer: 'Ali', total: 99.999 }), {
    subject: 'Order 42 confirmed',
    body: 'Thanks Ali! Your total is $100.00.',
  });
});
