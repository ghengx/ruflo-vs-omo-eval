/**
 * Tax rates per region. Amounts are integer cents.
 */

const RATES = {
  'US-CA': 0.0725,
  'US-NY': 0.04,
  'US-TX': 0.0625,
  'EU-DE': 0.19,
  'EU-FR': 0.2,
  none: 0,
};

/** Look up the tax rate for a region. Throws RangeError for unknown regions. */
export function taxRate(region) {
  if (!Object.hasOwn(RATES, region)) {
    throw new RangeError(`unknown region: ${region}`);
  }
  return RATES[region];
}

/** Compute tax on an amount (cents). 0 when amount <= 0. */
export function computeTax(amount, region) {
  const rate = taxRate(region);
  if (amount <= 0) return 0;
  return Math.round(amount * rate);
}
