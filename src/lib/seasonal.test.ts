import { describe, expect, it } from 'vitest';
import { activeChristmasVariant, CHRISTMAS_VARIANT } from './seasonal';

describe('activeChristmasVariant', () => {
  it('is on from Dec 1 through Christmas Day (KST)', () => {
    expect(activeChristmasVariant(new Date('2026-12-01T00:00:00+09:00'))).toBe(CHRISTMAS_VARIANT);
    expect(activeChristmasVariant(new Date('2026-12-25T23:59:59+09:00'))).toBe(CHRISTMAS_VARIANT);
  });
  it('is off outside the season', () => {
    expect(activeChristmasVariant(new Date('2026-11-30T23:59:59+09:00'))).toBeNull();
    expect(activeChristmasVariant(new Date('2026-12-26T00:00:00+09:00'))).toBeNull();
  });
});
