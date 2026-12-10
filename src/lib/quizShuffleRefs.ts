// 보기 섞기 2차: 해설의 '글자 참조'(A는 틀렸고, (B), A·C는 …)를 순열에 맞춰 치환해 섞는 모드의 순수 로직.
// 1차(quizShuffle.ts)는 글자 참조가 있는 문항을 통째로 skip 했다. 여기서는 참조를 보수적으로 식별해
// '확실한 참조'만 순열의 글자 매핑으로 한 번에(연쇄 치환 없이) 바꾼다. 애매한 글자가 하나라도 있으면 그 문항은 skip 한다.
//
// 안전 원칙
//  - 참조로 확신할 수 있는 꼴(괄호 안 글자·`A)`·`보기 B`·`정답은 C`·문장 경계 뒤 `A·B는 …`)만 참조로 본다.
//  - 그 밖의 글자(`계정 A`, `A 레코드`, 영어 관사 외 단독 글자 …)가 해설에 있으면 skip(ambiguous-letter).
//  - 지문·보기에 참조 꼴이 있으면 skip. 지문·보기에 장면 라벨(`계정 A`)이 있고 해설에도 단독 글자가 있으면 skip.
//  - 한·영 짝은 참조 글자 목록이 같아야 한다.
import { parseBlocks, skipReason, type ParsedBlock } from './quizShuffle';

export interface LetterRef {
  index: number;
  letter: string;
}
export interface RefScan {
  refs: LetterRef[];
  /** 참조로 확신하지 못한 단독 글자 수(영어 관사 A 는 제외) */
  unclassified: number;
}
export type Lang = 'ko' | 'en';
/** 영어 문장 첫머리의 `A xxx`(관사인지 보기 A 인지 애매)를 어떻게 볼지. 한글 쪽 참조 글자와 맞는 쪽을 고른다. */
export type WeakMode = 'ignore' | 'include';

const LETTERS = 'ABCDE';
/** 단독 글자 후보: 앞뒤가 영숫자·기호로 이어지지 않는 A~E. */
const ISOLATED = /(?<![A-Za-z0-9_\-./#$@])[A-E](?![A-Za-z0-9_\-/@]|\.[A-Za-z0-9])/g;
/** 슬래시로 이은 글자 목록(`A/C/D`, `(C/D)`). ISOLATED 는 슬래시에 붙은 글자를 후보에서 빼므로 따로 후보로 올린다. */
const SLASH_LIST = /(?<![A-Za-z0-9_\-./#$@])[A-E](?:\/[A-E])+(?![A-Za-z0-9_\-/@]|\.[A-Za-z0-9])/g;
/** `A/B 테스트`·`A/B testing` 처럼 보기 목록이 아닌 슬래시 글자쌍. */
const SLASH_NOT_LIST_AFTER = /^\s*(?:test|testing|테스트|배포|실험|deploy|experiment|split)/i;
const LABEL_BEFORE = /(?:보기|선택지|옵션|항목|options?|choices?|answers?|정답|답)(?:은|는|이|가|:| is)?\s*\*{0,2}\(?\s*$/i;
const LABEL_AFTER = /^\s*(?:번(?![가-힣])|보기|선택지|옵션|option|choice)/i;
const PAREN_BODY = /^[A-E](?:\s*(?:[,·/&]|and|와|과|및)\s*[A-E])*(?:[\s,]*(?:오답|틀림|정답|오류|틀렸음|틀림|맞음|wrong|incorrect|correct|x|×|✗|✓))?$/;
const LIST_CONNECTOR = /^(?:\s*[·,/&]\s*|\s+(?:와|과|및)\s*|\s*(?:와|과|및)\s+|\s+(?:and|or|&)\s+|,\s+(?:and|or)\s+)/;
/** 문장·절 경계(여기서 시작하는 단독 글자 목록은 보기 참조로 본다). */
const BOUNDARY = new RegExp(
  '(?:^|\\n|\\(|[.!?。]\\s+|[.!?。]\\*{0,2}\\s*|[:;]\\s+|\\s[-—–→]\\s+|\\s[-—–→]\\s*|[·/]\\s*|,\\s+|\\*\\*\\s*|\\*\\s+|-\\s+|\\|\\s*|' +
    '(?:므로|지만|으나|는데|면서|해서|라서|이며|이고|하고|이라|이면|으면|면|며|고|서)\\s+|' +
    '(?:따라서|그러므로|반면에?|즉,?|또한|그러나|하지만|한편|그리고|또는|그래서|오히려|특히|단,?|참고로|반대로|나머지|오답)\\s+|' +
    '\\b(?:but|and|while|whereas|so|since|because|then|however,?|therefore,?|thus,?|only|both|neither|nor|or|also|if|when|unless|although|though)\\s+)$',
  'i',
);
const RIGHT_KO = /^(?:[는은가이도만를을의로에와과다라]|처럼|\s*모두|\s*(?:오답|틀림|틀렸|정답|오류|맞|옳)|[.,;:)]|\s*[—–-]\s|\s*$)/;
const RIGHT_EN =
  /^(?:\s+(?:is|are|was|were|does|do|doesn't|don't|would|wouldn't|cannot|can|can't|could|will|also|only|alone|fails|works|requires|uses|violates|incurs|has|have|provides|meets|satisfies|solves|handles|addresses|introduces|adds|and|or|but)\b|\s+\(|[.,;:)]|\s*[—–-]\s|\s*$)/i;
/** 영어에서 B~E 는 관사와 헷갈리지 않아, 경계 뒤 단독 글자(또는 2개 이상의 글자 목록)면 오른쪽 문맥을 넓게 받는다. */
const RIGHT_EN_WIDE = /^(?:\s+[A-Za-z(]|[.,;:)]|\s*[—–-]\s|\s*$)/;

function stripCode(s: string): string {
  return s.replace(/```[\s\S]*?```/g, (m) => ' '.repeat(m.length)).replace(/`[^`\n]*`/g, (m) => ' '.repeat(m.length));
}

/** 괄호 묶음(`(A)`, `(A, B 오답)`) 안의 글자들을 참조로 본다. 본문이 허용 꼴이 아니면 null. */
function parenRun(s: string, idx: number): { from: number; to: number } | null {
  const open = s.lastIndexOf('(', idx);
  if (open < 0) return null;
  const between = s.slice(open + 1, idx);
  if (/[()\n]/.test(between)) return null;
  const close = s.indexOf(')', idx);
  if (close < 0) return null;
  const body = s.slice(open + 1, close);
  if (/[()\n]/.test(body) || !PAREN_BODY.test(body.trim())) return null;
  return { from: open + 1, to: close };
}

export function scanLetterRefs(text: string, lang: Lang, weak: WeakMode = 'ignore'): RefScan {
  const s = stripCode(text);
  const claimed = new Set<number>();
  const refs: LetterRef[] = [];
  let unclassified = 0;
  const claim = (i: number) => {
    if (claimed.has(i)) return;
    claimed.add(i);
    refs.push({ index: i, letter: s[i] });
  };
  const right = lang === 'ko' ? RIGHT_KO : RIGHT_EN;
  const candSet = new Set([...s.matchAll(ISOLATED)].map((m) => m.index as number));
  for (const m of s.matchAll(SLASH_LIST)) {
    if (SLASH_NOT_LIST_AFTER.test(s.slice((m.index as number) + m[0].length))) continue;
    for (let k = 0; k < m[0].length; k += 2) candSet.add((m.index as number) + k);
  }
  const cands = [...candSet].sort((a, b) => a - b);
  for (const idx of cands) {
    if (claimed.has(idx)) continue;
    const before = s.slice(0, idx);
    const after = s.slice(idx + 1);
    // `A(Macie)는` — 문장 경계의 글자 바로 뒤에 보기 이름 괄호가 붙은 꼴. 괄호 안 글자는 이름의 일부라 소비한다.
    if (after.startsWith('(') && BOUNDARY.test(before)) {
      const close = after.indexOf(')');
      const inner = close > 0 ? after.slice(1, close) : '';
      if (close > 1 && !/[(\n]/.test(inner)) {
        claim(idx);
        for (const c of cands) if (c > idx && c <= idx + close) claimed.add(c);
        continue;
      }
    }
    // 괄호 안 글자 목록
    const pr = parenRun(s, idx);
    if (pr) {
      for (const c of cands) if (c >= pr.from && c < pr.to) claim(c);
      continue;
    }
    // `보기 B`, `Option C`, `정답은 C`, `B번`
    if (LABEL_BEFORE.test(before) || LABEL_AFTER.test(after)) {
      claim(idx);
      continue;
    }
    // `A)` — 왼쪽이 경계이거나 직전 `)`(A)B)C))
    if (after.startsWith(')') && (BOUNDARY.test(before) || before.endsWith(')'))) {
      claim(idx);
      continue;
    }
    // 문장 경계에서 시작하는 글자 목록 + 오른쪽 문맥
    if (BOUNDARY.test(before)) {
      const run = [idx];
      let pos = idx + 1;
      for (;;) {
        const cm = s.slice(pos).match(LIST_CONNECTOR);
        if (!cm) break;
        const next = pos + cm[0].length;
        if (next < s.length && /[A-E]/.test(s[next]) && cands.includes(next)) {
          run.push(next);
          pos = next + 1;
        } else break;
      }
      const rest = s.slice(pos);
      const wide = lang === 'en' && (run.length > 1 || s[idx] !== 'A') && RIGHT_EN_WIDE.test(rest);
      if (right.test(rest) || wide) {
        run.forEach(claim);
        continue;
      }
    }
    // 영어 관사 A (`A company`)
    if (lang === 'en' && s[idx] === 'A' && /^\s+[A-Za-z0-9"'(]/.test(after)) {
      if (weak === 'include' && BOUNDARY.test(before) && /^\s+[a-z]/.test(after)) claim(idx);
      continue;
    }
    unclassified++;
  }
  refs.sort((a, b) => a.index - b.index);
  return { refs, unclassified };
}

/** 후보 단독 글자가 하나라도 있는지(영어 관사 A 제외 규칙은 scan 과 동일하게 refs+unclassified 로 판정). */
function hasLetters(s: RefScan): boolean {
  return s.refs.length > 0 || s.unclassified > 0;
}

/** 1차 skip 사유 중 '해설/지문의 글자 참조' 류인지. */
export function isLetterRefSkip(reason: string | null): boolean {
  return reason === 'letter-reference' || reason === 'letter-reference-explanation' || reason === 'answer-ref-mismatch';
}

/**
 * 2차 모드로 섞어도 되는 블록이면 null, 아니면 사유. 1차 skip 이 글자 참조 사유일 때만 이 판정을 쓴다.
 * (모두/둘 다·보기 6개 이상 등 다른 사유는 1차와 같이 계속 skip.)
 */
export function refModeSkipReason(b: ParsedBlock, lang: Lang, weak: WeakMode = 'ignore'): string | null {
  const first = skipReason(b);
  if (first && !isLetterRefSkip(first)) return first;
  const stem = scanLetterRefs(b.stemText, lang);
  const ch = scanLetterRefs(b.choices.join('\n'), lang);
  if (stem.refs.length > 0 || ch.refs.length > 0) return 'ref-in-stem-or-choices';
  const expl = scanLetterRefs(b.explText, lang, weak);
  if (expl.unclassified > 0) return 'ambiguous-letter';
  if ((stem.unclassified > 0 || ch.unclassified > 0) && hasLetters(expl)) return 'scene-label-ambiguity';
  return null;
}

export function refLetters(b: ParsedBlock, lang: Lang, weak: WeakMode = 'ignore'): string {
  return scanLetterRefs(b.explText, lang, weak)
    .refs.map((r) => r.letter)
    .sort()
    .join('');
}

/** 영어판 판정: 한·영 짝의 참조 글자 목록이 같아야 안전하다. 같아지는 WeakMode 를 고른다. */
export function enPairDecision(ko: ParsedBlock, en: ParsedBlock): { reason: string | null; weak: WeakMode } {
  let reason: string | null = null;
  for (const weak of ['ignore', 'include'] as const) {
    const r = refModeSkipReason(en, 'en', weak);
    if (r) {
      reason ??= r;
      continue;
    }
    if (refLetters(ko, 'ko') === refLetters(en, 'en', weak)) return { reason: null, weak };
    reason = 'ref-pair-mismatch';
  }
  return { reason, weak: 'ignore' };
}

/** 순열 적용 + 해설의 글자 참조를 한 번에 치환. 블록 구간 줄만 돌려준다. */
export function applyOrderWithRefs(lines: readonly string[], b: ParsedBlock, order: readonly number[], lang: Lang, weak: WeakMode = 'ignore'): string[] {
  const letterMap = (old: string) => String.fromCharCode(65 + order.indexOf(old.charCodeAt(0) - 65));
  const out = lines.slice(b.start, b.end);
  order.forEach((oldPos, pos) => {
    out[b.choiceLines[pos] - b.start] = `${String.fromCharCode(65 + pos)}) ${b.choices[oldPos]}${b.lineSuffix}`;
  });
  const ansAt = b.answerLine - b.start;
  out[ansAt] = out[ansAt].replace(/([A-E])\*\*(\s*)$/, `${letterMap(b.answerLetter)}**$2`);
  // 해설 구간 전체를 하나의 문자열로 보고, 식별된 위치만 한 번에 치환한다.
  const explStart = ansAt + 1;
  const expl = out.slice(explStart).join('\n');
  const chars = [...expl];
  for (const r of scanLetterRefs(expl, lang, weak).refs) chars[r.index] = letterMap(r.letter);
  const replaced = chars.join('').split('\n');
  replaced.forEach((l, i) => (out[explStart + i] = l));
  return out;
}

/** 섞은 뒤 검증: 정답·보기 집합·지문 불변, 각 참조가 가리키는 보기 텍스트 불변, 참조 개수·위치 불변, 참조 밖 글자 불변. */
export function verifyShuffledWithRefs(before: ParsedBlock, newBlockLines: readonly string[], order: readonly number[], lang: Lang, weak: WeakMode = 'ignore'): string | null {
  const re = parseBlocks(newBlockLines);
  if (re.length !== 1 || !re[0].ok) return 'reparse-failed';
  const after = re[0].block;
  const oldIdx = before.answerLetter.charCodeAt(0) - 65;
  const newIdx = after.answerLetter.charCodeAt(0) - 65;
  if (before.choices[oldIdx] !== after.choices[newIdx]) return 'answer-text-changed';
  if ([...before.choices].sort().join('\u0001') !== [...after.choices].sort().join('\u0001')) return 'choice-set-changed';
  if (before.stemText !== after.stemText) return 'stem-changed';
  if (order.indexOf(oldIdx) !== newIdx) return 'order-answer-mismatch';
  const a = scanLetterRefs(before.explText, lang, weak).refs;
  const chars = [...before.explText];
  const afterChars = [...after.explText];
  for (const r of a) {
    const newLetter = afterChars[r.index];
    const newLetterIdx = LETTERS.indexOf(newLetter);
    // 각 참조가 가리키는 보기 텍스트가 같아야 한다.
    if (newLetterIdx < 0 || after.choices[newLetterIdx] !== before.choices[r.letter.charCodeAt(0) - 65]) return 'ref-target-changed';
    chars[r.index] = newLetter;
  }
  // 참조 글자만 바뀌고 나머지 해설 글자는 그대로여야 한다.
  if (chars.join('') !== after.explText) return 'explanation-changed';
  return null;
}
