import { mailTransport, deliver } from '../lib/mail.js';
import { sameSite } from '../lib/contact-origin.js';
import { recordLead } from '../lib/lead-events.js';
import { services } from '../src/content/services.mjs';
import { site } from '../src/content/site.mjs';
import { html } from '../src/lib/html.mjs';

import { contactFields, phonePattern } from '../src/content/contact-fields.mjs';

const validPhone = new RegExp('^' + phonePattern + '$', 'v');
const replies = {
  phone: [
    'Bitte prüfen Sie die Telefonnummer.',
    'Please check the phone number.',
  ],
  quote: [
    'Vielen Dank. Ihre Angebotsanfrage wurde versendet.',
    'Thank you. Your quote request has been sent.',
  ],
  email: [
    'Bitte prüfen Sie die E-Mail-Adresse.',
    'Please check the email address.',
  ],
  ok: [
    'Vielen Dank. Ihre Rückrufanfrage wurde versendet.',
    'Thank you. Your callback request has been sent.',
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
function respond(req, res, status, key, field) {
  const en = req.body?.lang === 'en';
  const definition = contactFields[field];
  let message;
  if (key === 'tooLong') {
    message = en
      ? `${definition.en}: please use at most ${definition.max} characters.`
      : `${definition.de}: Bitte höchstens ${definition.max} Zeichen eingeben.`;
  } else if (key === 'required') {
    message = en
      ? `Please complete the field “${definition.en}”.`
      : `Bitte füllen Sie das Feld „${definition.de}“ aus.`;
  } else message = replies[key][en ? 1 : 0];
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
              <a href="${en ? '/?lang=en#contact' : '/#contact'}"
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
  return res.status(status).json({ success: status === 200, message, field });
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
    const service = services.find(item => item.slug === data.service);
    const successKey = service ? 'quote' : 'ok';
    if (typeof data.website === 'string' && data.website.trim())
      return respond(req, res, 200, successKey);
    for (const [field, { max }] of Object.entries(contactFields)) {
      if (data[field] != null && typeof data[field] !== 'string')
        return respond(req, res, 400, 'invalid', field);
      if (data[field]?.length > max)
        return respond(req, res, 400, 'tooLong', field);
    }
    const value = field => (data[field] || '').trim();
    for (const field of ['name', 'phone', 'message']) {
      if (!value(field)) return respond(req, res, 400, 'required', field);
    }
    if (!validPhone.test(value('phone')))
      return respond(req, res, 400, 'phone', 'phone');
    const email = value('email');
    if (data.service && !service) return respond(req, res, 400, 'invalid');
    if (
      email &&
      !/^[^\s@<>,;:()"]+@[^\s@<>,;:()"]+\.[^\s@<>,;:()"]+$/.test(email)
    )
      return respond(req, res, 400, 'email', 'email');
    const lines = [
      ['Name', value('name')],
      ['Telefon', value('phone')],
      ['E-Mail', email],
      ['Leistung', service?.name],
      ['Objektart', value('object')],
      ['Ort', value('location')],
      ['Zeitraum', value('period')],
      ['Größe', value('size')],
    ];
    try {
      const delivery = await deliver(transport, {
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
          value('message'),
      });
      if (!delivery.accepted.length) throw new Error('recipient rejected');
    } catch (error) {
      console.error('Callback delivery failed', {
        code: error.code,
        responseCode: error.responseCode,
      });
      return respond(req, res, 500, 'error');
    }
    recordLead(
      'sent',
      data.source ||
        (service ? (data.lang === 'en' ? '/en/' : '/') + service.slug : '/')
    );
    return respond(req, res, 200, successKey);
  };
}
export default createHandler();
