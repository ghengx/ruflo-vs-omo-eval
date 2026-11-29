function money(n) {
  return '$' + Number(n).toFixed(2);
}

export function receiptLine(name, amount) {
  return name.padEnd(12) + money(amount).padStart(10);
}
