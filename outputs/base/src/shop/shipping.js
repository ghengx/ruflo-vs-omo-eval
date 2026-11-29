export function shippingCost(weightGrams, subtotal) {
  if (weightGrams < 0) {
    throw new RangeError(`weightGrams must not be negative, got ${weightGrams}`);
  }
  if (subtotal >= 10000 || weightGrams === 0) return 0;
  if (weightGrams <= 500) return 499;
  if (weightGrams <= 2000) return 999;
  if (weightGrams <= 10000) return 1999;
  return 1999 + Math.ceil((weightGrams - 10000) / 1000) * 200;
}
