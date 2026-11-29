import test from 'node:test';
import assert from 'node:assert/strict';
import { createOrder, transition } from '../../src/shop/orders.js';

function sampleOrder() {
  return createOrder('o1', [{ sku: 'A', qty: 2 }], 1999);
}

test('createOrder shape', () => {
  const o = createOrder('o1', [{ sku: 'A', qty: 2 }], 1999);
  assert.deepEqual(o, {
    id: 'o1',
    lines: [{ sku: 'A', qty: 2 }],
    total: 1999,
    status: 'created',
    history: ['created'],
  });
});

test('allowed transitions', () => {
  const created = sampleOrder();
  const paid = transition(created, 'paid');
  assert.equal(paid.status, 'paid');
  const shipped = transition(paid, 'shipped');
  assert.equal(shipped.status, 'shipped');
  const delivered = transition(shipped, 'delivered');
  assert.equal(delivered.status, 'delivered');
  assert.deepEqual(delivered.history, [
    'created',
    'paid',
    'shipped',
    'delivered',
  ]);

  assert.equal(transition(created, 'cancelled').status, 'cancelled');
  assert.equal(transition(paid, 'cancelled').status, 'cancelled');
});

test('transition appends to history and preserves other fields', () => {
  const o = sampleOrder();
  const paid = transition(o, 'paid');
  assert.deepEqual(paid.history, ['created', 'paid']);
  assert.equal(paid.id, o.id);
  assert.equal(paid.lines, o.lines);
  assert.equal(paid.total, o.total);
});

test('transition does not mutate original order or history', () => {
  const o = sampleOrder();
  const historyBefore = [...o.history];
  const paid = transition(o, 'paid');
  assert.notEqual(paid, o);
  assert.notEqual(paid.history, o.history);
  assert.equal(o.status, 'created');
  assert.deepEqual(o.history, historyBefore);
  assert.equal(o.history.length, 1);
});

test('disallowed transitions throw Error', () => {
  const created = sampleOrder();
  const paid = transition(created, 'paid');
  const shipped = transition(paid, 'shipped');
  const cancelled = transition(created, 'cancelled');

  assert.throws(() => transition(created, 'shipped'), Error);
  assert.throws(() => transition(created, 'delivered'), Error);
  assert.throws(() => transition(created, 'created'), Error);
  assert.throws(() => transition(paid, 'created'), Error);
  assert.throws(() => transition(paid, 'delivered'), Error);
  assert.throws(() => transition(paid, 'paid'), Error);
  assert.throws(() => transition(shipped, 'paid'), Error);
  assert.throws(() => transition(shipped, 'cancelled'), Error);
  assert.throws(() => transition(shipped, 'shipped'), Error);
  // terminal states
  assert.throws(() => transition(cancelled, 'paid'), Error);
  assert.throws(() => transition(cancelled, 'created'), Error);
  const delivered = transition(shipped, 'delivered');
  assert.throws(() => transition(delivered, 'shipped'), Error);
  assert.throws(() => transition(delivered, 'cancelled'), Error);
});

test('failed transition throws and leaves order untouched', () => {
  const shipped = transition(transition(sampleOrder(), 'paid'), 'shipped');
  const historyBefore = [...shipped.history];
  assert.throws(() => transition(shipped, 'cancelled'), Error);
  assert.equal(shipped.status, 'shipped');
  assert.deepEqual(shipped.history, historyBefore);
});
