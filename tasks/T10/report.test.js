import test from 'node:test';
import assert from 'node:assert/strict';
import { summarize } from '../src/shop/report.js';
test('summarize', () => { const o = [{ total: 1000, status: 'paid' }, { total: 500, status: 'cancelled' }, { total: 2001, status: 'delivered' }, { total: 300, status: 'paid' }]; assert.deepEqual(summarize(o), { count: 4, revenue: 3301, byStatus: { paid: 2, cancelled: 1, delivered: 1 }, avgOrder: 1100 }); });
test('empty and all cancelled', () => { assert.deepEqual(summarize([]), { count: 0, revenue: 0, byStatus: {}, avgOrder: 0 }); assert.deepEqual(summarize([{ total: 5, status: 'cancelled' }]), { count: 1, revenue: 0, byStatus: { cancelled: 1 }, avgOrder: 0 }); });
