export function createCart() {
  return { items: [] };
}

export function addItem(cart, { sku, price, qty }) {
  if (!Number.isInteger(qty) || qty <= 0) {
    throw new RangeError(`qty must be a positive integer, got ${qty}`);
  }
  const existing = cart.items.find((i) => i.sku === sku);
  const items = existing
    ? cart.items.map((i) =>
        i.sku === sku ? { ...i, qty: i.qty + qty } : i,
      )
    : [...cart.items, { sku, price, qty }];
  return { ...cart, items };
}

export function removeItem(cart, sku, qty) {
  const items = cart.items
    .map((i) =>
      i.sku === sku
        ? { ...i, qty: qty === undefined ? 0 : i.qty - qty }
        : i,
    )
    .filter((i) => i.qty > 0);
  return { ...cart, items };
}

export function cartSubtotal(cart) {
  return cart.items.reduce((acc, i) => acc + i.price * i.qty, 0);
}

export function cartCount(cart) {
  return cart.items.reduce((acc, i) => acc + i.qty, 0);
}
