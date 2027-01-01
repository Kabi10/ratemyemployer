import { describe, expect, it } from 'vitest';
import { fineAmount } from './walls';

describe('fineAmount', () => {
  it('reads the fine and ignores a ban', () => {
    expect(fineAmount('$429,000 and a 2-year ban')).toBe(429000);
    expect(fineAmount('$1,050,000')).toBe(1050000);
    expect(fineAmount('$750')).toBe(750);
  });
  it('counts a ban or warning without a fine as zero', () => {
    expect(fineAmount('5-year ban')).toBe(0);
    expect(fineAmount(null)).toBe(0);
  });
});
