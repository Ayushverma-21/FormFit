import {createHash} from 'node:crypto';
import { validate, validOrigin } from '../server/chatbot/validation.js';
import { allowRequest, reserveGeneration } from '../server/chatbot/rateLimiter.js';
import { generate } from '../server/chatbot/gemini.js';
import { retrieve } from '../shared/chatbot/retrieval.js';
import { risky, safeLinks } from '../shared/chatbot/search.js';

const pending = new Map();
const maxBytes = 40 * 1024;
async function answer(input,host) {
  const local = retrieve(input);
  if (!local.evidence || risky(input.message) || input.history.some(h=>risky(h.text)) ||
      !reserveGeneration(process.env,host)) return local;
  try { return await generate(input, local, process.env); }
  catch { return local; }
}

export default async function chat(req,res) {
  const fail = (status,code) => res.status(status).json({code});
  res.setHeader('Cache-Control','private, no-store');
  if (req.method!=='POST') {res.setHeader('Allow','POST');return fail(405,'method');}
  const h=req.headers;
  if (!validOrigin(h,process.env)) return fail(403,'origin');
  if (h['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') return fail(415,'format');
  if (Number(h['content-length'])>maxBytes) return fail(413,'size');
  if (!allowRequest(h['x-vercel-forwarded-for'] || req.socket?.remoteAddress || 'local')) {
    res.setHeader('Retry-After','60');
    return fail(429,'limited');
  }
  let input;
  try {
    const body = req.body;
    const raw = typeof body==='string' ? body : JSON.stringify(body);
    if (Buffer.byteLength(raw)>maxBytes) return fail(413,'size');
    input=validate(typeof body==='string'?JSON.parse(body):body,process.env);
  } catch { return fail(400,'format'); }
  if (!input) return fail(422,'invalid');
  if (process.env.CHATBOT_ENABLED==='false') return fail(503,'disabled');
  const id=createHash('sha256').update(JSON.stringify(input)).digest('hex');
  try {
    if (!pending.has(id)) pending.set(id,answer(input,h.host));
    const reply=await pending.get(id);
    return res.status(200).json({
      text:reply.text, links:safeLinks(reply.paths,reply.mode==='hi'?'hi':'en'),
      unresolved:Boolean(reply.unresolved), source:reply.generated?'gemini':'knowledge',
    });
  } catch {return fail(503,'unavailable');}
  finally {pending.delete(id);}
}
