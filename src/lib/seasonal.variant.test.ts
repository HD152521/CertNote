import { describe, expect, it } from 'vitest';
import { CHRISTMAS_VARIANT, XMAS_VARIANTS, showXmasVariant } from './seasonal';

describe('크리스마스 장식 모양', () => {
  it('고른 모양은 정의된 셋 중 하나이고, 평소엔 그 하나만 그린다', () => {
    expect(XMAS_VARIANTS).toContain(CHRISTMAS_VARIANT);
    expect(XMAS_VARIANTS.filter(showXmasVariant)).toEqual([CHRISTMAS_VARIANT]);
  });
});
