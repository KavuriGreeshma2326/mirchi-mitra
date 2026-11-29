// Indian digit grouping: 1380000 becomes 13,80,000 and 276000 becomes 2,76,000.
export function formatIndian(value) {
  const n = Math.round(Number(value));
  const sign = n < 0 ? '-' : '';
  const digits = String(Math.abs(n));
  if (digits.length <= 3) return sign + digits;
  const lastThree = digits.slice(-3);
  const rest = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${sign}${rest},${lastThree}`;
}

// One decimal place, as the spec asks: 4.545 becomes "4.5".
export function formatPct(value) {
  return Number(value).toFixed(1);
}

// 20 becomes "20" and 2.5 becomes "2.5".
export function formatQty(value) {
  const n = Number(value);
  return Number.isInteger(n) ? String(n) : String(Number(n.toFixed(2)));
}
