import test from 'node:test';
import assert from 'node:assert/strict';
import { renderCart } from '../src/ui.js';

const items = [{ name: 'Coffee', price: 1.5, qty: 2 }, { name: 'Mug', price: 20, qty: 1 }];

test('empty cart', () => {
  assert.equal(renderCart([]), '<p class="empty">Your cart is empty</p>');
  assert.equal(renderCart([], 10), '<p class="empty">Your cart is empty</p>');
});
test('table structure', () => {
  const h = renderCart(items);
  assert.match(h, /<table id="cart" class="cart">/);
  assert.match(h, /<\/table>/);
  assert.match(h, /<tr class="head">/);
  const ths = [...h.matchAll(/<th[^>]*>\s*([^<]*?)\s*<\/th>/g)].map((m) => m[1]);
  assert.deepEqual(ths, ['Item', 'Qty', 'Price', 'Subtotal']);
});
test('line rows', () => {
  const h = renderCart(items);
  assert.equal((h.match(/<tr class="line">/g) || []).length, 2);
  assert.match(h, /<td class="name">\s*Coffee\s*<\/td>/);
  assert.match(h, /<td class="qty">\s*2\s*<\/td>/);
  assert.match(h, /<td class="price">\s*\$1\.50\s*<\/td>/);
  assert.match(h, /<td class="subtotal">\s*\$3\.00\s*<\/td>/);
  assert.match(h, /<td class="price">\s*\$20\.00\s*<\/td>/);
});
test('no discount row when 0, total row present', () => {
  const h = renderCart(items);
  assert.ok(!h.includes('class="discount"'));
  const m = h.match(/<tr class="total">([\s\S]*?)<\/tr>/);
  assert.ok(m);
  assert.match(m[1], /\$23\.00\s*<\/t[dh]>\s*$/);
});
test('discount row and discounted total', () => {
  const h = renderCart(items, 10);
  const d = h.match(/<tr class="discount">([\s\S]*?)<\/tr>/);
  assert.ok(d);
  assert.match(d[1], /Discount \(10%\)/);
  assert.match(d[1], /-\$2\.30\s*<\/t[dh]>\s*$/);
  const t = h.match(/<tr class="total">([\s\S]*?)<\/tr>/);
  assert.match(t[1], /\$20\.70\s*<\/t[dh]>\s*$/);
});
test('total row is last row', () => {
  const rows = [...renderCart(items, 10).matchAll(/<tr class="(\w+)"/g)].map((m) => m[1]);
  assert.equal(rows.at(-1), 'total');
  assert.deepEqual(rows.slice(0, 4), ['head', 'line', 'line', 'discount']);
});
test('names are escaped', () => {
  const h = renderCart([{ name: '<script>alert("x")</script> & Co', price: 1, qty: 1 }]);
  assert.ok(!h.includes('<script>'));
  assert.ok(!h.includes('"x"'));
  assert.match(h, /&lt;script&gt;/);
  assert.match(h, /&amp; Co/);
  assert.match(h, /&quot;x&quot;|&#34;x&#34;|&#x22;x&#x22;/);
});
test('single quote escaped', () => {
  const h = renderCart([{ name: "O'Brien", price: 1, qty: 1 }]);
  assert.ok(!h.includes("O'Brien"));
});
