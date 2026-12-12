'use client';

import { useEffect, useRef } from 'react';

// 홈 배경의 눈. 캔버스 한 장에 크기·속도·깊이가 다른 눈송이를 그린다.
// - 먼 눈(작고 느리고 옅음) · 가까운 눈(크고 빠르고 부드러운 빛) · 결정 모양 눈(가끔, 천천히 돈다) 세 겹.
// - 좌우로 살랑이며 떨어지고, 가끔 반짝인다.
// - 움직임 줄이기 설정이면 한 장면만 그리고 멈춘다. 탭이 숨겨지면 멈춘다.
// - 테마(html.dark)에 따라 색이 바뀐다: 다크는 흰 눈, 라이트는 옅은 하늘색 눈(흰 바탕에서도 보이게).
// 장식이라 aria-hidden, 포인터 이벤트 없음. 위치·z-index 는 감싸는 .xmas-decor 가 정한다.

interface Flake {
  x: number;
  y: number;
  r: number;
  vy: number;
  sway: number;
  phase: number;
  freq: number;
  alpha: number;
  kind: 0 | 1 | 2; // 0 먼 점, 1 가까운 빛 번진 눈, 2 결정
  rot: number;
  vr: number;
  twinkle: number;
}

const rand = (a: number, b: number) => a + Math.random() * (b - a);

function makeFlake(w: number, h: number, anywhere: boolean): Flake {
  const roll = Math.random();
  const kind: Flake['kind'] = roll < 0.62 ? 0 : roll < 0.9 ? 1 : 2;
  const r = kind === 0 ? rand(0.6, 1.4) : kind === 1 ? rand(1.6, 3.2) : rand(4, 7);
  return {
    x: rand(0, w),
    y: anywhere ? rand(0, h) : rand(-40, -8),
    r,
    vy: kind === 0 ? rand(10, 22) : kind === 1 ? rand(24, 42) : rand(18, 30),
    sway: kind === 0 ? rand(4, 10) : rand(10, 26),
    phase: rand(0, Math.PI * 2),
    freq: rand(0.25, 0.7),
    alpha: kind === 0 ? rand(0.35, 0.65) : kind === 1 ? rand(0.55, 0.9) : rand(0.5, 0.8),
    kind,
    rot: rand(0, Math.PI),
    vr: rand(-0.35, 0.35),
    twinkle: Math.random() < 0.25 ? rand(1.2, 2.6) : 0,
  };
}

function drawCrystal(ctx: CanvasRenderingContext2D, f: Flake, color: string, a: number) {
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.rotate(f.rot);
  ctx.globalAlpha = a;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(0.8, f.r * 0.16);
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const ang = (i * Math.PI) / 3;
    const cx = Math.cos(ang);
    const sy = Math.sin(ang);
    ctx.moveTo(0, 0);
    ctx.lineTo(cx * f.r, sy * f.r);
    // 가지 하나에 작은 V 두 개
    const bx = cx * f.r * 0.55;
    const by = sy * f.r * 0.55;
    const br = f.r * 0.3;
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(ang + 0.7) * br, by + Math.sin(ang + 0.7) * br);
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(ang - 0.7) * br, by + Math.sin(ang - 0.7) * br);
  }
  ctx.stroke();
  ctx.restore();
}

export function SnowCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;
    const flakes: Flake[] = [];
    let dark = document.documentElement.classList.contains('dark');
    let raf = 0;
    let last = 0;
    let t = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const want = Math.round(Math.min(150, Math.max(46, (w * h) / 9000)));
      while (flakes.length < want) flakes.push(makeFlake(w, h, true));
      flakes.length = want;
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const base = dark ? '255,255,255' : '120,160,205';
      const glow = dark ? 'rgba(186,220,255,0.55)' : 'rgba(150,190,235,0.45)';
      for (const f of flakes) {
        const tw = f.twinkle ? 0.55 + 0.45 * Math.sin(t * f.twinkle + f.phase) : 1;
        const a = f.alpha * tw;
        if (f.kind === 2) {
          drawCrystal(ctx, f, `rgb(${base})`, a);
          continue;
        }
        if (f.kind === 1) {
          const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2.4);
          g.addColorStop(0, `rgba(${base},${a})`);
          g.addColorStop(0.45, `rgba(${base},${a * 0.6})`);
          g.addColorStop(1, `rgba(${base},0)`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 2.4, 0, Math.PI * 2);
          ctx.fill();
          if (f.twinkle && tw > 0.92) {
            ctx.strokeStyle = glow;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(f.x - f.r * 3, f.y);
            ctx.lineTo(f.x + f.r * 3, f.y);
            ctx.moveTo(f.x, f.y - f.r * 3);
            ctx.lineTo(f.x, f.y + f.r * 3);
            ctx.stroke();
          }
          continue;
        }
        ctx.fillStyle = `rgba(${base},${a})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const step = (now: number) => {
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
      last = now;
      t += dt;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy * dt;
        f.x += Math.cos(t * f.freq + f.phase) * f.sway * dt;
        f.rot += f.vr * dt;
        if (f.y - f.r * 3 > h || f.x < -30 || f.x > w + 30) flakes[i] = makeFlake(w, h, false);
      }
      draw();
      raf = requestAnimationFrame(step);
    };

    const start = () => {
      if (reduce || raf) return;
      last = 0;
      raf = requestAnimationFrame(step);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const onVisible = () => (document.hidden ? stop() : start());
    const onResize = () => {
      resize();
      if (reduce) draw();
    };
    const themeWatch = new MutationObserver(() => {
      dark = document.documentElement.classList.contains('dark');
      if (reduce) draw();
    });

    resize();
    draw();
    start();
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisible);
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => {
      stop();
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisible);
      themeWatch.disconnect();
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="xmas-snow-canvas" />;
}
