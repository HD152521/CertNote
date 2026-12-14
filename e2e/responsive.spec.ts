import { test, expect } from '@playwright/test';

// 좁은 화면에서 헤더가 화면 밖으로 밀려 가로 스크롤이 생기던 회귀를 막는다(2026-12-14). DB가 필요 없는 공개 페이지만 본다.
const PATHS = ['/', '/aws', '/aws/saa-c03', '/aws/saa-c03/week1/day1', '/login', '/en'];
const WIDTHS = [320, 375, 640, 768];

for (const width of WIDTHS) {
  test.describe(`${width}px`, () => {
    test.use({ viewport: { width, height: 800 } });

    for (const path of PATHS) {
      test(`${path} 는 가로로 넘치지 않는다`, async ({ page }) => {
        await page.goto(path);
        await expect(page.locator('header nav a[href*="login"]').first()).toBeVisible();
        const overflow = await page.evaluate(() => {
          const vw = document.documentElement.clientWidth;
          const rights = [...document.querySelectorAll('header a, header button')].map((el) => el.getBoundingClientRect().right);
          return Math.max(document.documentElement.scrollWidth, ...rights) - vw;
        });
        expect(overflow).toBeLessThanOrEqual(0);
      });
    }
  });
}

// 상단바의 테두리 버튼만 36px 이고 옆 글자 버튼은 24px 라 커 보이던 문제(2026-12-14).
for (const width of [375, 1440]) {
  test(`${width}px 상단바 컨트롤 높이가 같다`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await expect(page.locator('header nav a[href*="login"]').first()).toBeVisible();
    const heights = await page.evaluate(() => {
      const toggle = window.innerWidth >= 640 ? ', header [aria-label="Language"]' : '';
      const els = document.querySelectorAll('header button' + toggle + ', header nav a[href*="login"], header nav a[href*="signup"]');
      return [...els]
        .filter((el) => !el.closest('[aria-label="Language"]') || el.getAttribute('aria-label') === 'Language')
        .map((el) => Math.round(el.getBoundingClientRect().height))
        .filter((h) => h > 0);
    });
    expect(new Set(heights)).toEqual(new Set([32]));
  });
}

// 첫 화면: 대표 카드 아래가 비고, 시작 버튼이 화면 밖으로 밀리던 문제(2026-12-14).
for (const [width, height] of [[375, 812], [768, 900], [1440, 900]]) {
  test(`${width}px 첫 화면에 시작 버튼이 보이고 대표 카드에 빈 공간이 없다`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const cta = page.getByRole('link', { name: '무료로 시작하기' }).first();
    await expect(cta).toBeInViewport({ ratio: 1 });
    const gap = await page.locator('[data-hero-slot="featured"]').evaluate((card) => {
      const list = card.querySelector('ul')!.getBoundingClientRect();
      const action = card.querySelector('[data-hero-cta]')!.getBoundingClientRect();
      return action.top - list.bottom;
    });
    expect(gap).toBeLessThanOrEqual(32);
  });
}
