import test from 'node:test';
import assert from 'node:assert/strict';
import { applyCoupon } from '../src/coupons.js';
import { renderCouponStatus } from '../src/coupon-ui.js';
import { createServer } from '../src/server.js';

const NOW = new Date('2026-06-01T12:00:00Z');
const items = [{ name: 'A', price: 50, qty: 2 }];

test('valid coupon', () => {
  const r = applyCoupon(items, 'SAVE10', NOW);
  assert.equal(r.applied, true); assert.equal(r.pct, 10); assert.equal(r.total, 90);
});
test('case-insensitive', () => { const r = applyCoupon(items, 'save10', NOW); assert.equal(r.applied, true); assert.equal(r.total, 90); });
test('unknown', () => { const r = applyCoupon(items, 'NOPE', NOW); assert.equal(r.applied, false); assert.equal(r.reason, 'unknown'); assert.equal(r.total, 100); });
test('expired', () => { const r = applyCoupon(items, 'OLD5', NOW); assert.equal(r.applied, false); assert.equal(r.reason, 'expired'); assert.equal(r.total, 100); });
test('expiry is end of day UTC', () => {
  assert.equal(applyCoupon(items, 'SAVE10', new Date('2099-12-31T23:59:59Z')).applied, true);
  const r = applyCoupon(items, 'SAVE10', new Date('2100-01-01T00:00:00Z'));
  assert.equal(r.applied, false); assert.equal(r.reason, 'expired');
});
test('min total met (boundary)', () => { const r = applyCoupon(items, 'VIP25', NOW); assert.equal(r.applied, true); assert.equal(r.pct, 25); assert.equal(r.total, 75); });
test('min total not met', () => {
  const r = applyCoupon([{ name: 'A', price: 99, qty: 1 }], 'VIP25', NOW);
  assert.equal(r.applied, false); assert.equal(r.reason, 'min_total'); assert.equal(r.total, 99);
});
test('default now works', () => assert.equal(applyCoupon(items, 'SAVE10').applied, true));

async function get(path) {
  const server = createServer();
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  try { const res = await fetch(`http://127.0.0.1:${port}${path}`); return [res.status, await res.json()]; }
  finally { await new Promise((r) => server.close(r)); }
}
const q = (extra = '', it = items) => `/api/total?items=${encodeURIComponent(JSON.stringify(it))}${extra}`;

test('endpoint without coupon unchanged', async () => assert.deepEqual(await get(q()), [200, { total: 100 }]));
test('endpoint with discount param still works', async () => assert.deepEqual(await get(q('&discount=10')), [200, { total: 90 }]));
test('endpoint coupon applied', async () => assert.deepEqual(await get(q('&coupon=SAVE10')), [200, { total: 90, coupon: { applied: true, pct: 10 } }]));
test('endpoint coupon unknown', async () => assert.deepEqual(await get(q('&coupon=NOPE')), [200, { total: 100, coupon: { applied: false, reason: 'unknown' } }]));
test('endpoint coupon expired', async () => assert.deepEqual(await get(q('&coupon=OLD5')), [200, { total: 100, coupon: { applied: false, reason: 'expired' } }]));
test('endpoint coupon min_total', async () => assert.deepEqual(await get(q('&coupon=vip25', [{ price: 10, qty: 1 }])), [200, { total: 10, coupon: { applied: false, reason: 'min_total' } }]));
test('endpoint 400 kept', async () => { const [s] = await get('/api/total?items=oops&coupon=SAVE10'); assert.equal(s, 400); });

test('ui applied', () => assert.equal(renderCouponStatus({ applied: true, pct: 10 }, 'save10'), '<div class="coupon applied">Coupon SAVE10 applied: 10% off</div>'));
test('ui unknown', () => assert.equal(renderCouponStatus({ applied: false, reason: 'unknown' }, 'abc'), '<div class="coupon error">Coupon ABC is not valid</div>'));
test('ui expired', () => assert.equal(renderCouponStatus({ applied: false, reason: 'expired' }, 'old5'), '<div class="coupon error">Coupon OLD5 has expired</div>'));
test('ui min_total', () => assert.equal(renderCouponStatus({ applied: false, reason: 'min_total' }, 'vip25'), '<div class="coupon error">Coupon VIP25 needs a larger order</div>'));
