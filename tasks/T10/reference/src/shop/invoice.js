import { formatMoney } from './money.js';
import { lineTotal } from './pricing.js';
export function renderInvoice(order) {
  return [`Invoice #${order.id}`, ...order.lines.map((l) => `${l.qty} x ${l.sku} @ ${formatMoney(l.price)} = ${formatMoney(lineTotal(l.price, l.qty))}`), `Total: ${formatMoney(order.total)}`].join('\n');
}
