import { T } from '../lib/strings.js';

const WIDTH = 320;
const HEIGHT = 120;
const PAD = 16;

// A plain SVG line of the last 8 weekly prices. Today's point is the big red dot.
export default function PriceChart({ values }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const points = values.map((value, index) => {
    const x = PAD + (index * (WIDTH - 2 * PAD)) / (values.length - 1);
    const y = HEIGHT - PAD - ((value - min) / span) * (HEIGHT - 2 * PAD);
    return [x, y];
  });
  const last = points[points.length - 1];
  return (
    <figure className="my-3">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={T.chartLabel} className="w-full">
        <polyline
          points={points.map((p) => p.join(',')).join(' ')}
          fill="none"
          stroke="#8e0000"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {points.slice(0, -1).map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="3.5" fill="#8e0000" />
        ))}
        <circle cx={last[0]} cy={last[1]} r="8" fill="#c62828" stroke="#ffffff" strokeWidth="2" />
      </svg>
      <figcaption className="text-center text-base text-neutral-600">{T.chartLabel}</figcaption>
    </figure>
  );
}
