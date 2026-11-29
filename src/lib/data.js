import prices from '../data/prices.json';

// Fixed order: this is the order of the tap buttons (JavaScript would put the numeric key 334 first).
export const VARIETY_KEYS = ['teja', '334', 'byadgi'];
export const BAND_THRESHOLD_PCT = 3;

export function varietyNameTe(key) {
  return prices.varieties[key].nameTe;
}

// Today's rate is the last weekly value. The average is of the four values before it.
// Three percent or more above the average is "above", three percent or more below is
// "below", anything else is "near".
export function analyse(key, data = prices) {
  const variety = data.varieties[key];
  if (!variety) throw new Error(`Unknown variety: ${key}`);
  const weekly = variety.weekly;
  const rate = weekly[weekly.length - 1];
  const previous = weekly.slice(-5, -1);
  const avg = previous.reduce((sum, value) => sum + value, 0) / previous.length;
  const pct = ((rate - avg) * 100) / avg;
  let band = 'near';
  if (pct >= BAND_THRESHOLD_PCT) band = 'above';
  else if (pct <= -BAND_THRESHOLD_PCT) band = 'below';
  return { key, nameTe: variety.nameTe, nameEn: variety.nameEn, rate, avg, pct, band, weekly };
}
