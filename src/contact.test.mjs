import test from 'node:test';
import assert from 'node:assert/strict';
import { createHandler } from '../api/send-email.js';
import { site } from './content/site.mjs';

async function submit({
  origin = site.origin,
  body = {},
  accept = 'application/json',
  fail = false,
} = {}) {
  let sent;
  const handler = createHandler(() => ({
    sendMail: async mail => {
      sent = mail;
      if (fail) throw new Error('test delivery failure');
      return { accepted: [site.email] };
    },
  }));
  const res = {
    status(n) {
      this.code = n;
      return this;
    },
    setHeader() {
      return this;
    },
    json(v) {
      this.body = v;
    },
    end(v) {
      this.body = v;
    },
  };
  await handler(
    {
      method: 'POST',
      headers: { origin, accept },
      body: {
        name: 'Example',
        phone: '+49 (821) 123456',
        message: 'Test',
        ...body,
      },
    },
    res
  );
  return { res, sent };
}
test('rejects unrelated origins and malformed return addresses', async () => {
  for (const args of [
    { origin: 'https://example.org' },
    { body: { email: 'a@example.org,b@example.org' } },
    { body: { message: '' } },
    { body: { service: 'unknown' } },
  ]) {
    const { res, sent } = await submit(args);
    assert.ok([403, 400].includes(res.code));
    assert.equal(sent, undefined);
  }
});
test('honeypot consumes no mail', async () => {
  const { sent, res } = await submit({ body: { website: 'filled' } });
  assert.equal(res.code, 200);
  assert.equal(sent, undefined);
});
test('quote reaches fixed recipient with reply address and details', async () => {
  const { sent, res } = await submit({
    body: {
      service: 'objektschutz-augsburg',
      email: 'buyer@example.com',
      location: 'Augsburg',
      period: 'April',
      size: '2 Gebäude',
      object: 'Büro',
    },
  });
  assert.equal(res.code, 200);
  assert.equal(sent.to, site.email);
  assert.equal(sent.replyTo, 'buyer@example.com');
  assert.match(sent.text, /Leistung: Objektschutz/);
  assert.match(sent.text, /Größe: 2 Gebäude/);
});
test('HTML submissions receive readable success and failure pages', async () => {
  for (const fail of [true, false]) {
    const { res } = await submit({
      accept: 'text/html',
      body: { lang: 'en' },
      fail,
    });
    assert.equal(res.code, fail ? 500 : 200);
    assert.match(res.body, /<html lang="en">/);
    assert.match(res.body, fail ? /could not send/ : /has been sent/);
  }
});

test('contact details arrive intact at their limit and are rejected above it', async () => {
  for (const [field, max] of Object.entries({
    name: 120,
    phone: 40,
    message: 4000,
    location: 120,
    object: 120,
    size: 120,
    period: 120,
    email: 254,
  })) {
    const value =
      field === 'email'
        ? 'a'.repeat(max - 12) + '@example.com'
        : field === 'phone'
          ? '0821' + ' '.repeat(30) + '123456'
          : 'x'.repeat(max);
    const accepted = await submit({ body: { [field]: value } });
    assert.equal(accepted.res.code, 200, field);
    assert.ok(accepted.sent.text.includes(value));
    const rejected = await submit({ body: { [field]: value + 'x' } });
    assert.equal(rejected.res.code, 400);
    assert.equal(rejected.res.body.field, field);
    assert.equal(rejected.sent, undefined);
  }
});
test('both response formats distinguish quote requests and invalid email', async () => {
  for (const lang of ['en', 'de']) {
    for (const accept of ['text/html', 'application/json']) {
      for (const [body, expected] of [
        [
          { service: 'objektschutz-augsburg' },
          lang === 'en' ? /quote request/ : /Angebotsanfrage/,
        ],
        [{}, lang === 'en' ? /callback request/ : /Rückrufanfrage/],
        [
          { email: 'invalid-address' },
          lang === 'en' ? /email address/ : /E-Mail-Adresse/,
        ],
      ]) {
        const { res } = await submit({ body: { ...body, lang }, accept });
        assert.match(
          typeof res.body === 'string' ? res.body : res.body.message,
          expected
        );
      }
    }
  }
});
test('phone numbers allow international formatting and reject unusable values', async () => {
  for (const phone of [
    '000000',
    '123',
    'not a number',
    '123456789012345678',
    '123+456',
  ]) {
    const { res, sent } = await submit({ body: { phone } });
    assert.equal(res.code, 400);
    assert.equal(res.body.field, 'phone');
    assert.equal(sent, undefined);
  }
  for (const phone of [
    '0049 821/123-456',
    '+44 (20) 1234 5678',
    '0821 123456',
  ]) {
    assert.equal((await submit({ body: { phone } })).res.code, 200);
  }
});

test('retry once before connection, never after possible delivery', async () => {
  const { deliver } = await import('../lib/mail.js');
  for (const command of ['CONN', 'DATA']) {
    let attempts = 0;
    const send = () =>
      deliver(
        () => ({
          async sendMail() {
            attempts++;
            throw Object.assign(new Error('timeout'), {
              command,
              code: 'ETIMEDOUT',
            });
          },
        }),
        {}
      );
    await assert.rejects(send, /timeout/);
    assert.equal(attempts, command === 'CONN' ? 2 : 1);
  }
});
