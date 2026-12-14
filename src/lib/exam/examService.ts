import { getAllExamQuestions, getExamQuestionById, getExamQuestionsByCert, localizeExamQuestion, type ExamBankQuestion, type ExamLang } from './examBank';
import { isMultiAnswer, isSelectionCorrect, normalizeSelection } from '../quiz/correctness';
import { getAttemptService } from '../quiz/attemptService';
import { DOMAIN_KEY_SEP, domainKey } from './domainKey';

// AWS 시험 합격선은 1000점 만점 720점(≈72%). 모의고사도 동일 기준으로 합/불 판정.
export const PASS_MARK = 72;

// CNCF 실기 자격증의 공식 합격선. 여기 없는 자격증은 PASS_MARK 를 쓴다.
const PASS_MARK_BY_CERT: Readonly<Record<string, number>> = { cka: 66, ckad: 66, cks: 67 };

// 문항들이 한 자격증에서만 나왔으면 그 자격증의 합격선, 여러 자격증이 섞였거나 비었으면 기본값.
export function passMarkFor(slugs: readonly string[]): number {
  const [first, ...rest] = [...new Set(slugs)];
  if (first === undefined || rest.length > 0) return PASS_MARK;
  return PASS_MARK_BY_CERT[first] ?? PASS_MARK;
}
export const MAX_COUNT = 100;

// 시험 중 클라이언트로 내려가는 문제(정답·해설 제외 — 치팅 방지).
export interface ExamQuestion {
  questionId: string;
  number: number;
  prompt: string;
  choices: { label: string; text: string }[];
  slug: string;
  domain: string; // 시험 도메인(예: "보안 설계"). 필터·집계의 키라서 항상 한국어. day 위치(week/day)는 없음.
  domainLabel: string; // 화면에 보일 도메인 이름(영어 모드면 영어).
  multi: boolean; // 복수 정답 여부(정답 자체는 노출하지 않고 "여러 개 선택" 안내용으로만 사용).
}

export interface ExamResultItem extends ExamQuestion {
  selected: string | null;
  correct: boolean;
  answer: string;
  explanation: string;
}

// 결과 화면의 도메인별 점수 한 줄. 같은 도메인 이름이 다른 자격증에도 있어 slug 와 함께 묶는다.
export interface DomainScore {
  slug: string;
  domain: string;
  domainLabel: string;
  total: number;
  correct: number;
  rate: number; // 0~100
}

export interface ExamResult {
  total: number;
  answered: number;
  correct: number;
  score: number; // 0~100
  passed: boolean;
  passMark: number;
  items: ExamResultItem[];
  domains: DomainScore[]; // 정답률 낮은 순
}

// 연습 모드에서 한 문제씩 확인한 결과.
export interface CheckResult {
  correct: boolean;
  answer: string;
  explanation: string;
}


function toExamQuestion(q: ExamBankQuestion, lang: ExamLang = 'ko'): ExamQuestion {
  const loc = localizeExamQuestion(q, lang);
  return { questionId: q.id, number: q.number, prompt: loc.prompt, choices: loc.choices, slug: q.slug, domain: q.domain, domainLabel: loc.domainLabel, multi: isMultiAnswer(q.answer) };
}

// Fisher–Yates 셔플(원본 불변 — 복사본을 섞는다).
function shuffle<T>(arr: readonly T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// 도메인 비례 샘플링: 각 도메인을 은행 내 비중대로 뽑아 실제 시험 유형 분포를 재현한다.
// (문제은행이 자격증별 공식 도메인 비중으로 작성돼 있어, 비례 추출이 곧 시험 블루프린트 근사.)
function sampleByDomain(pool: readonly ExamBankQuestion[], n: number): ExamBankQuestion[] {
  if (n >= pool.length) return shuffle(pool);

  const byDomain = new Map<string, ExamBankQuestion[]>();
  for (const q of pool) {
    const key = q.domain || '기타';
    const list = byDomain.get(key);
    if (list) list.push(q);
    else byDomain.set(key, [q]);
  }

  // 1차: 도메인별 정수 쿼터(floor). 남은 문제는 보충 후보로 모은다.
  const picked: ExamBankQuestion[] = [];
  const leftovers: ExamBankQuestion[] = [];
  const restByDomain = new Map<string, number>();
  for (const [domain, qs] of byDomain) {
    const shuffled = shuffle(qs);
    const exact = (n * qs.length) / pool.length;
    const quota = Math.min(qs.length, Math.floor(exact));
    picked.push(...shuffled.slice(0, quota));
    leftovers.push(...shuffled.slice(quota));
    restByDomain.set(domain, exact - Math.floor(exact));
  }

  // 2차: 반올림 손실분을 소수부 큰 도메인 우선으로 보충.
  const need = n - picked.length;
  if (need > 0) {
    leftovers.sort((a, b) => (restByDomain.get(b.domain || '기타') ?? 0) - (restByDomain.get(a.domain || '기타') ?? 0));
    picked.push(...leftovers.slice(0, need));
  }

  // 도메인이 뭉치지 않게 최종 셔플.
  return shuffle(picked);
}

// 고른 도메인으로 문제 풀을 좁힌다. 빈 목록이면 그대로. 자격증에 없는 도메인은 무시된다.
function filterByDomains(pool: readonly ExamBankQuestion[], certSlug: string | null, domains: readonly string[]): ExamBankQuestion[] {
  if (domains.length === 0) return pool.slice();
  const keys = new Set(domains.map((d) => (certSlug && !d.includes(DOMAIN_KEY_SEP) ? domainKey(certSlug, d) : d)));
  return pool.filter((q) => keys.has(domainKey(q.slug, q.domain)));
}

// 모의고사 은행(day 퀴즈와 별개)에서 자격증(없으면 전체) count문항을 도메인 비례로 정답 없이 반환.
// domains 를 주면 그 도메인에서만 뽑는다(약한 도메인 다시 풀기·도메인 연습).
export function buildExam(certSlug: string | null, count: number, domains: readonly string[] = [], lang: ExamLang = 'ko'): ExamQuestion[] {
  const pool = filterByDomains(certSlug ? getExamQuestionsByCert(certSlug) : getAllExamQuestions(), certSlug, domains);
  if (pool.length === 0) return [];
  const n = Math.min(Math.max(1, Math.floor(count) || 1), Math.min(MAX_COUNT, pool.length));
  return sampleByDomain(pool, n).slice(0, n).map((q) => toExamQuestion(q, lang));
}

// 채점 항목을 자격증·도메인별로 묶어 정답률 낮은 순으로. 미응답은 오답으로 센다.
export function summarizeByDomain(items: readonly ExamResultItem[]): DomainScore[] {
  const map = new Map<string, DomainScore>();
  for (const it of items) {
    const key = domainKey(it.slug, it.domain);
    const cur = map.get(key) ?? { slug: it.slug, domain: it.domain, domainLabel: it.domainLabel, total: 0, correct: 0, rate: 0 };
    map.set(key, { ...cur, total: cur.total + 1, correct: cur.correct + (it.correct ? 1 : 0) });
  }
  return [...map.values()]
    .map((d) => ({ ...d, rate: Math.round((d.correct / d.total) * 100) }))
    .sort((a, b) => a.rate - b.rate || b.total - a.total);
}

// 연습 모드: 한 문제의 정답·해설. 기록은 하지 않는다(마지막 제출 때 gradeExam 이 한 번만 기록).
export function checkAnswer(questionId: string, selected: string, lang: ExamLang = 'ko'): CheckResult | null {
  const q = getExamQuestionById(questionId);
  const picked = selected ? normalizeSelection(selected) : '';
  if (!q || !picked) return null;
  return { correct: isSelectionCorrect(q.answer, picked), answer: q.answer, explanation: localizeExamQuestion(q, lang).explanation };
}

// 제출 채점: 미응답은 오답 처리, 응답분은 attempt로 기록(오답 자동 복습 적재 + 대시보드 반영).
// 채점 자체는 기록 성공 여부와 무관하게 진행한다.
export async function gradeExam(
  userId: string,
  questionIds: string[],
  answers: Record<string, string>,
  lang: ExamLang = 'ko',
): Promise<ExamResult> {
  const items: ExamResultItem[] = [];
  let correct = 0;
  let answered = 0;
  // 같은 id 를 반복해 보내 점수를 부풀리거나 요청 하나로 DB 쓰기를 수만 건 일으키지 못하게,
  // 중복을 지우고 출제 상한(MAX_COUNT)까지만 채점한다.
  const ids = [...new Set(questionIds)].slice(0, MAX_COUNT);
  for (const id of ids) {
    const q = getExamQuestionById(id);
    if (!q) continue;
    const raw = answers[id];
    const selected = raw ? normalizeSelection(raw) : null;
    const isCorrect = selected ? isSelectionCorrect(q.answer, selected) : false;
    if (selected) answered += 1;
    if (isCorrect) correct += 1;
    items.push({ ...toExamQuestion(q, lang), selected, correct: isCorrect, answer: q.answer, explanation: localizeExamQuestion(q, lang).explanation });
    if (selected) {
      try {
        // record()는 getQuestionById(통합 lookup)로 모의고사 문제도 인식 → 오답이 복습 큐·대시보드에 연동된다.
        await getAttemptService().record(userId, id, selected);
      } catch {
        // 기록 실패는 채점을 막지 않는다.
      }
    }
  }
  const total = items.length;
  const score = total > 0 ? Math.round((correct / total) * 100) : 0;
  const passMark = passMarkFor(items.map((i) => i.slug));
  return { total, answered, correct, score, passed: score >= passMark, passMark, items, domains: summarizeByDomain(items) };
}
