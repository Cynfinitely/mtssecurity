import { test, expect } from '@playwright/test';

for (const slug of ['winterdienst-vermieter', 'veranstalter']) {
  test('print guide ' + slug, async ({ page }) => {
    await page.goto('/' + slug + '.html');
    const contact = page.locator('.guide-print-contact');
    await expect(contact).toBeHidden();
    await page.emulateMedia({ media: 'print' });
    await expect(contact).toBeVisible();
    await expect(contact).toContainText('info@mts-sicherheit.com');
    await expect(page.locator('.navbar')).toBeHidden();
    await expect(page.locator('h1')).toBeVisible();
    if (slug === 'winterdienst-vermieter') {
      const source = page.getByRole('link', { name: /Stadt Augsburg/ });
      await expect(source).toBeVisible();
      expect(
        await source.evaluate(el => getComputedStyle(el, '::after').content)
      ).toContain('aws.augsburg.de');
    }
    const pdf = await page.pdf({
      format: 'A4',
      margin: { top: '16mm', bottom: '16mm', left: '16mm', right: '16mm' },
    });
    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
  });
}
