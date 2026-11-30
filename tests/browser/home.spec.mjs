import { test, expect } from '@playwright/test';

for (const width of [375, 768, 1440]) {
  for (const lang of ['de', 'en']) {
    test(`homepage at ${width}px in ${lang}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.addInitScript(
        value => localStorage.setItem('mts-lang', value),
        lang
      );
      await page.goto('/', { waitUntil: 'networkidle' });
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await page.evaluate(async () => {
        for (const image of document.images) image.loading = 'eager';
        await Promise.all(Array.from(document.images, image => image.decode()));
        await document.fonts.ready;
      });
      await expect(page).toHaveScreenshot(`home-${width}-${lang}.png`, {
        fullPage: true,
        animations: 'disabled',
        maxDiffPixels: 20,
      });
    });
  }
}
