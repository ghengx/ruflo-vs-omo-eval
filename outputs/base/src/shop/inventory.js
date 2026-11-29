export function createInventory(stock) {
  return { stock: { ...stock }, reserved: {} };
}

export function available(inv, sku) {
  return (inv.stock[sku] || 0) - (inv.reserved[sku] || 0);
}

export function reserve(inv, sku, qty) {
  if (qty > available(inv, sku)) {
    throw new Error(
      `cannot reserve ${qty} of ${sku}: only ${available(inv, sku)} available`,
    );
  }
  return {
    ...inv,
    reserved: { ...inv.reserved, [sku]: (inv.reserved[sku] || 0) + qty },
  };
}

export function release(inv, sku, qty) {
  const current = inv.reserved[sku] || 0;
  return {
    ...inv,
    reserved: { ...inv.reserved, [sku]: Math.max(0, current - qty) },
  };
}

export function commit(inv, sku, qty) {
  const reserved = inv.reserved[sku] || 0;
  if (qty > reserved) {
    throw new Error(
      `cannot commit ${qty} of ${sku}: only ${reserved} reserved`,
    );
  }
  return {
    stock: { ...inv.stock, [sku]: (inv.stock[sku] || 0) - qty },
    reserved: { ...inv.reserved, [sku]: reserved - qty },
  };
}
