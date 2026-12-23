# FormFit dependency audit · 23 December 2026

Recovery branch `backup/formfit-before-static` at adba119 includes local UI edits and untracked source files. Ignored secrets, environments, databases and generated artifacts are outside Git.

## Runtime before migration

React 18, Redux, Tailwind and Vite use src/App.jsx and routes/FoundationRoutes.jsx, with build-time rendering via entry-server.jsx. Components, hooks, pages, features/foundation, locales, privacy, store and utils contain the active UI. The older AppRoutes and pages/home/HomePage have separate consumers in tests or legacy code. The public catalog, formats, articles, FAQs and guides already live in JS. Contact uses email drafts.

FastAPI app/main.py mounted foundation_router only. OpenAPI inspection confirmed these paths under /api/v1.

|Path|Role and consumer|
|---|---|
|health and live|Database readiness and process liveness. Homepage ApiStatus queried health.|
|compliance|Public policy overrides, registry, version and duration. CookieConsentProvider polled on mount, focus and every five minutes. Local response had 180 days, version 0, empty policies and registry.|
|compliance/manage/session and compliance/manage|Policy editor sign-in, session and protected configuration at /admin/privacy. This was real authentication.|

The separate router.py, admin_auth, admin_crud and public modules define additional login, token refresh, logout, profile, dashboard, audit, analytics, exam, notification, document rule, tool, feedback, SEO, ad and settings operations. They were unmounted. The old dashboard, login, Axios interceptor and auth store did exist. No visitor login, billing or subscription was required. Optional tool usage posts, legacy homepage and ExamToolkit depended on these dormant routes.

## Persistence and deployment

FormFit_api contained app/api, core, db, dependencies, middleware, models, repositories, schemas, services, alembic, scripts and tests. Async SQLAlchemy and psycopg accessed PostgreSQL. Alembic versioned admin, session, compliance, audit, exam, tool and content tables. Read-only local counts were zero in exam_categories, examinations, exam_notifications and document_requirements. Seed data contains categories and official sites with no verified notification, date or rule. Preserve source links and manual examples separately. No claim about other databases. Export any independently maintained overrides before retiring a remote deployment.

Compose used formfit-ui, formfit-api, formfit-postgres, database/web networks and formfit-postgres-data. Nginx and Vite proxied /api. CI provisioned PostgreSQL and Python. Root and API env templates configured POSTGRES_* and DATABASE_URL, APP_NAME/ENV, DEBUG, API_V1_PREFIX, JWT keys/algorithm and expiry, INITIAL_ADMIN_*, cookies, CORS, rate limits and docs. UI used API_PROXY_TARGET, VITE_API_BASE_URL, VITE_USAGE_ANALYTICS_ENABLED, VITE_SITE_URL and AdSense flags. The analytics ID template had no active loader. No secret values copied.

## Migration boundary

No registered upload or media conversion endpoint. Image tools use Canvas, workers and browser codecs. PDF and Office tools use local PDF.js, pdf-lib and ZIP processing. No server fallback exists for encrypted PDFs, OCR, difficult mattes, HEIC incompatibility or impossible byte targets. Retain manual correction and explicit errors. Keep local defaults and consent expiry. Retire the policy editor and legacy dashboard as requested. Replace exam reads with static data. Axios and react-hook-form become unnecessary. browser-image-compression has no source imports. Preserve Python only as optional independent QA tooling. No server data or Docker volume deletion is needed.

## Completed removal

The working tree no longer includes the 84 tracked FastAPI source, dependency, migration, script and test files. The root Compose files define only the UI. Removed the Axios service, unused admin pages, admin records, tracking hook, authentication and exam Redux slices, API status component and proxy configuration. npm no longer directly depends on axios, react-hook-form or browser-image-compression. The old login and dashboard route declarations were removed. FormFit_ui/src/data now supplies seven categories and 22 exam links. Local policies are authoritative. Consent version static-1 intentionally requires a new decision.

Ignored root and API .env files and the original virtual environment were left on the developer machine. Remove or archive these separately if retiring the old environment. Do not commit them or expose them in the frontend. No database records, Docker volumes or remote services were deleted. To inspect the prior tree without overwriting the migration, run git worktree add ../FormFit-before-static backup/formfit-before-static from the repository root.
