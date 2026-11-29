import { total } from './cart.js';

const formatCurrency = (n) => '$' + (Math.sign(Number(n)) * Number(Math.round(Math.abs(Number(n)) + 'e2') + 'e-2')).toFixed(2);

export function invoiceText(inv) {
  const lines = inv.items.map((i) => `${i.name}: ${formatCurrency(i.price * i.qty)}`);
  lines.push(`TOTAL: ${formatCurrency(total(inv.items, inv.discountPct))}`);
  return lines.join('\n');
}
