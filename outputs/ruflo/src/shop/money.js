/**
 * Money helpers. All amounts are integer cents.
 */

/** Convert a decimal currency amount to integer cents. */
export function toCents(x) {
  return Math.round(x * 100);
}

/** Convert integer cents back to a decimal amount. */
export function fromCents(c) {
  return c / 100;
}

/**
 * Format integer cents as a money string: '$12.34', '$1,234.50',
 * negatives as '-$12.34' (minus before the dollar sign).
 * Always shows exactly 2 decimals.
 */
export function formatMoney(cents) {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  const whole = Math.floor(abs / 100);
  const frac = String(abs % 100).padStart(2, '0');
  const wholeStr = String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${sign}$${wholeStr}.${frac}`;
}

/** Sum any number of cent amounts. */
export function addMoney(...cents) {
  return cents.reduce((sum, c) => sum + c, 0);
}

/**
 * Split `cents` into `n` integer parts that sum exactly to `cents`.
 * The first (cents % n) parts (in absolute terms) get one extra cent.
 * Negative amounts split symmetrically. Throws RangeError if n is not
 * a positive integer.
 */
export function splitMoney(cents, n) {
  if (!Number.isInteger(n) || n <= 0) {
    throw new RangeError(`n must be a positive integer, got ${n}`);
  }
  const sign = cents < 0 ? -1 : 1;
  const abs = Math.abs(cents);
  const base = Math.floor(abs / n);
  const extra = abs % n;
  const parts = [];
  for (let i = 0; i < n; i++) {
    parts.push(sign * (base + (i < extra ? 1 : 0)));
  }
  return parts;
}
