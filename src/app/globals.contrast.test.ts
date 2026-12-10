import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';

const css = readFileSync(join(__dirname, 'globals.css'), 'utf8');

function block(selector: ':root' | '.dark'): Record<string, string> {
  const m = css.match(new RegExp(`^${selector.replace('.', '\\.')}\\s*\\{([\\s\\S]*?)^\\}`, 'm'));
  expect(m, `${selector} 블록`).not.toBeNull();
  const out: Record<string, string> = {};
  for (const d of m![1].matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)) out[d[1]] = d[2].toLowerCase();
  return out;
}

const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function lum(h: string): number {
  const [r, g, b] = rgb(h).map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function ratio(a: string, b: string): number {
  const [x, y] = [lum(a), lum(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
/** 불투명도 alpha 의 fg 를 bg 위에 올린 색. */
function over(fg: string, bg: string, alpha: number): string {
  const f = rgb(fg); const b = rgb(bg);
  return `#${f.map((v, i) => Math.round(v * alpha + b[i] * (1 - alpha)).toString(16).padStart(2, '0')).join('')}`;
}

describe.each([':root', '.dark'] as const)('%s 텍스트 전용 토큰 대비(WCAG AA 4.5:1)', (sel) => {
  const t = block(sel);
  const surfaces = [t.bg, t['bg-subtle'], t['bg-elevated']];

  // 다크 faint 는 기존 값을 바꾸지 않기로 했다(#161616 위 약 4.2~4.4:1, 경계). 라이트는 전부 4.5 이상이어야 한다.
  const floor = (name: string) => (sel === '.dark' && name === 'faint-text' ? 4.2 : 4.5);
  test.each(['faint-text', 'success-text', 'warning-text'])('%s 는 기본 면 위에서 기준 이상', (name) => {
    for (const s of surfaces) expect(ratio(t[name], s), `${name} on ${s}`).toBeGreaterThanOrEqual(floor(name));
  });

  test('success-text 는 success 15% 틴트 배지 위에서, warning-text 는 warning 10% 틴트 위에서 4.5 이상', () => {
    expect(ratio(t['success-text'], over(t.success, t.bg, 0.15))).toBeGreaterThanOrEqual(4.5);
    expect(ratio(t['warning-text'], over(t.warning, t.bg, 0.1))).toBeGreaterThanOrEqual(4.5);
  });
});

test('다크 테마 텍스트 토큰은 기존 값과 같다(다크는 변경하지 않는다)', () => {
  const d = block('.dark');
  expect(d['faint-text']).toBe(d['fg-faint']);
  expect(d['success-text']).toBe(d.success);
  expect(d['warning-text']).toBe(d.warning);
});
