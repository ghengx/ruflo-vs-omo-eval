const R = { 'US-CA': 0.0725, 'US-NY': 0.04, 'US-TX': 0.0625, 'EU-DE': 0.19, 'EU-FR': 0.2, none: 0 };
export function taxRate(region) { if (!Object.hasOwn(R, region)) throw new RangeError('region'); return R[region]; }
export const computeTax = (amount, region) => { const r = taxRate(region); return amount <= 0 ? 0 : Math.round(amount * r); };
