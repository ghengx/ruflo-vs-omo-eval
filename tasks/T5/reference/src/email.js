function price(n) {
  return '$' + (Math.sign(Number(n)) * Number(Math.round(Math.abs(Number(n)) + 'e2') + 'e-2')).toFixed(2);
}

export function orderEmail(order) {
  return {
    subject: `Order ${order.id} confirmed`,
    body: `Thanks ${order.customer}! Your total is ${price(order.total)}.`,
  };
}
