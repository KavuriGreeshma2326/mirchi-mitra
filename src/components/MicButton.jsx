import { T } from '../lib/strings.js';

function MicIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-20 w-20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="2.5" width="6" height="12" rx="3" fill="currentColor" stroke="none" />
      <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0" />
      <path d="M12 18v3.5" />
      <path d="M8.5 21.5h7" />
    </svg>
  );
}

const LABELS = {
  idle: T.tapToSpeak,
  listening: T.listening,
  thinking: T.thinking,
  speaking: T.speaking,
};

export default function MicButton({ phase, onClick }) {
  const listening = phase === 'listening';
  const label = LABELS[phase] || T.tapToSpeak;
  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={onClick}
        aria-pressed={listening}
        aria-label={label}
        className={`flex h-40 w-40 items-center justify-center rounded-full text-white shadow-lg transition focus:outline-none focus:ring-4 focus:ring-chilli-dark ${
          listening ? 'animate-pulse bg-chilli-dark' : 'bg-chilli'
        }`}
      >
        <MicIcon />
      </button>
      <p className="text-center text-lg font-semibold" aria-live="polite">
        {label}
      </p>
    </div>
  );
}
