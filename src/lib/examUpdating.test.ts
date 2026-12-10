import { describe, expect, test } from 'vitest';
import { getExamInfo, isExamUpdating } from './examInfo';

const VALID = { previousCode: 'DVA-C02', previousLastExamDate: '2026-11-30', sources: ['https://aws.amazon.com/'], checkedAt: '2026-12-09' };

describe('isExamUpdating', () => {
  test('accepts a complete block', () => {
    expect(isExamUpdating(VALID)).toBe(true);
  });

  test('rejects a missing previous code, missing sources or malformed dates', () => {
    expect(isExamUpdating({ ...VALID, previousCode: ' ' })).toBe(false);
    expect(isExamUpdating({ ...VALID, sources: [] })).toBe(false);
    expect(isExamUpdating({ ...VALID, previousLastExamDate: '2026/11/30' })).toBe(false);
    expect(isExamUpdating({ ...VALID, checkedAt: undefined })).toBe(false);
  });
});

describe('tracks shown as C03 while the notes are still C02-based', () => {
  test.each([
    ['dva-c02', 'DVA-C03', 'DVA-C02', '2026-11-30'],
    ['sap-c02', 'SAP-C03', 'SAP-C02', '2026-11-16'],
    ['mla-c01', 'MLA-C02', 'MLA-C01', '2026-09-28'],
  ])('%s is displayed as %s', (slug, code, previousCode, lastDay) => {
    const info = getExamInfo(slug);
    expect(info?.examCode).toBe(code);
    expect(info?.updating?.previousCode).toBe(previousCode);
    expect(info?.updating?.previousLastExamDate).toBe(lastDay);
    expect(info?.upcoming).toBeUndefined();
    expect(info?.domains.reduce((sum, d) => sum + (d.weight ?? 0), 0)).toBe(100);
  });
});
