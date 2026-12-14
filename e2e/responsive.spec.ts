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
