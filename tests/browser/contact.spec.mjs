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
  await expect(page.getByRole('status')).toContainText(
    'quote request has been sent'
  );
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

test('blocked storage keeps mobile navigation, language and callback usable', async ({
  page,
}) => {
  await page.addInitScript(() => {
    for (const key of ['getItem', 'setItem'])
      Storage.prototype[key] = () => {
        throw new DOMException('Unavailable', 'SecurityError');
      };
  });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  const menu = page.locator('.mobile-menu-btn');
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  await menu.click();
  await page.locator('[data-lang="en"]').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.locator('#name').fill('Example');
  await page.locator('#phone').fill('000');
  await page.locator('#message').fill('Test');
  await page.route('**/api/send-email', route =>
    route.fulfill({ json: { success: true } })
  );
  await page.locator('button[type="submit"]').click();
  await expect(page.getByRole('status')).toContainText('callback request');
});
test('quote draft survives length and reply-address corrections', async ({
  page,
}) => {
  await page.goto('/en/veranstaltungsschutz-augsburg.html');
  await page.getByLabel('Your name').fill('Example');
  const phone = page.getByLabel('Phone number');
  await phone.fill('1'.repeat(41));
  await page.getByLabel('What do you need?').fill('April event');
  const button = page.getByRole('button', { name: 'Send', exact: true });
  await button.click();
  await expect(phone).toBeFocused();
  await expect(phone).toHaveValue('1'.repeat(41));
  await phone.fill('1'.repeat(40));
  const email = page.getByLabel('Email (optional)');
  await email.fill('test@example.com');
  await page.route('**/api/send-email', route =>
    route.fulfill({
      status: 400,
      json: {
        success: false,
        message: 'Please check the email address.',
        field: 'email',
      },
    })
  );
  await button.click();
  await expect(page.getByRole('status')).toHaveText(
    'Please check the email address.'
  );
  await expect(email).toBeFocused();
  await expect(page.getByLabel('What do you need?')).toHaveValue('April event');
});
