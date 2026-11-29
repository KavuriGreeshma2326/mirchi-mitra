import { T } from './strings.js';
import { formatIndian, formatPct, formatQty } from './format.js';

export function adviceLine(band, pct) {
  const p = formatPct(Math.abs(pct));
  if (band === 'above') return T.adviceAbove(p);
  if (band === 'below') return T.adviceBelow(p);
  return T.adviceNear;
}

// The answer as a list of short Telugu lines, shown on screen and spoken one by one.
// Order: (optional) "I can't predict", rate, 4-week average, (optional) total for the
// quantity the farmer mentioned, the rule-based line, and the disclaimer last.
export function buildReply(analysis, quantity = null, { predict = false } = {}) {
  const lines = [];
  if (predict) lines.push(T.noPredict);
  lines.push(T.rateLine(analysis.nameTe, formatIndian(analysis.rate)));
  lines.push(T.avgLine(formatIndian(analysis.avg)));
  if (quantity) {
    lines.push(T.totalLine(formatQty(quantity), formatIndian(analysis.rate * quantity)));
  }
  lines.push(adviceLine(analysis.band, analysis.pct));
  lines.push(T.disclaimer);
  return lines;
}
