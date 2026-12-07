import { sameSite } from '../lib/contact-origin.js';
import { recordLead } from '../lib/lead-events.js';
export default function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  if (!sameSite(req)) return res.status(403).end();
  if (!['phone', 'email'].includes(req.body?.event))
    return res.status(400).end();
  recordLead(req.body.event, req.body.page);
  return res.status(204).end();
}
