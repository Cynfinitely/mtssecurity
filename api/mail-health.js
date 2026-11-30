import { timingSafeEqual } from 'node:crypto';
import { mailTransport } from '../lib/mail.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const secret = process.env.MAIL_HEALTH_TOKEN;
  const expected = Buffer.from('Bearer ' + secret);
  const actual = Buffer.from(req.headers.authorization || '');
  if (
    req.method !== 'GET' ||
    !secret ||
    actual.length !== expected.length ||
    !timingSafeEqual(actual, expected)
  ) {
    return res.status(404).end();
  }
  try {
    await mailTransport().verify();
    return res.status(200).json({ ready: true });
  } catch {
    return res.status(503).json({ ready: false });
  }
}
