export function toCents(dollars) {
  return Math.round(dollars * 100);
}

export function fromCents(cents) {
  return cents / 100;
}

// Group every 3 digits from the right; the \B guard keeps the leading digit untouched.
const withSeparators = (digits) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export function formatMoney(cents) {
  const sign = cents < 0 ? '-' : '';
  const absolute = Math.abs(cents);
  const dollars = Math.floor(absolute / 100);
  const remainder = String(absolute % 100).padStart(2, '0');
  return `${sign}$${withSeparators(String(dollars))}.${remainder}`;
}

export function addMoney(...cents) {
  return cents.reduce((sum, amount) => sum + amount, 0);
}

// Floor division keeps `extra` in [0, n) for negative cents too, so the parts always sum to `cents`.
export function splitMoney(cents, n) {
  if (!Number.isInteger(n) || n <= 0) {
    throw new RangeError(`splitMoney needs a positive integer number of parts, got ${n}`);
  }
  const base = Math.floor(cents / n);
  const extra = cents - base * n;
  return Array.from({ length: n }, (_, index) => base + (index < extra ? 1 : 0));
}
