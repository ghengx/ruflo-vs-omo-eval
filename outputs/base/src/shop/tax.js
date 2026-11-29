const RATES = {
  'US-CA': 0.0725,
  'US-NY': 0.04,
  'US-TX': 0.0625,
  'EU-DE': 0.19,
  'EU-FR': 0.2,
  none: 0,
};

export function taxRate(region) {
  if (!(region in RATES)) {
    throw new RangeError(`unknown region: ${region}`);
  }
  return RATES[region];
}

export function computeTax(amount, region) {
  if (amount <= 0) return 0;
  return Math.round(amount * taxRate(region));
}
