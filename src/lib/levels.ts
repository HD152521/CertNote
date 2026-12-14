import type { Section } from './category';
import type { CertLevel } from './content';

// 섹션별 티어(레벨) 정의 — 정렬·라벨·하이라이트의 단일 출처.
// AWS 4티어는 기존 유지(회귀 0). TF는 콘텐츠 투입(Phase3) 시 확정.
export const SECTION_TIERS: Record<Section, string[]> = {
  aws: ['foundational', 'associate', 'professional', 'specialty'],
  linux: ['grade-2', 'grade-1'],
  data: ['developer', 'professional'],
  kubernetes: ['kcna', 'ckad', 'cka', 'cks'],
  terraform: ['associate', 'professional'],
  claude: ['foundational', 'professional'],
};

const AWS_LABELS: Record<string, string> = {
  foundational: 'Foundational',
  associate: 'Associate',
  professional: 'Professional',
  specialty: 'Specialty',
};

// 리눅스마스터는 국가공인 국내 자격이라 티어 표기가 '1급/2급'이다. 이 맵이 없으면
// titleCase 폴백이 걸려 한국어 페이지에 'Grade 1' 이 찍힌다(실제로 그렇게 나가고 있었다).
const LINUX_LABELS: Record<string, string> = {
  'grade-1': '1급',
  'grade-2': '2급',
};

// 데이터 자격증(SQLD·SQLP)은 한국데이터산업진흥원 국가공인 자격이라 '개발자/전문가' 로 표기한다.
const DATA_LABELS: Record<string, string> = {
  developer: '개발자',
  professional: '전문가',
};

// CNCF 자격증은 레벨이 곧 시험 코드다. 영어판 허브는 section 을 'aws' 로 넘기므로 섹션과 무관하게 적용한다.
const K8S_LABELS: Record<string, string> = {
  kcna: 'KCNA',
  ckad: 'CKAD',
  cka: 'CKA',
  cks: 'CKS',
};

function titleCase(s: string): string {
  return s.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
}

// 영어판(/en)에서 쓰는 국내 자격 티어 표기. 한국어 라벨을 그대로 쓰면 영어 페이지에 '1급' 같은 한글이 남는다.
const EN_TIER_LABELS: Record<string, string> = {
  'grade-1': 'Grade 1',
  'grade-2': 'Grade 2',
  developer: 'Developer',
  professional: 'Professional',
};

// 레벨 표시 라벨. AWS 알려진 값은 기존 라벨, 그 외/미등록은 title-case 폴백(회귀 안전).
// section 생략 시 'aws' 기본 — 기존 호출부(certLevelLabel(level))가 그대로 동작.
export function certLevelLabel(level: CertLevel, section: Section = 'aws', lang: 'ko' | 'en' = 'ko'): string {
  if (K8S_LABELS[level]) return K8S_LABELS[level];
  if (lang === 'en' && section !== 'aws' && EN_TIER_LABELS[level]) return EN_TIER_LABELS[level];
  if (section === 'aws' && AWS_LABELS[level]) return AWS_LABELS[level];
  if (section === 'linux' && LINUX_LABELS[level]) return LINUX_LABELS[level];
  if (section === 'data' && DATA_LABELS[level]) return DATA_LABELS[level];
  return titleCase(level);
}

// 허브에서 강조할 최상위 티어인가(섹션별 마지막 티어).
export function isHighlightLevel(level: CertLevel, section: Section = 'aws'): boolean {
  const tiers = SECTION_TIERS[section] ?? [];
  return tiers.length > 0 && level === tiers[tiers.length - 1];
}

// 자격증을 티어(레벨) 순서로 그룹핑 — 하드코딩 LEVEL_ORDER 대체.
// 미등록 레벨은 뒤로(999), 동레벨은 order 오름차순.
export function groupCertsByLevel<T extends { level: CertLevel; order: number }>(
  certs: T[],
  section: Section = 'aws',
): { level: string; certs: T[] }[] {
  const tiers = SECTION_TIERS[section] ?? [];
  const rank = (lvl: string): number => {
    const i = tiers.indexOf(lvl);
    return i < 0 ? 999 : i;
  };
  const sorted = [...certs].sort((a, b) => rank(a.level) - rank(b.level) || a.order - b.order);
  const out: { level: string; certs: T[] }[] = [];
  for (const c of sorted) {
    let g = out.find((x) => x.level === c.level);
    if (!g) {
      g = { level: c.level, certs: [] };
      out.push(g);
    }
    g.certs.push(c);
  }
  return out;
}
