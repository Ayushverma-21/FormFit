import { hasPage } from '../../shared/chatbot/search.js';

const cap = (str, max) => Number.isInteger(+str) && +str > 0 ? Math.min(+str, max) : max;
const exact = (obj, keys) => obj && typeof obj === 'object' && !Array.isArray(obj) && Object.keys(obj).every(k=>keys.includes(k));
const line = (str, max) => typeof str === 'string' && !!str.trim() && str.length <= max && !str.includes('\0');

export function validate(body, env) {
  if (!exact(body,['message','path','language','history'])) return null;
  const { message, path='/', language='en', history=[] } = body;
  if (!line(message,cap(env.CHATBOT_MAX_MESSAGE_LENGTH,1000)) || typeof path!=='string' || !hasPage(path) ||
    !['hi','en'].includes(language) || !Array.isArray(history) || history.length>cap(env.CHATBOT_MAX_HISTORY_MESSAGES,10)) return null;
  if (history.some(h=>!exact(h,['role','text']) || !['user','assistant'].includes(h.role) || !line(h.text,1000))) return null;
  return {message:message.trim(),path,language,history};
}

export function validOrigin(headers, env) {
  const origin = headers.origin;
  if (!origin || headers['sec-fetch-site']==='cross-site') return false;
  if (env.VERCEL_ENV==='preview' && env.VERCEL_URL && origin==='https://'+env.VERCEL_URL) return true;
  if (origin==='http://'+headers.host && /^http:\/\/(?:localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
    return !env.VERCEL_ENV || env.VERCEL_ENV==='development';
  }
  return origin.startsWith('https://') && origin===env.SITE_URL?.replace(/\/$/,'');
}
