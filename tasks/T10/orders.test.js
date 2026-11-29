import test from 'node:test';
import assert from 'node:assert/strict';
import { createOrder, transition } from '../src/shop/orders.js';
test('create', () => { assert.deepEqual(createOrder('X', [], 5), { id: 'X', lines: [], total: 5, status: 'created', history: ['created'] }); });
test('happy path', () => { let o = createOrder('X', [], 5); const o0 = o; for (const s of ['paid', 'shipped', 'delivered']) o = transition(o, s); assert.equal(o.status, 'delivered'); assert.deepEqual(o.history, ['created', 'paid', 'shipped', 'delivered']); assert.equal(o0.status, 'created'); assert.deepEqual(o0.history, ['created']); });
test('cancel', () => { assert.equal(transition(createOrder('X', [], 5), 'cancelled').status, 'cancelled'); assert.equal(transition(transition(createOrder('X', [], 5), 'paid'), 'cancelled').status, 'cancelled'); });
test('invalid', () => { const o = createOrder('X', [], 5); assert.throws(() => transition(o, 'shipped'), Error); assert.throws(() => transition(o, 'delivered'), Error); const s = transition(transition(o, 'paid'), 'shipped'); assert.throws(() => transition(s, 'cancelled'), Error); const d = transition(s, 'delivered'); assert.throws(() => transition(d, 'paid'), Error); assert.throws(() => transition(transition(o, 'cancelled'), 'paid'), Error); });
