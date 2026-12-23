# Static architecture

Before migration, the Vite and Nginx proxies connected the public shell to FastAPI for service status and policy settings. The API used PostgreSQL, SQLAlchemy and Alembic. Media processing already ran locally. The dependency audit records the previous and dormant routes.

## Delivery and processing

The active entry is src/main.jsx → App.jsx → routes/FoundationRoutes.jsx. React Router keeps the Foundation navigation, search, transitions, scroll manager, theme, footer and language controls. src/entry-server.jsx renders those routes during build. scripts/prerender.mjs writes per-route HTML, robots and sitemap. Nginx serves existing route HTML before the SPA fallback. Vercel uses filesystem routes and the index rewrite. Use immutable caching only for hashed assets.

Tool pages load through React.lazy. Canvas and browser encoders handle raster operations. Image validation in utils/imageSafety.js and imageUtils.js checks headers, dimensions, bytes and generated formats. The common image ceiling is 50 MiB, 24 million pixels and 12,000 pixels per side. Individual tools may impose lower limits. Object URLs belong to the component or temporary decoder and must be revoked on replacement, reset, failure or unmount. Keep encoded data out of storage, URLs, telemetry and logs.

PDF pages use pdf-lib for edits, PDF.js and its worker for rendering and JSZip for batches and DOCX. Background masking runs in a worker. The optional portrait runtime uses local versioned assets and fetch caching. No remote inference service is configured. Some Canvas and document work still occupies the main thread. Avoid large parallel batches on low-memory devices.

## Editing content under FormFit_ui/src

|Content|Source|
|---|---|
|Tool status, formats, sizes, groups, aliases|features/foundation/catalog.js, studioCatalog.js and toolRoutes.js|
|Official websites and categories|data/exams.json|
|Published notification filtering|data/examDirectory.js|
|Articles, guides, FAQ, about and email contact|features/foundation/content|
|Language|locales and features/foundation translations|
|Privacy, cookies, retention, terms and disclaimer|pages/legal/content.js|
|Consent duration, version and optional policy text|privacy/consent.js|
|Route metadata and canonical origin|utils/seoPages.js, scripts/seoOutput.mjs and VITE_SITE_URL|

The exam directory is linked from /exam-tools. Each future notification needs an id, exam slug in exam, recruitment_cycle, HTTPS official_source_url, last_verified_at, verification_status verified, publication_status published and reviewed requirements. Check units, limits, upload method and accepted formats against the dated official notice before publishing. Never infer requirements from example dimensions. Bump the consent configuration version for a material policy update, test both languages and rebuild.

## Privacy and future integrations

Consent choices expire after 180 days. Preferences enable stored language and theme and optional Google Fonts requests. Rejecting preferences keeps changes in the tab. Storage events synchronize withdrawal. Hosting providers can log ordinary requests. Mail links open a draft and send nothing automatically. An external form processor or a scoped serverless endpoint would need separate approval and updated disclosures.

privacy/integrations.js gates provider permissions and clears accessible cookies. components/advertisements/AdSlot.jsx reserves responsive placements. Analytics and ad identifiers alone cannot start tracking. Before enabling a provider, review disclosures and consent requirements, implement the corresponding opt-in loader and withdrawal behavior, and test blocked network requests. Keep the advertising lock until that review. Do not include document metadata in events.
