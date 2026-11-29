import { reserve } from './inventory.js';
import { createOrder } from './orders.js';
import { applyCoupon, lineTotal } from './pricing.js';
import { shippingCost } from './shipping.js';
import { computeTax } from './tax.js';

const grams = (weights, sku) => (Object.hasOwn(weights, sku) ? weights[sku] : 0);

export function checkout(cart, inventory, { region, weights = {}, coupon = null, id = 'ORD-1' } = {}) {
  const goods = cart.items.reduce((sum, item) => sum + lineTotal(item.price, item.qty), 0);
  const discount = coupon ? applyCoupon(goods, coupon) : 0;
  const taxable = goods - discount;
  const tax = computeTax(taxable, region);
  const weight = cart.items.reduce((sum, item) => sum + grams(weights, item.sku) * item.qty, 0);
  const shipping = shippingCost(weight, taxable);
  const total = taxable + tax + shipping;
  const reserved = cart.items.reduce((inv, item) => reserve(inv, item.sku, item.qty), inventory);

  return {
    order: createOrder(id, cart.items, total),
    inventory: reserved,
    breakdown: { goods, discount, tax, shipping, total },
  };
}
