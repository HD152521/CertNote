import { readFileSync } from 'node:fs';
import path from 'node:path';

export interface ExamDomain {
  name: string;
  // 배점 비중(%). 공표하지 않는 시험이 있다(리눅스마스터는 과목명만 고시하고 문항 배분은
  // 공개하지 않는다) — 그런 경우 생략하고, 카드는 막대 대신 목록으로 렌더한다.
  // 비중을 지어내면 그 순간 페이지가 거짓이 되므로 optional 이어야 한다.
  weight?: number;
}

// 응시료. AWS는 USD, 국내 자격은 KRW라 통화를 값과 함께 들고 다닌다.
export interface ExamCost {
  amount: number;
  currency: 'USD' | 'KRW';
}

// 다단계 시험(1차 필기 / 2차 실기)의 한 단계.
// AWS처럼 단일 응시로 끝나는 시험은 phases 없이 최상위 단일 값(questionCount 등)을 쓴다.
export interface ExamPhase {
  name: string; // '1차(필기)'
  // 문항 수는 정수로 환원되지 않는 경우가 있다(리눅스마스터 1급 2차 = '필기 10문항 + 실기 5~7문항').
  // 표기 그대로 보존하려고 문자열로 둔다.
  questionCount: string;
  durationMin: number;
  format: string;
  cost?: ExamCost;
  eligibility?: string; // 해당 단계의 응시 자격(예: '1차 합격자에 한해 2년 이내')
}

// 시험 정보 페이지 FAQ(FAQPage JSON-LD의 소스). 화면 렌더 텍스트와 1:1이어야 한다.
export interface ExamFaq {
  q: string;
  a: string;
}

// 이전 시험 버전과의 차이(자격증 허브의 "DOP-C01과 DOP-C02 차이" 섹션).
// 실제 검색어("dop-c01 c02 차이")가 확인된 주제라 자격증마다 다른 사실만 담는다.
// 전부 공식 시험 가이드·AWS 공지에서 확인한 값이어야 한다 — 확인 못 한 날짜는 비워 둔다.
export interface ExamRevision {
  previousCode: string; // 'DOP-C01'
  oldUntil?: string; // 이전 버전 마지막 응시일(YYYY-MM-DD)
  newSince?: string; // 현재 버전 첫 응시일(YYYY-MM-DD)
  oldDomains?: ExamDomain[]; // 이전 버전 도메인. 현재 버전은 ExamInfo.domains 가 정본이다.
  changes: string[]; // 공식 문서가 밝힌 변경점만. 추정은 쓰지 않는다.
  sources: string[]; // 확인에 쓴 공식 URL
  checkedAt: string; // 대조한 날짜(YYYY-MM-DD)
}

// 발표됐지만 아직 시작 전인 다음 시험 버전(예: SAP-C03). 날짜가 지나면 이 블록을 지우고
// 트랙을 새 버전 기준으로 옮겨야 한다 — 지난 안내가 남지 않도록 화면에서도 since 이후엔 숨긴다.
export interface ExamUpcoming {
  code: string; // 'SAP-C03'
  since: string; // 새 버전 첫 응시일(YYYY-MM-DD)
  changes: string[];
  sources: string[];
  checkedAt: string;
}

// 응시가 끝난 시험. 트랙은 개념 학습용으로 남기되, 허브와 시험 정보 화면에서 먼저 알린다.
export interface ExamRetired {
  lastExamDate: string; // 마지막 응시일(YYYY-MM-DD)
  successor?: string; // 후속 시험 코드. 폐지된 시험이면 생략
  note?: { ko: string; en: string };
  sources: string[];
  checkedAt: string;
}

// 현재 버전으로 표시하지만 노트는 아직 이전 버전 기준인 트랙. 변경분을 다 반영하면 지운다.
export interface ExamUpdating {
  previousCode: string; // 노트를 쓴 기준 버전(예: 'DVA-C02')
  previousLastExamDate: string; // 그 버전의 마지막 응시일(YYYY-MM-DD)
  note?: { ko: string; en: string }; // 언어별 일정 차이 등 날짜만으로 오해가 생길 때 덧붙이는 설명
  sources: string[];
  checkedAt: string;
}

export interface ExamInfo {
  examCode: string;
  fullName: string;
  level: string; // 섹션별 티어(자유 문자열). 알려진 값: foundational/associate/professional/specialty, grade-1 등

  // ── 단일 응시 시험(AWS)의 수치 ────────────────────────────────────────────
  // phases 를 쓰는 다단계 시험에서는 단계마다 값이 달라 최상위에 둘 수 없다 → optional.
  // 둘 중 정확히 한 형태만 채워야 하며, isExamInfo() 가 이를 강제한다.
  questionCount?: number;
  durationMin?: number;
  costUsd?: number;

  // ── 다단계 시험(리눅스마스터 1차/2차)의 단계별 수치 ──────────────────────
  phases?: ExamPhase[];

  // ── 합격 기준 ────────────────────────────────────────────────────────────
  // AWS는 스케일 점수(720/1000)로 고시하지만, 국내 자격은 '60점 이상, 과목당 40% 미만 과락'처럼
  // 점수쌍으로 환원되지 않는 규칙을 쓴다. passingCriteria 가 있으면 그걸 그대로 노출한다.
  passingScore?: number;
  scoreMax?: number;
  passingCriteria?: string;

  // 갱신·만료 개념이 없는 자격이 있다(공식 고시에 없으면 생략 — 없는 규정을 지어내지 않는다).
  validityYears?: number;
  languages: string[];
  prerequisites: string;
  format?: string; // 단일 응시 시험에서만. 다단계는 phases[].format 이 정본이다.

  domains: ExamDomain[];
  officialUrl: string;
  registerUrl: string;
  faq?: ExamFaq[]; // Phase2에서 오써링(FAQPage 스키마). 없으면 FAQ 미표기.
  difficulty?: string; // 난이도 한줄(예: '중급 · 실무 1~2년 권장')
  source?: string; // 정확성 대조용 공식 가이드 URL
  syncedAt?: string; // 최신성 관리(YYYY-MM-DD)
  revision?: ExamRevision; // 한국어 화면 전용(영어판에는 렌더하지 않는다)
  upcoming?: ExamUpcoming; // 한국어 화면 전용
  retired?: ExamRetired; // 두 언어 모두 표시
  updating?: ExamUpdating; // 두 언어 모두 표시
}

// AWS 자격증 공통 시험 혜택·꿀팁(전 자격증 동일이라 공유 상수). 출처: AWS 공식 인증 혜택/FAQ 페이지.
export const AWS_EXAM_TIPS: string[] = [
  '합격하면 다음 시험 50% 할인 바우처가 생깁니다. AWS Certification 계정의 "Benefits"에서 확인하고 재인증·다른 자격증 응시에 쓸 수 있어요(만료일이 있으니 그 전에 사용).',
  '인증은 3년간 유효하며 만료 전 재인증이 필요합니다. 재인증 때도 이 50% 바우처를 쓸 수 있어요.',
  '무료 재응시는 없습니다(매 응시 전액 결제). 첫 시도에 붙는 게 가장 저렴하니, 모의고사로 합격선을 넘긴 뒤 응시하세요.',
  '합격하면 Credly 디지털 배지가 발급돼 링크드인·이메일 서명에 붙일 수 있습니다.',
];

export const AWS_EXAM_TIPS_EN: string[] = [
  'Passing earns you a 50% discount voucher for your next exam. Find it under "Benefits" in your AWS Certification account and use it for recertification or another certification (it has an expiry date, so use it before then).',
  'The certification is valid for 3 years and must be renewed before it expires. You can use the 50% voucher for recertification too.',
  'There is no free retake (every attempt is paid in full). Passing on the first try is the cheapest route, so take the real exam once your mock exam scores clear the passing mark.',
  'Passing also earns you a Credly digital badge that you can add to LinkedIn and your email signature.',
];

// 섹션별 시험 꿀팁. AWS는 공통 혜택 팁, 그 외 섹션은 콘텐츠 투입 시 추가(현재 빈 배열).
export function getExamTips(section?: string, lang: 'ko' | 'en' = 'ko'): string[] {
  if (section !== undefined && section !== 'aws') return [];
  return lang === 'en' ? AWS_EXAM_TIPS_EN : AWS_EXAM_TIPS;
}

// 응시료 표기. 천단위 구분은 직접 넣는다 — toLocaleString 은 실행 환경의 ICU 데이터에 따라
// 결과가 달라질 수 있어, 빌드타임 정적 생성 결과가 흔들리지 않도록 결정적 구현을 쓴다.
export function formatCost(cost: ExamCost, lang: 'ko' | 'en' = 'ko'): string {
  const grouped = String(Math.trunc(cost.amount)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  if (cost.currency !== 'KRW') return `$${grouped}`;
  return lang === 'en' ? `KRW ${grouped}` : `${grouped}원`;
}

const EXAM_INFO_ROOT = path.join(process.cwd(), 'content', 'exam-info');
const EXAM_INFO_EN_ROOT = path.join(process.cwd(), 'content', 'exam-info-en');

// 시험 정보는 빌드 후 불변이라 프로세스 단위로 메모이즈한다(디스크 재독 제거).
// content.ts 의 CONTENT_CACHE 패턴과 동일하게 프로덕션에서만 캐시한다.
const EXAM_INFO_CACHE = process.env.NODE_ENV === 'production';
const cache = new Map<string, ExamInfo | null>();

function isPhase(value: unknown): boolean {
  if (typeof value !== 'object' || value === null) return false;
  const p = value as Record<string, unknown>;
  return (
    typeof p.name === 'string' &&
    typeof p.questionCount === 'string' &&
    typeof p.durationMin === 'number' &&
    typeof p.format === 'string'
  );
}

// 시험 수치는 두 형태 중 '정확히 하나'여야 한다.
//  - 단일 응시(AWS): questionCount·durationMin·costUsd·format 을 최상위에 둔다.
//  - 다단계(리눅스마스터 1차/2차): phases[] 에 단계별로 둔다.
// 둘 다 채우면 어느 쪽이 정본인지 알 수 없어 표시가 갈린다 → 둘 다 있으면 거부한다.
function hasExactlyOneShape(v: Record<string, unknown>): boolean {
  const single =
    typeof v.questionCount === 'number' &&
    typeof v.durationMin === 'number' &&
    typeof v.costUsd === 'number' &&
    typeof v.format === 'string';
  const multi = Array.isArray(v.phases) && v.phases.length > 0 && v.phases.every(isPhase);
  return single !== multi;
}

// 합격 기준도 마찬가지다. 점수쌍(720/1000)이거나 서술 규칙이거나, 하나여야 한다.
function hasExactlyOnePassingRule(v: Record<string, unknown>): boolean {
  const score = typeof v.passingScore === 'number' && typeof v.scoreMax === 'number';
  const criteria = typeof v.passingCriteria === 'string' && v.passingCriteria.trim().length > 0;
  return score !== criteria;
}

function isExamInfo(value: unknown): value is ExamInfo {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.examCode === 'string' &&
    typeof v.fullName === 'string' &&
    typeof v.level === 'string' &&
    hasExactlyOneShape(v) &&
    hasExactlyOnePassingRule(v) &&
    // validityYears 는 갱신 개념이 없는 자격이 있어 optional — 있으면 숫자여야 한다.
    (v.validityYears === undefined || typeof v.validityYears === 'number') &&
    Array.isArray(v.languages) &&
    typeof v.prerequisites === 'string' &&
    Array.isArray(v.domains) &&
    typeof v.officialUrl === 'string' &&
    typeof v.registerUrl === 'string'
  );
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function isOptionalDate(v: unknown): boolean {
  return v === undefined || (typeof v === 'string' && ISO_DATE.test(v));
}

function isStringList(v: unknown, min: number): v is string[] {
  return Array.isArray(v) && v.length >= min && v.every((s) => typeof s === 'string' && s.trim().length > 0);
}

export function isExamRevision(value: unknown): value is ExamRevision {
  if (typeof value !== 'object' || value === null) return false;
  const r = value as Record<string, unknown>;
  return (
    typeof r.previousCode === 'string' && r.previousCode.trim().length > 0 &&
    isOptionalDate(r.oldUntil) &&
    isOptionalDate(r.newSince) &&
    (r.oldDomains === undefined ||
      (Array.isArray(r.oldDomains) &&
        r.oldDomains.every((d) => typeof d === 'object' && d !== null && typeof (d as ExamDomain).name === 'string'))) &&
    isStringList(r.changes, 1) &&
    isStringList(r.sources, 1) &&
    typeof r.checkedAt === 'string' && ISO_DATE.test(r.checkedAt)
  );
}

export function isExamUpcoming(value: unknown): value is ExamUpcoming {
  if (typeof value !== 'object' || value === null) return false;
  const u = value as Record<string, unknown>;
  return (
    typeof u.code === 'string' && u.code.trim().length > 0 &&
    typeof u.since === 'string' && ISO_DATE.test(u.since) &&
    isStringList(u.changes, 1) &&
    isStringList(u.sources, 1) &&
    typeof u.checkedAt === 'string' && ISO_DATE.test(u.checkedAt)
  );
}

export function isExamRetired(value: unknown): value is ExamRetired {
  if (typeof value !== 'object' || value === null) return false;
  const r = value as Record<string, unknown>;
  const note = r.note as Record<string, unknown> | undefined;
  return (
    typeof r.lastExamDate === 'string' && ISO_DATE.test(r.lastExamDate) &&
    (r.successor === undefined || typeof r.successor === 'string') &&
    (note === undefined || (typeof note.ko === 'string' && typeof note.en === 'string')) &&
    isStringList(r.sources, 1) &&
    typeof r.checkedAt === 'string' && ISO_DATE.test(r.checkedAt)
  );
}

export function isExamUpdating(value: unknown): value is ExamUpdating {
  if (typeof value !== 'object' || value === null) return false;
  const u = value as Record<string, unknown>;
  return (
    typeof u.previousCode === 'string' && u.previousCode.trim().length > 0 &&
    typeof u.previousLastExamDate === 'string' && ISO_DATE.test(u.previousLastExamDate) &&
    (u.note === undefined ||
      (typeof u.note === 'object' && u.note !== null &&
        typeof (u.note as Record<string, unknown>).ko === 'string' &&
        typeof (u.note as Record<string, unknown>).en === 'string')) &&
    isStringList(u.sources, 1) &&
    typeof u.checkedAt === 'string' && ISO_DATE.test(u.checkedAt)
  );
}

// 다음 버전 안내를 보여 줄 날짜인가. 첫 응시일 당일부터는 "예정"이 아니므로 숨긴다.
// today 는 YYYY-MM-DD 문자열로 받아 문자열 비교한다(시간대 변환 없이 결정적).
// 한국 날짜(YYYY-MM-DD). 시간대 데이터 없이 UTC+9 를 더해 구한다(빌드 환경과 무관하게 결정적).
export function kstToday(now: Date = new Date()): string {
  return new Date(now.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function isUpcomingActive(upcoming: ExamUpcoming, today: string): boolean {
  return today < upcoming.since;
}

// revision·upcoming·retired·updating 이 형식에 안 맞으면 그 블록만 버린다. 시험 정보 카드 전체를 잃을 이유는 없다.
function withValidExtras(info: ExamInfo): ExamInfo {
  const { revision, upcoming, retired, updating, ...rest } = info;
  return {
    ...rest,
    ...(isExamRevision(revision) ? { revision } : {}),
    ...(isExamUpcoming(upcoming) ? { upcoming } : {}),
    ...(isExamRetired(retired) ? { retired } : {}),
    ...(isExamUpdating(updating) ? { updating } : {}),
  };
}

// 서버 전용. slug 에 해당하는 시험 정보를 읽어 반환한다.
// 파일이 없거나 JSON 이 깨졌거나 스키마가 맞지 않으면 null (호출 측에서 graceful 처리).
export function getExamInfo(slug: string): ExamInfo | null {
  // slug 는 라우트 세그먼트라 경로 조작을 막기 위해 화이트리스트 패턴으로 검증한다.
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  if (EXAM_INFO_CACHE && cache.has(slug)) return cache.get(slug) ?? null;

  let parsed: ExamInfo | null = null;
  try {
    const raw = readFileSync(path.join(EXAM_INFO_ROOT, `${slug}.json`), 'utf8');
    const json: unknown = JSON.parse(raw);
    parsed = isExamInfo(json) ? withValidExtras(json) : null;
  } catch {
    parsed = null;
  }

  if (EXAM_INFO_CACHE) cache.set(slug, parsed);
  return parsed;
}

// 영어판 시험 정보. 숫자·URL 은 한국어 정본을 그대로 쓰고, 글로 된 항목만 content/exam-info-en/<slug>.json 으로 덮어쓴다.
// 도메인은 이름만 바꾸고 배점 비중은 정본의 것을 유지한다(개수가 다르면 도메인은 덮어쓰지 않는다).
export interface ExamInfoEn {
  difficulty?: string;
  prerequisites?: string;
  format?: string;
  languages?: string[];
  passingCriteria?: string;
  // 다단계 시험(리눅스마스터·SQLD)의 단계별 글 항목. 단계 수가 정본과 같을 때만 덮어쓴다.
  phases?: { name: string; questionCount: string; format: string; eligibility?: string }[];
  domains?: { name: string }[];
  faq?: ExamFaq[];
}

function isExamInfoEn(value: unknown): value is ExamInfoEn {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  const strOrUndef = (x: unknown): boolean => x === undefined || typeof x === 'string';
  return (
    strOrUndef(v.difficulty) &&
    strOrUndef(v.prerequisites) &&
    strOrUndef(v.format) &&
    strOrUndef(v.passingCriteria) &&
    (v.phases === undefined ||
      (Array.isArray(v.phases) &&
        v.phases.every((p) => typeof p === 'object' && p !== null && typeof (p as ExamPhase).name === 'string' && typeof (p as ExamPhase).questionCount === 'string' && typeof (p as ExamPhase).format === 'string'))) &&
    (v.languages === undefined || (Array.isArray(v.languages) && v.languages.every((x) => typeof x === 'string'))) &&
    (v.domains === undefined || (Array.isArray(v.domains) && v.domains.every((d) => typeof d === 'object' && d !== null && typeof (d as ExamDomain).name === 'string'))) &&
    (v.faq === undefined || (Array.isArray(v.faq) && v.faq.every((x) => typeof x === 'object' && x !== null && typeof (x as ExamFaq).q === 'string' && typeof (x as ExamFaq).a === 'string')))
  );
}

const enCache = new Map<string, ExamInfoEn | null>();

function readExamInfoEn(slug: string): ExamInfoEn | null {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  if (EXAM_INFO_CACHE && enCache.has(slug)) return enCache.get(slug) ?? null;
  let parsed: ExamInfoEn | null = null;
  try {
    const json: unknown = JSON.parse(readFileSync(path.join(EXAM_INFO_EN_ROOT, `${slug}.json`), 'utf8'));
    parsed = isExamInfoEn(json) ? json : null;
  } catch {
    parsed = null;
  }
  if (EXAM_INFO_CACHE) enCache.set(slug, parsed);
  return parsed;
}

/** 영어 화면용 시험 정보. 영어 파일이 없으면 한국어 정본을 그대로 돌려준다. */
export function localizeExamInfo(info: ExamInfo, slug: string, lang: 'ko' | 'en'): ExamInfo {
  if (lang !== 'en') return info;
  const en = readExamInfoEn(slug);
  if (!en) return info;
  const domains =
    en.domains && en.domains.length === info.domains.length
      ? info.domains.map((d, i) => ({ ...d, name: en.domains![i].name }))
      : info.domains;
  return {
    ...info,
    ...(en.difficulty !== undefined ? { difficulty: en.difficulty } : {}),
    ...(en.prerequisites !== undefined ? { prerequisites: en.prerequisites } : {}),
    ...(en.format !== undefined ? { format: en.format } : {}),
    ...(en.languages ? { languages: en.languages } : {}),
    ...(en.passingCriteria !== undefined ? { passingCriteria: en.passingCriteria } : {}),
    ...(en.phases && info.phases && en.phases.length === info.phases.length
      ? { phases: info.phases.map((ph, i) => ({ ...ph, ...en.phases![i] })) }
      : {}),
    ...(en.faq && en.faq.length > 0 ? { faq: en.faq } : {}),
    domains,
  };
}
