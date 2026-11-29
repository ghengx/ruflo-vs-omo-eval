const U = { ms: 1, s: 1000, m: 60000, h: 3600000, d: 86400000 };
export function parseDuration(str) {
  const parts = String(str).trim().split(/\s+/);
  if (!parts[0]) throw new TypeError('empty');
  let t = 0;
  for (const p of parts) {
    const m = /^(\d+(?:\.\d+)?|\.\d+)(ms|s|m|h|d)$/.exec(p);
    if (!m) throw new TypeError('bad part ' + p);
    t += Number(m[1]) * U[m[2]];
  }
  return Math.round(t);
}
