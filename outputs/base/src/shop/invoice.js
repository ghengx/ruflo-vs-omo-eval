import { formatMoney } from './money.js';
import { lineTotal } from './pricing.js';

export function renderInvoice(order) {
  const lines = [`Invoice #${order.id}`];
  for (const line of order.lines) {
    lines.push(
      `${line.qty} x ${line.sku} @ ${formatMoney(line.price)} = ${formatMoney(lineTotal(line.price, line.qty))}`,
    );
  }
  lines.push(`Total: ${formatMoney(order.total)}`);
  return lines.join('\n');
}
