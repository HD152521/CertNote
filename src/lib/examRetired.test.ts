import { describe, expect, test } from 'vitest';
import { getExamInfo, isExamRetired } from './examInfo';

const VALID = { lastExamDate: '2026-03-31', sources: ['https://aws.amazon.com/'], checkedAt: '2026-12-08' };

describe('isExamRetired', () => {
  test('accepts a retirement with or without a successor', () => {
    expect(isExamRetired(VALID)).toBe(true);
    expect(isExamRetired({ ...VALID, successor: 'SOA-C03' })).toBe(true);
  });

  test('rejects missing sources or malformed dates', () => {
    expect(isExamRetired({ ...VALID, sources: [] })).toBe(false);
    expect(isExamRetired({ ...VALID, lastExamDate: '2026/03/31' })).toBe(false);
  });
});

describe('retired tracks in content/exam-info', () => {
  test('MLS-C01 has no successor and SOA-C02 points to SOA-C03', () => {
    expect(getExamInfo('mls-c01')?.retired?.lastExamDate).toBe('2026-03-31');
    expect(getExamInfo('mls-c01')?.retired?.successor).toBeUndefined();
    expect(getExamInfo('soa-c02')?.retired?.successor).toBe('SOA-C03');
  });

  test('current tracks are not marked as retired', () => {
    expect(getExamInfo('saa-c03')?.retired).toBeUndefined();
  });
});
