export function toCents(x) {
  return Math.round(x * 100);
}

export function fromCents(c) {
  return c / 100;
}

export function formatMoney(cents) {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(cents);
  const dollars = Math.floor(abs / 100);
  const rem = String(abs % 100).padStart(2, '0');
  const grouped = String(dollars).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${sign}$${grouped}.${rem}`;
}

export function addMoney(...cents) {
  return cents.reduce((acc, c) => acc + c, 0);
}

export function splitMoney(cents, n) {
  if (!Number.isInteger(n) || n <= 0) {
    throw new RangeError(`n must be a positive integer, got ${n}`);
  }
  const base = Math.floor(cents / n);
  const extra = cents - base * n; // cents % n for non-negative cents
  return Array.from({ length: n }, (_, i) => base + (i < extra ? 1 : 0));
}
