import { describe, expect, test } from 'vitest';
import { LAYERS, SERVICES, liveZones } from './lessonDemos';

const owner = (layer: string, service: (typeof SERVICES)[number]) => LAYERS.find((l) => l.name === layer)!.owner[service];

describe('lessonDemos', () => {
  test('한 AZ 에만 두면 정전 때 살아 있는 서버가 없다', () => {
    expect(liveZones('single', true)).toEqual([]);
  });

  test('두 AZ 에 나누면 정전 때 AZ-b 가 남는다', () => {
    expect(liveZones('multi', true)).toEqual([1]);
    expect(liveZones('multi', false)).toEqual([0, 1]);
  });

  test('운영체제 패치는 EC2 만 고객 책임이다', () => {
    expect(SERVICES.filter((s) => owner('운영체제 패치', s) === 'customer')).toEqual(['EC2']);
  });

  test('데이터와 접근 권한은 모든 서비스에서 고객 책임이다', () => {
    for (const service of SERVICES) {
      expect(owner('데이터', service)).toBe('customer');
      expect(owner('접근 권한(IAM)', service)).toBe('customer');
    }
  });
});
