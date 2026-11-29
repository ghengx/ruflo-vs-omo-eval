import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/shop/tax.js';
test('rates', () => { assert.equal(T.taxRate('US-CA'), 0.0725); assert.equal(T.taxRate('EU-FR'), 0.2); assert.equal(T.taxRate('none'), 0); assert.throws(() => T.taxRate('MARS'), RangeError); assert.throws(() => T.taxRate('toString'), RangeError); });
test('computeTax', () => { assert.equal(T.computeTax(10000, 'US-CA'), 725); assert.equal(T.computeTax(1000, 'EU-DE'), 190); assert.equal(T.computeTax(333, 'US-NY'), 13); assert.equal(T.computeTax(0, 'US-CA'), 0); assert.equal(T.computeTax(-500, 'US-CA'), 0); assert.equal(T.computeTax(500, 'none'), 0); assert.throws(() => T.computeTax(100, 'MARS'), RangeError); });
