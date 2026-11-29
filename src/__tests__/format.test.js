import { describe, it, expect } from 'vitest';
import { formatIndian, formatPct, formatQty } from '../lib/format.js';

describe('formatIndian', () => {
  it('uses Indian digit grouping', () => {
    expect(formatIndian(0)).toBe('0');
    expect(formatIndian(950)).toBe('950');
    expect(formatIndian(13800)).toBe('13,800');
    expect(formatIndian(276000)).toBe('2,76,000');
    expect(formatIndian(1380000)).toBe('13,80,000');
    expect(formatIndian(1250000)).toBe('12,50,000');
  });
  it('rounds to a whole rupee', () => {
    expect(formatIndian(16450.4)).toBe('16,450');
  });
});

describe('formatPct and formatQty', () => {
  it('shows one decimal for percentages', () => {
    expect(formatPct(4.5454)).toBe('4.5');
    expect(formatPct(3.252)).toBe('3.3');
    expect(formatPct(0.304)).toBe('0.3');
  });
  it('shows whole quantities without decimals', () => {
    expect(formatQty(20)).toBe('20');
    expect(formatQty(2.5)).toBe('2.5');
  });
});
