import { describe, expect, test } from 'vitest';
import { remainingSeconds } from './useDeadlineTimer';

describe('remainingSeconds 경계값', () => {
  const D = 1_000_000;
  test('마감 직전 1ms 남아도 1초로 올림한다(0 은 마감 시각 이후에만)', () => {
    expect(remainingSeconds(D, D - 1)).toBe(1);
  });
  test('정확히 마감 시각이면 0', () => {
    expect(remainingSeconds(D, D)).toBe(0);
  });
  test('마감이 지나도 음수가 되지 않는다', () => {
    expect(remainingSeconds(D, D + 1)).toBe(0);
    expect(remainingSeconds(D, D + 3_600_000)).toBe(0);
  });
  test('초 경계에서 올림이 맞다', () => {
    expect(remainingSeconds(D, D - 1000)).toBe(1);
    expect(remainingSeconds(D, D - 1001)).toBe(2);
    expect(remainingSeconds(D, D - 59_999)).toBe(60);
    expect(remainingSeconds(D, D - 60_000)).toBe(60);
  });
});
