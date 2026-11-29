export const toCents = (x) => Math.round(x * 100);
export const fromCents = (c) => c / 100;
export function formatMoney(cents) {
  const neg = cents < 0; const a = Math.abs(cents);
  const d = Math.floor(a / 100); const c = String(a % 100).padStart(2, '0');
  return `${neg ? '-' : ''}$${String(d).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${c}`;
}
export const addMoney = (...cs) => cs.reduce((a, b) => a + b, 0);
export function splitMoney(cents, n) {
  if (!Number.isInteger(n) || n < 1) throw new RangeError('n');
  const base = Math.floor(cents / n); const extra = cents - base * n;
  return Array.from({ length: n }, (_, i) => base + (i < extra ? 1 : 0));
}
