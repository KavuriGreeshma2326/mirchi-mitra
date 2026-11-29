import { useCallback, useEffect, useState } from 'react';

const normLang = (lang) => String(lang || '').toLowerCase().replace('_', '-');

export function pickTeluguVoice(voices) {
  const list = voices || [];
  return (
    list.find((v) => normLang(v.lang) === 'te-in') ||
    list.find((v) => normLang(v.lang).startsWith('te')) ||
    null
  );
}

function hasSynthesis() {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

// Wraps the browser's text to speech. We only speak when the device really has a
// Telugu voice, because a wrong-language voice reading Telugu text sounds like noise.
export function useSpeechSynthesis() {
  const supported = hasSynthesis();
  const [voices, setVoices] = useState([]);

  useEffect(() => {
    if (!supported) return undefined;
    const synth = window.speechSynthesis;
    const load = () => setVoices(synth.getVoices());
    load();
    synth.addEventListener?.('voiceschanged', load);
    return () => synth.removeEventListener?.('voiceschanged', load);
  }, [supported]);

  const voice = pickTeluguVoice(voices);

  // Speaks each line as its own utterance (very long utterances get cut off in some
  // browsers). onEnd receives 'spoken', 'none' (no Telugu voice, or an error) or
  // 'interrupted' (something else started speaking or the farmer tapped the mic).
  const speak = useCallback(
    (lines, onEnd) => {
      const list = (Array.isArray(lines) ? lines : [lines]).filter(Boolean);
      const finish = (status) => {
        if (onEnd) setTimeout(() => onEnd(status), 0);
      };
      if (!supported || list.length === 0) {
        finish('none');
        return;
      }
      const chosen = pickTeluguVoice(window.speechSynthesis.getVoices());
      if (!chosen) {
        finish('none');
        return;
      }
      window.speechSynthesis.cancel();
      let settled = false;
      const settle = (status) => {
        if (settled) return;
        settled = true;
        finish(status);
      };
      list.forEach((text, index) => {
        const utterance = new window.SpeechSynthesisUtterance(text);
        utterance.voice = chosen;
        utterance.lang = chosen.lang || 'te-IN';
        utterance.rate = 0.9;
        utterance.onerror = (event) =>
          settle(event.error === 'interrupted' || event.error === 'canceled' ? 'interrupted' : 'none');
        if (index === list.length - 1) utterance.onend = () => settle('spoken');
        window.speechSynthesis.speak(utterance);
      });
    },
    [supported],
  );

  const cancel = useCallback(() => {
    if (supported) window.speechSynthesis.cancel();
  }, [supported]);

  return { supported, voices, voice, voiceAvailable: Boolean(voice), speak, cancel };
}
