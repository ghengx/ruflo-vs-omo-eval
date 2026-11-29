import test from 'node:test';
import assert from 'node:assert/strict';
import { total } from '../src/cart.js';

const items = [{ price: 50, qty: 2 }, { price: 20, qty: 1 }];

test('no discount', () => assert.equal(total(items), 120));
test('25 percent off', () => assert.equal(total(items, 25), 90));
test('fractional percent', () => assert.equal(total(items, 12.5), 105));
test('100 percent off', () => assert.equal(total(items, 100), 0));
test('empty cart', () => assert.equal(total([], 10), 0));
test('single item 10 percent', () => assert.equal(total([{ price: 200, qty: 1 }], 10), 180));
