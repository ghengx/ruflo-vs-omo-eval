import test from 'node:test';
import assert from 'node:assert/strict';
import { pointsFor, tier } from '../src/loyalty.js';
import { invoiceText, invoiceTextWithPoints } from '../src/invoice.js';
import { createServer } from '../src/server.js';

test('pointsFor basic and discount', () => {
  assert.equal(pointsFor([{ price: 50, qty: 2 }]), 100);
  assert.equal(pointsFor([{ price: 50, qty: 2 }], 10), 90);
});
test('pointsFor rounds down', () => assert.equal(pointsFor([{ price: 10.99, qty: 1 }]), 10));
test('tiers', () => {
  assert.equal(tier(0), 'bronze'); assert.equal(tier(99), 'bronze');
  assert.equal(tier(100), 'silver'); assert.equal(tier(499), 'silver');
  assert.equal(tier(500), 'gold'); assert.equal(tier(1200), 'gold');
});
const inv = { items: [{ name: 'A', price: 50, qty: 2 }], discountPct: 10 };
test('invoiceText unchanged', () => assert.equal(invoiceText(inv), 'A: $100.00\nTOTAL: $90.00'));
test('invoiceTextWithPoints', () => assert.equal(invoiceTextWithPoints(inv), 'A: $100.00\nTOTAL: $90.00\nPOINTS: 90 (bronze)'));
test('invoiceTextWithPoints silver', () =>
  assert.equal(invoiceTextWithPoints({ items: [{ name: 'B', price: 200, qty: 1 }], discountPct: 0 }), 'B: $200.00\nTOTAL: $200.00\nPOINTS: 200 (silver)'));

async function get(path) {
  const server = createServer();
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  try { const res = await fetch(`http://127.0.0.1:${port}${path}`); return [res.status, await res.json()]; }
  finally { await new Promise((r) => server.close(r)); }
}
const q = (it, extra = '') => `/api/points?items=${encodeURIComponent(JSON.stringify(it))}${extra}`;
test('endpoint points', async () => assert.deepEqual(await get(q([{ price: 50, qty: 3 }])), [200, { points: 150, tier: 'silver' }]));
test('endpoint discount', async () => assert.deepEqual(await get(q([{ price: 100, qty: 10 }], '&discount=10')), [200, { points: 900, tier: 'gold' }]));
test('endpoint 400', async () => assert.equal((await get('/api/points?items=oops'))[0], 400));
test('endpoint total still works', async () => assert.deepEqual(await get('/api/total?items=' + encodeURIComponent('[{"price":10,"qty":2}]')), [200, { total: 20 }]));
