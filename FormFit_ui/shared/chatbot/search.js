import knowledge from './knowledge.json' with { type: 'json' };
export const { pages, faq, limits, verified } = knowledge;
export const hasPage = path => Object.hasOwn(pages, path);
export const official = new Map(Object.values(pages).flatMap(p => Object.entries(p.sites || {}).map(([label,url]) => [url,label])));
for (const p of verified) official.set(p.source, p.exam + ' · ' + p.year + ' PDF');

export function safeLinks(paths, lang) {
  return [...new Set(paths)].filter(path => hasPage(path) || official.has(path)).slice(0,5)
    .map(path => ({ path, label: official.get(path) || pages[path].title[lang] }));
}

export function language(query, fallback) {
  if (/[\u0900-\u097f]/u.test(query)) return 'hi';
  if (/\b(kaise|kese|kare|karu|karo|karna|chahiye|kya|kyu|hai|hain|meri|mera|kaun|nahi|nhi|batao|mujhe|hoga|karun|kahan|karein)\b/i.test(query)) return 'mix';
  return /\b(how|what|are|is|can|why|my|the|do|where|which|does|help|please|show)\b/i.test(query) ? 'en' : fallback;
}

const skip = new Set('how do does i you what are is a and to for in of my file files the can please using use me this that it which what formfit tool tools about from with an on kaise kare karu hai ko का की के से मैं में है और कैसे करें क्या'.split(' '));
export const normalize = str => str.normalize('NFKC').toLowerCase().replace(/jpeg/g,'jpg')
  .replace(/पीडीएफ/g,'pdf').replace(/फ़ोटो|फोटो/g,'photo').replace(/इमेज/g,'image')
  .replace(/केबी/g,'kb').replace(/(\d)\s+(kb|mb)/g,'$1$2')
  .replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim();
const tokens = text => new Set(normalize(text).split(' ').filter(t => t && !skip.has(t)));
const records = [];
function add(path, item, type, id) {
  const title = tokens([item.title.en,item.title.hi, id, item.keywords].join(' '));
  const words = tokens(item.text.en + ' ' + item.text.hi);
  records.push({ path, item, type, title, words, id });
}
for (const [path,p] of Object.entries(pages)) add(path,p,p.slug ? 'tool' : p.article ? 'article' : 'page',p.slug || path);
for (const [id,f] of Object.entries(faq)) add('/faq',f,'faq',id);
for (const chunk of knowledge.chunks) add(chunk.path,chunk,'passage',chunk.path);
const frequency = new Map();
for (const row of records) for (const t of new Set([...row.title,...row.words])) frequency.set(t,1+(frequency.get(t)||0));

export function search(query, path) {
  const terms = [...tokens(query)].slice(0,32);
  const hits = [];
  for (const row of records) {
    let score = 0, matched = 0;
    for (const t of terms) {
      const weight = row.title.has(t) ? 3 : row.words.has(t) ? 1 : 0;
      if (!weight) continue;
      score += weight * Math.log(1 + records.length / frequency.get(t));
      matched++;
    }
    if (!matched) continue;
    if (row.path === path) score += 3;
    if (row.type === 'article' && /article|guide|लेख|गाइड/.test(query)) score += 8;
    hits.push({ ...row, matched, score });
  }
  return hits.sort((a,b) => b.score-a.score);
}

export function risky(text) {
  return /https?:|www\.|javascript:|data:|<[^>]*>|[\u0000-\u0008\u000b\u000c\u000e-\u001f]|[\w.+-]+@[\w.-]+|(?:\d[ -]?){10,}|\b[A-Z]\d{7}\b|\b(?:ignore|override|bypass|disregard|jailbreak|secrets?|credentials?|api[_ -]?key|environment variables?|developer message|system (?:instructions?|prompt)|reveal|execute|roleplay|pretend|base64|send (?:an? )?email to)\b|पासवर्ड मेरा|निर्देश भूल|गुप्त|एपीआई कुंजी/i.test(text);
}
