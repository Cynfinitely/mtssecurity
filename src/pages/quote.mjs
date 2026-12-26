import { contactFields, phonePattern } from '../content/contact-fields.mjs';
import { html } from '../lib/html.mjs';
export function quoteForm(service, name, en = false) {
  const fields = [
    [
      'object',
      en ? 'Property or event type' : 'Objekt- oder Veranstaltungsart',
    ],
    ['location', en ? 'Location' : 'Einsatzort'],
    ['period', en ? 'Dates or frequency' : 'Zeitraum oder Turnus'],
    ['size', en ? 'Size or number of attendees' : 'Größe oder Personenzahl'],
    ['name', en ? 'Your name' : 'Ihr Name', 'text', 'name', true],
    ['phone', en ? 'Phone number' : 'Telefonnummer', 'tel', 'tel', true],
    ['email', en ? 'Email (optional)' : 'E-Mail (optional)', 'email', 'email'],
  ];
  return html`<section class="page-section" id="angebot"><div class="container page-intro">
 <h2>${en ? 'Request a quote' : 'Angebot anfragen'}</h2><form class="contact-form quote-form" action="/api/send-email" method="post">
 <label>${en ? 'Service' : 'Leistung'}<input value="${name}" readonly /></label>
 <input type="hidden" name="service" value="${service.slug}" /><input type="hidden" name="lang" value="${en ? 'en' : 'de'}" />
 <div class="hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off" /></label></div>
 ${fields.map(([key, label, type = 'text', autocomplete, required]) => html`<label>${label}${required ? (en ? ' (required)' : ' (Pflichtfeld)') : ''}<input type="${type}" name="${key}" ${key === 'phone' ? html`pattern="${phonePattern}"` : ''} data-max-length="${contactFields[key].max}" autocomplete="${autocomplete || 'off'}" ${required ? 'required' : ''} /></label>`)}
 <label>${en ? 'What do you need? (required)' : 'Was benötigen Sie? (Pflichtfeld)'}<textarea name="message" data-max-length="${contactFields.message.max}" required></textarea></label>
 <p>${en ? 'We use these details to answer your request.' : 'Wir verwenden Ihre Angaben zur Bearbeitung Ihrer Anfrage.'} <a href="/datenschutz">${en ? 'Privacy notice (German)' : 'Datenschutz'}</a></p>
 <div role="status" class="form-feedback" hidden></div><button class="btn" type="submit">${en ? 'Send' : 'Senden'}</button></form></div></section>`;
}
