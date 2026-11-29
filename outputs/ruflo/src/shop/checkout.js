// Checkout — turns a cart + inventory into an order with a cost breakdown.

import { lineTotal, applyCoupon } from "./pricing.js";
import { computeTax } from "./tax.js";
import { shippingCost } from "./shipping.js";
import { createOrder } from "./orders.js";
import { reserve } from "./inventory.js";

export function checkout(cart, inventory, opts = {}) {
  const { region, weights = {}, coupon, id = "ORD-1" } = opts;

  let goods = 0;
  for (const item of cart.items) {
    goods += lineTotal(item.price, item.qty);
  }

  const discount = coupon ? applyCoupon(goods, coupon) : 0;
  const taxable = goods - discount;
  const tax = computeTax(taxable, region);

  let weight = 0;
  for (const item of cart.items) {
    weight += (weights[item.sku] ?? 0) * item.qty;
  }
  const shipping = shippingCost(weight, taxable);

  const total = taxable + tax + shipping;

  let inv = inventory;
  for (const item of cart.items) {
    inv = reserve(inv, item.sku, item.qty);
  }

  const order = createOrder(id, cart.items, total);

  return { order, inventory: inv, breakdown: { goods, discount, tax, shipping, total } };
}
