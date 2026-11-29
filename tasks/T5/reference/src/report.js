const usd = (n) => '$' + (Math.sign(Number(n)) * Number(Math.round(Math.abs(Number(n)) + 'e2') + 'e-2')).toFixed(2);

export function salesSummary(sales) {
  const sum = sales.reduce((acc, s) => acc + s.amount, 0);
  return `Sales: ${usd(sum)} across ${sales.length} orders`;
}
