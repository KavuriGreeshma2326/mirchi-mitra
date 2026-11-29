import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import App from '../App.jsx';

describe('main screen without speech support (for example a browser that has none)', () => {
  beforeEach(() => {
    delete window.SpeechRecognition;
    delete window.webkitSpeechRecognition;
    window.history.pushState({}, '', '/');
  });
  afterEach(() => {
    cleanup();
    window.history.pushState({}, '', '/');
  });

  it('still renders the prompt, the mic button and the DEMO DATA badge', () => {
    render(<App />);
    expect(screen.getAllByText(/ఏ రకం మిర్చి రేటు కావాలి/).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /మాట్లాడటానికి నొక్కండి/ })).toBeTruthy();
    expect(screen.getByText(/DEMO DATA/)).toBeTruthy();
  });

  it('shows the three tap buttons and the explanation line', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: 'తేజ' })).toBeTruthy();
    expect(screen.getByRole('button', { name: '334' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'బ్యాడిగి' })).toBeTruthy();
    expect(screen.getByRole('status').textContent).toContain('Chrome');
  });

  it('hides the debug panel unless ?debug=1 is in the address', () => {
    render(<App />);
    expect(screen.queryByText('DEBUG')).toBeNull();
    cleanup();
    window.history.pushState({}, '', '/?debug=1');
    render(<App />);
    expect(screen.getByText('DEBUG')).toBeTruthy();
  });
});
