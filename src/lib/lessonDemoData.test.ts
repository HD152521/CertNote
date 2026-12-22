import { describe, expect, test } from 'vitest';
import { DEMO_SETS } from './lessonDemoData';

describe('lessonDemoData', () => {
  test('자격증별 파일 사이에 데모 키가 겹치지 않는다', () => {
    const keys = DEMO_SETS.flatMap((set) => [...Object.keys(set.FLOWS), ...Object.keys(set.PICKS)]);
    expect(keys.filter((key, i) => keys.indexOf(key) !== i)).toEqual([]);
  });
});
