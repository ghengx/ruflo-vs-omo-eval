import { test } from 'node:test';
import assert from 'node:assert/strict';
import { taxRate, computeTax } from '../../src/shop/tax.js';

test('taxRate known regions', () => {
  assert.equal(taxRate('US-CA'), 0.0725);
  assert.equal(taxRate('US-NY'), 0.04);
  assert.equal(taxRate('US-TX'), 0.0625);
  assert.equal(taxRate('EU-DE'), 0.19);
  assert.equal(taxRate('EU-FR'), 0.2);
  assert.equal(taxRate('none'), 0);
});

test('taxRate unknown region throws', () => {
  assert.throws(() => taxRate('US-NV'), RangeError);
  assert.throws(() => taxRate(''), RangeError);
  assert.throws(() => taxRate(undefined), RangeError);
});

test('computeTax rounds', () => {
  assert.equal(computeTax(1000, 'US-NY'), 40);
  assert.equal(computeTax(1000, 'US-CA'), 73); // round(72.5)
  assert.equal(computeTax(100, 'EU-DE'), 19);
});

test('computeTax is zero for non-positive amounts', () => {
  assert.equal(computeTax(0, 'US-CA'), 0);
  assert.equal(computeTax(-500, 'US-CA'), 0);
});
