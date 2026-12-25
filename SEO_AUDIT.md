# Article SEO audit · 25 December 2026

The existing build enumerated slugs, rendered HTML and generated canonical and sitemap URLs. Guides lacked specific social artwork and article schema.

- The index and 24 details are prerendered. Each detail has one main title, full text, tools and three related links.
- Canonicals use `/articles/{slug}`. Search, category and pagination variants share the index canonical and do not produce extra sitemap entries.
- Static HTML and navigation use one metadata helper. Each article has its own headline, excerpt, Open Graph article type, URL and 960 × 540 JPEG. Local SVGs serve the responsive UI.
- Article JSON-LD includes the organizational author, publisher, image, language, section, main page and modification date. Publication appears only when recorded. The shared breadcrumb component supplies BreadcrumbList.
- English is prerendered. Hindi updates visible text, metadata and structured data on the same route. There are no separate indexable Hindi URLs.
- Localhost builds emit noindex and an empty sitemap. Tests use a public HTTPS fixture. Set `VITE_SITE_URL` to the public HTTPS origin before deployment, then check the served sitemap, robots rules, canonical URLs and social images.

No rankings, rich results or crawler acceptance are claimed. Both languages are still bundled in the main frontend entry. Monitor that cost as the collection grows.
