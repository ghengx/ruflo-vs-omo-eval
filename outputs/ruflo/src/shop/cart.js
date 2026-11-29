// Shopping cart — immutable operations. Every function returns a new cart
// (and new item objects); the input cart is never mutated.

function assertValidItem({ sku, price, qty }) {
  if (typeof sku !== "string" || sku.length === 0) {
    throw new TypeError("sku must be a non-empty string");
  }
  if (!Number.isInteger(price) || price < 0) {
    throw new RangeError("price must be a non-negative integer (cents)");
  }
  if (!Number.isInteger(qty) || qty <= 0) {
    throw new RangeError("qty must be a positive integer");
  }
}

export function createCart() {
  return { items: [] };
}

export function addItem(cart, { sku, price, qty } = {}) {
  assertValidItem({ sku, price, qty });
  const existing = cart.items.find((item) => item.sku === sku);
  const items = existing
    ? cart.items.map((item) =>
        item.sku === sku ? { ...item, qty: item.qty + qty } : item,
      )
    : [...cart.items, { sku, price, qty }];
  return { ...cart, items };
}

export function removeItem(cart, sku, qty) {
  const existing = cart.items.find((item) => item.sku === sku);
  if (!existing) {
    return { ...cart, items: [...cart.items] };
  }
  const removeQty = qty === undefined ? Infinity : qty;
  if (removeQty !== Infinity && (!Number.isInteger(removeQty) || removeQty <= 0)) {
    throw new RangeError("qty must be a positive integer");
  }
  const items = cart.items
    .map((item) =>
      item.sku === sku ? { ...item, qty: item.qty - removeQty } : item,
    )
    .filter((item) => item.qty > 0);
  return { ...cart, items };
}

export function cartSubtotal(cart) {
  return cart.items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

export function cartCount(cart) {
  return cart.items.reduce((sum, item) => sum + item.qty, 0);
}
