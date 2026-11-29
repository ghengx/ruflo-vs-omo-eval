import test from 'node:test';
import assert from 'node:assert/strict';
import { summarize } from '../../src/shop/report.js';

test('summarize: empty orders', () => {
  assert.deepEqual(summarize([]), {
    count: 0,
    revenue: 0,
    byStatus: {},
    avgOrder: 0,
  });
});

test('summarize: all non-cancelled', () => {
  const orders = [
    { status: 'paid', total: 1000 },
    { status: 'paid', total: 2000 },
    { status: 'shipped', total: 3000 },
  ];
  assert.deepEqual(summarize(orders), {
    count: 3,
    revenue: 6000,
    byStatus: { paid: 2, shipped: 1 },
    avgOrder: 2000,
  });
});

test('summarize: cancelled excluded from revenue and avg but counted', () => {
  const orders = [
    { status: 'paid', total: 1000 },
    { status: 'cancelled', total: 5000 },
    { status: 'shipped', total: 3000 },
  ];
  assert.deepEqual(summarize(orders), {
    count: 3,
    revenue: 4000,
    byStatus: { paid: 1, cancelled: 1, shipped: 1 },
    avgOrder: 2000,
  });
});

test('summarize: avgOrder rounds to nearest cent', () => {
  const orders = [
    { status: 'paid', total: 1000 },
    { status: 'paid', total: 1001 }, // revenue 2001 / 2 = 1000.5 -> 1001
  ];
  const result = summarize(orders);
  assert.equal(result.revenue, 2001);
  assert.equal(result.avgOrder, 1001);
});

test('summarize: all cancelled gives zero revenue and avgOrder 0', () => {
  const orders = [
    { status: 'cancelled', total: 9999 },
    { status: 'cancelled', total: 1 },
  ];
  assert.deepEqual(summarize(orders), {
    count: 2,
    revenue: 0,
    byStatus: { cancelled: 2 },
    avgOrder: 0,
  });
});

test('summarize: byStatus counts multiple statuses', () => {
  const orders = [
    { status: 'pending', total: 100 },
    { status: 'pending', total: 200 },
    { status: 'refunded', total: 300 },
    { status: 'cancelled', total: 400 },
    { status: 'cancelled', total: 500 },
    { status: 'cancelled', total: 600 },
  ];
  const result = summarize(orders);
  assert.deepEqual(result.byStatus, { pending: 2, refunded: 1, cancelled: 3 });
  assert.equal(result.count, 6);
  assert.equal(result.revenue, 600);
  assert.equal(result.avgOrder, 200);
});
