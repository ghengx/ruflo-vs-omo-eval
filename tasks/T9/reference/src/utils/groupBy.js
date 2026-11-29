export const groupBy = (arr, fn) => arr.reduce((o, x) => { (o[String(fn(x))] ||= []).push(x); return o; }, {});
