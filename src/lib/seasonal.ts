// 시즌 장식(홈 배경). 크리스마스 시즌에만 홈(/, /en, 로그인 학습 홈)에 눈 내리는 배경과 일러스트 장식을 켠다.
//
// 끄는 법: CHRISTMAS_DECOR 를 false 로 바꾸면 장식이 통째로 사라진다(마크업·CSS 모두 영향 없음).
// 기간이 지나면 저절로 꺼지지만, 비로그인 홈(/)은 정적 프리렌더라 **다음 배포 때** 꺼진다 —
// 날짜 판정이 빌드 시점에 한 번 일어나기 때문이다. 로그인 학습 홈(/home)은 요청마다 판정한다.
// 2026-12-16: 눈·선물 리본이 첫 화면 글과 겹쳐 읽기를 방해해 껐다.
export const CHRISTMAS_DECOR = false;

// 한국 시간 기준 [시작, 끝) 구간. 끝은 12/26 00:00 KST(크리스마스 당일까지 켜 둔다).
const SEASON_START = Date.parse('2026-12-01T00:00:00+09:00');
const SEASON_END = Date.parse('2026-12-26T00:00:00+09:00');

export function isChristmasSeason(now: Date = new Date()): boolean {
  if (!CHRISTMAS_DECOR) return false;
  const t = now.getTime();
  return t >= SEASON_START && t < SEASON_END;
}

// 홈 장식 모양. 'village' 겨울밤 마을 그림, 'garland' 솔잎 갈랜드와 오너먼트, 'gift' 선물 포장 리본 카드.
// 셋 다 눈(캔버스)은 공통이다. 바꾸려면 이 한 줄만 고친다.
export type XmasVariant = 'village' | 'garland' | 'gift';
export const XMAS_VARIANTS: readonly XmasVariant[] = ['village', 'garland', 'gift'];
export const CHRISTMAS_VARIANT: XmasVariant = 'gift';

// 시안 비교용 빌드에서만 세 모양을 모두 그린다(평소에는 고른 하나만). 운영 빌드에는 이 값을 넣지 않는다.
export const XMAS_PREVIEW = process.env.NEXT_PUBLIC_XMAS_PREVIEW === '1';

export function showXmasVariant(v: XmasVariant): boolean {
  return XMAS_PREVIEW || v === CHRISTMAS_VARIANT;
}
