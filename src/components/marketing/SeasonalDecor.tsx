import { activeChristmasVariant } from '@/lib/seasonal';

// 홈 배경의 시즌 장식 레이어. 서버 컴포넌트, JS 없음 — 모양은 전부 globals.css 의 .xmas-* 규칙이 그린다.
// 고정(fixed) 레이어를 z-index:-1 로 깔고, 이 레이어가 있을 때만 body 배경을 투명하게 해서
// (html 배경은 그대로) 본문 뒤·페이지 바탕 위에 보이게 한다. 장식이라 스크린리더·포인터 대상에서 뺀다.
export function SeasonalDecor() {
  const variant = activeChristmasVariant();
  if (!variant) return null;
  return <div aria-hidden="true" data-season-decor={variant} className={`xmas-decor xmas-${variant}`} />;
}
