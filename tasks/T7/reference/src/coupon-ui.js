export function renderCouponStatus(r, code) {
  const c = String(code).toUpperCase();
  if (r.applied) return `<div class="coupon applied">Coupon ${c} applied: ${r.pct}% off</div>`;
  const m = { unknown: `Coupon ${c} is not valid`, expired: `Coupon ${c} has expired`, min_total: `Coupon ${c} needs a larger order` }[r.reason];
  return `<div class="coupon error">${m}</div>`;
}
