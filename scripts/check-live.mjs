import { connect } from 'node:tls';
import { readFileSync } from 'node:fs';
import { site } from '../src/content/site.mjs';

const origin = site.origin;
const day = 86400000;
function checkExpiry(name, expiry, days) {
  const remaining = Math.floor((Date.parse(expiry) - Date.now()) / day);
  if (!Number.isFinite(remaining) || remaining < days)
    throw Error(name + ' expires ' + expiry);
  console.log(name, remaining, 'days left');
}
async function request(url) {
  for (let attempt = 0; ; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
      if (response.ok) return response;
      await response.body?.cancel();
      throw Error('HTTP ' + response.status);
    } catch (error) {
      if (attempt === 2) throw error;
      await new Promise(resolve => setTimeout(resolve, 1500));
    }
  }
}
async function expiry() {
  for (const host of ['mts-sicherheit.com', 'www.mts-sicherheit.com']) {
    const end = await new Promise((resolve, reject) => {
      const socket = connect({ host, servername: host, port: 443 }, () => {
        resolve(socket.getPeerCertificate().valid_to);
        socket.end();
      });
      socket.setTimeout(15000, () => socket.destroy(Error('TLS timeout')));
      socket.on('error', reject);
    });
    checkExpiry(host, end, 14);
  }
  const domain = await (
    await request('https://rdap.verisign.com/com/v1/domain/mts-sicherheit.com')
  ).json();
  checkExpiry(
    'domain',
    domain.events.find(e => e.eventAction === 'expiration')?.eventDate,
    30
  );
}
async function crawl() {
  const links = new Set();
  const pages = new Map();
  const sitemap = await (await request(origin + '/sitemap.xml')).text();
  const locations = xml =>
    Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g), m => m[1]);
  for (const url of locations(readFileSync('dist/sitemap.xml', 'utf8'))) {
    if (!locations(sitemap).includes(url))
      throw Error('Missing from production sitemap ' + url);
  }
  for (const url of locations(sitemap)) {
    if (new URL(url).origin !== origin) throw Error('Unexpected origin');
    const response = await request(url);
    if (
      response.url !== url ||
      !response.headers.get('content-type')?.includes('text/html')
    )
      throw Error('Unexpected page ' + url);
    const body = await response.text();
    pages.set(url, body);
    for (const [, value] of body.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      const target = new URL(value.replaceAll('&amp;', '&'), url);
      if (['https:', 'http:'].includes(target.protocol)) links.add(target.href);
    }
  }
  const pending = new Set();
  for (const link of links) {
    const url = new URL(link);
    const hash = url.hash;
    url.hash = '';
    url.search = '';
    if (pages.has(url.href)) {
      if (hash && !pages.get(url.href).includes('id="' + hash.slice(1) + '"'))
        throw Error('Missing anchor ' + link);
    } else pending.add(link);
  }
  const queue = [...pending];
  console.log(pages.size, 'pages,', queue.length, 'remaining links and assets');
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      while (queue.length) {
        const link = queue.pop();
        try {
          const response = await request(link);
          await response.body?.cancel();
        } catch (error) {
          const external = new URL(link).origin !== origin;
          if (external && /^HTTP (403|429)$/.test(error.message))
            console.warn('::warning::Manual link check needed ' + link);
          else {
            console.error(link, error.message);
            process.exitCode = 1;
          }
        }
      }
    })
  );
}
await (process.argv[2] === 'expiry' ? expiry() : crawl());
