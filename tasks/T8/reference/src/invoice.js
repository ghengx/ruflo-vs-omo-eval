import { total } from './cart.js';

const formatCurrency = (n) => '$' + Number(n).toFixed(2);

export function invoiceText(inv) {
  const lines = inv.items.map((i) => `${i.name}: ${formatCurrency(i.price * i.qty)}`);
  lines.push(`TOTAL: ${formatCurrency(total(inv.items, inv.discountPct))}`);
  return lines.join('\n');
}

import { pointsFor, tier } from './loyalty.js';
export function invoiceTextWithPoints(inv) {
  const n = pointsFor(inv.items, inv.discountPct);
  return `${invoiceText(inv)}\nPOINTS: ${n} (${tier(n)})`;
}
