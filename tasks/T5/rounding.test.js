import test from 'node:test';
import assert from 'node:assert/strict';
import { describeLine } from '../src/cart.js';
import { receiptLine } from '../src/receipt.js';
import { salesSummary } from '../src/report.js';
import { orderEmail } from '../src/email.js';
import { invoiceText } from '../src/invoice.js';

const cases = [[1.005, '1.01'], [2.675, '2.68'], [1.255, '1.26'], [8.345, '8.35'], [0.125, '0.13'], [10.075, '10.08'], [2.5, '2.50'], [1, '1.00'], [1234.5, '1234.50']];
for (const [v, s] of cases) {
  test(`describeLine ${v}`, () => assert.equal(describeLine({ name: 'A', qty: 1, price: v }), `A x1 @ $${s}`));
  test(`receiptLine ${v}`, () => assert.equal(receiptLine('A', v), 'A'.padEnd(12) + ('$' + s).padStart(10)));
  test(`salesSummary ${v}`, () => assert.equal(salesSummary([{ amount: v }]), `Sales: $${s} across 1 orders`));
  test(`orderEmail ${v}`, () => assert.equal(orderEmail({ id: 1, customer: 'Z', total: v }).body, `Thanks Z! Your total is $${s}.`));
  test(`invoiceText ${v}`, () => assert.equal(invoiceText({ items: [{ name: 'A', price: v, qty: 1 }], discountPct: 0 }), `A: $${s}\nTOTAL: $${s}`));
}
test('negative rounds away from zero', () => {
  assert.match(describeLine({ name: 'A', qty: 1, price: -1.005 }), /1\.01$/);
  assert.match(orderEmail({ id: 1, customer: 'Z', total: -2.675 }).body, /2\.68\./);
});
