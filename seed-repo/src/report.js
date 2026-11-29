const usd = (n) => '$' + Number(n).toFixed(2);

export function salesSummary(sales) {
  const sum = sales.reduce((acc, s) => acc + s.amount, 0);
  return `Sales: ${usd(sum)} across ${sales.length} orders`;
}
