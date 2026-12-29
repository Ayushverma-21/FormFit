export function siteOrigin(value = 'http://localhost:3000') {
  const url = new URL(value);
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (url.username || url.password || url.search || url.hash || url.pathname !== '/' || (url.protocol !== 'https:' && !(local && url.protocol === 'http:'))) {
    throw new Error('VITE_SITE_URL must be an HTTPS origin without credentials, path, query or fragment (HTTP localhost is allowed).');
  }
  return { origin: url.origin, local };
}
// A production Vercel build must not inherit a developer's localhost default.
export function deploymentSite(env) {
  const configured = siteOrigin(env.VITE_SITE_URL || undefined);
  if (env.VERCEL_ENV === 'production' && configured.local) {
    return siteOrigin('https://form-fit-blue.vercel.app');
  }
  return configured;
}
export const escapeMarkup = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function pageHtml(template, rendered, meta, site) {
  if (!template.includes('<div id="root"></div>')) throw new Error('Built HTML root marker is missing.');
  const canonical = site.origin + meta.path;
  const tags = `<title>${escapeMarkup(meta.title)}</title>
    <meta name="description" content="${escapeMarkup(meta.description)}" />
    <meta name="robots" content="${!site.local && meta.indexable ? 'index,follow' : 'noindex,follow'}" />
    <link rel="canonical" href="${escapeMarkup(canonical)}" />
    <meta property="og:title" content="${escapeMarkup(meta.title)}" />
    <meta property="og:description" content="${escapeMarkup(meta.description)}" />
    <meta property="og:type" content="${escapeMarkup(meta.ogType || 'website')}" />
    <meta property="og:image" content="${escapeMarkup(site.origin + (meta.image || '/formfit-indigo.png'))}" />
    <script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'FormFit', url: site.origin + '/' }).replace(/</g, '\\u003c')}</script>
    <meta property="og:url" content="${escapeMarkup(canonical)}" />`;
  return template.replace(/<title>[\s\S]*?<\/title>/gi, '')
    .replace(/<meta\b[^>]*(?:name|property)=["'](?:description|robots|og:title|og:description|og:type|og:image|og:url)["'][^>]*>/gi, '')
    .replace(/<link\b[^>]*rel=["']canonical["'][^>]*>/gi, '')
    .replace('</head>', `${tags}\n  </head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${rendered}</div>`);
}
export function sitemap(pages, site) {
  const urls = site.local ? [] : pages.filter(page => page.indexable);
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(page => `<url><loc>${escapeMarkup(site.origin + page.path)}</loc></url>`).join('')}</urlset>\n`;
}
export function robots(site) {
  return site.local ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nSitemap: ${site.origin}/sitemap.xml\n`;
}
