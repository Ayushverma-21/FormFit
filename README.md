# FormFit

## Browser toolkit release candidate

The catalog has 80 available tools and 10 unavailable entries. Start at /all-tools, /ai-tools, /video-tools, /document-scanner or /download. The [feature comparison](FEATURE_COMPARISON.md) records the baseline and [tool audit](TOOL_AUDIT.md) lists individual results. See [document scanner](DOCUMENT_SCANNER.md), [test cases](TEST_CASES.md), [test report](TEST_REPORT.md), [security review](SECURITY_AUDIT.md) and [performance measurements](PERFORMANCE_REPORT.md).

The production build copies the locally installed OCR data, OpenCV.js, TensorFlow.js WASM, RDN and ONNX runtime files. The portrait model and license files live under FormFit_ui/public/portrait-v1. Keep these files with the project. Do not add generated runtime copies or local secrets to source control. Use npm run build and npm run preview to verify the service worker. See [installation](PWA_SETUP.md), [image engines](AI_TOOLS.md), [video limits](VIDEO_TOOLS.md) and [document scanner](DOCUMENT_SCANNER.md).


FormFit is a React website for image, exam and PDF preparation. It needs Node 22 and npm for development. The tools run locally in the browser. Contact and assistant requests have separate Vercel Node.js functions.

## Develop on Windows

```powershell
cd E:\FormFit\FormFit_ui
npm.cmd ci
npm.cmd run dev
```

Open http://localhost:3000. The Vite dev and preview servers mount the contact and assistant handlers from `FormFit_ui/.env.local`; incomplete mail settings show a setup message. For a production build run `npm.cmd run build` then `npm.cmd run preview` after stopping the development server. The Docker image serves the interface only; Vercel deploys the functions alongside the generated pages.

## Document Scanner

`/document-scanner` (aliased at `/tools/document-scanner`) is a mobile-first local scanner. On supported phones, **Start Scanning** requests the rear camera; live four-corner detection runs in an OpenCV.js Web Worker, with manual capture, stability-gated auto capture, perspective/rotate/filter editing, in-memory multi-page state (10 pages / 36 MiB) and A4/Letter/Original PDF export. Desktops and laptops show a Coming Soon panel with a QR code and copy-link action, without requesting camera access or loading scanner/OpenCV/PDF chunks. Scanner pages, frames and PDFs stay in the browser and are not uploaded or persisted. See [DOCUMENT_SCANNER.md](DOCUMENT_SCANNER.md) for controls, limits, cleanup, errors and mocked-camera coverage; physical phone camera testing remains pending.

From `FormFit_ui`, after a production build, reproduce the mocked scanner checks:

```powershell
npm.cmd run build
npm.cmd run test:scanner
```

## FormFit Assistant

Use the bottom-right chat button after choosing cookie preferences. The assistant loads on demand, offers page-specific suggestions and keeps conversation in tab memory. The build extracts public help content for local answers. Public Gemini generation is disabled.

From `FormFit_ui`, run `npm run knowledge` before using Vercel CLI. Vite development, tests and production builds generate the index automatically. Run `npm run test:chat` for the benchmark.

Read [service setup](CHATBOT_SERVICE.md), [knowledge sources](CHATBOT_KNOWLEDGE_BASE.md) and [test results](CHATBOT_TEST_REPORT.md).

## Contact email

The existing home and Contact forms submit to `POST /api/contact`. The official SDK is included in the lockfile. To install it separately use `npm install resend` in `FormFit_ui`. Configure server variables and the firewall as described in [EMAIL_SERVICE.md](EMAIL_SERVICE.md). Run `npx vercel dev` at the linked repository root for full-stack testing. Run `npm test` in `FormFit_ui` for mocked submissions.

See [architecture](ARCHITECTURE.md), [release tasks](TASKS.md) and [verification results](TEST_REPORT.md).

## Deploy

**Vercel** — Import the repository, choose FormFit_ui as Root Directory, Vite, npm ci, npm run build and dist. Set VITE_SITE_URL to your public HTTPS origin without a path and redeploy. Check the canonical tag on /jpg-to-pdf and an /articles/ page, reload both, and inspect /sitemap.xml and /robots.txt. Local builds without VITE_SITE_URL disable indexing. When VERCEL_ENV is production, an absent or localhost origin falls back to https://form-fit-blue.vercel.app. Do not set production indexing on private previews.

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
