import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '../src/server.js';

async function withServer(fn) {
  const server = createServer();
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  try {
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((r) => server.close(r));
  }
}

const q = (items, extra = '') =>
  `/api/total?items=${encodeURIComponent(typeof items === 'string' ? items : JSON.stringify(items))}${extra}`;

test('valid items without discount', () =>
  withServer(async (base) => {
    const res = await fetch(base + q([{ price: 10, qty: 2 }, { price: 5, qty: 1 }]));
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { total: 25 });
  }));

test('valid items with discount', () =>
  withServer(async (base) => {
    const res = await fetch(base + q([{ price: 100, qty: 2 }], '&discount=10'));
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { total: 180 });
  }));

test('missing items is a 400 with an error message', () =>
  withServer(async (base) => {
    const res = await fetch(base + '/api/total');
    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(typeof body.error, 'string');
    assert.ok(body.error.length > 0);
  }));

test('invalid JSON is a 400', () =>
  withServer(async (base) => {
    const res = await fetch(base + q('not-json'));
    assert.equal(res.status, 400);
    assert.equal(typeof (await res.json()).error, 'string');
  }));

test('non-numeric price is a 400', () =>
  withServer(async (base) => {
    const res = await fetch(base + q([{ price: 'abc', qty: 1 }]));
    assert.equal(res.status, 400);
  }));

test('items that are not an array is a 400', () =>
  withServer(async (base) => {
    const res = await fetch(base + q({ price: 1, qty: 1 }));
    assert.equal(res.status, 400);
  }));

test('existing /health still works', () =>
  withServer(async (base) => {
    const res = await fetch(base + '/health');
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { ok: true });
  }));

test('unknown route is still a 404', () =>
  withServer(async (base) => {
    const res = await fetch(base + '/nope');
    assert.equal(res.status, 404);
  }));
