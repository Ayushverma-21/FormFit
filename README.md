# FormFit

FormFit is a static React website for image, exam and PDF preparation. It needs Node 22 and npm for development. Visitors need only a browser. No login, database, Python service or API key is required.

## Develop on Windows

```powershell
cd E:\FormFit\FormFit_ui
npm.cmd ci
npm.cmd run dev
```

Open http://localhost:3000. For production output run `npm.cmd run build` then `npm.cmd run preview` after stopping the development server. Publish only `FormFit_ui/dist`. Build-time rendering in dist-ssr does not run in production.

## Deploy

**Vercel** — Import the repository, choose FormFit_ui as Root Directory, Vite, npm ci, npm run build and dist. Set VITE_SITE_URL to your public HTTPS origin without a path and redeploy. Check the canonical tag on /jpg-to-pdf and an /articles/ page, reload both, and inspect /sitemap.xml and /robots.txt. The default localhost build intentionally disables indexing. Do not set production indexing on private previews.

**Docker** — From the repository root run `docker compose up -d --build`. Use http://localhost:3000 or set FORMFIT_PORT to another host port. Set VITE_SITE_URL before rebuilding for public use. Terminate HTTPS at the host. For live source edits run `docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build`. Stop with `docker compose down`. Existing databases and volumes are outside this configuration.

## Articles and guides

Open `/articles` for 24 bilingual guides. The index accepts `q`, `category` and `page`, for example `/articles?category=exam&q=SSC`. Detail URLs are `/articles/{slug}`. Content lives under `FormFit_ui/src/features/foundation/content`. The catalog is assembled in `articlesContent.js`. No CMS or server is required.

From `FormFit_ui`, run `node scripts/guideArtwork.mjs` after changing the illustration source. This regenerates SVG covers and JPEG social images under `public/guides`. Build and check the library with the following commands.

```powershell
npm.cmd run build
npm.cmd test
node tests/content.node.mjs
node tests/seo.node.mjs
node tests/cards.node.mjs
node e2e/articles.mjs
```

The browser audit uses the existing e2e Playwright Core installation with its matching Chromium binary and starts a local preview on port 4193. Install e2e dependencies with `npm.cmd ci --prefix e2e` if needed.

- [Article design audit](ARTICLE_AUDIT.md)
- [Content inventory and exam sources](CONTENT_AUDIT.md)
- [Editorial guidelines](EDITORIAL_GUIDELINES.md)
- [SEO audit](SEO_AUDIT.md)

## Maintenance

- [Test procedures and results](TEST_REPORT.md)
- [Implementation checklist](TASKS.md)

No tracking or advertising script is enabled. Publish only after reviewing the legal text, contact mailbox and third-party notices. Never put secrets in VITE_* variables.
