import { test, expect } from '@playwright/test';

test('service callback preserves the enquiry on failure and confirms delivery in English', async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem('mts-lang', 'en'));
  await page.goto('/?service=objektschutz-augsburg#contact');
  const message = page.locator('#message');
  const service = await page
    .locator('a[href="/objektschutz-augsburg"]')
    .innerText();
  await expect(message).toHaveValue(service + ' – ');
  await page.locator('#name').fill('Sample');
  await page.locator('#phone').fill('000000');
  await message.fill(service + ' – Please call.');
  for (const status of [500, 400, 200]) {
    await page.route(
      '**/api/send-email',
      route => {
        expect(route.request().postDataJSON().message).toContain(service);
        return route.fulfill({ status, json: { success: status === 200 } });
      },
      { times: 1 }
    );
    await page.getByRole('button', { name: 'Send', exact: true }).click();
    const expected = {
      500: /problem sending/,
      400: /required fields/,
      200: /has been sent/,
    };
    await expect(page.getByRole('status')).toHaveText(expected[status]);
    await expect(message).toHaveValue(
      status === 200 ? '' : service + ' – Please call.'
    );
  }
});
