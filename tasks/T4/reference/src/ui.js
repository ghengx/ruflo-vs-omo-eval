import { total } from './cart.js';
const usd = (n) => '$' + Number(n).toFixed(2);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
export function renderCart(items, discountPct = 0) {
  if (!items.length) return '<p class="empty">Your cart is empty</p>';
  const sum = items.reduce((a, i) => a + i.price * i.qty, 0);
  let h = '<table id="cart" class="cart">';
  h += '<tr class="head"><th>Item</th><th>Qty</th><th>Price</th><th>Subtotal</th></tr>';
  for (const i of items) h += `<tr class="line"><td class="name">${esc(i.name)}</td><td class="qty">${i.qty}</td><td class="price">${usd(i.price)}</td><td class="subtotal">${usd(i.price * i.qty)}</td></tr>`;
  if (discountPct > 0) h += `<tr class="discount"><td colspan="3">Discount (${discountPct}%)</td><td>-${usd(sum * discountPct / 100)}</td></tr>`;
  h += `<tr class="total"><td colspan="3">Total</td><td>${usd(total(items, discountPct))}</td></tr>`;
  return h + '</table>';
}
