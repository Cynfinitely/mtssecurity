import { mailTransport } from '../lib/mail.js';
import { sameSite } from '../lib/contact-origin.js';
import { recordLead } from '../lib/lead-events.js';
import { services } from '../src/content/services.mjs';
import { site } from '../src/content/site.mjs';
import { html } from '../src/lib/html.mjs';

function clean(value, maxLength) {
  if (typeof value !== 'string') return '';
  return value
    .trim()
    .replace(/[\x00-\x1f<>]/g, ' ')
    .slice(0, maxLength);
}
const replies = {
  ok: [
    'Vielen Dank. Ihre Anfrage wurde versendet.',
    'Thank you. Your enquiry has been sent.',
  ],
  invalid: [
    'Bitte prüfen Sie Ihre Kontaktdaten und Pflichtfelder.',
    'Please check your contact details and required fields.',
  ],
  origin: [
    'Bitte verwenden Sie das Formular auf unserer Website.',
    'Please use the form on our website.',
  ],
  error: [
    'Die Anfrage konnte nicht versendet werden. Bitte rufen Sie uns an.',
    'We could not send your enquiry. Please call us.',
  ],
};
function respond(req, res, status, key) {
  const en = req.body?.lang === 'en';
  const message = replies[key][en ? 1 : 0];
  res.setHeader('Cache-Control', 'no-store');
  if (req.headers.accept?.includes('text/html')) {
    const body = html`<!doctype html>
      <html lang="${en ? 'en' : 'de'}">
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width,initial-scale=1" />
          <meta name="robots" content="noindex" />
          <title>MTS Security</title>
        </head>
        <body>
          <main>
            <h1>${message}</h1>
            <p><a href="${site.phone.href}">${site.phone.display}</a></p>
            <p>
              <a href="/#contact"
                >${en ? 'Back to the website' : 'Zurück zur Website'}</a
              >
            </p>
          </main>
        </body>
      </html>`;
    return res
      .status(status)
      .setHeader('Content-Type', 'text/html; charset=utf-8')
      .end(String(body));
  }
  return res.status(status).json({ success: status === 200, message });
}
export function createHandler(transport = mailTransport) {
  return async function handler(req, res) {
    if (req.method !== 'POST')
      return res
        .status(405)
        .setHeader('Allow', 'POST')
        .json({ success: false, message: 'Method not allowed' });
    if (!sameSite(req)) return respond(req, res, 403, 'origin');
    const data = req.body || {};
    if (clean(data.website, 100)) return respond(req, res, 200, 'ok');
    const name = clean(data.name, 120),
      phone = clean(data.phone, 40),
      message = clean(data.message, 4000);
    const email = typeof data.email === 'string' ? data.email.trim() : '';
    const service = services.find(item => item.slug === data.service);
    if (
      !name ||
      !phone ||
      !message ||
      (data.service && !service) ||
      (email &&
        (!/^[^\s@<>,;:()"]+@[^\s@<>,;:()"]+\.[^\s@<>,;:()"]+$/.test(email) ||
          email.length > 254))
    )
      return respond(req, res, 400, 'invalid');
    const lines = [
      ['Name', name],
      ['Telefon', phone],
      ['E-Mail', email],
      ['Leistung', service?.name],
      ['Objektart', clean(data.object, 120)],
      ['Ort', clean(data.location, 120)],
      ['Zeitraum', clean(data.period, 120)],
      ['Größe', clean(data.size, 120)],
    ];
    try {
      const delivery = await transport().sendMail({
        from: process.env.EMAIL_USER,
        to: site.email,
        ...(email && { replyTo: email }),
        subject: service
          ? 'Angebotsanfrage: ' + service.name
          : 'Neue Kontaktanfrage von der Website',
        text:
          lines
            .filter(([, v]) => v)
            .map(([label, v]) => label + ': ' + v)
            .join('\n') +
          '\n\n' +
          message,
      });
      if (!delivery.accepted.length) throw new Error('recipient rejected');
    } catch (error) {
      console.error('Callback delivery failed', {
        code: error.code,
        responseCode: error.responseCode,
      });
      return respond(req, res, 500, 'error');
    }
    recordLead('sent', data.source || (service ? '/' + service.slug : '/'));
    return respond(req, res, 200, 'ok');
  };
}
export default createHandler();
