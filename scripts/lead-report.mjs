// Consume Vercel JSON lines locally. Never print raw logs or arbitrary paths.
import { createInterface } from 'node:readline';
import { isLeadPage } from '../lib/lead-events.js';
const counts = new Map();
for await (const line of createInterface({ input: process.stdin })) {
  const record = JSON.parse(line);
  if (record.pagination?.next || record.excludedIntervals?.length)
    console.warn('Partial results. Check log limits and retention.');
  const message = record.message ?? record.data?.message ?? record;
  let lead = message;
  if (typeof message === 'string') {
    try {
      lead = JSON.parse(message);
    } catch {
      continue;
    }
  }
  if (
    lead?.metric !== 'mts_lead' ||
    !isLeadPage(lead.page) ||
    !['sent', 'phone', 'email'].includes(lead.event)
  )
    continue;
  const row = counts.get(lead.page) ?? { phone: 0, email: 0, sent: 0 };
  row[lead.event]++;
  counts.set(lead.page, row);
}
if (counts.size) console.table(Object.fromEntries(counts));
else console.log('No recorded lead events in the supplied logs.');
