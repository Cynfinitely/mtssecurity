import { site } from '../src/content/site.mjs';

export function sameSite(req) {
  const origin = req.headers.origin || req.headers.referer;
  try {
    const allowed = [site.origin];
    if (process.env.VERCEL_ENV === 'preview') {
      for (const host of [
        process.env.VERCEL_URL,
        process.env.VERCEL_BRANCH_URL,
      ])
        if (host) allowed.push('https://' + host);
    }
    if (
      !process.env.VERCEL &&
      /^localhost(:\d+)?$/.test(req.headers.host || '')
    )
      allowed.push('http://' + req.headers.host);
    return allowed.includes(new URL(origin).origin);
  } catch {
    return false;
  }
}
