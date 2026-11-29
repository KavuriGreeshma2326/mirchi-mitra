import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import App from '../App.jsx';
import { T } from '../lib/strings.js';

// A stand-in for the browser's speech recognition that plays back a script of outcomes.
class FakeRecognition {
  static script = [];
  static started = 0;
  start() {
    FakeRecognition.started += 1;
    const step = FakeRecognition.script.shift() || { text: '' };
    setTimeout(() => {
      this.onaudiostart?.();
      if (step.error) this.onerror?.({ error: step.error });
      else this.onresult?.({ results: [[{ transcript: step.text, confidence: 0.9 }]] });
      this.onend?.();
    }, 0);
  }
  abort() {}
}

const tapMic = () => fireEvent.click(screen.getByRole('button', { name: new RegExp(T.tapToSpeak) }));
const WAIT = { timeout: 3000 };

describe('speech service errors', () => {
  beforeEach(() => {
    FakeRecognition.script = [];
    FakeRecognition.started = 0;
    window.SpeechRecognition = FakeRecognition;
    window.history.pushState({}, '', '/');
  });
  afterEach(() => {
    cleanup();
    delete window.SpeechRecognition;
  });

  it('retries once after a network blip and then answers', async () => {
    FakeRecognition.script = [{ error: 'network' }, { text: 'తేజ రేటు ఎంత' }];
    render(<App />);
    tapMic();
    expect((await screen.findAllByText(/13,800/, {}, WAIT)).length).toBeGreaterThan(0);
    expect(screen.queryByText(T.offline)).toBeNull();
    expect(FakeRecognition.started).toBe(2);
  });

  it('after two network errors it explains and shows the tap buttons', async () => {
    FakeRecognition.script = [{ error: 'network' }, { error: 'network' }];
    render(<App />);
    tapMic();
    expect(await screen.findByText(T.offline, {}, WAIT)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'తేజ' })).toBeTruthy();
    expect(FakeRecognition.started).toBe(2);
  });

  it('clears the old warning once something is heard again', async () => {
    FakeRecognition.script = [{ error: 'network' }, { error: 'network' }, { text: '334' }];
    render(<App />);
    tapMic();
    await screen.findByText(T.offline, {}, WAIT);
    tapMic();
    expect((await screen.findAllByText(/11,900/, {}, WAIT)).length).toBeGreaterThan(0);
    expect(screen.queryByText(T.offline)).toBeNull();
  });

  it('shows the microphone message when permission is denied', async () => {
    FakeRecognition.script = [{ error: 'not-allowed' }];
    render(<App />);
    tapMic();
    expect(await screen.findByText(T.micDenied, {}, WAIT)).toBeTruthy();
  });

  it('shows the last error and the online flag in the debug panel', async () => {
    window.history.pushState({}, '', '/?debug=1');
    FakeRecognition.script = [{ error: 'not-allowed' }];
    render(<App />);
    tapMic();
    await screen.findByText(T.micDenied, {}, WAIT);
    expect(screen.getByText(/Last recognition error: not-allowed/)).toBeTruthy();
    expect(screen.getByText(/Browser says online/)).toBeTruthy();
  });
});
