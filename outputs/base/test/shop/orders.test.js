import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createOrder, transition } from '../../src/shop/orders.js';

function orderFixture() {
  return createOrder('ORD-1', [{ sku: 'A', qty: 1, price: 100 }], 100);
}

test('createOrder starts in created', () => {
  const order = orderFixture();
  assert.deepEqual(order, {
    id: 'ORD-1',
    lines: [{ sku: 'A', qty: 1, price: 100 }],
    total: 100,
    status: 'created',
    history: ['created'],
  });
});

test('happy path created -> paid -> shipped -> delivered', () => {
  let order = orderFixture();
  order = transition(order, 'paid');
  assert.equal(order.status, 'paid');
  order = transition(order, 'shipped');
  assert.equal(order.status, 'shipped');
  order = transition(order, 'delivered');
  assert.equal(order.status, 'delivered');
  assert.deepEqual(order.history, [
    'created',
    'paid',
    'shipped',
    'delivered',
  ]);
});

test('cancellation from created and paid', () => {
  let order = transition(orderFixture(), 'cancelled');
  assert.equal(order.status, 'cancelled');
  order = transition(transition(orderFixture(), 'paid'), 'cancelled');
  assert.equal(order.status, 'cancelled');
  assert.deepEqual(order.history, ['created', 'paid', 'cancelled']);
});

test('illegal transitions throw', () => {
  const created = orderFixture();
  assert.throws(() => transition(created, 'shipped'), Error);
  assert.throws(() => transition(created, 'delivered'), Error);
  assert.throws(() => transition(created, 'created'), Error);
  const paid = transition(created, 'paid');
  assert.throws(() => transition(paid, 'delivered'), Error);
  assert.throws(() => transition(paid, 'created'), Error);
  const shipped = transition(paid, 'shipped');
  assert.throws(() => transition(shipped, 'cancelled'), Error);
  assert.throws(() => transition(shipped, 'paid'), Error);
  const delivered = transition(shipped, 'delivered');
  assert.throws(() => transition(delivered, 'shipped'), Error);
  const cancelled = transition(created, 'cancelled');
  assert.throws(() => transition(cancelled, 'paid'), Error);
});

test('transition is immutable', () => {
  const order = orderFixture();
  const next = transition(order, 'paid');
  assert.notEqual(order, next);
  assert.equal(order.status, 'created');
  assert.deepEqual(order.history, ['created']);
  assert.deepEqual(next.history, ['created', 'paid']);
});
