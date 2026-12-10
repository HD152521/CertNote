import { describe, expect, test } from 'vitest';
import {
  applyOrder,
  assignTargets,
  makeOrder,
  parseBlocks,
  skipReason,
  verifyShuffled,
  type ParsedBlock,
} from './quizShuffle';

const SAMPLE = [
  '**문제 1.** 가장 적절한 것은?',
  '',
  'A) 첫째  ',
  'B) 둘째  ',
  'C) 셋째  ',
  'D) 넷째',
  '',
  '**정답: B**  ',
  '해설: 정답은 B 이다. 이유는 …',
  '',
  '---',
];

function block(lines: string[] = SAMPLE): ParsedBlock {
  const r = parseBlocks(lines)[0];
  if (!r.ok) throw new Error(r.reason);
  return r.block;
}

describe('parseBlocks', () => {
  test('엄격한 양식을 읽는다', () => {
    const b = block();
    expect(b.choices).toEqual(['첫째', '둘째', '셋째', '넷째']);
    expect(b.answerLetter).toBe('B');
    expect(b.lineSuffix).toBe('  ');
  });

  test('복수 정답·보조 줄은 skip 사유로 돌려준다', () => {
    expect(parseBlocks(['**문제 1.** q', 'A) a', 'B) b', '**정답: A, B**', '해설: x'])[0]).toMatchObject({ ok: false, reason: 'multi-answer' });
    expect(parseBlocks(['**문제 1.** q', 'A) a', 'B) b', 'B-alt) b2', '**정답: A**', '해설: x'])[0]).toMatchObject({ ok: false });
  });
});

describe('skipReason', () => {
  const withChoices = (cs: string[], expl = '해설: 이유') =>
    block(['**문제 1.** q', ...cs.map((c, i) => `${'ABCDE'[i]}) ${c}`), '', '**정답: A**', expl]);

  test('모두/둘 다/A와 B 보기는 건드리지 않는다', () => {
    expect(skipReason(withChoices(['x', 'y', '위 모두', 'z']))).toBe('cross-choice');
    expect(skipReason(withChoices(['x', 'y', 'A와 B', 'z']))).toBe('cross-choice');
    expect(skipReason(withChoices(['x', 'y', 'All of the above', 'z']))).toBe('cross-choice');
  });

  test('일반 문장 속 "모두" 는 의존이 아니다', () => {
    expect(skipReason(withChoices(['서버와 클라이언트가 모두 21번 포트만 사용하도록 구성한다', 'y', 'z', 'w']))).toBeNull();
  });

  test('글자로 다른 보기를 가리키면 skip, 단순 "정답은 A" 는 허용', () => {
    expect(skipReason(withChoices(['x', 'y', 'z', 'w'], '해설: 차원 축소(B)는 부분 완화'))).toBe('letter-reference');
    expect(skipReason(withChoices(['x', 'y', 'z', 'w'], '해설: B는 틀렸다'))).toBe('letter-reference-explanation');
    expect(skipReason(withChoices(['x', 'y', 'z', 'w'], '해설: 정답은 A 이다'))).toBeNull();
  });
});

describe('shuffle', () => {
  test('같은 id 는 항상 같은 순열을 만들고 정답은 목표 위치로 간다', () => {
    const a = makeOrder('t-w1-d1-q1', 4, 1, 3);
    expect(makeOrder('t-w1-d1-q1', 4, 1, 3)).toEqual(a);
    expect(a[3]).toBe(1);
    expect([...a].sort()).toEqual([0, 1, 2, 3]);
  });

  test('적용 후 정답 텍스트·보기 집합·줄 끝 공백이 보존되고 해설의 정답 글자가 치환된다', () => {
    const b = block();
    const order = makeOrder('x', 4, 1, 3);
    const out = applyOrder(SAMPLE, b, order);
    expect(verifyShuffled(b, out, order)).toBeNull();
    expect(out[3 + 0]).toContain('  ');
    expect(out[7]).toBe('**정답: D**  ');
    expect(out[8]).toBe('해설: 정답은 D 이다. 이유는 …');
    expect(out.find((l) => l.startsWith('D) '))).toContain('둘째');
  });

  test('검증은 정답 텍스트가 어긋난 결과를 잡아낸다', () => {
    const b = block();
    const order = makeOrder('x', 4, 1, 3);
    const out = applyOrder(SAMPLE, b, order).map((l) => l.replace('**정답: D**', '**정답: C**'));
    expect(verifyShuffled(b, out, order)).not.toBeNull();
  });

  test('assignTargets 는 고정 문항을 보정해 고르게 배정하고 결정적이다', () => {
    const fixed = Array(20).fill('B');
    const mov = Array.from({ length: 60 }, (_, i) => ({ id: `q${i}`, choiceCount: 4 }));
    const t = assignTargets(fixed, mov);
    const counts: Record<string, number> = { B: 20 };
    for (const l of t.values()) counts[l] = (counts[l] ?? 0) + 1;
    expect(Math.max(...Object.values(counts)) - Math.min(...Object.values(counts))).toBeLessThanOrEqual(1);
    expect([...assignTargets(fixed, mov)]).toEqual([...t]);
  });
});
