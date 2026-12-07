import { test, expect } from '@playwright/test';

test('service callback preserves the enquiry on failure and confirms delivery in English', async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem('mts-lang', 'en'));
  await page.goto('/?service=objektschutz-augsburg#contact');
  const message = page.locator('#message');
  const service = await page
    .locator('a[href="/en/objektschutz-augsburg"]')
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

test('English quote includes the service, project details and reply address', async ({
  page,
}) => {
  await page.goto('/en/veranstaltungsschutz-augsburg.html');
  await page.getByLabel('Your name').fill('Example');
  await page.getByLabel('Phone number').fill('000');
  await page.getByLabel('Email (optional)').fill('test@example.com');
  await page.getByLabel('Location').fill('Augsburg');
  await page.getByLabel('What do you need?').fill('Event in April');
  await page.route('**/api/send-email', route => {
    expect(route.request().postDataJSON()).toMatchObject({
      email: 'test@example.com',
      service: 'veranstaltungsschutz-augsburg',
      location: 'Augsburg',
      lang: 'en',
    });
    return route.fulfill({ json: { success: true } });
  });
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('has been sent');
});

test('service and careers pages fit narrow screens', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  for (const path of [
    '/karriere.html',
    '/ratgeber.html',
    '/objektschutz-augsburg.html',
    '/en/veranstaltungsschutz-augsburg.html',
  ]) {
    await page.goto(path);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth)
    ).toBeLessThanOrEqual(320);
  }
});
