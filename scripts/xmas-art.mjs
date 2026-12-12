// 크리스마스 일러스트 SVG 생성기. 사용: node scripts/xmas-art.mjs src/components/marketing/xmasArt.ts
// 색은 전부 CSS 변수(--xa-*)로 둬서 라이트/다크를 globals.css 가 정한다.
import { writeFileSync } from 'node:fs';

let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const r = (a, b) => a + rnd() * (b - a);
const f = (n) => Math.round(n * 10) / 10;

// ---------- 공통: 눈 쌓인 전나무 ----------
function pine(x, base, h, cls = 'xa-pine', snow = true) {
  const w = h * 0.62;
  const tiers = 3;
  let out = '';
  for (let i = 0; i < tiers; i++) {
    const top = base - h + (h * i) / (tiers + 0.6);
    const bot = base - h * 0.12 - (h * (tiers - 1 - i)) / (tiers + 1.6) * 0.9;
    const half = (w / 2) * (0.55 + (0.45 * (i + 1)) / tiers);
    out += `<path class="${cls}" d="M${f(x)} ${f(top)} L${f(x + half)} ${f(bot)} Q${f(x)} ${f(bot + 5)} ${f(x - half)} ${f(bot)} Z"/>`;
    if (snow)
      out += `<path class="xa-snowcap" d="M${f(x - half * 0.92)} ${f(bot - 1)} Q${f(x - half * 0.5)} ${f(bot - 5)} ${f(x - half * 0.2)} ${f(bot + 1)} Q${f(x + half * 0.2)} ${f(bot - 4)} ${f(x + half * 0.5)} ${f(bot + 0.5)} Q${f(x + half * 0.75)} ${f(bot - 4)} ${f(x + half * 0.92)} ${f(bot - 1)} Q${f(x)} ${f(bot + 4)} ${f(x - half * 0.92)} ${f(bot - 1)} Z"/>`;
  }
  out += `<rect class="xa-trunk" x="${f(x - h * 0.045)}" y="${f(base - h * 0.14)}" width="${f(h * 0.09)}" height="${f(h * 0.14)}"/>`;
  return out;
}

// ---------- A. 겨울밤 마을 ----------
function village() {
  seed = 11;
  const W = 1200;
  const H = 230;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" focusable="false">`;
  s += `<defs>
<radialGradient id="xa-moonglow"><stop offset="0" stop-color="var(--xa-moon)" stop-opacity=".55"/><stop offset="1" stop-color="var(--xa-moon)" stop-opacity="0"/></radialGradient>
<radialGradient id="xa-warm"><stop offset="0" stop-color="#ffd27a" stop-opacity=".9"/><stop offset=".35" stop-color="#ffb347" stop-opacity=".35"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>
<linearGradient id="xa-ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--xa-snow-hi)"/><stop offset="1" stop-color="var(--xa-snow-lo)"/></linearGradient>
<linearGradient id="xa-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--xa-sky)" stop-opacity="0"/><stop offset="1" stop-color="var(--xa-sky)" stop-opacity="1"/></linearGradient>
</defs>`;
  // 하늘 아래쪽 옅은 빛
  s += `<rect x="0" y="40" width="${W}" height="${H - 40}" fill="url(#xa-fade)"/>`;
  // 별
  for (let i = 0; i < 34; i++) {
    const x = r(10, W - 10);
    const y = r(8, 110);
    const rr = r(0.7, 1.7);
    s += `<circle class="xa-star" cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" style="animation-delay:${f(r(0, 4))}s"/>`;
  }
  // 달
  s += `<circle cx="905" cy="62" r="70" fill="url(#xa-moonglow)"/><circle class="xa-moon" cx="905" cy="62" r="21"/><circle class="xa-moon-shade" cx="913" cy="56" r="18"/>`;
  // 먼 산
  s += `<path class="xa-far" d="M0 150 L70 118 L130 136 L210 96 L290 132 L360 112 L450 140 L520 104 L600 128 L690 92 L780 126 L860 108 L950 136 L1040 100 L1120 130 L1200 112 L1200 ${H} L0 ${H} Z"/>`;
  s += `<path class="xa-far-snow" d="M210 96 L228 106 L216 104 L206 112 L198 103 Z M520 104 L538 115 L524 112 L514 119 L506 111 Z M690 92 L710 104 L696 101 L686 109 L676 100 Z M1040 100 L1058 111 L1045 108 L1035 116 L1027 108 Z"/>`;
  // 중간 언덕 + 숲
  s += `<path class="xa-mid" d="M0 170 Q150 138 300 160 T600 156 T900 152 T1200 160 L1200 ${H} L0 ${H} Z"/>`;
  for (let x = 12; x < W; x += r(16, 30)) {
    const base = 160 + Math.sin(x / 95) * 6 + 4;
    s += pine(x, base, r(22, 40), 'xa-pine-far', false);
  }
  // 앞 눈밭
  s += `<path fill="url(#xa-ground)" d="M0 196 Q120 176 260 188 Q400 200 520 184 Q640 170 780 186 Q920 200 1060 182 Q1140 174 1200 180 L1200 ${H} L0 ${H} Z"/>`;
  // 오두막 (가운데 왼쪽)
  const cx = 470;
  const gy = 190;
  s += `<circle cx="${cx + 8}" cy="${gy - 22}" r="70" fill="url(#xa-warm)" class="xa-glow"/>`;
  s += `<rect class="xa-cabin" x="${cx - 36}" y="${gy - 44}" width="76" height="46" rx="2"/>`;
  s += `<rect class="xa-chimney" x="${cx + 16}" y="${gy - 80}" width="11" height="22"/>`;
  s += `<path class="xa-roof" d="M${cx - 46} ${gy - 40} L${cx + 2} ${gy - 78} L${cx + 50} ${gy - 40} Z"/>`;
  s += `<path class="xa-snowcap" d="M${cx - 50} ${gy - 38} L${cx + 2} ${gy - 82} L${cx + 54} ${gy - 38} Q${cx + 46} ${gy - 33} ${cx + 38} ${gy - 37} Q${cx + 26} ${gy - 31} ${cx + 14} ${gy - 36} Q${cx} ${gy - 30} ${cx - 12} ${gy - 36} Q${cx - 26} ${gy - 31} ${cx - 36} ${gy - 37} Q${cx - 44} ${gy - 33} ${cx - 50} ${gy - 38} Z"/>`;
  s += `<rect class="xa-chimney-snow" x="${cx + 14}" y="${gy - 84}" width="15" height="5" rx="2.5"/>`;
  s += `<rect class="xa-window" x="${cx - 24}" y="${gy - 30}" width="16" height="15" rx="1.5"/><rect class="xa-window" x="${cx + 12}" y="${gy - 30}" width="16" height="15" rx="1.5"/>`;
  s += `<path class="xa-mullion" d="M${cx - 16} ${gy - 30}v15M${cx - 24} ${gy - 22.5}h16M${cx + 20} ${gy - 30}v15M${cx + 12} ${gy - 22.5}h16"/>`;
  s += `<rect class="xa-door" x="${cx - 4}" y="${gy - 24}" width="11" height="24" rx="1.5"/>`;
  s += `<circle class="xa-wreath" cx="${cx + 1.5}" cy="${gy - 50}" r="5.5"/><circle class="xa-berry" cx="${cx + 1.5}" cy="${gy - 45}" r="1.6"/>`;
  // 연기
  s += `<path class="xa-smoke" d="M${cx + 21} ${gy - 88} q-8 -10 0 -18 q8 -8 0 -18 q-6 -7 2 -14"/>`;
  // 큰 트리 (가운데 오른쪽)
  const tx = 690;
  const tb = 196;
  const th = 150;
  s += `<circle cx="${tx}" cy="${tb - th * 0.45}" r="${th * 0.75}" fill="url(#xa-warm)" class="xa-glow" opacity=".55"/>`;
  s += pine(tx, tb, th, 'xa-pine', true);
  // 전구 줄(사선 곡선) + 전구
  const lights = [];
  const garl = [
    [tx - 22, tb - th * 0.7, tx + 22, tb - th * 0.63],
    [tx - 34, tb - th * 0.47, tx + 34, tb - th * 0.4],
    [tx - 46, tb - th * 0.24, tx + 46, tb - th * 0.17],
  ];
  const colors = ['#ff5a5f', '#ffd166', '#5ec8ff', '#7cf29c', '#ff9de2'];
  let ci = 0;
  for (const [x1, y1, x2, y2] of garl) {
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2 + 9;
    s += `<path class="xa-wire" d="M${f(x1)} ${f(y1)} Q${f(mx)} ${f(my)} ${f(x2)} ${f(y2)}"/>`;
    for (let k = 1; k < 7; k++) {
      const t = k / 7;
      const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2;
      const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2;
      lights.push([x, y, colors[ci++ % colors.length]]);
    }
  }
  lights.forEach(([x, y, c], i) => {
    s += `<circle class="xa-bulb-glow" cx="${f(x)}" cy="${f(y + 2)}" r="6" fill="${c}" style="animation-delay:${f((i % 5) * 0.45)}s"/><circle class="xa-bulb" cx="${f(x)}" cy="${f(y + 2)}" r="2.4" fill="${c}" style="animation-delay:${f((i % 5) * 0.45)}s"/>`;
  });
  // 별
  const sy = tb - th - 4;
  s += `<circle cx="${tx}" cy="${sy}" r="22" fill="url(#xa-warm)" class="xa-star-halo"/>`;
  s += `<polygon class="xa-topstar" points="${starPts(tx, sy, 10, 4.2)}"/>`;
  // 선물 상자
  s += gift(tx - 40, tb + 2, 18, 15, '#e63946', '#ffd166');
  s += gift(tx + 22, tb + 3, 22, 13, '#2a9d8f', '#ffffff');
  s += gift(tx - 18, tb + 6, 14, 11, '#ffd166', '#e63946');
  // 눈사람
  const sx = 845;
  const sb = 196;
  s += `<ellipse class="xa-shadow" cx="${sx}" cy="${sb + 2}" rx="20" ry="3.5"/>`;
  s += `<circle class="xa-snowman" cx="${sx}" cy="${sb - 14}" r="16"/><circle class="xa-snowman" cx="${sx}" cy="${sb - 38}" r="11"/>`;
  s += `<path class="xa-scarf" d="M${sx - 10} ${sb - 30} q10 5 20 0 l0 4 q-10 5 -20 0 Z M${sx + 4} ${sb - 27} l3 12 l5 -1 l-3 -11 Z"/>`;
  s += `<circle class="xa-coal" cx="${sx - 4}" cy="${sb - 41}" r="1.4"/><circle class="xa-coal" cx="${sx + 4}" cy="${sb - 41}" r="1.4"/><path class="xa-carrot" d="M${sx} ${sb - 37.5} l9 2 l-9 2 Z"/>`;
  s += `<path class="xa-hat" d="M${sx - 10} ${sb - 47} h20 v-3 h-3 v-12 h-14 v12 h-3 Z"/>`;
  s += `<path class="xa-arm" d="M${sx - 15} ${sb - 18} l-14 -10 M${sx - 24} ${sb - 24.5} l-2 -6 M${sx + 15} ${sb - 18} l14 -9"/>`;
  // 앞쪽 작은 나무들
  s += pine(330, 200, 46, 'xa-pine', true);
  s += pine(360, 204, 34, 'xa-pine', true);
  s += pine(590, 200, 40, 'xa-pine', true);
  s += pine(1000, 196, 52, 'xa-pine', true);
  s += pine(1035, 200, 36, 'xa-pine', true);
  s += pine(150, 198, 50, 'xa-pine', true);
  s += pine(185, 202, 32, 'xa-pine', true);
  // 눈밭 반짝이
  for (let i = 0; i < 26; i++) {
    s += `<circle class="xa-glint" cx="${f(r(0, W))}" cy="${f(r(200, 226))}" r="${f(r(0.6, 1.2))}" style="animation-delay:${f(r(0, 3))}s"/>`;
  }
  s += `</svg>`;
  return s;
}

function starPts(cx, cy, R, rIn) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? rIn : R;
    pts.push(`${f(cx + Math.cos(a) * rr)},${f(cy + Math.sin(a) * rr)}`);
  }
  return pts.join(' ');
}

function gift(x, base, w, h, box, rib) {
  const y = base - h;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="${box}"/><rect x="${f(x - 1)}" y="${f(y - 2)}" width="${w + 2}" height="4" rx="1" fill="${box}" class="xa-lid"/><rect x="${f(x + w / 2 - 1.5)}" y="${f(y - 2)}" width="3" height="${h + 2}" fill="${rib}"/><path d="M${f(x + w / 2)} ${f(y - 2)} q-6 -6 -7 -1 q1 3 7 1 q6 -6 7 -1 q-1 3 -7 1 Z" fill="${rib}"/>`;
}

// ---------- B. 갈랜드 + 오너먼트 ----------
function garland() {
  seed = 23;
  const W = 1200;
  const H = 150;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMin slice" focusable="false">`;
  s += `<defs>
<radialGradient id="xa-ball-red" cx=".35" cy=".32" r=".75"><stop offset="0" stop-color="#ff8f8f"/><stop offset=".45" stop-color="#d7263d"/><stop offset="1" stop-color="#6d0f1c"/></radialGradient>
<radialGradient id="xa-ball-gold" cx=".35" cy=".32" r=".75"><stop offset="0" stop-color="#fff2b8"/><stop offset=".45" stop-color="#e9b43c"/><stop offset="1" stop-color="#7a5310"/></radialGradient>
<radialGradient id="xa-ball-blue" cx=".35" cy=".32" r=".75"><stop offset="0" stop-color="#bfe6ff"/><stop offset=".45" stop-color="#2f7bd8"/><stop offset="1" stop-color="#132d63"/></radialGradient>
<radialGradient id="xa-ball-green" cx=".35" cy=".32" r=".75"><stop offset="0" stop-color="#b9f5cf"/><stop offset=".45" stop-color="#1f9d5c"/><stop offset="1" stop-color="#0b4a2a"/></radialGradient>
<linearGradient id="xa-cap" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a6a1f"/><stop offset=".5" stop-color="#f3d27a"/><stop offset="1" stop-color="#8a6a1f"/></linearGradient>
</defs>`;
  // 늘어진 곡선 4개(각 300 폭)
  const drapes = [];
  for (let i = 0; i < 4; i++) drapes.push([i * 300, 300]);
  const curve = (x0, w, t) => {
    const x = x0 + w * t;
    const y = 10 + Math.sin(Math.PI * t) * 34;
    return [x, y];
  };
  // 오너먼트 (곡선 연결점 + 가운데 일부)
  const balls = [
    [150, 'red', 58, 15], [300, 'gold', 30, 12], [450, 'blue', 70, 16], [600, 'green', 34, 13],
    [750, 'red', 62, 15], [900, 'gold', 28, 12], [1050, 'blue', 66, 16], [80, 'gold', 40, 11], [980, 'green', 44, 12], [380, 'red', 46, 11], [820, 'blue', 48, 11],
  ];
  for (const [x, c, len, rad] of balls) {
    // 곡선 위 y 구하기
    const seg = Math.min(3, Math.floor(x / 300));
    const t = (x - seg * 300) / 300;
    const [, y] = curve(seg * 300, 300, t);
    const top = y + 4;
    const cy = top + len;
    s += `<g class="xa-ball" style="transform-origin:${x}px ${f(top)}px;animation-delay:${f(r(0, 2.5))}s;animation-duration:${f(r(3.2, 4.6))}s">`;
    s += `<path class="xa-string" d="M${x} ${f(top)} V${f(cy - rad - 3)}"/>`;
    s += `<rect x="${f(x - 3.5)}" y="${f(cy - rad - 5)}" width="7" height="5" rx="1" fill="url(#xa-cap)"/>`;
    s += `<circle cx="${x}" cy="${f(cy)}" r="${rad}" fill="url(#xa-ball-${c})"/>`;
    s += `<ellipse cx="${f(x - rad * 0.35)}" cy="${f(cy - rad * 0.4)}" rx="${f(rad * 0.28)}" ry="${f(rad * 0.16)}" fill="#fff" opacity=".55" transform="rotate(-30 ${f(x - rad * 0.35)} ${f(cy - rad * 0.4)})"/>`;
    s += `<path d="M${f(x - rad)} ${f(cy)} Q${x} ${f(cy + rad * 0.35)} ${f(x + rad)} ${f(cy)}" stroke="#fff" stroke-opacity=".25" stroke-width="1.2" fill="none"/>`;
    s += `</g>`;
  }
  // 솔잎 뭉치
  const greens = ['xa-needle-a', 'xa-needle-b', 'xa-needle-c'];
  for (const [x0, w] of drapes) {
    for (let k = 0; k <= 90; k++) {
      const t = k / 90;
      const [x, y] = curve(x0, w, t);
      for (let n = 0; n < 5; n++) {
        const ang = r(0, Math.PI * 2);
        const len = r(7, 14);
        const ox = x + r(-3, 3);
        const oy = y + r(-3, 3);
        s += `<path class="${greens[Math.floor(rnd() * 3)]}" d="M${f(ox)} ${f(oy)} l${f(Math.cos(ang) * len)} ${f(Math.sin(ang) * len)}"/>`;
      }
    }
  }
  // 눈 얹힘
  for (const [x0, w] of drapes) {
    let d = '';
    for (let k = 0; k <= 30; k++) {
      const [x, y] = curve(x0, w, k / 30);
      d += `${k ? 'L' : 'M'}${f(x)} ${f(y - 6 + Math.sin(k * 1.7) * 1.5)}`;
    }
    s += `<path class="xa-gsnow" d="${d}"/>`;
  }
  // 꼬마전구
  const colors = ['#ff5a5f', '#ffd166', '#5ec8ff', '#7cf29c', '#ffa94d'];
  let i = 0;
  for (const [x0, w] of drapes) {
    for (let k = 1; k < 10; k++) {
      const [x, y] = curve(x0, w, k / 10);
      const c = colors[i % colors.length];
      const d = f((i % 5) * 0.4);
      s += `<circle class="xa-bulb-glow" cx="${f(x)}" cy="${f(y + 7)}" r="8" fill="${c}" style="animation-delay:${d}s"/><rect x="${f(x - 1.6)}" y="${f(y + 1)}" width="3.2" height="3" fill="#55606e"/><ellipse class="xa-bulb" cx="${f(x)}" cy="${f(y + 7)}" rx="2.6" ry="3.6" fill="${c}" style="animation-delay:${d}s"/>`;
      i++;
    }
  }
  // 리본 매듭(곡선 연결점)
  for (let x = 0; x <= 1200; x += 300) s += bow(x, 10, 0.55);
  s += `</svg>`;
  return s;
}

function bow(x, y, k) {
  const g = (n) => f(n * k);
  return `<g transform="translate(${x} ${y})"><path fill="#c1121f" d="M0 0 C${g(-14)} ${g(-20)} ${g(-36)} ${g(-8)} ${g(-26)} ${g(6)} C${g(-18)} ${g(14)} ${g(-6)} ${g(6)} 0 0 Z"/><path fill="#c1121f" d="M0 0 C${g(14)} ${g(-20)} ${g(36)} ${g(-8)} ${g(26)} ${g(6)} C${g(18)} ${g(14)} ${g(6)} ${g(6)} 0 0 Z"/><path fill="#9b0d19" d="M${g(-3)} ${g(3)} L${g(-14)} ${g(30)} L${g(-7)} ${g(26)} L${g(-3)} ${g(32)} L0 ${g(4)} Z M${g(3)} ${g(3)} L${g(14)} ${g(30)} L${g(7)} ${g(26)} L${g(3)} ${g(32)} L0 ${g(4)} Z"/><circle r="${g(5)}" fill="#e63946"/></g>`;
}

// ---------- C. 선물 포장 리본(카드 모서리) ----------
function giftRibbon() {
  // 카드 오른쪽 위 모서리에 얹는 160x160. 사선 띠 두 줄 + 큰 리본 + 호랑가시나무.
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" focusable="false">`;
  s += `<defs>
<linearGradient id="xa-satin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9b0d19"/><stop offset=".35" stop-color="#e63946"/><stop offset=".55" stop-color="#ff6b6b"/><stop offset=".75" stop-color="#d7263d"/><stop offset="1" stop-color="#7a0a14"/></linearGradient>
<linearGradient id="xa-satin2" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#7a0a14"/><stop offset=".4" stop-color="#d7263d"/><stop offset=".6" stop-color="#ff7b7b"/><stop offset="1" stop-color="#9b0d19"/></linearGradient>
<linearGradient id="xa-gold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b8860b"/><stop offset=".5" stop-color="#ffe08a"/><stop offset="1" stop-color="#b8860b"/></linearGradient>
<clipPath id="xa-clip"><rect x="0" y="16" width="144" height="144"/></clipPath>
</defs>`;
  // 사선 띠 (카드 위에 걸치는 부분, 카드 영역 안으로 잘라냄)
  s += `<g clip-path="url(#xa-clip)"><path fill="url(#xa-satin)" d="M38 16 L64 16 L144 96 L144 122 Z"/><path fill="url(#xa-gold)" opacity=".9" d="M42 16 L46 16 L144 114 L144 118 Z M56 16 L60 16 L144 100 L144 104 Z"/></g>`;
  // 리본 고리
  s += `<g transform="translate(104 52) rotate(45)">`;
  s += `<path fill="url(#xa-satin2)" d="M0 0 C-10 -30 -46 -34 -44 -10 C-43 6 -20 8 0 0 Z"/>`;
  s += `<path fill="#7a0a14" opacity=".45" d="M0 0 C-14 -18 -34 -20 -36 -10 C-24 -14 -12 -10 0 0 Z"/>`;
  s += `<path fill="url(#xa-satin)" d="M0 0 C10 -30 46 -34 44 -10 C43 6 20 8 0 0 Z"/>`;
  s += `<path fill="#7a0a14" opacity=".45" d="M0 0 C14 -18 34 -20 36 -10 C24 -14 12 -10 0 0 Z"/>`;
  s += `<path fill="url(#xa-satin2)" d="M-4 2 L-18 40 L-10 36 L-6 46 L2 4 Z"/><path fill="url(#xa-satin)" d="M4 2 L20 38 L11 35 L8 45 L-1 4 Z"/>`;
  s += `<ellipse rx="8" ry="7" fill="#e63946"/><ellipse rx="8" ry="7" fill="url(#xa-satin)"/><ellipse cx="-2" cy="-2" rx="3" ry="2" fill="#fff" opacity=".35"/>`;
  s += `</g>`;
  // 호랑가시나무
  s += `<g transform="translate(70 30) rotate(-18)">${holly(0, 0)}</g>`;
  s += `</svg>`;
  return s;
}

function holly(x, y) {
  const leaf = (rot) =>
    `<path transform="rotate(${rot} ${x} ${y})" fill="#1f7a3d" d="M${x} ${y} q-5 -4 -10 -2 q-1 -4 -5 -4 q0 -4 -5 -5 q3 -3 1 -7 q5 1 7 -3 q3 4 8 2 q0 5 4 7 q-2 4 0 12 Z"/><path transform="rotate(${rot} ${x} ${y})" stroke="#0e4d24" stroke-width=".8" fill="none" d="M${x} ${y} L${x - 14} ${y - 13}"/>`;
  return `${leaf(0)}${leaf(80)}<circle cx="${x + 1}" cy="${y + 1}" r="3.4" fill="#d7263d"/><circle cx="${x + 6}" cy="${y - 2}" r="3" fill="#c1121f"/><circle cx="${x - 3}" cy="${y + 5}" r="2.8" fill="#e63946"/><circle cx="${x}" cy="${y}" r="1" fill="#fff" opacity=".7"/>`;
}

// 카드 윗변에 쌓인 눈(가로로 늘어나는 띠)
function snowcap() {
  seed = 31;
  let d = 'M0 12';
  for (let x = 0; x <= 400; x += 20) d += ` Q${x + 10} ${f(r(-2, 4))} ${x + 20} ${f(r(5, 10))}`;
  d += ' L400 14 Q200 20 0 14 Z';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 20" preserveAspectRatio="none" focusable="false"><path class="xa-cap" d="${d}"/></svg>`;
}

const out = { village: village(), garland: garland(), giftRibbon: giftRibbon(), snowcap: snowcap() };
const header = `// 자동 생성: 크리스마스 일러스트 SVG. 색은 globals.css 의 --xa-* 변수와 .xa-* 규칙이 정한다.
// 손으로 고치지 말고 scripts/xmas-art.mjs 를 고친 뒤 다시 생성한다. 사용자 입력이 섞이지 않은 고정 문자열이다.
`;
let ts = header;
for (const [k, v] of Object.entries(out)) ts += `export const ${k.toUpperCase()}_SVG = ${JSON.stringify(v)};\n`;
writeFileSync(process.argv[2], ts);
console.log(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.length])));
