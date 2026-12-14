import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { kubeStrings } from './i18n';

const HANGUL = /[ㄱ-ㆎ가-힣]/;
const FILES = ['KubeLab.tsx', 'ClusterStrip.tsx'];

const stripComments = (src: string) =>
  src.replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/ .*$/gm, '');

describe('kube-lab component strings', () => {
  it.each(FILES)('%s has no hard-coded Korean outside comments', (file) => {
    const src = stripComments(readFileSync(new URL(`./${file}`, import.meta.url), 'utf8'));
    expect(src.split('\n').filter((l) => HANGUL.test(l))).toEqual([]);
  });

  it('English dictionary has every key of the Korean one and no Hangul', () => {
    const ko = kubeStrings('ko');
    const en = kubeStrings('en');
    expect(Object.keys(en)).toEqual(Object.keys(ko));
    expect(HANGUL.test(JSON.stringify(en))).toBe(false);
  });

  it('says it is a simulator in both languages', () => {
    expect(kubeStrings('ko').notice).toContain('시뮬레이터');
    expect(kubeStrings('en').notice).toContain('simulator');
  });
});
