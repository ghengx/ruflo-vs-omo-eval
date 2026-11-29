export function volumeDiscount(qty) {
  if (qty >= 50) {
    return 15;
  }
  if (qty >= 20) {
    return 10;
  }
  if (qty >= 10) {
    return 5;
  }
  return 0;
}

export function lineTotal(price, qty) {
  const gross = price * qty;
  return gross - Math.round((gross * volumeDiscount(qty)) / 100);
}

export function applyCoupon(subtotal, coupon) {
  const { type, value, min } = coupon;
  if (subtotal < (min || 0)) {
    return 0;
  }
  switch (type) {
    case 'percent':
      return Math.round((subtotal * value) / 100);
    case 'fixed':
      return Math.min(value, subtotal);
    default:
      throw new TypeError(`unknown coupon type: ${type}`);
  }
}
