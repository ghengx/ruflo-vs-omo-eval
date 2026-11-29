const FREE_SHIPPING_SUBTOTAL = 10000;
const HEAVY_TIER_GRAMS = 10000;
const KILOGRAM_GRAMS = 1000;

export function shippingCost(weightGrams, subtotal) {
  if (weightGrams < 0) {
    throw new RangeError(`weightGrams must not be negative, got ${weightGrams}`);
  }
  if (subtotal >= FREE_SHIPPING_SUBTOTAL || weightGrams === 0) {
    return 0;
  }
  if (weightGrams <= 500) {
    return 499;
  }
  if (weightGrams <= 2000) {
    return 999;
  }
  if (weightGrams <= HEAVY_TIER_GRAMS) {
    return 1999;
  }
  const startedKilosOverHeavyTier = Math.ceil((weightGrams - HEAVY_TIER_GRAMS) / KILOGRAM_GRAMS);
  return 1999 + startedKilosOverHeavyTier * 200;
}
