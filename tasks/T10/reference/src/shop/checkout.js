import { lineTotal, applyCoupon } from './pricing.js';
import { computeTax } from './tax.js';
import { shippingCost } from './shipping.js';
import { reserve } from './inventory.js';
import { createOrder } from './orders.js';
export function checkout(cart, inventory, opts = {}) {
  const { region, weights = {}, coupon, id = 'ORD-1' } = opts;
  const goods = cart.items.reduce((s, i) => s + lineTotal(i.price, i.qty), 0);
  const discount = coupon ? applyCoupon(goods, coupon) : 0;
  const taxable = goods - discount;
  const tax = computeTax(taxable, region);
  const weight = cart.items.reduce((s, i) => s + (weights[i.sku] || 0) * i.qty, 0);
  const shipping = shippingCost(weight, taxable);
  const total = taxable + tax + shipping;
  let inv = inventory;
  for (const i of cart.items) inv = reserve(inv, i.sku, i.qty);
  return { order: createOrder(id, cart.items, total), inventory: inv, breakdown: { goods, discount, tax, shipping, total } };
}
