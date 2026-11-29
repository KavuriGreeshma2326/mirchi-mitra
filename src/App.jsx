import { useEffect, useMemo, useRef, useState } from 'react';
import { analyse, varietyNameTe } from './lib/data.js';
import { interpret, interpretYesNo } from './lib/matcher.js';
import { buildReply } from './lib/replies.js';
import { T } from './lib/strings.js';
import { useSpeechRecognition } from './hooks/useSpeechRecognition.js';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis.js';
import MicButton from './components/MicButton.jsx';
import ReplyCard from './components/ReplyCard.jsx';
import VarietyButtons from './components/VarietyButtons.jsx';
import DebugPanel from './components/DebugPanel.jsx';

const MAX_FAILURES = 2; // after this many misses in a row, show the tap buttons
const RELISTEN_DELAY_MS = 500; // let the speaker finish before the mic opens again

export default function App() {
  const debug = useMemo(() => new URLSearchParams(window.location.search).get('debug') === '1', []);
  const synth = useSpeechSynthesis();

  const [phase, setPhase] = useState('idle'); // idle, listening, thinking, speaking
  const [notice, setNotice] = useState(T.prompt);
  const [heard, setHeard] = useState(null);
  const [reply, setReply] = useState(null);
  const [banner, setBanner] = useState(null);
  const [showButtons, setShowButtons] = useState(false);
  const [debugInfo, setDebugInfo] = useState(null);
  const [lastError, setLastError] = useState(null);

  const failures = useRef(0); // misses in a row
  const pending = useRef(null); // a variety we asked "is it ...?" about
  const lastSpoken = useRef([T.prompt]);
  const sayToken = useRef(0); // lets a newer action cancel what an older line was about to do
  const listenRef = useRef(() => {});
  const networkRetried = useRef(false); // we retry a speech-service error once before blaming the internet
  const retryTimer = useRef(null);

  // Speak lines (and show them). `then` runs after the speech ends, unless something newer happened.
  const say = (lines, then) => {
    const list = Array.isArray(lines) ? lines : [lines];
    lastSpoken.current = list;
    sayToken.current += 1;
    const token = sayToken.current;
    setPhase('speaking');
    synth.speak(list, (status) => {
      if (token !== sayToken.current || status === 'interrupted') return;
      setPhase('idle');
      if (status === 'none') {
        setBanner(T.noVoice);
        setShowButtons(true);
      }
      if (then) {
        setTimeout(() => {
          if (token === sayToken.current) then();
        }, status === 'spoken' ? RELISTEN_DELAY_MS : 0);
      }
    });
  };

  const answer = (key, quantity = null, predict = false) => {
    failures.current = 0;
    pending.current = null;
    const analysis = analyse(key);
    const lines = buildReply(analysis, quantity, { predict });
    setReply({ analysis, lines });
    setNotice(T.prompt);
    say(lines);
  };

  // Something did not work: say so, listen again, and after two misses in a row show the buttons.
  const retry = (lines) => {
    const list = Array.isArray(lines) ? lines : [lines];
    failures.current += 1;
    setNotice(list.join(' '));
    if (failures.current >= MAX_FAILURES) {
      setShowButtons(true);
      say([...list, T.pressButton]);
      return;
    }
    say(list, () => listenRef.current());
  };

  const askConfirm = (candidate) => {
    pending.current = candidate;
    const line = T.confirm(varietyNameTe(candidate.key));
    setNotice(line);
    say(line, () => listenRef.current());
  };

  const handleHeard = ({ alternatives, confidence }) => {
    networkRetried.current = false;
    // Hearing anything proves the mic and the speech service work, so drop old warnings
    // (except the "no Telugu voice" note, which is about speaking, not listening).
    setBanner((current) => (current === T.noVoice ? current : null));
    const text = (alternatives[0] || '').trim();
    setHeard(text ? { text, faded: false } : null);
    setPhase('thinking');

    if (pending.current && text) {
      const candidate = pending.current;
      pending.current = null;
      const yesNo = interpretYesNo(alternatives);
      setDebugInfo({ alternatives, confidence, result: { type: 'confirmReply', yesNo } });
      if (yesNo === 'yes') {
        answer(candidate.key, candidate.quantity, candidate.predict);
        return;
      }
      if (yesNo === 'no') {
        retry(T.askVariety);
        return;
      }
      // Neither yes nor no: treat it as a fresh question.
    }

    const result = interpret(alternatives, confidence);
    setDebugInfo({ alternatives, confidence, result });
    if (text && result.type === 'noise') setHeard({ text, faded: true });

    switch (result.type) {
      case 'noSpeech':
        retry(T.noSpeech);
        break;
      case 'noise':
        retry(T.noise);
        break;
      case 'askVariety':
        retry(result.predict ? [T.noPredict, T.askVariety] : T.askVariety);
        break;
      case 'offTopic':
        setNotice(T.onlyChilli);
        say(T.onlyChilli);
        break;
      case 'confirm':
        askConfirm({ key: result.key, quantity: result.quantity, predict: result.predict });
        break;
      default:
        answer(result.key, result.quantity, result.predict);
    }
  };

  const handleError = (code) => {
    setLastError(code);
    // Chrome reports "network" whenever its speech service cannot be reached, even for a
    // one-second hiccup on a working connection, so try once more before blaming the internet.
    if (code === 'network' && !networkRetried.current) {
      networkRetried.current = true;
      retryTimer.current = setTimeout(() => listenRef.current(), 800);
      return;
    }
    networkRetried.current = false;
    setPhase('idle');
    if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'audio-capture') {
      setBanner(T.micDenied);
      setShowButtons(true);
      return;
    }
    if (code === 'network') {
      setBanner(T.offline);
      setShowButtons(true);
      return;
    }
    if (code === 'unsupported' || code === 'language-not-supported') {
      setBanner(T.unsupported);
      setShowButtons(true);
      return;
    }
    retry(T.noise);
  };

  const rec = useSpeechRecognition({ lang: 'te-IN', silenceMs: 6000, onResult: handleHeard, onError: handleError });

  listenRef.current = () => {
    if (!rec.supported) return;
    synth.cancel();
    setPhase('listening');
    rec.start();
  };

  useEffect(() => {
    if (!rec.supported) {
      setBanner(T.unsupported);
      setShowButtons(true);
    }
    // Browsers usually block speech before the first tap; the replay button covers that.
    synth.speak([T.prompt], () => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onMic = () => {
    if (phase === 'thinking') return;
    clearTimeout(retryTimer.current);
    networkRetried.current = false;
    if (phase === 'listening') {
      rec.stop();
      setPhase('idle');
      return;
    }
    sayToken.current += 1; // cancel whatever an earlier line was about to do
    if (!rec.supported) {
      setBanner(T.unsupported);
      setShowButtons(true);
      return;
    }
    listenRef.current();
  };

  const onReplay = () => say(lastSpoken.current);

  const onPick = (key) => {
    clearTimeout(retryTimer.current);
    rec.stop();
    synth.cancel();
    setHeard(null);
    answer(key);
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-4 px-4 py-6">
      <header className="text-center">
        <h1 className="text-2xl font-bold text-chilli">{T.appName}</h1>
        <p className="text-base text-neutral-600">Mirchi Mitra</p>
      </header>

      {banner && (
        <div role="status" className="rounded-xl bg-amber-100 p-3 text-base text-amber-900">
          {banner}
        </div>
      )}

      <section aria-live="polite" className="flex items-start gap-3 rounded-2xl bg-white p-4 shadow">
        <p className="flex-1 text-lg font-semibold">{notice}</p>
        <button
          type="button"
          onClick={onReplay}
          aria-label={T.replay}
          className="rounded-xl border-2 border-chilli px-3 py-2 text-lg"
        >
          🔊
        </button>
      </section>

      <MicButton phase={phase} onClick={onMic} />

      {heard && (
        <p className={`rounded-xl bg-white p-3 text-lg shadow ${heard.faded ? 'text-neutral-400' : ''}`}>
          <span className="font-semibold">{T.heardLabel}:</span> {heard.text}
        </p>
      )}

      {showButtons && <VarietyButtons onPick={onPick} />}

      {reply && <ReplyCard reply={reply} onReplay={onReplay} />}

      <footer className="mt-auto text-center">
        <span className="inline-block rounded-full bg-neutral-200 px-3 py-1 text-base">{T.demoBadge}</span>
      </footer>

      {debug && <DebugPanel recognitionSupported={rec.supported} synth={synth} phase={phase} info={debugInfo} lastError={lastError} />}
    </main>
  );
}
