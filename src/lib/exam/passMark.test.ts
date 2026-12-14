import { describe, expect, test } from 'vitest';
import { PASS_MARK, passMarkFor } from './examService';

describe('passMarkFor — 자격증별 모의고사 합격선', () => {
  test.each([['cka', 66], ['ckad', 66], ['cks', 67], ['saa-c03', 72], ['sqld', 72]])('%s 는 %i%%', (slug, mark) => {
    expect(passMarkFor([slug, slug])).toBe(mark);
  });

  test('여러 자격증이 섞이거나 문항이 없으면 기본 합격선이다', () => {
    expect(passMarkFor(['cka', 'cks'])).toBe(PASS_MARK);
    expect(passMarkFor(['cka', 'saa-c03'])).toBe(PASS_MARK);
    expect(passMarkFor([])).toBe(PASS_MARK);
  });
});
