export function summarize(orders) {
  const fulfilled = orders.filter((order) => order.status !== 'cancelled');
  const revenue = fulfilled.reduce((sum, order) => sum + order.total, 0);
  const byStatus = {};
  for (const order of orders) {
    byStatus[order.status] = (byStatus[order.status] ?? 0) + 1;
  }
  return {
    count: orders.length,
    revenue,
    byStatus,
    avgOrder: fulfilled.length === 0 ? 0 : Math.round(revenue / fulfilled.length),
  };
}
