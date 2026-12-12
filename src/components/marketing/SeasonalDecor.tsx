import { isChristmasSeason } from '@/lib/seasonal';

// 트리 장식 공(위치·색). 색은 CSS 변수가 아니라 고정색 — 라이트/다크 어느 바탕에서도 초록 잎 위에 얹히는 색이다.
const ORNAMENTS: ReadonlyArray<readonly [number, number, string]> = [
  [68, 64, '#ef4444'], [92, 60, '#facc15'], [80, 82, '#3b82f6'],
  [56, 100, '#facc15'], [102, 98, '#ef4444'], [72, 118, '#3b82f6'],
  [46, 140, '#ef4444'], [92, 132, '#facc15'], [114, 142, '#3b82f6'],
  [36, 182, '#facc15'], [64, 168, '#ef4444'], [98, 172, '#3b82f6'], [126, 182, '#ef4444'],
];

// 홈 배경의 시즌 장식. 서버 컴포넌트, JS 없음 — 움직임은 globals.css 의 .xmas-* 규칙이 맡는다.
// - 눈: 고정(fixed) 레이어를 z-index:-1 로 깔고, 이 레이어가 있을 때만 body 배경을 투명하게 해서(html 배경은 그대로)
//   본문 뒤·페이지 바탕 위에 보이게 한다.
// - 트리: 넓은 화면(1280px+)에서 첫 화면 오른쪽 아래 여백에 선다(본문과 겹치지 않는 자리). 페이지와 함께 스크롤된다.
//   좁은 화면에서는 여백이 없어 숨기고, 대신 홈 첫 줄(HomeHero 의 data-hero-eyebrow) 옆에 작은 트리를 단다(CSS).
// 장식이라 스크린리더·포인터 대상에서 뺀다.
export function SeasonalDecor() {
  if (!isChristmasSeason()) return null;
  return (
    <>
      <div aria-hidden="true" data-season-decor="christmas" className="xmas-decor xmas-snow" />
      <div aria-hidden="true" className="xmas-tree">
        <svg viewBox="0 0 160 220" focusable="false">
          <ellipse cx="80" cy="211" rx="74" ry="8" className="xmas-tree-mound" />
          <rect x="70" y="190" width="20" height="18" rx="2" fill="#92400e" />
          <polygon points="80,124 12,194 148,194" className="xmas-tree-leaf-d" />
          <polygon points="80,88 24,154 136,154" className="xmas-tree-leaf" />
          <polygon points="80,52 38,112 122,112" className="xmas-tree-leaf-d" />
          <polygon points="80,24 50,74 110,74" className="xmas-tree-leaf" />
          <path d="M44 106 Q80 124 116 102 M22 188 Q80 208 138 184 M34 150 Q80 166 126 146" className="xmas-tree-garland" />
          {ORNAMENTS.map(([cx, cy, fill], i) => (
            <circle key={i} cx={cx} cy={cy} r="4.2" fill={fill} className="xmas-orn" style={{ animationDelay: `${(i % 4) * 0.6}s` }} />
          ))}
          <polygon
            points="80,2 84.7,12.5 96,13.5 87.5,21 90,32 80,26.2 70,32 72.5,21 64,13.5 75.3,12.5"
            fill="#facc15"
            className="xmas-star"
          />
        </svg>
      </div>
    </>
  );
}
