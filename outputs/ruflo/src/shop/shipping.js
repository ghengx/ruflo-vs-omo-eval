/**
 * Shipping cost in cents, by weight (grams) and subtotal (cents).
 */

const FREE_SHIPPING_THRESHOLD = 10000; // subtotal cents
const FLAT_RATES = [
  [500, 499],
  [2000, 999],
  [10000, 1999],
];
const OVERWEIGHT_PER_KG = 200;

/**
 * Shipping cost in cents.
 * - 0 if subtotal >= 10000 or weight is 0
 * - weight <= 500 -> 499, <= 2000 -> 999, <= 10000 -> 1999
 * - above 10000 g: 1999 + 200 per started kg over 10000 g
 * - negative weight throws RangeError
 */
export function shippingCost(weightGrams, subtotal) {
  if (weightGrams < 0) {
    throw new RangeError(`weightGrams must be >= 0, got ${weightGrams}`);
  }
  if (subtotal >= FREE_SHIPPING_THRESHOLD || weightGrams === 0) {
    return 0;
  }
  for (const [maxWeight, cost] of FLAT_RATES) {
    if (weightGrams <= maxWeight) return cost;
  }
  return (
    1999 +
    OVERWEIGHT_PER_KG * Math.ceil((weightGrams - 10000) / 1000)
  );
}
