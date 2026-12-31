const origins = new Set(['https://www.haejunjung.com', 'https://haejunjung.com']);
const fields = new Set(['name', 'reply', 'message', 'website', 'id']);
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

// A small per-instance burst limit. No messages or contact details are retained.
const attempts = new Map();
let resetAt = 0;
function allow(ip) {
  const now = Date.now();
  if (now >= resetAt) {
    attempts.clear();
    resetAt = now + 60_000;
  }
  const count = attempts.get(ip) || 0;
  if (count >= 3 || attempts.size >= 1024) return false;
  attempts.set(ip, count + 1);
  return true;
}

// Coalesce simultaneous retries. Only UUIDs and expiry times survive delivery.
const pending = new Map();
const accepted = new Map();

async function deliver(name, reply, message) {
  const body = new FormData();
  body.set('_captcha', 'false');
  body.set('_subject', 'A private note from your studio');
  body.set('name', name.trim() || 'Anonymous');
  body.set('contact', reply.trim() || 'None');
  body.set('message', message.trim());
  try {
    const result = await fetch('https://000form.com/f/hgu.haejun@gmail.com', {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(6500),
      headers: { Accept: 'application/json' },
      body,
    });
    if (!result.ok) return false;
    const receipt = await result.json();
    return receipt?.success === true && !receipt.error && receipt.verified !== false
      && !receipt.pending && !receipt.verification_required
      && !/verif|activat|confirm|pending/i.test([receipt.message, receipt.status].join(' '));
  } catch {
    return false;
  }
}

export default async function note(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const fail = code => res.status(code).json({ ok: false });
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return fail(405);
  }
  const headers = req.headers;
  if (!origins.has(headers.origin) || headers.origin !== 'https://' + headers.host) return fail(403);
  if (!/^application\/json(?:\s*;|$)/i.test(headers['content-type'])) return fail(415);
  if (Number(headers['content-length']) > 12_288) return fail(413);
  let data;
  try {
    data = req.body;
  } catch {
    return fail(400);
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)
      || Object.keys(data).some(key => !fields.has(key))) return fail(400);
  const { name = '', reply = '', message, website = '', id } = data;
  if (website !== '' || typeof message !== 'string' || message.length > 1500 || !message.trim()
      || typeof name !== 'string' || name.length > 80
      || typeof reply !== 'string' || reply.length > 160 || /[\r\n]/.test(name + reply)
      || (id !== undefined && (typeof id !== 'string' || !uuid.test(id)))) return fail(400);

  const key = id?.toLowerCase();
  if (key && accepted.get(key) > Date.now()) return res.status(200).json({ ok: true });

  let delivery = pending.get(key);
  if (!delivery) {
    if (!allow(headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress)) return fail(429);
    delivery = deliver(name, reply, message);
    if (key) {
      pending.set(key, delivery);
      delivery.then(ok => {
        pending.delete(key);
        if (!ok) return;
        if (accepted.size >= 1024) accepted.delete(accepted.keys().next().value);
        accepted.set(key, Date.now() + 10 * 60_000);
      });
    }
  }
  if (!(await delivery)) return fail(502);
  return res.status(200).json({ ok: true });
}
