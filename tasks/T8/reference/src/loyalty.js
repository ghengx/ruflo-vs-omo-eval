import { total } from './cart.js';
export const pointsFor = (items, d = 0) => Math.floor(total(items, d) + 1e-9);
export const tier = (p) => (p >= 500 ? 'gold' : p >= 100 ? 'silver' : 'bronze');
