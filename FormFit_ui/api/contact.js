import { createHmac } from 'node:crypto';
import { Resend } from 'resend';
import { validateContact, validEmail } from '../shared/contact.js';
import { contactEmail } from '../server/contactEmail.js';

const maxBytes = 24 * 1024;
const windowMs = 600_000;
const attempts = new Map();

// Supplement Vercel's per-IP firewall rule during local development and warm invocations.
function limited(ip, now) {
  const record = attempts.get(ip);
  if (record?.until > now) return ++record.count > 5;
  if (attempts.size >= 4096) {
    for (const [key, value] of attempts) if (value.until <= now) attempts.delete(key);
    if (attempts.size >= 4096) return true;
  }
  attempts.set(ip, { until: now + windowMs, count: 1 });
  return false;
}

function siteOrigin(value) {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && url.origin === value.replace(/\/$/, '')) return url.origin;
    if (/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(value) && process.env.VERCEL_ENV !== 'production') return value;
  } catch { /* Missing or invalid configuration. */ }
}

async function readBody(req) {
  if (Number(req.headers['content-length']) > maxBytes) throw new RangeError();
  // Vercel's Node helpers may already have consumed and parsed the stream.
  if (req.body !== undefined) {
    const raw = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : req.body;
    const encoded = typeof raw === 'string' ? raw : JSON.stringify(raw);
    if (Buffer.byteLength(encoded) > maxBytes) throw new RangeError();
    return typeof raw === 'string' ? JSON.parse(raw) : raw;
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += Buffer.byteLength(chunk);
    if (size > maxBytes) throw new RangeError();
    chunks.push(Buffer.from(chunk));
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

export default async function handler(req, res) {
  const reply = (status, code, details = {}) => res.status(status).json({ code, ...details });
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return reply(405, 'method');
  }
  const { EMAIL_FROM: from, EMAIL_TO: to, RESEND_API_KEY: key, SITE_URL } = process.env;
  const source = siteOrigin(SITE_URL);
  const origin = req.headers.origin;
  const local = process.env.VERCEL_ENV !== 'production' && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
    && origin === 'http://' + req.headers.host;
  if (!source && !local) return reply(503, 'configuration');
  const preview = process.env.VERCEL_ENV === 'preview' && process.env.VERCEL_URL && origin === 'https://' + process.env.VERCEL_URL;
  if ((!local && !preview && origin !== source) || req.headers['sec-fetch-site'] === 'cross-site') return reply(403, 'forbidden');
  if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') return reply(415, 'format');
  const now = Date.now();
  const ip = req.headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress || 'local';
  if (limited(ip, now)) {
    res.setHeader('Retry-After', '600');
    return reply(429, 'limited');
  }
  let input;
  try {
    input = await readBody(req);
  } catch (error) {
    return error instanceof RangeError ? reply(413, 'size') : reply(400, 'format');
  }
  if (!input || typeof input !== 'object' || Array.isArray(input) || input.website ||
      Object.keys(input).some(k => !['name','email','subject','message','website'].includes(k))) return reply(400, 'format');
  const { data, errors } = validateContact(input);
  if (Object.keys(errors).length) return reply(422, 'invalid', { errors });
  if (!source || !key?.trim() || !validEmail(from) || !validEmail(to)) return reply(503, 'configuration');

  // Canonicalize the submission minute so retries use the same message and Resend key.
  const started = Number(req.headers['x-contact-start']);
  const timestamp = started <= now + 60_000 && started >= now - windowMs ? started : now;
  const submitted = new Date(Math.floor(timestamp / 60000) * 60000).toISOString();
  const reference = createHmac('sha256', key).update(JSON.stringify([source, data, submitted])).digest('hex').slice(0, 32);
  try {
    const { data: receipt, error } = await new Resend(key).emails.send({
      from: 'FormFit <' + from + '>', to: [to], ...contactEmail(data, source, reference, submitted),
    }, { idempotencyKey: 'formfit-contact/' + reference });
    if (error?.statusCode === 429) return reply(429, 'limited');
    if (error?.statusCode === 401 || error?.statusCode === 403) return reply(503, 'configuration');
    if (error || !receipt?.id) return reply(502, 'failed');
    return reply(202, 'accepted', { reference });
  } catch {
    return reply(502, 'failed');
  }
}
