// Invoice rendering. Money values are integer cents.

import { formatMoney } from './money.js';
import { lineTotal } from './pricing.js';

export function renderInvoice(order) {
  const out = [`Invoice #${order.id}`];
  for (const line of order.lines) {
    out.push(
      `${line.qty} x ${line.sku} @ ${formatMoney(line.price)} = ${formatMoney(lineTotal(line.price, line.qty))}`
    );
  }
  out.push(`Total: ${formatMoney(order.total)}`);
  return out.join('\n');
}
