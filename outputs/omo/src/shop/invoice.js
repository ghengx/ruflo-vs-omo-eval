import { formatMoney } from './money.js';
import { lineTotal } from './pricing.js';

export function renderInvoice(order) {
  const lines = order.lines.map(
    ({ sku, qty, price }) =>
      `${qty} x ${sku} @ ${formatMoney(price)} = ${formatMoney(lineTotal(price, qty))}`,
  );
  return [`Invoice #${order.id}`, ...lines, `Total: ${formatMoney(order.total)}`].join('\n');
}
