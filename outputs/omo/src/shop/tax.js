const RATES = {
  'US-CA': 0.0725,
  'US-NY': 0.04,
  'US-TX': 0.0625,
  'EU-DE': 0.19,
  'EU-FR': 0.2,
  none: 0,
};

export function taxRate(region) {
  if (!Object.hasOwn(RATES, region)) {
    throw new RangeError(`unknown tax region: ${region}`);
  }
  return RATES[region];
}

export function computeTax(amount, region) {
  const rate = taxRate(region);
  return amount <= 0 ? 0 : Math.round(amount * rate);
}
