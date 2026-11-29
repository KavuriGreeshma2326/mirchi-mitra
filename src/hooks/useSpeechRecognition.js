import { useCallback, useEffect, useRef, useState } from 'react';

export function getRecognitionCtor() {
  if (typeof window === 'undefined') return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

// Wraps the browser's speech recognition (Telugu by default).
//   onResult({ alternatives, confidence })  called once per attempt. An empty
//                                           alternatives list means nothing was heard.
//   onError(code)                           mic blocked, no internet, unsupported, ...
// The silence timer only starts once the microphone is actually open, so the
// permission pop-up cannot use up the farmer's 6 seconds.
export function useSpeechRecognition({ lang = 'te-IN', silenceMs = 6000, onResult, onError }) {
  const supported = Boolean(getRecognitionCtor());
  const [listening, setListening] = useState(false);
  const recRef = useRef(null);
  const timerRef = useRef(null);
  const doneRef = useRef(true);
  const handlers = useRef({ onResult, onError });
  handlers.current = { onResult, onError };

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  // Runs the outcome once. Late events from an old attempt are ignored.
  const finish = useCallback((outcome) => {
    if (doneRef.current) return;
    doneRef.current = true;
    clearTimer();
    setListening(false);
    outcome();
  }, []);

  const stop = useCallback(() => {
    clearTimer();
    doneRef.current = true;
    setListening(false);
    try {
      recRef.current?.abort();
    } catch {
      // nothing to abort
    }
  }, []);

  const start = useCallback(() => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      handlers.current.onError?.('unsupported');
      return;
    }
    stop();
    const rec = new Ctor();
    recRef.current = rec;
    rec.lang = lang;
    rec.continuous = false;
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    doneRef.current = false;

    const nothingHeard = () => handlers.current.onResult?.({ alternatives: [], confidence: null });

    rec.onaudiostart = () => {
      clearTimer();
      timerRef.current = setTimeout(
        () =>
          finish(() => {
            try {
              rec.abort();
            } catch {
              // already stopped
            }
            nothingHeard();
          }),
        silenceMs,
      );
    };
    rec.onresult = (event) =>
      finish(() => {
        const result = event.results[event.results.length - 1];
        const alternatives = [];
        for (let i = 0; i < result.length; i += 1) alternatives.push(result[i].transcript);
        const confidence = result.length ? result[0].confidence : null;
        // Some browsers report 0 when they do not know; treat that as unknown.
        handlers.current.onResult?.({ alternatives, confidence: confidence > 0 ? confidence : null });
      });
    rec.onerror = (event) =>
      finish(() => {
        if (event.error === 'no-speech' || event.error === 'aborted') nothingHeard();
        else handlers.current.onError?.(event.error);
      });
    rec.onend = () => finish(nothingHeard);

    try {
      rec.start();
      setListening(true);
    } catch {
      finish(() => handlers.current.onError?.('start-failed'));
    }
  }, [lang, silenceMs, finish, stop]);

  useEffect(() => stop, [stop]);

  return { supported, listening, start, stop };
}
