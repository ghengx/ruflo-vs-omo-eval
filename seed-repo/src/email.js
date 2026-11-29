function price(n) {
  return '$' + Number(n).toFixed(2);
}

export function orderEmail(order) {
  return {
    subject: `Order ${order.id} confirmed`,
    body: `Thanks ${order.customer}! Your total is ${price(order.total)}.`,
  };
}
