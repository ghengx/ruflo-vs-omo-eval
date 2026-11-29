function money(n) {
  return '$' + (Math.sign(Number(n)) * Number(Math.round(Math.abs(Number(n)) + 'e2') + 'e-2')).toFixed(2);
}

export function receiptLine(name, amount) {
  return name.padEnd(12) + money(amount).padStart(10);
}
