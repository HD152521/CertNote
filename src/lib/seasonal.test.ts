import { describe, expect, it } from 'vitest';
import { CHRISTMAS_DECOR, isChristmasSeason } from './seasonal';

describe('isChristmasSeason', () => {
  it('is on from Dec 1 through Christmas Day (KST)', () => {
    expect(isChristmasSeason(new Date('2026-12-01T00:00:00+09:00'))).toBe(CHRISTMAS_DECOR);
    expect(isChristmasSeason(new Date('2026-12-25T23:59:59+09:00'))).toBe(CHRISTMAS_DECOR);
  });
  it('is off outside the season', () => {
    expect(isChristmasSeason(new Date('2026-11-30T23:59:59+09:00'))).toBe(false);
    expect(isChristmasSeason(new Date('2026-12-26T00:00:00+09:00'))).toBe(false);
  });
});
