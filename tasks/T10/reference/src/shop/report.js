export function summarize(orders) {
  const live = orders.filter((o) => o.status !== 'cancelled');
  const revenue = live.reduce((s, o) => s + o.total, 0);
  const byStatus = {}; for (const o of orders) byStatus[o.status] = (byStatus[o.status] || 0) + 1;
  return { count: orders.length, revenue, byStatus, avgOrder: live.length ? Math.round(revenue / live.length) : 0 };
}
