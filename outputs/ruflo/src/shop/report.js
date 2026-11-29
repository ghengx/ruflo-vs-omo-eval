// Order reporting. All money values are integer cents.

export function summarize(orders) {
  const byStatus = {};
  let revenue = 0;
  let nonCancelled = 0;

  for (const order of orders) {
    byStatus[order.status] = (byStatus[order.status] || 0) + 1;
    if (order.status !== 'cancelled') {
      revenue += order.total;
      nonCancelled += 1;
    }
  }

  return {
    count: orders.length,
    revenue,
    byStatus,
    avgOrder: nonCancelled === 0 ? 0 : Math.round(revenue / nonCancelled),
  };
}
