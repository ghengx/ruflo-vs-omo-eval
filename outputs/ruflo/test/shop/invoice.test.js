import test from 'node:test';
import assert from 'node:assert/strict';
import { renderInvoice } from '../../src/shop/invoice.js';

test('renderInvoice: single line, no discount', () => {
  const order = {
    id: 'A1',
    lines: [{ sku: 'WIDGET', qty: 2, price: 1000 }],
    total: 2000,
  };
  assert.equal(
    renderInvoice(order),
    [
      'Invoice #A1',
      '2 x WIDGET @ $10.00 = $20.00',
      'Total: $20.00',
    ].join('\n')
  );
});

test('renderInvoice: multiple lines with volume discount', () => {
  const order = {
    id: '42',
    lines: [
      { sku: 'AAA', qty: 10, price: 1000 }, // lineTotal 9500
      { sku: 'BBB', qty: 1, price: 99 },
    ],
    total: 9599,
  };
  assert.equal(
    renderInvoice(order),
    [
      'Invoice #42',
      '10 x AAA @ $10.00 = $95.00',
      '1 x BBB @ $0.99 = $0.99',
      'Total: $95.99',
    ].join('\n')
  );
});

test('renderInvoice: formats thousands separators via formatMoney', () => {
  const order = {
    id: 'BIG',
    lines: [{ sku: 'SERVER', qty: 1, price: 123456789 }],
    total: 123456789,
  };
  assert.equal(
    renderInvoice(order),
    [
      'Invoice #BIG',
      '1 x SERVER @ $1,234,567.89 = $1,234,567.89',
      'Total: $1,234,567.89',
    ].join('\n')
  );
});

test('renderInvoice: no trailing newline', () => {
  const order = {
    id: 'X',
    lines: [{ sku: 'S', qty: 1, price: 100 }],
    total: 100,
  };
  const out = renderInvoice(order);
  assert.ok(!out.endsWith('\n'));
  assert.equal(out.split('\n').length, 3);
});

test('renderInvoice: order with no lines has header and total only', () => {
  const order = { id: 'EMPTY', lines: [], total: 0 };
  assert.equal(renderInvoice(order), 'Invoice #EMPTY\nTotal: $0.00');
});
