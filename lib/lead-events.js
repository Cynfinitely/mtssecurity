import { services } from '../src/content/services.mjs';
import { hubs } from '../src/content/hubs.mjs';
import { guides } from '../src/content/guides.mjs';
const catalog = [...services, ...hubs].map(item => item.slug);
const pages = new Set([
  '/',
  '/impressum',
  '/datenschutz',
  '/karriere',
  '/ratgeber',
  ...guides.map(g => '/' + g[0]),
  ...catalog.flatMap(slug => ['/' + slug, '/en/' + slug]),
]);
export function recordLead(event, page) {
  if (!pages.has(page)) return;
  console.info(JSON.stringify({ metric: 'mts_lead', event, page }));
}
