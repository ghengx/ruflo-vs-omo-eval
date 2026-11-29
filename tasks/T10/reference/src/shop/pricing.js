export const volumeDiscount = (qty) => (qty >= 50 ? 15 : qty >= 20 ? 10 : qty >= 10 ? 5 : 0);
export const lineTotal = (price, qty) => price * qty - Math.round((price * qty * volumeDiscount(qty)) / 100);
export function applyCoupon(subtotal, coupon) {
  if (coupon.type !== 'percent' && coupon.type !== 'fixed') throw new TypeError('type');
  if (subtotal < (coupon.min || 0)) return 0;
  return coupon.type === 'percent' ? Math.round((subtotal * coupon.value) / 100) : Math.min(coupon.value, subtotal);
}
