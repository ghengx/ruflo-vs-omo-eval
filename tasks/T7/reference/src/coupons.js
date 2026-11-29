import fs from 'node:fs';
import { total } from './cart.js';
const COUPONS = JSON.parse(fs.readFileSync(new URL('../data/coupons.json', import.meta.url), 'utf8'));
export function applyCoupon(items, code, now = new Date()) {
  const base = total(items);
  const c = COUPONS[String(code).toUpperCase()];
  if (!c) return { applied: false, reason: 'unknown', total: base };
  if (now.getTime() >= Date.parse(c.expires + 'T00:00:00Z') + 86400000) return { applied: false, reason: 'expired', total: base };
  if (c.minTotal && base < c.minTotal) return { applied: false, reason: 'min_total', total: base };
  return { applied: true, pct: c.pct, total: total(items, c.pct) };
}
