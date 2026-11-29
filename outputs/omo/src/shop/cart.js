const positiveInteger = (qty) => Number.isInteger(qty) && qty > 0;

export function createCart() {
  return { items: [] };
}

export function addItem(cart, { sku, price, qty }) {
  if (!positiveInteger(qty)) {
    throw new RangeError(`qty must be a positive integer, got ${qty}`);
  }
  const existing = cart.items.find((item) => item.sku === sku);
  if (existing === undefined) {
    return { ...cart, items: [...cart.items, { sku, price, qty }] };
  }
  const items = cart.items.map((item) =>
    item.sku === sku ? { ...item, qty: item.qty + qty } : item,
  );
  return { ...cart, items };
}

export function removeItem(cart, sku, qty) {
  if (qty !== undefined && !positiveInteger(qty)) {
    throw new RangeError(`qty must be a positive integer, got ${qty}`);
  }
  const items = cart.items
    .map((item) =>
      item.sku === sku ? { ...item, qty: qty === undefined ? 0 : item.qty - qty } : item,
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
