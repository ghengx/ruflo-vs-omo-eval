const fmt = (n) => '$' + (Math.sign(Number(n)) * Number(Math.round(Math.abs(Number(n)) + 'e2') + 'e-2')).toFixed(2);

// Sum of line totals, minus a percentage discount (0 to 100).
export function total(items, discountPct = 0) {
  const sum = items.reduce((acc, i) => acc + i.price * i.qty, 0);
  return sum - (sum * discountPct) / 100;
}

export function describeLine(item) {
  return `${item.name} x${item.qty} @ ${fmt(item.price)}`;
}
