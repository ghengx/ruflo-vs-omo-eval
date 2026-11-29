export function summarize(orders) {
  const count = orders.length;
  const byStatus = {};
  for (const o of orders) {
    byStatus[o.status] = (byStatus[o.status] || 0) + 1;
  }
  const active = orders.filter((o) => o.status !== 'cancelled');
  const revenue = active.reduce((acc, o) => acc + o.total, 0);
  const avgOrder = active.length === 0 ? 0 : Math.round(revenue / active.length);
  return { count, revenue, byStatus, avgOrder };
}
