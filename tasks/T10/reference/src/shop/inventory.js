export const createInventory = (stock) => ({ stock: { ...stock }, reserved: {} });
export const available = (inv, sku) => (inv.stock[sku] || 0) - (inv.reserved[sku] || 0);
export function reserve(inv, sku, qty) {
  if (qty > available(inv, sku)) throw new Error('insufficient');
  return { stock: { ...inv.stock }, reserved: { ...inv.reserved, [sku]: (inv.reserved[sku] || 0) + qty } };
}
export const release = (inv, sku, qty) => ({ stock: { ...inv.stock }, reserved: { ...inv.reserved, [sku]: Math.max(0, (inv.reserved[sku] || 0) - qty) } });
export function commit(inv, sku, qty) {
  if (qty > (inv.reserved[sku] || 0)) throw new Error('not reserved');
  return { stock: { ...inv.stock, [sku]: inv.stock[sku] - qty }, reserved: { ...inv.reserved, [sku]: inv.reserved[sku] - qty } };
}
