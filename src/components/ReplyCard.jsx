import PriceChart from './PriceChart.jsx';
import { formatIndian } from '../lib/format.js';
import { T } from '../lib/strings.js';

export default function ReplyCard({ reply, onReplay }) {
  const { analysis, lines } = reply;
  return (
    <section className="rounded-2xl bg-white p-4 shadow" aria-label={analysis.nameTe}>
      <p className="text-center text-lg font-semibold text-neutral-700">{analysis.nameTe}</p>
      <p className="text-center text-4xl font-extrabold text-chilli">₹{formatIndian(analysis.rate)}</p>
      <p className="text-center text-base text-neutral-600">{T.perQuintal}</p>
      <PriceChart values={analysis.weekly} />
      <ul className="space-y-2">
        {lines.map((line) => (
          <li key={line} className="text-lg leading-snug">
            {line}
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={onReplay}
        className="mt-4 w-full rounded-xl border-2 border-chilli py-3 text-lg font-semibold text-chilli"
      >
        🔊 {T.replay}
      </button>
    </section>
  );
}
