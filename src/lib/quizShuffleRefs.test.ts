import { describe, expect, test } from 'vitest';
import { parseBlocks, type ParsedBlock } from './quizShuffle';
import {
  applyOrderWithRefs,
  enPairDecision,
  refModeSkipReason,
  scanLetterRefs,
  verifyShuffledWithRefs,
} from './quizShuffleRefs';

function make(expl: string, stem = '**문제 1.** 가장 적절한 것은?', answer = 'B'): string[] {
  return [stem, '', 'A) 첫째', 'B) 둘째', 'C) 셋째', 'D) 넷째', '', `**정답: ${answer}**`, expl, ''];
}
function block(lines: string[]): ParsedBlock {
  const r = parseBlocks(lines)[0];
  if (!r.ok) throw new Error(r.reason);
  return r.block;
}
const letters = (t: string, lang: 'ko' | 'en' = 'ko') => scanLetterRefs(t, lang).refs.map((r) => r.letter).join('');

describe('scanLetterRefs', () => {
  test('문장 경계의 글자 목록·괄호·A) 꼴을 참조로 식별한다', () => {
    expect(letters('해설: A·C는 틀렸다. D는 비용이 크다.')).toBe('ACD');
    expect(letters('Lambda(A)는 짧고 SQS(C)는 길다')).toBe('AC');
    expect(letters('A) SQS\nB) SNS')).toBe('AB');
    expect(letters('정답은 B 이다. 보기 C는 오답이다.')).toBe('BC');
    expect(letters('A(Macie)는 PII, B(Inspector)는 스캔')).toBe('AB');
  });

  test('장면 라벨(계정 A, A 레코드)은 참조가 아니라 미분류로 센다', () => {
    const s = scanLetterRefs('계정 A의 역할이 계정 B를 신뢰한다', 'ko');
    expect(s.refs).toEqual([]);
    expect(s.unclassified).toBe(2);
    expect(scanLetterRefs('Route 53 A 레코드', 'ko').unclassified).toBe(1);
  });

  test('코드 span 안의 글자는 무시한다', () => {
    expect(scanLetterRefs('`A` 레코드와 ```\nB\n``` 블록', 'ko')).toEqual({ refs: [], unclassified: 0 });
  });

  test('영어 관사 A 는 참조도 미분류도 아니다', () => {
    expect(scanLetterRefs('A company runs it. B is wrong.', 'en')).toEqual({ refs: [{ index: 19, letter: 'B' }], unclassified: 0 });
  });
});

describe('scanLetterRefs: 슬래시·가운뎃점·쉼표 목록', () => {
  test('슬래시 목록 A/C/D 와 괄호 목록 (C/D) 를 참조로 식별한다', () => {
    expect(letters('A/C/D는 애플리케이션 영역이라 무관하다.')).toBe('ACD');
    expect(letters('Container Insights(C/D)는 수단이 아니다.')).toBe('CD');
    expect(letters('PutMetricData(B)와 (C/D)')).toBe('BCD');
    expect(letters('A와 B/D는 오답이다.')).toBe('ABD');
  });
  test('가운뎃점·쉼표 목록(A·C, A, C)도 식별한다', () => {
    expect(letters('A·C는 무관하다.')).toBe('AC');
    expect(letters('따라서 A, C는 오답이다.')).toBe('AC');
  });
  test('영어 슬래시 목록', () => {
    expect(letters('A/C/D are unrelated to the bootstrap.', 'en')).toBe('ACD');
    expect(letters('Insights (C/D) are resource metrics.', 'en')).toBe('CD');
  });
  test('A/B 테스트·URL·경로 같은 슬래시는 참조로 보지 않는다', () => {
    expect(letters('A/B 테스트로 점진 배포한다')).toBe('');
    expect(letters('Use A/B testing to compare.', 'en')).toBe('');
    expect(letters('경로 s3://bucket/A/B/file 과 I/O')).toBe('');
  });
  test('슬래시 목록 글자를 한 번에 치환한다(연쇄 치환 없음)', () => {
    const lines = make('해설: A/C/D는 무관하다. (C/D)도 같다.');
    const b = block(lines);
    const order = [2, 0, 3, 1]; // 새 A=옛 C, 새 B=옛 A, 새 C=옛 D, 새 D=옛 B
    const out = applyOrderWithRefs(lines, b, order, 'ko');
    // 옛 A→B, 옛 C→A, 옛 D→C
    expect(out[8]).toBe('해설: B/A/C는 무관하다. (A/C)도 같다.');
    expect(verifyShuffledWithRefs(b, out, order, 'ko')).toBeNull();
  });
});

describe('refModeSkipReason', () => {
  test('글자 참조만 있는 문항은 섞을 수 있다', () => {
    expect(refModeSkipReason(block(make('해설: A는 틀렸다. C는 비싸다.')), 'ko')).toBeNull();
  });
  test('모호한 글자가 있으면 skip', () => {
    expect(refModeSkipReason(block(make('해설: 계정 A의 Role')), 'ko')).toBe('ambiguous-letter');
  });
  test('지문에 참조 꼴이 있으면 skip', () => {
    expect(refModeSkipReason(block(make('해설: 정답.', '**문제 1.** 보기 A 와 다른 것은?')), 'ko')).toBe('ref-in-stem-or-choices');
  });
  test('모두/둘 다 보기는 계속 skip', () => {
    const lines = ['**문제 1.** x?', 'A) 첫째', 'B) 둘째', 'C) A와 B 모두', 'D) 넷째', '**정답: B**', '해설: A는 틀림'];
    expect(refModeSkipReason(block(lines), 'ko')).toBe('cross-choice');
  });
});

describe('applyOrderWithRefs / verifyShuffledWithRefs', () => {
  const lines = make('해설: A·C는 틀렸고, D(넷째)는 비싸다. 정답은 B.');
  const b = block(lines);
  // 새 순서 A=C(셋째) B=A(첫째) C=D(넷째) D=B(둘째)
  const order = [2, 0, 3, 1];

  test('참조를 한 번에 치환하고 정답 글자도 맞춘다', () => {
    const out = applyOrderWithRefs(lines, b, order, 'ko');
    expect(out.slice(2, 6)).toEqual(['A) 셋째', 'B) 첫째', 'C) 넷째', 'D) 둘째']);
    expect(out[7]).toBe('**정답: D**');
    // A→B, C→A, D→C, B→D (연쇄 치환 없이)
    expect(out[8]).toBe('해설: B·A는 틀렸고, C(넷째)는 비싸다. 정답은 D.');
    expect(verifyShuffledWithRefs(b, out, order, 'ko')).toBeNull();
  });

  test('참조가 가리키는 보기 텍스트가 바뀌면 검증이 실패한다', () => {
    const out = applyOrderWithRefs(lines, b, order, 'ko');
    out[8] = out[8].replace('B·A는', 'A·B는');
    expect(verifyShuffledWithRefs(b, out, order, 'ko')).toBe('ref-target-changed');
  });
});

describe('enPairDecision', () => {
  test('영어 문장 첫머리 A 가 보기 A 일 때만 한글과 글자 목록이 맞는 쪽을 고른다', () => {
    const ko = block(make('해설: A는 틀렸다. C는 비싸다.'));
    const refEn = block(make('Explanation: A reverses the roles. C is costly.'));
    expect(enPairDecision(ko, refEn)).toEqual({ reason: null, weak: 'include' });
    const koNoA = block(make('해설: C는 비싸다.'));
    const articleEn = block(make('Explanation: A company pays. C is costly.'));
    expect(enPairDecision(koNoA, articleEn)).toEqual({ reason: null, weak: 'ignore' });
  });
});
