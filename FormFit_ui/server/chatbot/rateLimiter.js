// The public Gemini allowance is zero. These process counters are secondary
// protections for retrieval and private local development, never a cluster quota.
const clients = new Map();
export function allowRequest(key, now = Date.now()) {
  let record = clients.get(key);
  if (!record || record.until <= now) {
    if (clients.size >= 4096) {
      for (const [ip,entry] of clients) if (entry.until <= now) clients.delete(ip);
      if (clients.size >= 4096) return false;
    }
    record = { count: 0, until: now + 60000 };
    clients.set(key, record);
  }
  return ++record.count <= 20;
}

let day = -1, used = 0;
export function reserveGeneration(env, host, now = Date.now()) {
  if (env.CHATBOT_ENABLED !== 'true' || env.CHATBOT_ALLOW_LOCAL_GEMINI !== 'true' ||
    !env.GEMINI_API_KEY || env.VERCEL_ENV !== 'development' ||
    !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) return false;
  const today = Math.floor(now / 86400000);
  if (today !== day) { day=today; used=0; }
  if (used >= 25 || !allowRequest('local-generation',now)) return false;
  used++;
  return true;
}
