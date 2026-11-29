// Inventory — immutable stock/reservation tracking. Every operation returns a
// new inventory; the input is never mutated.

export function createInventory(stock) {
  return { stock: { ...stock }, reserved: {} };
}

export function available(inv, sku) {
  const stockQty = inv.stock[sku] ?? 0;
  const reservedQty = inv.reserved[sku] ?? 0;
  return stockQty - reservedQty;
}

export function reserve(inv, sku, qty) {
  if (!Number.isInteger(qty) || qty <= 0) {
    throw new RangeError("qty must be a positive integer");
  }
  const avail = available(inv, sku);
  if (qty > avail) {
    throw new Error(
      `cannot reserve ${qty} of ${sku}: only ${avail} available`,
    );
  }
  return {
    stock: { ...inv.stock },
    reserved: { ...inv.reserved, [sku]: (inv.reserved[sku] ?? 0) + qty },
  };
}

export function release(inv, sku, qty) {
  if (!Number.isInteger(qty) || qty <= 0) {
    throw new RangeError("qty must be a positive integer");
  }
  const current = inv.reserved[sku] ?? 0;
  const next = Math.max(0, current - qty);
  const reserved = { ...inv.reserved };
  if (next === 0) {
    delete reserved[sku];
  } else {
    reserved[sku] = next;
  }
  return { stock: { ...inv.stock }, reserved };
}

export function commit(inv, sku, qty) {
  if (!Number.isInteger(qty) || qty <= 0) {
    throw new RangeError("qty must be a positive integer");
  }
  const reservedQty = inv.reserved[sku] ?? 0;
  if (qty > reservedQty) {
    throw new Error(
      `cannot commit ${qty} of ${sku}: only ${reservedQty} reserved`,
    );
  }
  const reserved = { ...inv.reserved };
  const nextReserved = reservedQty - qty;
  if (nextReserved === 0) {
    delete reserved[sku];
  } else {
    reserved[sku] = nextReserved;
  }
  return {
    stock: { ...inv.stock, [sku]: (inv.stock[sku] ?? 0) - qty },
    reserved,
  };
}
