import http from 'node:http';
import { total } from './cart.js';
import { pointsFor, tier } from './loyalty.js';

function send(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(body));
}

export function createServer() {
  return http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    if (req.method === 'GET' && url.pathname === '/health') {
      return send(res, 200, { ok: true });
    }
    if (req.method === 'GET' && url.pathname === '/api/total') {
      let items;
      try { items = JSON.parse(url.searchParams.get('items')); } catch { items = null; }
      if (!Array.isArray(items) || !items.every((i) => i && typeof i.price === 'number' && typeof i.qty === 'number')) {
        return send(res, 400, { error: 'items must be a JSON array of {price, qty}' });
      }
      return send(res, 200, { total: total(items, Number(url.searchParams.get('discount') || 0)) });
    }
    if (req.method === 'GET' && url.pathname === '/api/points') {
      let items;
      try { items = JSON.parse(url.searchParams.get('items')); } catch { items = null; }
      if (!Array.isArray(items) || !items.every((i) => i && typeof i.price === 'number' && typeof i.qty === 'number')) {
        return send(res, 400, { error: 'items must be a JSON array of {price, qty}' });
      }
      const points = pointsFor(items, Number(url.searchParams.get('discount') || 0));
      return send(res, 200, { points, tier: tier(points) });
    }
    return send(res, 404, { error: 'not found' });
  });
}
