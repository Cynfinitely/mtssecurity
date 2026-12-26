import { hubFor } from '../content/hubs.mjs';
import { guides } from '../content/guides.mjs';
import { english, planning } from '../content/english.mjs';
import { site } from '../content/site.mjs';
import { services } from '../content/services.mjs';
import { html } from '../lib/html.mjs';
import { document } from '../lib/layout.mjs';
import { pageSchema } from '../lib/schema.mjs';
import { quoteForm } from './quote.mjs';

export function alternates(slug) {
  return html`<link rel="alternate" hreflang="de" href="${site.origin}/${slug}" />
 <link rel="alternate" hreflang="en" href="${site.origin}/en/${slug}" />`;
}
function article(path, h1, description, body, options = {}) {
  const meta = {
    path,
    title: h1 + ' | MTS Security',
    description: options.description ?? description,
    lang: options.lang,
    ogImage: {
      url: `/images/opt/${options.ogImage ?? 'og-security'}.jpg`,
      width: 1200,
      height: 630,
    },
  };
  return document({
    ...meta,
    sticky: options.sticky,
    printGuide: options.printGuide,
    head: html`${pageSchema(meta)}${options.extraHead}`,
    body: html`<section class="page-hero"><div class="container"><h1>${h1}</h1><p class="page-lead">${description}</p></div></section><section class="page-section"><article class="container page-intro resource-content">${body}</article></section>${options.after}`,
  });
}
export function englishPage(item) {
  const [name, lead, detail] = english[item.slug];
  const [question, answer, handover] = planning[item.slug];
  const hub = !('tasks' in item);
  const body = html`<p><a href="/${item.slug}" lang="de" hreflang="de">Deutsch</a></p><h2>Preparing your enquiry</h2><p>${detail}</p>
 <h2>${question}</h2><p>${answer}</p><p><strong>Before work starts</strong> — ${handover}</p>
 ${hub ? html`<ul>${services.filter(s => s.category === item.category).map(s => html`<li><a href="/en/${s.slug}">${english[s.slug][0]}</a> — ${english[s.slug][1]}</li>`)}</ul>` : html`<a href="#angebot">Request a quote for ${name.toLowerCase()}</a>`}
 <p><a href="${site.phone.href}">Call MTS Security on ${site.phone.display}</a></p>`;
  return article('/en/' + item.slug, name + ' in Augsburg', lead, body, {
    lang: 'en',
    sticky: true,
    ogImage: hubFor(item.category).ogImage,
    extraHead: alternates(item.slug),
    after: hub ? null : quoteForm(item, name, true),
  });
}
const guideDescriptions = {
  baustellen:
    'Baustellensicherheit in Augsburg planen: Zufahrten, Materiallager, Lieferzeiten und Übergaben für den Objektschutz festlegen.',
  einzelhandel:
    'Sicherheit im Einzelhandel planen: Anforderungen an Verkaufsflächen, Warenannahme und Personaleingänge mit der Filialleitung abstimmen.',
  'kosten-sicherheitsdienst':
    'Welche Faktoren bestimmen den Preis eines Sicherheitsdienstes? Hinweise zu Einsatzdauer, Aufgaben und vergleichbaren Angeboten.',
  'winterdienst-vermieter':
    'Winterdienst für vermietete Immobilien in Augsburg planen: Gehwege zuordnen, Vertretung organisieren und örtliche Vorgaben prüfen.',
};
export function guidePage([slug, title, lead, detail, next, related]) {
  return article(
    '/' + slug,
    title,
    lead,
    html`<h2>Planung vor Ort</h2><p>${detail}</p><h2>Für das Erstgespräch</h2><p>${next}</p>
 ${slug === 'winterdienst-vermieter' ? html`<p><a href="https://aws.augsburg.de/stadtreinigung-winterdienst/winterdienst/private-sicherungspflicht">Stadt Augsburg: Räum- und Streupflicht</a></p>` : null}
 <p><a href="/${related}">Zur passenden Leistung</a></p><p><a href="/ratgeber">Alle Branchen und Ratgeber</a></p>`,
    {
      description: guideDescriptions[slug],
      printGuide: true,
      after: html`<p class="guide-print-contact">${site.name} · ${site.phone.display} · ${site.email}</p>`,
    }
  );
}
export function guideIndex() {
  return article(
    '/ratgeber',
    'Branchen und Ratgeber',
    'Informationen für Eigentümer, Hausverwaltungen, Bauleitungen und Veranstalter zur Planung von Sicherheit und Gebäudeservice.',
    html`<ul>${guides.map(([slug, title]) => html`<li><a href="/${slug}">${title}</a></li>`)}</ul>`
  );
}
export function careers() {
  return article(
    '/karriere',
    'Karriere bei MTS Security',
    'Sie interessieren sich für Sicherheitsdienste oder Gebäudeservice in Augsburg? Erfragen Sie aktuelle Einsatzmöglichkeiten direkt bei MTS Security.',
    html`<h2>Interesse an einer Mitarbeit?</h2><p>Nennen Sie uns Ihren gewünschten Einsatzbereich, Ihre Erfahrung und Ihre zeitliche Verfügbarkeit. Wir besprechen mit Ihnen, welche Qualifikationen für die jeweilige Tätigkeit erforderlich sind.</p><p><a href="${site.phone.href}">${site.phone.display}</a> · <a href="mailto:${site.email}">${site.email}</a></p>`
  );
}
