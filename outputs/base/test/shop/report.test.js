import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarize } from '../../src/shop/report.js';

test('summarize on empty list', () => {
  assert.deepEqual(summarize([]), {
    count: 0,
    revenue: 0,
    byStatus: {},
    avgOrder: 0,
  });
});

test('revenue and avgOrder exclude cancelled orders', () => {
  const orders = [
    { total: 1000, status: 'created' },
    { total: 2000, status: 'paid' },
    { total: 500, status: 'cancelled' },
    { total: 2700, status: 'delivered' },
  ];
  const s = summarize(orders);
  assert.equal(s.count, 4);
  assert.equal(s.revenue, 5700);
  assert.equal(s.avgOrder, 1900);
  assert.deepEqual(s.byStatus, {
    created: 1,
    paid: 1,
    cancelled: 1,
    delivered: 1,
  });
});

test('avgOrder rounds', () => {
  const orders = [
    { total: 1000, status: 'paid' },
    { total: 1001, status: 'shipped' },
    { total: 1003, status: 'paid' },
  ];
  const s = summarize(orders);
  assert.equal(s.revenue, 3004);
  assert.equal(s.avgOrder, 1001); // round(1001.33)
  assert.deepEqual(s.byStatus, { paid: 2, shipped: 1 });
});

test('all cancelled yields zero avg', () => {
  const s = summarize([{ total: 999, status: 'cancelled' }]);
  assert.equal(s.revenue, 0);
  assert.equal(s.avgOrder, 0);
  assert.deepEqual(s.byStatus, { cancelled: 1 });
});
