import { asset } from '../lib/assets.mjs';
import { html } from '../lib/html.mjs';
import { site } from '../content/site.mjs';
import { legalHeader, footer, head } from '../lib/layout.mjs';
import { pageSchema } from '../lib/schema.mjs';

const meta = {
  path: '/impressum',
  title: 'Impressum | MTS Security',
  description:
    'Impressum von MTS Security, Sicherheitsdienst und Gebäudeservice in Augsburg: Anbieterkennzeichnung und Kontaktdaten.',
};

const OG_IMAGE = {
  url: '/images/opt/og-security.jpg',
  width: 1200,
  height: 630,
};

/** Legal page; served at /impressum (cleanUrls). */
export default function render() {
  return html`<!doctype html>
<html lang="de">
${head({ ...meta, ogImage: OG_IMAGE, stylesheets: ['styles.css'], head: pageSchema(meta) })}
  <body>
${legalHeader()}
    <main class="legal-page">
      <div class="container">
        <h1>Impressum</h1>
        <p class="notice">
          Rechtliche Angaben bitte durch die Geschäftsleitung ergänzen
          (vollständiger Firmenname, Vertretungsberechtigte, Registergericht und
          -nummer sofern vorhanden, USt-IdNr.). Bis dahin gelten die unten
          stehenden Kontaktdaten aus dem öffentlichen Auftritt.
        </p>
        <h2>Angaben gemäß § 5 DDG</h2>
        <p>
          ${site.name}<br />
          ${site.address.street}<br />
          ${site.address.postalCode} ${site.address.city}<br />
          Deutschland
        </p>
        <p>
          <strong>Vertreten durch:</strong> [Name der vertretungsberechtigten
          Person]
        </p>
        <h2>Kontakt</h2>
        <p>
          Telefon: <a href="${site.phone.href}">${site.phone.display}</a><br />
          E-Mail:
          <a href="mailto:${site.email}">${site.email}</a>
        </p>
        <h2>Umsatzsteuer-ID</h2>
        <p>
          Umsatzsteuer-Identifikationsnummer gemäß § 27 a Umsatzsteuergesetz:
          [USt-IdNr. ergänzen]
        </p>
        <h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
        <p>[Name], Anschrift wie oben</p>
        <p>
          <a href="/">Zurück zur Startseite</a>
        </p>
      </div>
    </main>
${footer()}
    <script src="${asset('script.js')}"></script>
  </body>
</html>
`;
}
