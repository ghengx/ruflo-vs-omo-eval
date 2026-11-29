import { lineTotal, applyCoupon } from './pricing.js';
import { computeTax } from './tax.js';
import { shippingCost } from './shipping.js';
import { reserve } from './inventory.js';
import { createOrder } from './orders.js';

export function checkout(cart, inventory, opts = {}) {
  const { region, weights = {}, coupon, id = 'ORD-1' } = opts;

  const goods = cart.items.reduce(
    (acc, i) => acc + lineTotal(i.price, i.qty),
    0,
  );
  const discount = coupon ? applyCoupon(goods, coupon) : 0;
  const taxable = goods - discount;
  const tax = computeTax(taxable, region);
  const weight = cart.items.reduce(
    (acc, i) => acc + (weights[i.sku] || 0) * i.qty,
    0,
  );
  const shipping = shippingCost(weight, taxable);
  const total = taxable + tax + shipping;

  let inv = inventory;
  for (const item of cart.items) {
    inv = reserve(inv, item.sku, item.qty);
  }

  const order = createOrder(id, cart.items, total);
  return { order, inventory: inv, breakdown: { goods, discount, tax, shipping, total } };
}
