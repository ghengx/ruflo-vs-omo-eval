import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderInvoice } from '../../src/shop/invoice.js';

test('renders a full invoice', () => {
  const order = {
    id: 'ORD-42',
    lines: [
      { sku: 'WIDGET', qty: 2, price: 1234 },
      { sku: 'GADGET', qty: 20, price: 1000 },
    ],
    total: 19048,
  };
  const text = renderInvoice(order);
  assert.equal(
    text,
    [
      'Invoice #ORD-42',
      '2 x WIDGET @ $12.34 = $24.68',
      '20 x GADGET @ $10.00 = $180.00',
      'Total: $190.48',
    ].join('\n'),
  );
});

test('no trailing newline, header and footer present for empty lines', () => {
  const text = renderInvoice({ id: 'X-1', lines: [], total: 0 });
  assert.equal(text, 'Invoice #X-1\nTotal: $0.00');
  assert.ok(!text.endsWith('\n'));
});

test('line total reflects volume discount', () => {
  // 50 units at 1000: 50000 - 15% = 42500 -> $425.00
  const text = renderInvoice({
    id: 'V',
    lines: [{ sku: 'BULK', qty: 50, price: 1000 }],
    total: 42500,
  });
  assert.match(text, /50 x BULK @ \$10\.00 = \$425\.00/);
});
