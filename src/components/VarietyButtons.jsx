import { VARIETY_KEYS, varietyNameTe } from '../lib/data.js';
import { T } from '../lib/strings.js';

// Tap fallback: the same answer as speaking, for noisy yards or phones without a mic.
export default function VarietyButtons({ onPick }) {
  return (
    <section aria-label={T.pressButton} className="grid grid-cols-1 gap-3">
      <p className="text-center text-lg font-semibold">{T.pressButton}</p>
      {VARIETY_KEYS.map((key) => (
        <button
          key={key}
          type="button"
          onClick={() => onPick(key)}
          className="rounded-2xl border-2 border-chilli bg-white py-4 text-xl font-bold text-chilli shadow active:bg-chilli active:text-white"
        >
          {varietyNameTe(key)}
        </button>
      ))}
    </section>
  );
}
