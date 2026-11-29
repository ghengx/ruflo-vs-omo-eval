const OK = { created: ['paid', 'cancelled'], paid: ['shipped', 'cancelled'], shipped: ['delivered'], delivered: [], cancelled: [] };
export const createOrder = (id, lines, total) => ({ id, lines, total, status: 'created', history: ['created'] });
export function transition(order, next) {
  if (!(OK[order.status] || []).includes(next)) throw new Error('bad transition');
  return { ...order, status: next, history: [...order.history, next] };
}
