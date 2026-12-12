import { CHRISTMAS_VARIANT, isChristmasSeason, showXmasVariant } from '@/lib/seasonal';
import { SnowCanvas } from '@/components/marketing/SnowCanvas';
import { GARLAND_SVG, GIFTRIBBON_SVG, SNOWCAP_SVG, VILLAGE_SVG } from '@/components/marketing/xmasArt';

// 홈 시즌 장식(크리스마스). 모양은 src/lib/seasonal.ts 의 CHRISTMAS_VARIANT 한 줄로 고른다.
// - 공통: 눈(SnowCanvas). 고정 레이어를 z-index:-1 로 깔고, 이 레이어가 있을 때만 body 배경을 투명하게 해서
//   본문 뒤·페이지 바탕 위에 보이게 한다(globals.css).
// - village: 겨울밤 마을 그림(오두막·트리·눈사람). 좁은 화면은 제목 아래, 넓은 화면은 첫 화면 맨 아래 띠.
// - garland: 첫 화면 맨 위에 늘어진 솔잎 갈랜드 + 꼬마전구 + 흔들리는 오너먼트.
// - gift: 대표/이어서 읽기 카드 모서리에 선물 리본과 호랑가시나무, 윗변에 쌓인 눈.
// 그림은 xmasArt.ts 의 고정 SVG 문자열(scripts/xmas-art.mjs 생성)이고 색은 globals.css 의 --xa-* 변수가 정한다.
// 모두 장식이라 스크린리더·포인터 대상에서 뺀다.

// 선물 리본은 카드(클라이언트 컴포넌트) 의 의사 요소로 붙인다. 카드 코드는 시즌을 몰라도 되고,
// 이 스타일은 gift 를 고른 시즌에만 페이지에 들어간다.
const svgUrl = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
const capUrl = (fill: string) => svgUrl(SNOWCAP_SVG.replace('class="xa-cap"', `fill="${fill}"`));
const GIFT = 'body:has([data-xmas-variant="gift"]) [data-hero-slot]';
const GIFT_CSS = [
  // 리본: SVG 안의 카드 모서리(144,16 / 160)가 카드의 오른쪽 위 꼭짓점에 오도록 맞춘다.
  `${GIFT}::after{content:"";position:absolute;top:-13px;right:-13px;width:132px;height:132px;pointer-events:none;background:${svgUrl(GIFTRIBBON_SVG)} center/contain no-repeat;filter:drop-shadow(0 4px 6px rgb(0 0 0 / .22))}`,
  // 윗변에 쌓인 눈. 라이트 바탕에선 흰 눈이 묻히니 옅은 하늘색 테두리 그림자를 준다.
  `${GIFT}::before{content:"";position:absolute;top:-10px;left:-4px;right:10px;height:16px;pointer-events:none;background:${capUrl('#ffffff')} 0 0/100% 100% no-repeat;filter:drop-shadow(0 1px 1px rgb(120 150 190 / .45))}`,
  `.dark ${GIFT}::before{background-image:${capUrl('#e8f0fb')};filter:drop-shadow(0 1px 1px rgb(0 0 0 / .4))}`,
].join('');

export function SeasonalDecor() {
  if (!isChristmasSeason()) return null;
  return (
    <div aria-hidden="true" data-season-decor="christmas" data-xmas-variant={CHRISTMAS_VARIANT} className="xmas-decor">
      <SnowCanvas />
      {showXmasVariant('gift') && <style dangerouslySetInnerHTML={{ __html: GIFT_CSS }} />}
    </div>
  );
}

export function XmasGarland() {
  if (!isChristmasSeason() || !showXmasVariant('garland')) return null;
  return (
    <div
      aria-hidden="true"
      data-xmas-piece="garland"
      className="xmas-art xmas-garland lg:col-span-12"
      dangerouslySetInnerHTML={{ __html: GARLAND_SVG }}
    />
  );
}

export function XmasVillage() {
  if (!isChristmasSeason() || !showXmasVariant('village')) return null;
  return (
    <div
      aria-hidden="true"
      data-xmas-piece="village"
      className="xmas-art xmas-village order-2 lg:order-last lg:col-span-12"
      dangerouslySetInnerHTML={{ __html: VILLAGE_SVG }}
    />
  );
}
