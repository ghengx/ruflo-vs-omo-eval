const qtyOf = (map, sku) => (Object.hasOwn(map, sku) ? map[sku] : 0);

export function createInventory(stock) {
  return { stock: { ...stock }, reserved: {} };
}

export function available(inv, sku) {
  return qtyOf(inv.stock, sku) - qtyOf(inv.reserved, sku);
}

export function reserve(inv, sku, qty) {
  const free = available(inv, sku);
  if (qty > free) {
    throw new Error(`cannot reserve ${qty} of ${sku}: only ${free} available`);
  }
  return { ...inv, reserved: { ...inv.reserved, [sku]: qtyOf(inv.reserved, sku) + qty } };
}

export function release(inv, sku, qty) {
  const held = qtyOf(inv.reserved, sku);
  return { ...inv, reserved: { ...inv.reserved, [sku]: Math.max(0, held - qty) } };
}

export function commit(inv, sku, qty) {
  const held = qtyOf(inv.reserved, sku);
  if (qty > held) {
    throw new Error(`cannot commit ${qty} of ${sku}: only ${held} reserved`);
  }
  return {
    stock: { ...inv.stock, [sku]: qtyOf(inv.stock, sku) - qty },
    reserved: { ...inv.reserved, [sku]: held - qty },
  };
}
