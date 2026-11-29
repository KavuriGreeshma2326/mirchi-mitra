import { describe, it, expect } from 'vitest';
import { analyse, VARIETY_KEYS } from '../lib/data.js';

describe('analyse (sample data from the spec)', () => {
  it('has the three varieties', () => {
    expect(VARIETY_KEYS).toEqual(['teja', '334', 'byadgi']);
  });
  it('Teja: 13,800 today against a 13,200 average is above', () => {
    const a = analyse('teja');
    expect(a.rate).toBe(13800);
    expect(a.avg).toBe(13200);
    expect(a.pct).toBeCloseTo(4.545, 2);
    expect(a.band).toBe('above');
  });
  it('334: 11,900 today against a 12,300 average is below', () => {
    const a = analyse('334');
    expect(a.rate).toBe(11900);
    expect(a.avg).toBe(12300);
    expect(a.pct).toBeCloseTo(-3.252, 2);
    expect(a.band).toBe('below');
  });
  it('Byadgi: 16,500 today against a 16,450 average is near', () => {
    const a = analyse('byadgi');
    expect(a.rate).toBe(16500);
    expect(a.avg).toBe(16450);
    expect(a.pct).toBeCloseTo(0.304, 2);
    expect(a.band).toBe('near');
  });
});

describe('the 3% rule at its edges', () => {
  const make = (last) => ({
    varieties: { x: { nameTe: 'x', nameEn: 'x', weekly: [90, 100, 100, 100, 100, last] } },
  });
  it('exactly 3% above counts as above', () => {
    expect(analyse('x', make(103)).band).toBe('above');
  });
  it('exactly 3% below counts as below', () => {
    expect(analyse('x', make(97)).band).toBe('below');
  });
  it('just inside 3% counts as near', () => {
    expect(analyse('x', make(102.9)).band).toBe('near');
    expect(analyse('x', make(97.1)).band).toBe('near');
  });
  it('rejects an unknown variety', () => {
    expect(() => analyse('nope')).toThrow();
  });
});
