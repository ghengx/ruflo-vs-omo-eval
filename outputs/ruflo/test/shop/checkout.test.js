import test from "node:test";
import assert from "node:assert/strict";
import { createCart, addItem } from "../../src/shop/cart.js";
import { createInventory, available } from "../../src/shop/inventory.js";
import { checkout } from "../../src/shop/checkout.js";

function sampleCart() {
  let cart = createCart();
  cart = addItem(cart, { sku: "A", price: 1000, qty: 2 });
  cart = addItem(cart, { sku: "B", price: 500, qty: 1 });
  return cart;
}

test("checkout computes breakdown and reserves inventory", () => {
  const cart = sampleCart();
  const inv = createInventory({ A: 10, B: 5 });
  const result = checkout(cart, inv, {
    region: "US-CA",
    weights: { A: 100 },
    coupon: null,
  });

  // goods: lineTotal(1000,2)=2000 + lineTotal(500,1)=500 → 2500
  // tax US-CA: round(2500 * 0.0725) = 181
  // weight: 100*2 + missing B → 200 g → shipping 499
  assert.deepEqual(result.breakdown, {
    goods: 2500,
    discount: 0,
    tax: 181,
    shipping: 499,
    total: 2500 + 181 + 499,
  });
  assert.deepEqual(result.inventory.reserved, { A: 2, B: 1 });
  assert.deepEqual(result.inventory.stock, { A: 10, B: 5 });
  assert.deepEqual(inv.reserved, {}, "input inventory untouched");
});

test("checkout builds the order with default id ORD-1", () => {
  const cart = sampleCart();
  const inv = createInventory({ A: 10, B: 5 });
  const { order } = checkout(cart, inv, { region: "none", weights: {} });
  assert.equal(order.id, "ORD-1");
  assert.equal(order.status, "created");
  assert.deepEqual(order.history, ["created"]);
  assert.deepEqual(order.lines, cart.items);
  // region none → tax 0; weight 0 → shipping 0
  assert.equal(order.total, 2500);
});

test("checkout uses explicit id when provided", () => {
  const cart = sampleCart();
  const inv = createInventory({ A: 10, B: 5 });
  const { order } = checkout(cart, inv, {
    region: "none",
    weights: {},
    id: "ORD-42",
  });
  assert.equal(order.id, "ORD-42");
});

test("checkout applies a percent coupon", () => {
  const cart = sampleCart();
  const inv = createInventory({ A: 10, B: 5 });
  const { breakdown } = checkout(cart, inv, {
    region: "none",
    weights: {},
    coupon: { type: "percent", value: 10 },
  });
  assert.equal(breakdown.goods, 2500);
  assert.equal(breakdown.discount, 250);
  assert.equal(breakdown.total, 2500 - 250); // no tax, no shipping (weight 0)
});

test("checkout applies a fixed coupon and taxes the discounted amount", () => {
  const cart = sampleCart();
  const inv = createInventory({ A: 10, B: 5 });
  const { breakdown } = checkout(cart, inv, {
    region: "US-NY", // 4%
    weights: { A: 600, B: 10 }, // weight 1210 → 999
    coupon: { type: "fixed", value: 300 },
  });
  const taxable = 2500 - 300;
  assert.equal(breakdown.discount, 300);
  assert.equal(breakdown.tax, Math.round(taxable * 0.04)); // 88
  assert.equal(breakdown.shipping, 999);
  assert.equal(breakdown.total, taxable + 88 + 999);
});

test("checkout ignores coupon below its minimum", () => {
  const cart = sampleCart();
  const inv = createInventory({ A: 10, B: 5 });
  const { breakdown } = checkout(cart, inv, {
    region: "none",
    weights: {},
    coupon: { type: "percent", value: 50, min: 5000 },
  });
  assert.equal(breakdown.discount, 0);
  assert.equal(breakdown.total, 2500);
});

test("checkout gets free shipping on discounted taxable total", () => {
  let cart = createCart();
  cart = addItem(cart, { sku: "A", price: 6000, qty: 2 }); // 12000, no volume discount at qty 2
  const inv = createInventory({ A: 10 });
  const noCoupon = checkout(cart, inv, { region: "none", weights: { A: 500 } });
  assert.equal(noCoupon.breakdown.shipping, 0, "12000 >= 10000 threshold");

  const discounted = checkout(cart, inv, {
    region: "none",
    weights: { A: 500 },
    coupon: { type: "fixed", value: 3000 }, // taxable 9000 < threshold
  });
  assert.equal(discounted.breakdown.discount, 3000);
  assert.equal(discounted.breakdown.shipping, 999, "shipping uses taxable (1000 g tier)");
});

test("checkout applies volume discount through lineTotal", () => {
  let cart = createCart();
  cart = addItem(cart, { sku: "A", price: 1000, qty: 10 }); // 5% volume discount
  const inv = createInventory({ A: 20 });
  const { breakdown } = checkout(cart, inv, { region: "none", weights: {} });
  assert.equal(breakdown.goods, 9500); // 10000 - round(10000*0.05)
});

test("checkout on empty cart yields zeroes and reserves nothing", () => {
  const cart = createCart();
  const inv = createInventory({ A: 10 });
  const result = checkout(cart, inv, { region: "EU-DE", weights: { A: 100 } });
  assert.deepEqual(result.breakdown, {
    goods: 0,
    discount: 0,
    tax: 0,
    shipping: 0,
    total: 0,
  });
  assert.deepEqual(result.inventory.reserved, {});
  assert.equal(result.order.total, 0);
});

test("checkout throws when a line cannot be reserved", () => {
  const cart = sampleCart();
  const inv = createInventory({ A: 10, B: 1 }); // only 1 B, cart wants 1... use 0
  const tight = createInventory({ A: 10, B: 0 });
  assert.throws(() => checkout(cart, tight, { region: "none", weights: {} }), Error);
  assert.deepEqual(inv.reserved, {}, "untouched inventory keeps no reservations");
});

test("checkout reserves against prior reservations", () => {
  const cart = sampleCart(); // A x2, B x1
  let inv = createInventory({ A: 2, B: 5 });
  inv = checkout(addItem(createCart(), { sku: "A", price: 1000, qty: 2 }), inv, {
    region: "none",
    weights: {},
  }).inventory; // A fully reserved now
  assert.equal(available(inv, "A"), 0);
  assert.throws(() => checkout(cart, inv, { region: "none", weights: {} }), Error);
});

test("checkout propagates unknown region errors", () => {
  const cart = sampleCart();
  const inv = createInventory({ A: 10, B: 5 });
  assert.throws(
    () => checkout(cart, inv, { region: "MARS", weights: {} }),
    RangeError,
  );
});

test("checkout propagates unknown coupon type errors", () => {
  const cart = sampleCart();
  const inv = createInventory({ A: 10, B: 5 });
  assert.throws(
    () =>
      checkout(cart, inv, {
        region: "none",
        weights: {},
        coupon: { type: "magic", value: 5 },
      }),
    TypeError,
  );
});

test("checkout handles overweight shipping", () => {
  let cart = createCart();
  cart = addItem(cart, { sku: "A", price: 100, qty: 30 }); // 3000, 10% volume discount → 2700
  const inv = createInventory({ A: 50 });
  const { breakdown } = checkout(cart, inv, {
    region: "none",
    weights: { A: 400 }, // 12000 g total
  });
  // 1999 + 200 per started kg over 10000 → 1999 + 200*2 = 2399
  assert.equal(breakdown.shipping, 2399);
  assert.equal(breakdown.total, 2700 + 2399);
});
