// 시즌 장식(홈 배경). 크리스마스 시즌에만 홈(/, /en, 로그인 학습 홈)에 배경 장식을 켠다.
//
// 끄는 법: CHRISTMAS_VARIANT 를 null 로 바꾸면 장식이 통째로 사라진다(마크업·CSS 모두 영향 없음).
// 기간이 지나면 저절로 꺼지지만, 비로그인 홈(/)은 정적 프리렌더라 **다음 배포 때** 꺼진다 —
// 날짜 판정이 빌드 시점에 한 번 일어나기 때문이다. 로그인 학습 홈(/home)은 요청마다 판정한다.
//
// 시안 세 가지(globals.css 의 .xmas-* 규칙):
//   snow   — 화면 전체에 아주 옅은 눈이 천천히 내린다
//   glow   — 위쪽 양 끝에 빨강·초록 불빛 번짐 + 금색 반짝이(정적)
//   lights — 헤더 바로 아래 꼬마전구 줄 + 옅은 겨울 하늘 그라데이션
export type ChristmasVariant = 'snow' | 'glow' | 'lights';

export const CHRISTMAS_VARIANT: ChristmasVariant | null = 'snow';

// 한국 시간 기준 [시작, 끝) 구간. 끝은 12/26 00:00 KST(크리스마스 당일까지 켜 둔다).
const SEASON_START = Date.parse('2026-12-01T00:00:00+09:00');
const SEASON_END = Date.parse('2026-12-26T00:00:00+09:00');

export function activeChristmasVariant(now: Date = new Date()): ChristmasVariant | null {
  if (!CHRISTMAS_VARIANT) return null;
  const t = now.getTime();
  return t >= SEASON_START && t < SEASON_END ? CHRISTMAS_VARIANT : null;
}
