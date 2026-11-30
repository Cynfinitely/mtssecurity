import { mailTransport } from '../lib/mail.js';

function clean(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F<>]/g, '')
    .trim()
    .slice(0, maxLen);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res
      .status(405)
      .json({ success: false, message: 'Method not allowed' });
  }

  const honeypot = clean(req.body?.website, 100);
  if (honeypot) {
    return res.status(200).json({
      success: true,
      message:
        'Vielen Dank für Ihre Nachricht. Wir werden uns in Kürze bei Ihnen melden.',
    });
  }

  const name = clean(req.body?.name, 120);
  const phone = clean(req.body?.phone, 40);
  const message = clean(req.body?.message, 4000);

  if (!name || !phone || !message) {
    return res.status(400).json({
      success: false,
      message: 'Bitte füllen Sie alle Felder aus.',
    });
  }

  try {
    const delivery = await mailTransport().sendMail({
      from: process.env.EMAIL_USER,
      to: 'info@mts-sicherheit.com',
      subject: 'Neue Kontaktanfrage von der Website',
      text: `Name: ${name}\nTelefon: ${phone}\n\nNachricht:\n${message}\n`,
    });

    if (!delivery.accepted.length) throw new Error('recipient rejected');
    return res.status(200).json({
      success: true,
      message:
        'Vielen Dank für Ihre Nachricht. Wir werden uns in Kürze bei Ihnen melden.',
    });
  } catch (error) {
    console.error('Callback delivery failed', {
      code: error.code,
      responseCode: error.responseCode,
    });
    return res.status(500).json({
      success: false,
      message:
        'Es gab ein Problem beim Senden Ihrer Nachricht. Bitte versuchen Sie es später erneut.',
    });
  }
}
