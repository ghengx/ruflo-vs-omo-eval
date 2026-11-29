import test from 'node:test';
import assert from 'node:assert/strict';
import { renderInvoice } from '../src/shop/invoice.js';
test('render', () => { const out = renderInvoice({ id: 'ORD-7', lines: [{ sku: 'A', qty: 10, price: 1000 }, { sku: 'B', qty: 2, price: 250 }], total: 123456 }); assert.equal(out, 'Invoice #ORD-7\n10 x A @ $10.00 = $95.00\n2 x B @ $2.50 = $5.00\nTotal: $1,234.56'); });
test('empty', () => { assert.equal(renderInvoice({ id: 1, lines: [], total: 0 }), 'Invoice #1\nTotal: $0.00'); });
