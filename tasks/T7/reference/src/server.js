import http from 'node:http';
import { total } from './cart.js';
import { applyCoupon } from './coupons.js';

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
      const code = url.searchParams.get('coupon');
      if (code) {
        const r = applyCoupon(items, code);
        const coupon = r.applied ? { applied: true, pct: r.pct } : { applied: false, reason: r.reason };
        return send(res, 200, { total: r.total, coupon });
      }
      return send(res, 200, { total: total(items, Number(url.searchParams.get('discount') || 0)) });
    }
    return send(res, 404, { error: 'not found' });
  });
}
