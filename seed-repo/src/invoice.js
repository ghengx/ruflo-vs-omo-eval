import { total } from './cart.js';

const formatCurrency = (n) => '$' + Number(n).toFixed(2);

export function invoiceText(inv) {
  const lines = inv.items.map((i) => `${i.name}: ${formatCurrency(i.price * i.qty)}`);
  lines.push(`TOTAL: ${formatCurrency(total(inv.items, inv.discountPct))}`);
  return lines.join('\n');
}
