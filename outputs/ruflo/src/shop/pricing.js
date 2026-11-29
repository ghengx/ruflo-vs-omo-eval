// Volume pricing helpers. All money values are integer cents.

export function volumeDiscount(qty) {
  if (qty >= 50) return 15;
  if (qty >= 20) return 10;
  if (qty >= 10) return 5;
  return 0;
}

export function lineTotal(price, qty) {
  const gross = price * qty;
  return gross - Math.round((gross * volumeDiscount(qty)) / 100);
}

export function applyCoupon(subtotal, coupon) {
  const min = coupon.min || 0;
  if (subtotal < min) return 0;
  if (coupon.type === 'percent') {
    return Math.round((subtotal * coupon.value) / 100);
  }
  if (coupon.type === 'fixed') {
    return Math.min(coupon.value, subtotal);
  }
  throw new TypeError(`Unknown coupon type: ${coupon.type}`);
}
