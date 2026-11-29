const ALLOWED = {
  created: ['paid', 'cancelled'],
  paid: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

export function createOrder(id, lines, total) {
  return { id, lines, total, status: 'created', history: ['created'] };
}

export function transition(order, next) {
  const allowed = ALLOWED[order.status] || [];
  if (!allowed.includes(next)) {
    throw new Error(`illegal transition: ${order.status} -> ${next}`);
  }
  return {
    ...order,
    status: next,
    history: [...order.history, next],
  };
}
