export function shippingCost(w, subtotal) {
  if (w < 0) throw new RangeError('weight');
  if (subtotal >= 10000 || w === 0) return 0;
  if (w <= 500) return 499; if (w <= 2000) return 999; if (w <= 10000) return 1999;
  return 1999 + Math.ceil((w - 10000) / 1000) * 200;
}
