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
      body: { name: 'Example', phone: '000', message: 'Test', ...body },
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
