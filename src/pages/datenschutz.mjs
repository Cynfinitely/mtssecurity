import { asset } from '../lib/assets.mjs';
import { html } from '../lib/html.mjs';
import { site } from '../content/site.mjs';
import { legalHeader, footer, head } from '../lib/layout.mjs';
import { pageSchema } from '../lib/schema.mjs';

const meta = {
  path: '/datenschutz',
  title: 'Datenschutzerklärung | MTS Security',
  description:
    'Datenschutzerklärung von MTS Security, Augsburg: Hosting, Kontaktformular, keine Tracking-Cookies und Ihre Rechte nach DSGVO.',
};

const OG_IMAGE = {
  url: '/images/opt/og-security.jpg',
  width: 1200,
  height: 630,
};

/** Legal page; served at /datenschutz (cleanUrls). */
export default function render() {
  return html`<!doctype html>
<html lang="de">
${head({ ...meta, ogImage: OG_IMAGE, stylesheets: ['styles.css'], head: pageSchema(meta) })}
  <body>
${legalHeader()}
    <main class="legal-page">
      <div class="container">
        <h1>Datenschutzerklärung</h1>
        <h2>1. Verantwortlicher</h2>
        <p>
          ${site.name}<br />
          ${site.address.street}<br />
          ${site.address.postalCode} ${site.address.city}<br />
          E-Mail:
          <a href="mailto:${site.email}">${site.email}</a
          ><br />
          Telefon: <a href="${site.phone.href}">${site.phone.display}</a>
        </p>
        <h2>2. Hosting</h2>
        <p>
          Diese Website wird bei Vercel Inc. (USA) gehostet. Bei der Verarbeitung von Anfragen können Daten in die USA übermittelt werden. Informationen zu den von Vercel vorgesehenen Garantien finden Sie im <a href="https://vercel.com/legal/dpa">Datenschutzzusatz von Vercel</a>. Beim Aufruf werden
          technisch notwendige Server-Logfiles (z.&nbsp;B. IP-Adresse,
          Zeitpunkt, aufgerufene Seite) verarbeitet, um den Betrieb und die
          Sicherheit der Website zu gewährleisten (Art. 6 Abs. 1 lit. f DSGVO).
        </p>
        <h2>3. Kontaktformular</h2>
        <p>
          Wenn Sie das Kontaktformular nutzen, verarbeiten wir Name,
          Telefonnummer und Nachricht sowie bei Angebotsanfragen die von Ihnen angegebenen Objekt-, Orts-, Zeitraum-, Größen- und E-Mail-Angaben, um Ihre Anfrage zu beantworten (Art. 6
          Abs. 1 lit. b DSGVO). Für den Versand an unser Postfach nutzen wir den E-Mail-Dienst von Hostinger. Die Angaben werden per E-Mail an uns übermittelt
          und nicht für andere Zwecke verwendet. Eine Pflicht zur Angabe einer
          E-Mail-Adresse besteht nicht.
        </p>
        <h2>4. Cookies und Analyse</h2>
        <p>
          Wir zählen Klicks auf Telefon- und E-Mail-Links sowie erfolgreich versendete Anfragen, um zu beurteilen, über welche Seiten Interessenten Kontakt aufnehmen (Art. 6 Abs. 1 lit. f DSGVO). Das Ereignisprotokoll enthält Ereignistyp und Seitenpfad. Es enthält keine Formularinhalte, Besucherkennungen oder URL-Parameter. Die Verarbeitung erfolgt beim Hostinganbieter. Wir setzen dafür keine Cookies. Es wird lediglich die von Ihnen
          gewählte Sprache im lokalen Speicher Ihres Browsers (localStorage)
          abgelegt. Beim Absenden eines Formulars wird die Sprache für die Rückmeldung an den Server übermittelt.
        </p>
        <h2>5. Speicherdauer</h2>
        <p>
          Anfragen aus dem Kontaktformular speichern wir, solange dies zur
          Bearbeitung und zu gesetzlichen Aufbewahrungspflichten erforderlich
          ist.
        </p>
        <h2>6. Ihre Rechte</h2>
        <p>Sie haben das Recht auf:</p>
        <ul>
          <li>Auskunft über die zu Ihrer Person gespeicherten Daten</li>
          <li>Berichtigung unrichtiger Daten</li>
          <li>Löschung, soweit keine Aufbewahrungspflicht entgegensteht</li>
          <li>Einschränkung der Verarbeitung</li>
          <li>Widerspruch nach Art. 21 DSGVO aus Gründen Ihrer besonderen Situation, wenn die Verarbeitung auf berechtigten Interessen beruht</li>
          <li>Datenübertragbarkeit</li>
        </ul>
        <p>
          Außerdem haben Sie das Recht, sich bei einer
          Datenschutzaufsichtsbehörde zu beschweren, etwa beim
          <a href="https://www.lda.bayern.de/de/beschwerde.html">Bayerischen Landesamt für Datenschutzaufsicht (BayLDA)</a>.
        </p>
        <h2>7. Stand</h2>
        <p>Dezember 2026</p>
        <p><a href="/">Zurück zur Startseite</a></p>
      </div>
    </main>
${footer()}
    <script src="${asset('script.js')}"></script>
  </body>
</html>
`;
}
