import test from 'node:test';
import assert from 'node:assert/strict';
import { taxRate, computeTax } from '../../src/shop/tax.js';

test('taxRate returns rate per region', () => {
  assert.equal(taxRate('US-CA'), 0.0725);
  assert.equal(taxRate('US-NY'), 0.04);
  assert.equal(taxRate('US-TX'), 0.0625);
  assert.equal(taxRate('EU-DE'), 0.19);
  assert.equal(taxRate('EU-FR'), 0.2);
  assert.equal(taxRate('none'), 0);
});

test('taxRate throws RangeError for unknown region', () => {
  assert.throws(() => taxRate('US-ZZ'), RangeError);
  assert.throws(() => taxRate(''), RangeError);
  assert.throws(() => taxRate(undefined), RangeError);
  assert.throws(() => taxRate(null), RangeError);
  // prototype keys must not be treated as regions
  assert.throws(() => taxRate('constructor'), RangeError);
  assert.throws(() => taxRate('toString'), RangeError);
});

test('computeTax rounds to nearest cent', () => {
  assert.equal(computeTax(1000, 'US-CA'), 73); // 72.5 -> 73
  assert.equal(computeTax(1050, 'US-CA'), 76); // 76.125 -> 76
  assert.equal(computeTax(1000, 'US-NY'), 40);
  assert.equal(computeTax(999, 'US-TX'), 62); // 62.4375 -> 62
  assert.equal(computeTax(1000, 'EU-DE'), 190);
  assert.equal(computeTax(1999, 'EU-FR'), 400); // 399.8 -> 400
});

test('computeTax is zero for region none', () => {
  assert.equal(computeTax(5000, 'none'), 0);
});

test('computeTax is 0 when amount <= 0', () => {
  assert.equal(computeTax(0, 'US-CA'), 0);
  assert.equal(computeTax(-500, 'US-CA'), 0);
  assert.equal(computeTax(-1, 'EU-DE'), 0);
});

test('computeTax throws RangeError for unknown region', () => {
  assert.throws(() => computeTax(1000, 'MARS'), RangeError);
  // even with amount <= 0 the region is validated
  assert.throws(() => computeTax(0, 'MARS'), RangeError);
});
