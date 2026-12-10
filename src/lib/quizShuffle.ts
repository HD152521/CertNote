// 일차 퀴즈 보기 섞기(정답 글자 분포 균등화)의 순수 로직. 파일 I/O 는 scripts/shuffle-quiz-choices.mjs 가 맡는다.
//
// 안전 원칙: 확실히 안전한 문항만 섞고, 조금이라도 애매하면 건드리지 않는다(skip + 사유 기록).
//  - 엄격한 줄 단위 양식(`A) 텍스트` 연속 줄 → `**정답: X**`/`**Answer: X**` → 해설)만 인식한다.
//  - 보기가 서로를 가리키는 문항(모두/둘 다/A와 B …), 글자로 다른 보기를 가리키는 문항은 섞지 않는다.
//  - 섞은 뒤 '정답 보기 텍스트 불변'·'보기 집합 불변'·'정답 외 줄 불변'을 검증하고, 어긋나면 롤백한다.

export interface ParsedBlock {
  /** 블록 안 줄(전체 파일 줄 배열에서의 절대 위치는 start 로 환산) */
  start: number;
  end: number;
  /** 보기 첫 줄의 절대 줄 번호 */
  choiceStart: number;
  /** 보기 줄의 절대 줄 번호들(사이에 빈 줄이 있을 수 있다) */
  choiceLines: number[];
  /** 보기 줄 끝 공백 */
  lineSuffix: string;
  answerLine: number;
  answerLetter: string;
  /** 보기 텍스트(접두 `A) ` 제외) */
  choices: string[];
  stemText: string;
  explText: string;
}

export type BlockResult = { ok: true; block: ParsedBlock } | { ok: false; reason: string; start: number; end: number };

const STEM_LINE = /^\*\*(?:문제|Question|Problem|Q)\s*\d+/;
const CHOICE_LINE = /^([A-E])\) (\S.*)$/;
const ANSWER_LINE = /^\*\*(?:정답|Answer): ?([A-E])\*\*\s*$/;
const MULTI_ANSWER_LINE = /^\*\*(?:정답|Answer):\s*[A-E]\s*(?:[,/&]|and|및)\s*[A-E]/;
const ANSWER_ANY = /^\*{0,2}(?:정답|Answer)\s*:/;
const AUX_CHOICE_LINE = /^[A-E][-\w]*\)/;

/** 줄 배열에서 퀴즈 블록들을 엄격한 양식으로 읽는다. 읽을 수 없는 블록은 사유와 함께 돌려준다. */
export function parseBlocks(lines: readonly string[]): BlockResult[] {
  const firstStem = lines.findIndex((l) => STEM_LINE.test(l));
  if (firstStem < 0) return [];
  let regionEnd = lines.length;
  for (let i = firstStem + 1; i < lines.length; i++) {
    if (/^##\s/.test(lines[i])) {
      regionEnd = i;
      break;
    }
  }
  const starts: number[] = [];
  for (let i = firstStem; i < regionEnd; i++) if (STEM_LINE.test(lines[i])) starts.push(i);
  return starts.map((s, k) => parseBlock(lines, s, k + 1 < starts.length ? starts[k + 1] : regionEnd));
}

function parseBlock(lines: readonly string[], start: number, end: number): BlockResult {
  const fail = (reason: string): BlockResult => ({ ok: false, reason, start, end });
  let answerLine = -1;
  for (let i = start; i < end; i++) {
    if (ANSWER_ANY.test(lines[i])) {
      answerLine = i;
      break;
    }
  }
  if (answerLine < 0) return fail('no-answer-line');
  if (MULTI_ANSWER_LINE.test(lines[answerLine])) return fail('multi-answer');
  const am = lines[answerLine].match(ANSWER_LINE);
  if (!am) return fail('nonstandard-answer-line');

  let choiceStart = -1;
  for (let i = start + 1; i < answerLine; i++) {
    if (CHOICE_LINE.test(lines[i]) || AUX_CHOICE_LINE.test(lines[i])) {
      choiceStart = i;
      break;
    }
  }
  if (choiceStart < 0) return fail('nonstandard-choices');
  const choices: string[] = [];
  const choiceLines: number[] = [];
  const suffixes: string[] = [];
  for (let i = choiceStart; i < answerLine; i++) {
    if (lines[i].trim() === '') continue; // 보기 사이·뒤의 빈 줄은 허용(위치 그대로 둔다)
    const m = lines[i].match(CHOICE_LINE);
    // 보조 줄·줄바꿈된 보기·글자 순서 이상은 skip.
    if (!m) return fail('aux-or-wrapped-choice');
    if (m[1] !== String.fromCharCode(65 + choices.length)) return fail('nonstandard-choices');
    choices.push(m[2].trim());
    choiceLines.push(i);
    suffixes.push(m[2].slice(m[2].trimEnd().length));
  }
  // 줄 끝 공백(마크다운 강제 줄바꿈 `  `)은 마지막 보기를 뺀 나머지가 같아야 하고, 섞은 뒤에도 그대로 둔다.
  const lineSuffix = suffixes[0] ?? '';
  if (suffixes.slice(0, -1).some((x) => x !== lineSuffix)) return fail('inconsistent-trailing-space');
  if (choices.length < 2 || choices.length > 5) return fail('choice-count');
  if (new Set(choices).size !== choices.length) return fail('duplicate-choices');
  const idx = am[1].charCodeAt(0) - 65;
  if (idx >= choices.length) return fail('answer-out-of-range');

  return {
    ok: true,
    block: {
      start,
      end,
      choiceStart,
      choiceLines,
      lineSuffix,
      answerLine,
      answerLetter: am[1],
      choices,
      stemText: lines.slice(start, choiceStart).join('\n'),
      explText: lines.slice(answerLine + 1, end).join('\n'),
    },
  };
}

// ── skip 규칙 ────────────────────────────────────────────────────────────────

/**
 * 다른 보기에 의존하는 보기('모두', '둘 다', 'A와 B', All of the above, Both …).
 * '모두'·'둘 다'·both 는 보통 문장 속 일반 용법("서버와 클라이언트가 모두 …")이라, 짧은 보기이거나
 * 다른 보기를 가리키는 꼴일 때만 의존으로 본다(짧은 보기는 전부 보수적으로 skip).
 */
const CROSS_CHOICE_STRICT = /위\s*(?:의\s*)?(?:보기|내용|항목)|보기\s*모두|모든\s*(?:보기|항목)|[A-E]\s*(?:와|과|및|and|&)\s*[A-E](?![A-Za-z0-9])|all of the above|none of the (?:above|these)|\bneither\b|해당\s*없음|정답\s*없음|(?:위|앞|상기)[^,.;]{0,6}(?:모두|둘\s*다)|(?:모두|전부|둘\s*다)\s*(?:맞|옳|정답|해당|틀|아니|제외|포함|가능|사실|참|거짓)|(?:both|all)\s+(?:are\s+)?(?:correct|true|valid|of)\b/i;
const CROSS_CHOICE_LOOSE = /모두|둘\s*다|\bboth\b/i;
const SHORT_CHOICE = 25;
function isCrossChoice(c: string): boolean {
  return CROSS_CHOICE_STRICT.test(c) || (c.length <= SHORT_CHOICE && CROSS_CHOICE_LOOSE.test(c));
}
/** 5지선다 이상에서 순서 의존 서술. */
const ORDER_DEP = /위의|위\s*(?:보기|내용)|위에서|아래|앞의|앞서|이전|\babove\b|\bbelow\b|\bpreceding\b|\bprevious\b/i;
/** 글자로 다른 보기를 가리키는 표현. */
const LETTER_REF_PATTERNS: readonly RegExp[] = [
  /(?<![A-Za-z0-9])[A-E]\)/,
  /(?:보기|선택지|옵션|항목|option|choice|answer)\s*\(?[A-E](?![A-Za-z0-9])/i,
  /(?<![A-Za-z0-9])[A-E]\s*(?:보기|선택지|옵션|번\b|option|choice)/i,
];
/** 해설에서만: 한 글자짜리 토큰(`C 는 틀림`, `오답 B: …`)도 글자 참조로 본다. */
const ISOLATED_LETTER = /(?<![A-Za-z0-9_\-./#$@])[A-E](?![A-Za-z0-9_\-./@])/;
/** 해설의 단순 정답 표기 → 새 글자로 치환할 수 있다. */
const SIMPLE_ANSWER_REF = /((?:정답|답|Answer|answer)(?:은|는|이|:| is)?\s*\*{0,2})([A-E])(?![A-Za-z0-9])/g;

function stripCode(s: string): string {
  return s.replace(/```[\s\S]*?```/g, ' ').replace(/`[^`\n]*`/g, ' ');
}

/** 섞어도 되는 블록이면 null, 아니면 skip 사유. */
export function skipReason(b: ParsedBlock): string | null {
  const n = b.choices.length;
  if (b.choices.some(isCrossChoice)) return 'cross-choice';
  if (n >= 5 && b.choices.some((c) => ORDER_DEP.test(c))) return 'five-choices-order-dependent';
  const stem = stripCode(b.stemText);
  const choices = b.choices.map(stripCode);
  const expl = stripCode(b.explText).replace(SIMPLE_ANSWER_REF, (_m, pre: string, letter: string) =>
    letter === b.answerLetter ? `${pre}\u0000` : `${pre}${letter}`,
  );
  for (const re of LETTER_REF_PATTERNS) {
    if (re.test(stem) || choices.some((c) => re.test(c)) || re.test(expl)) return 'letter-reference';
  }
  if (ISOLATED_LETTER.test(expl)) return 'letter-reference-explanation';
  // 정답 표기 자리에 정답이 아닌 글자가 적혀 있으면(오기) 치환 대상이 아니라 skip.
  if (/(?:정답|답|Answer|answer)(?:은|는|이|:| is)?\s*\*{0,2}[A-E](?![A-Za-z0-9])/.test(expl)) return 'answer-ref-mismatch';
  return null;
}

// ── 결정적 난수·배정 ──────────────────────────────────────────────────────────

export function hash32(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Movable {
  id: string;
  choiceCount: number;
}

/**
 * 고정 문항(섞지 않는 문항)의 정답 글자 개수를 깔고, 섞을 문항에 목표 정답 글자를 배정해 최종 분포를 고르게 맞춘다.
 * 문항 id 해시 순서로 처리하고 동률은 id 해시로 깨므로 입력이 같으면 결과도 같다.
 */
export function assignTargets(fixedLetters: readonly string[], movable: readonly Movable[]): Map<string, string> {
  const counts: Record<string, number> = {};
  for (const l of fixedLetters) counts[l] = (counts[l] ?? 0) + 1;
  const out = new Map<string, string>();
  const ordered = [...movable].sort((a, b) => hash32(`order:${a.id}`) - hash32(`order:${b.id}`) || (a.id < b.id ? -1 : 1));
  for (const m of ordered) {
    const letters = Array.from({ length: m.choiceCount }, (_, i) => String.fromCharCode(65 + i));
    const rng = makeRng(hash32(`target:${m.id}`));
    const min = Math.min(...letters.map((l) => counts[l] ?? 0));
    const cands = letters.filter((l) => (counts[l] ?? 0) === min);
    const pick = cands[Math.floor(rng() * cands.length)];
    counts[pick] = (counts[pick] ?? 0) + 1;
    out.set(m.id, pick);
  }
  return out;
}

/** 정답(oldIdx)이 target 위치로 가도록 하는 순열. order[newPos] = oldPos. 나머지 보기는 id 시드로 섞는다. */
export function makeOrder(id: string, choiceCount: number, oldIdx: number, targetIdx: number): number[] {
  const rng = makeRng(hash32(`perm:${id}`));
  const others = Array.from({ length: choiceCount }, (_, i) => i).filter((i) => i !== oldIdx);
  for (let i = others.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [others[i], others[j]] = [others[j], others[i]];
  }
  const order: number[] = [];
  for (let pos = 0; pos < choiceCount; pos++) order.push(pos === targetIdx ? oldIdx : (others.shift() as number));
  return order;
}

// ── 적용·검증 ────────────────────────────────────────────────────────────────

/** 블록에 순열을 적용한 새 줄 배열(블록 구간만). 글자 치환은 해설의 단순 정답 표기에 한한다. */
export function applyOrder(lines: readonly string[], b: ParsedBlock, order: readonly number[]): string[] {
  const newIdx = order.indexOf(b.answerLetter.charCodeAt(0) - 65);
  const newLetter = String.fromCharCode(65 + newIdx);
  const out = lines.slice(b.start, b.end);
  order.forEach((oldPos, pos) => {
    out[b.choiceLines[pos] - b.start] = `${String.fromCharCode(65 + pos)}) ${b.choices[oldPos]}${b.lineSuffix}`;
  });
  const ansAt = b.answerLine - b.start;
  out[ansAt] = out[ansAt].replace(/([A-E])\*\*(\s*)$/, `${newLetter}**$2`);
  for (let i = ansAt + 1; i < out.length; i++) {
    out[i] = out[i].replace(SIMPLE_ANSWER_REF, (_m, pre: string, letter: string) =>
      letter === b.answerLetter ? `${pre}${newLetter}` : `${pre}${letter}`,
    );
  }
  return out;
}

/** 섞은 블록 줄을 다시 읽어 불변식을 확인한다. 위반 사유 또는 null. */
export function verifyShuffled(before: ParsedBlock, newBlockLines: readonly string[], order: readonly number[]): string | null {
  const re = parseBlocks(newBlockLines);
  if (re.length !== 1 || !re[0].ok) return 'reparse-failed';
  const after = re[0].block;
  const oldIdx = before.answerLetter.charCodeAt(0) - 65;
  const newIdx = after.answerLetter.charCodeAt(0) - 65;
  if (before.choices[oldIdx] !== after.choices[newIdx]) return 'answer-text-changed';
  if ([...before.choices].sort().join('\u0001') !== [...after.choices].sort().join('\u0001')) return 'choice-set-changed';
  if (before.stemText !== after.stemText) return 'stem-changed';
  if (order.indexOf(oldIdx) !== newIdx) return 'order-answer-mismatch';
  // 해설: 새 글자를 옛 글자로 되돌리면 원문과 같아야 한다(다른 어떤 글자도 바뀌지 않았음).
  const restored = after.explText.replace(SIMPLE_ANSWER_REF, (_m, pre: string, letter: string) =>
    letter === after.answerLetter ? `${pre}${before.answerLetter}` : `${pre}${letter}`,
  );
  if (restored !== before.explText) return 'explanation-changed';
  return null;
}
