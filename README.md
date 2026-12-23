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

## Maintenance

- [Architecture and content updates](ARCHITECTURE.md)
- [Dependency audit and recovery](BACKEND_DEPENDENCY_AUDIT.md)
- [Tool evidence and licensing](TOOL_AUDIT.md)
- [Reproduce checks](TEST_CASES.md) and [results](TEST_REPORT.md)
- [Issues](BUG_REPORT.md) and [remaining work](TASKS.md)

No tracking or advertising script is enabled. Publish only after reviewing the legal text, contact mailbox and third-party notices. Never put secrets in VITE_* variables.
