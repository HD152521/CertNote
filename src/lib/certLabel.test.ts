import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { certLabel } from './certLabel';

describe('certLabel', () => {
  test('matches the exam code in meta.json for every AWS track', () => {
    const index: unknown = JSON.parse(readFileSync('content/aws-certs/index.json', 'utf8'));
    const list = (Array.isArray(index) ? index : (index as { certs: unknown[] }).certs) as { slug: string; code: string }[];
    for (const c of list.filter((x) => /-[a-z]\d{2}$/.test(x.slug))) {
      expect(certLabel(c.slug).toUpperCase(), c.slug).toBe(c.code);
    }
  });

  test('leaves other slugs as they are', () => {
    expect(certLabel('sqld')).toBe('sqld');
  });
});
