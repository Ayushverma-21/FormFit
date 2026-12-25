import { retrieve } from '../../shared/chatbot/retrieval';
import { safeLinks, hasPage, risky } from '../../shared/chatbot/search';
import { canonicalPath } from '../features/foundation/toolRoutes';

export function pageFor(pathname) {
  const path = canonicalPath(pathname);
  return hasPage(path) ? path : '/';
}

export async function ask(input, signal) {
  const local = retrieve(input);
  const fallback = {
    text:local.text, unresolved:local.unresolved,
    links:safeLinks(local.paths,local.mode==='hi'?'hi':'en'), source:'knowledge',
  };
  // Only longer questions with relevant evidence can benefit from generation.
  if (!local.evidence || risky(input.message)) return fallback;
  const deadline = new AbortController();
  const abort = () => deadline.abort();
  signal.addEventListener('abort',abort,{once:true});
  const timer = setTimeout(abort,11000);
  try {
    const response = await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},
      signal:deadline.signal, body:JSON.stringify(input), redirect:'error'});
    if (!response.ok) return fallback;
    const data = await response.json();
    if (!data.text || typeof data.text!=='string' || data.text.length>2400 || !Array.isArray(data.links)) throw Error('Invalid answer');
    return { text:data.text, unresolved:data.unresolved===true,
      links:safeLinks(data.links.map(l=>l.path).filter(p=>typeof p==='string'),local.mode==='hi'?'hi':'en') };
  } catch {
    if (signal.aborted) throw new DOMException('Cancelled','AbortError');
    return fallback;
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort',abort);
  }
}
