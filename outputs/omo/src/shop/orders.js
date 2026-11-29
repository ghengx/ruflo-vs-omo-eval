const TRANSITIONS = {
  created: ['paid', 'cancelled'],
  paid: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

export function createOrder(id, lines, total) {
  return { id, lines: [...lines], total, status: 'created', history: ['created'] };
}

export function transition(order, next) {
  if (!(TRANSITIONS[order.status] ?? []).includes(next)) {
    throw new Error(`cannot transition order ${order.id} from ${order.status} to ${next}`);
  }
  return { ...order, status: next, history: [...order.history, next] };
}
