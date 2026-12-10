// 일차 퀴즈 해설이 '정답 글자'를 오답/무관으로 가리키는지 찾는 휴리스틱(계약 테스트용).
//
// 배경: 보기 섞기(#179·#184)가 해설의 `A/C/D`·`(C/D)` 같은 슬래시 목록 글자를 치환하지 못해, 섞은 뒤
// "A/C/D는 무관"에 정답 글자가 들어간 문항이 생겼다. 해설의 글자 참조(quizShuffleRefs.scanLetterRefs)를 찾아,
// 정답 글자를 포함한 참조 묶음 뒤 같은 절에 '틀림/무관/not/incorrect/irrelevant' 류 표현이 오면 의심으로 본다.
//
// 오탐: '틀린 것을 고르는' 문항(지문이 부정형)은 정답이 곧 오답 서술이라 제외한다. 그 밖의 오탐은 계약 테스트의
// 허용 목록(파일#문항번호)으로 관리한다.
import { scanLetterRefs, type Lang } from './quizShuffleRefs';
import type { ParsedBlock } from './quizShuffle';

/** 지문이 '아닌/틀린/옳지 않은 것'을 묻는 문항(정답이 오답 서술이어도 정상). */
const NEGATIVE_QUESTION =
  /않는|않은|아닌|틀린|틀리|잘못|옳지|적절하지|부적절|거리가\s*먼|제외|해당하지|\bNOT\b|\bnot\b|\bwrong\b|\bincorrect|\bexcept\b|\bfalse\b|\bleast\b|\bunsuitable|\binappropriate|\binvalid/i;
/** 정답 글자 뒤 같은 절에 나오면 의심하는 표현. */
const NEGATIVE_KO = /틀|무관|오답|아니|부적합|부적절|잘못|사실이\s*아|해당하지|불가/;
const NEGATIVE_EN = /\b(?:not|never|isn't|aren't|doesn't|don't|can't|cannot|wrong|incorrect|irrelevant|unrelated|invalid|false|unsuitable)\b|n't\b/i;
const CLAUSE_END = /[.!?。;\n]/;
/** 같은 목록으로 묶는 글자 사이 구분(`A/C/D`, `A·C`, `A, C`, `A와 C`, `(A)(C)`). */
const GAP = /^[\s/·,&)(와과및andor]*$/i;
const WINDOW = 80;

export interface WrongAnswerRef {
  letter: string;
  context: string;
}

export function isNegativeQuestion(stem: string): boolean {
  return NEGATIVE_QUESTION.test(stem);
}

/** 정답 글자를 오답/무관으로 가리키는 해설 구간. 없으면 빈 배열. */
export function findWrongAnswerRefs(block: ParsedBlock, lang: Lang): WrongAnswerRef[] {
  if (isNegativeQuestion(block.stemText)) return [];
  const text = block.explText;
  const refs = scanLetterRefs(text, lang, 'ignore').refs;
  const negative = lang === 'ko' ? NEGATIVE_KO : NEGATIVE_EN;
  const found: WrongAnswerRef[] = [];
  for (let i = 0; i < refs.length; i++) {
    if (refs[i].letter !== block.answerLetter) continue;
    // 정답 글자가 속한 목록의 끝(연속한 참조)까지 확장한다.
    let end = i;
    while (end + 1 < refs.length && GAP.test(text.slice(refs[end].index + 1, refs[end + 1].index))) end++;
    const from = refs[end].index + 1;
    const next = end + 1 < refs.length ? refs[end + 1].index : text.length;
    let to = Math.min(next, from + WINDOW);
    const stop = text.slice(from, to).search(CLAUSE_END);
    if (stop >= 0) to = from + stop;
    const clause = text.slice(from, to);
    if (negative.test(clause)) {
      found.push({ letter: block.answerLetter, context: text.slice(Math.max(0, refs[i].index - 12), to).replace(/\s+/g, ' ') });
    }
    i = end;
  }
  return found;
}
