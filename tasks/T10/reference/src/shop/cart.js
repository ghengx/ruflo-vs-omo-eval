export const createCart = () => ({ items: [] });
export function addItem(cart, { sku, price, qty }) {
  if (!Number.isInteger(qty) || qty < 1) throw new RangeError('qty');
  const found = cart.items.some((i) => i.sku === sku);
  const items = found ? cart.items.map((i) => (i.sku === sku ? { ...i, qty: i.qty + qty } : { ...i })) : [...cart.items.map((i) => ({ ...i })), { sku, price, qty }];
  return { items };
}
export function removeItem(cart, sku, qty) {
  const items = cart.items.flatMap((i) => {
    if (i.sku !== sku) return [{ ...i }];
    if (qty === undefined) return [];
    const left = i.qty - qty; return left > 0 ? [{ ...i, qty: left }] : [];
  });
  return { items };
}
export const cartSubtotal = (cart) => cart.items.reduce((s, i) => s + i.price * i.qty, 0);
export const cartCount = (cart) => cart.items.reduce((s, i) => s + i.qty, 0);
