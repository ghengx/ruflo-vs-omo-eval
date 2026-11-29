export const truncate = (s, max) => (max < 1 ? '' : s.length <= max ? s : s.slice(0, max - 1) + '…');
