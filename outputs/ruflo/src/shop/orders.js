/**
 * Immutable order state machine.
 */

const ALLOWED = {
  created: ['paid', 'cancelled'],
  paid: ['shipped', 'cancelled'],
  shipped: ['delivered'],
};

/** Create a new order in the 'created' state. */
export function createOrder(id, lines, total) {
  return {
    id,
    lines,
    total,
    status: 'created',
    history: ['created'],
  };
}

/**
 * Transition an order to `next` status, returning a NEW order object.
 * The original order and its history array are never mutated.
 * Throws Error for disallowed transitions.
 */
export function transition(order, next) {
  const allowed = ALLOWED[order.status] || [];
  if (!allowed.includes(next)) {
    throw new Error(`invalid transition: ${order.status} -> ${next}`);
  }
  return {
    ...order,
    status: next,
    history: [...order.history, next],
  };
}
