# FormFit roadmap

## White Background follow-up

- [x] Reproduce unchanged opaque JPEG pixels and trace the studio canvas fill. The old test covered only transparency.
- [x] Implement and verify local separation of plain backgrounds, transparent input, brush correction and six background options with PNG and JPEG downloads. node tests/background.node.mjs passed 11 cases.
- [x] From FormFit_ui run python tests/fixtures.py, npm.cmd run test:media (51), npm.cmd run test:engine, node tests/pdfLayout.node.mjs (12), esbuild as in README, node tests/toolFlows.node.mjs and python tests/verifyOutputs.py. Verified 54 complete workflows, 55 rejections, 22 PDFs, 51 images, 10 ZIPs, nine background export checks and one additional prepared PDF.
- [x] npm run build passed. npm.cmd run lint checked 173 modules. node tests/release.node.mjs found zero issues. Vitest review passed 16. Foundation first passed 93 with four timeouts, then passed 97 via node node_modules/.audit-slow.mjs --test with the README file list. Backend myvenv/Scripts/python.exe -m pytest -q --tb=no --disable-warnings passed 107 with one skipped and one warning.
- [ ] Validate optional self-hosted portrait inference and real indoor, outdoor and fine-hair photos. onnxruntime-web@1.22.0 installation returned ENOTCACHED. The local model is absent.
- [ ] Run npm.cmd run test:e2e on desktop and phone browsers. Chromium spawn EPERM, Firefox and WebKit executables missing. Positive HEIC remains unverified. See TEST_REPORT.md.


## Public tool audit

- [x] Inventory all 55 public entries and 14 status pages in TOOL_AUDIT.md. Reproduce EXIF, disguised image, signature minimum, ZIP and clipped watermark issues.
- [x] Repair and retest JPG and PNG to PDF, layout, append, ordering, removal, previews, ZIP, validation, cancellation and duplicate download handling.
- [x] Run synthetic picker and drop workflows twice per successful route, once per method. Verify resets on 54 routes and invalid input rejection on 55. The Word pair passed text-only cases.
- [x] From FormFit_ui run python tests/fixtures.py, npm.cmd run test:media (51 passed), npm.cmd run test:engine (passed), node tests/pdfLayout.node.mjs (12 passed), the esbuild command in README, node tests/toolFlows.node.mjs and python tests/verifyOutputs.py (22 PDFs, 51 raster images, 10 archives). The in-process Vitest fallback passed 97 Foundation and 16 review tests.
- [x] npm run build passed client, SSR and 90 routes. npm.cmd run lint checked 165 modules. node tests/release.node.mjs checked 5,807 local links with zero issues.
- [x] Verify API proxy and CORS. From FormFit_api, myvenv/Scripts/python.exe -m pytest -q --tb=no --disable-warnings returned 107 passed, one skipped and one warning.
- [ ] Run npm.cmd run test:e2e on desktop and mobile browsers. Chromium spawn EPERM, Firefox and WebKit missing. Confirm PDF viewing in Chrome and Edge. Valid HEIC input requires a fixture and browser decoder. Reference site inaccessible.
- [ ] Verify Docker and migrated PostgreSQL. docker compose config --quiet passed, docker compose ps --services could not connect to the engine. FORMFIT_TEST_DATABASE_URL was unset. No release phase advanced.

## Footer redesign

- [x] Inspect the Foundation shell, existing brand assets, public registry, legal routes, consent, Redux preferences and scroll handling.
- [x] Implement five-column desktop, two-column tablet and mobile accordion layouts with bilingual branding and separate disclaimer.
- [x] Verify unique footer destinations, home logo, accordion state, copyright, consent reopening, shared preferences, Back to Top and page entry using automated tests.
- [x] Check generated CSS at the nine requested widths and validate the production build.
- [ ] Review actual layout and interactions in browsers once browser runners are available.

From FormFit_ui, npm run build passed the client, SSR and 90 prerendered routes with a large chunk warning. npm.cmd run lint passed 159 modules. node tests/release.node.mjs found zero issues across 5,807 local links. node tests/footer.node.mjs passed logo, unique link, accordion CSS, palette and reduced-motion checks at 320, 375, 390, 480, 768, 1024, 1280, 1440 and 1920px. node tests/navbar.node.mjs, node tests/cards.node.mjs and node tests/content.node.mjs passed.

The workspace Vitest runner node node_modules/.cards-vite.mjs --test tests/ScrollManager.test.jsx tests/Foundation.test.jsx tests/Consent.test.jsx tests/UploadRace.test.jsx passed 96 tests with existing React act warnings. After adding one more footer traversal, node node_modules/.cards-vite.mjs --test tests/ScrollManager.test.jsx passed all 13 scroll tests, including navigation to all 20 internal footer destinations from a simulated scroll offset. The XML sitemap is a file link.

node --check e2e/audit.mjs passed. With NODE_PATH set to node_modules/.qa-deps/node_modules and QA_CHROME=1, npm.cmd run test:e2e stopped at Chromium spawn EPERM and missing Firefox and WebKit executables. Actual wrapping, touch, keyboard focus visibility and cookie banner overlap remain unverified on devices. There is no fixed bottom navigation in the active shell.


## Foundation scroll behavior

- [x] Trace the document scroller, persistent route shell, lazy pages, GSAP and anchor handlers.
- [x] Add a single pre-paint scroll manager and remove competing route-level positioning effects.
- [x] Run 12 scroll regressions, including 18 destinations at three simulated offsets across 390, 768 and 1440px window widths. Cover direct entry, footer and related links, card navigation, search, Back and Forward, anchors, category shortcuts, filters and preferences.
- [ ] Verify true top, middle and bottom positions and visual stability on desktop, tablet and mobile browsers. jsdom simulates offsets and cannot measure layout.

From FormFit_ui, npm run build passed the production client, SSR and 90 prerendered routes with a large chunk warning. npm.cmd run lint passed 156 modules. node tests/release.node.mjs checked 6,077 internal links with zero issues. npm.cmd test hit esbuild spawn EPERM. The existing in-process Vitest runner node node_modules/.cards-vite.mjs --test tests/ScrollManager.test.jsx tests/Foundation.test.jsx tests/Consent.test.jsx tests/UploadRace.test.jsx passed all 94 tests after correcting a related-link selector and matchMedia test setup. Existing async React act warnings remain.

node --check e2e/audit.mjs passed. With NODE_PATH pointing to node_modules/.qa-deps/node_modules and QA_CHROME=1, npm.cmd run test:e2e stopped before browser scenarios. Chromium spawn returned EPERM. Firefox and WebKit executables were absent. Real-device scroll positions, animation timing and first-frame rendering remain unverified. No backend changes.


## Foundation navigation · 20 December 2026

- [x] Inspect routes, retained implementations, media engines and existing build links. See FEATURE_COMPARISON.md for external access failures.
- [x] Implement and test registry-backed navigation, search, category pages, footer and consent reopening in the DOM.
- [x] Verify production metadata, local links and structural tool-page checks.
- [x] Verify comparison slider, crop bounds, rotated percentage scaling, cancellation and over-limit rejection with Vitest.
- [x] Verify A5 sheet JPEG and PDF in npm.cmd run test:media. All 50 media tests passed.
- [ ] Review comparison, freeform crop and positioning aids in a browser
- [ ] Verify live reference, real viewport alignment, downloads, device codecs, authenticated policy management, migrated PostgreSQL and Docker runtime. No phase sign-off.

From FormFit_ui, npm.cmd run lint passed for 154 modules. npm run build passed client, SSR and 90 prerendered routes with a large chunk warning. node tests/release.node.mjs checked 6,077 internal links with zero issues. node tests/navbar.node.mjs and node tests/cards.node.mjs passed compiled CSS checks at 17 and 12 widths respectively. npm.cmd run test:media passed 50 tests and npm.cmd run test:engine passed 13 suites.

The initial npm.cmd run build and npm.cmd test hit esbuild spawn EPERM. The direct standard build succeeded. The local Vitest fallback node node_modules/.cards-vite.mjs --test tests/Foundation.test.jsx tests/UploadRace.test.jsx tests/Consent.test.jsx passed 82 tests with React act warnings. node node_modules/.cards-vite.mjs --test tests/ImageTools.test.jsx tests/PdfPageOrganizer.test.jsx tests/ExamToolkit.test.jsx tests/PhotoWorkflow.test.jsx passed 16. npm.cmd run test:e2e could not resolve playwright-core initially. After pointing NODE_PATH at node_modules/.qa-deps/node_modules and setting QA_CHROME=1, Chromium spawn was denied and Firefox and WebKit were missing.

From FormFit_api, .\myvenv\Scripts\python.exe -m pytest -q --tb=no --disable-warnings passed 107 with one warning and one skipped PostgreSQL contract because FORMFIT_TEST_DATABASE_URL was unset. Through Vite, curl.exe returned 200 for health and compliance and 401 for anonymous management access. From the root, docker compose config --quiet passed and docker compose ps --services failed because the Docker Desktop Linux engine pipe was missing. Browser, authenticated admin and infrastructure verification remain open.


## Tool pagination

- [x] Paginate 37 homepage and 70 directory tools in groups of 12, keep the short article list intact and preserve filters. Verify GSAP cleanup and reduced motion. All 37 Foundation tests and fallback release checks passed. Commands and results are in README.
- [ ] Visually verify pagination, focus and scroll position in a browser. Standard build blocked by spawn EPERM.

## Logo integration

- [x] Apply the indigo adaptation of the uploaded horizontal logo to both layouts, browser tab and manifest. Built PNG matches FormFit Indigo.png.
- [x] Single-row navbar, compact controls, always-visible inline search and menu dismissal. All 33 Foundation tests passed. Compiled styles passed at 17 widths via `node tests/navbar.node.mjs`.
- [ ] Run the added short-screen Playwright cases on a browser-enabled runner. Monitor intermittent lazy route test timeouts.
- [x] Frontend lint and release checks passed on 86 pages via the local fallback build. See README for commands.
- [ ] Verify mobile layout and dark mode in a browser. Standard build blocked by spawn EPERM.
- [ ] Match the Design.com animation once a playable preview is available. The local PNG contains one frame.

## Foundation QA audit — 2026-12-19

**Release held.** [Test report](TEST_REPORT.md) contains the phase results and exit codes. [Inventory](TEST_CASES.md) covers the route and input matrix. See [defects](BUG_REPORT.md) and [reference comparison](FEATURE_COMPARISON.md). The reference site was unreachable. No official presets, admin routes, ads or analytics were enabled.

- FormFit_ui — `python tests/fixtures.py`, `npm.cmd run lint`, `npm.cmd run test:media` and `npm.cmd run test:engine` passed. 49 media and boundary tests and 13 separate engine suites. Install Pillow and PyMuPDF for synthetic fixtures. CI also requests pillow-heif for genuine HEIC test input.
- `npm.cmd run build`, `npm.cmd test -- --reporter=dot`, `npm.cmd run test:review` and `npm.cmd run test:coverage` stopped at spawn EPERM. The workspace-only fallback `node node_modules/.cards-vite.mjs` prerendered 86 paths. `node node_modules/.cards-vite.mjs --test tests/Foundation.test.jsx tests/UploadRace.test.jsx` passed 36. `node node_modules/.cards-vite.mjs --test tests/ImageTools.test.jsx tests/PdfPageOrganizer.test.jsx tests/ExamToolkit.test.jsx tests/PhotoWorkflow.test.jsx` passed 14. `node tests/release.node.mjs` and `node tests/cards.node.mjs` passed including 10,454 local links and 12 compiled grid widths. Use the standard build in CI.
- `npm.cmd run test:e2e` exited 1. Chromium spawn EPERM, Firefox and WebKit absent. Browser installation blocked. `npm.cmd audit --audit-level=high` exited 0 offline, with no live advisory assurance.
- FormFit_api — on isolated PostgreSQL 18 with a dedicated local database ending in _test, `python -m alembic upgrade head`, `python -m alembic check` and `python -m pytest -q --tb=line --disable-warnings` passed. 105 tests and one warning. Explicit FORMFIT_TEST_DATABASE_URL required for PostgreSQL. Set DATABASE_URL only in the isolated migration environment. `python -m pip check` passed. pytest-cov, Ruff and pip-audit unavailable locally.
- Root — `docker compose config --quiet` passed. `docker compose ps --services` failed because Docker Desktop Linux engine was unavailable. GitHub Actions now includes fixtures, lint, coverage, browser, dependency and report steps. The workflow has not run remotely.

### QA follow-up

- [x] Repair ZIP name collisions, stale batch and exam results, conversion filtering, byte limits, malformed PDF handling and missing static page content. Verify native PDF text rendering with local fonts. Require explicit test database selection.
- [ ] Verify standard build and browser downloads with current byte, format, font, alpha, orientation and archive checks. Exercise genuine HEIC, mobile menus, keyboard, clipboard, cancellation and real print output.
- [ ] Complete per-route TC-COM coverage, axe, browser request review, device performance, translations and dependency audits. Resolve React act warnings and check signature navigation under load.
- [ ] Review remaining batch analytics, concurrent admin writes, exam lifecycle rules, legal copy, consent and infrastructure. Keep retained functionality gated. No phase acceptance or deployment claimed.

## Tool and article cards — 2026-12-19

Shared ToolCard and BlogCard components cover the homepage, file-size shortcuts, tool directory, article index and related content. The grids switch to two columns at 480px and three at 1024px. Tools reach four at 1280px. Article sidebars keep one column on laptops and desktops. Cards use Lucide, CSS motion with reduced-motion support and the existing theme variables. Google Fonts supplies Plus Jakarta Sans, Inter and Noto Sans Devanagari with system fallbacks. Six local SVG illustrations reserve 16:9 space. Reading estimates use localized introductions, section headings, paragraphs and bullets at 200 words per minute, rounded up. Dates come from article records.

Verification from `FormFit_ui`

- `npm.cmd run test:engine` passed all 13 suites. `node tests/seo.node.mjs` and `node tests/content.node.mjs` also passed after the final changes.
- `npm.cmd run build`, `npm.cmd test -- --reporter=dot` and `npm.cmd run test:review` stopped at esbuild startup with spawn EPERM. The temporary local runner `node node_modules/.cards-vite.mjs` used Vite with Sucrase JSX, in-process environment substitution, ESNext and no minification. It built the client and SSR output and prerendered 86 paths. Run the standard production build before release.
- `node node_modules/.cards-vite.mjs --test tests/Foundation.test.jsx` passed 31 tests. `node node_modules/.cards-vite.mjs --test tests/ImageTools.test.jsx tests/PdfPageOrganizer.test.jsx tests/ExamToolkit.test.jsx tests/PhotoWorkflow.test.jsx` passed 14. One combined run alongside the build timed out finding Signature Resizer. The separate Foundation rerun passed. ApiStatus emitted React act warnings.
- `node tests/cards.node.mjs` checked the completed build for grid rules at 320, 375, 480, 640, 768, 1024, 1280, 1440 and 1920px, both themes’ text contrast, reduced-motion rules, six decoded thumbnails and 169 card links.
- Chrome and Edge headless launches failed with Windows access denied during Mojo startup. Browser checks for actual heights, wrapping, overflow, overlap, spacing, keyboard focus, motion and font loading remain open. External font access was blocked locally. No API, database or processing changes. No phase or deployment verification claimed.

## ImageResizer comparison and local tools - 2026-12-19

Reviewed [ImageResizer](https://imageresizer.com/) and its bulk resize, enlarge, color picker, meme and SVG tools. FormFit already covered individual resizing, cropping, compression, rotate/flip, HEIC decoding, JPG/PNG/WebP conversion, images to PDF and PDF rendering. The Foundation catalog now has 86 public paths including status pages. This is a source count, not a prerender result.

- /bulk-image-resizer (also /bulk-resize) processes up to 20 files sequentially by width or percentage. Preview each output, download separately or as a ZIP. /image-enlarger scales up to 400% using Canvas.
- /color-picker samples pixels with the pointer or keyboard, copies HEX and RGB and compares opaque RGB contrast. /collage-maker combines 2-9 center-cropped tiles. /meme-generator adds outlined captions. /white-background fills transparent pixels only.
- /svg-converter accepts simple static SVG geometry up to 1 MB without scripts, styles or references. /png-to-svg produces pixel-art paths at a maximum of 256 pixels per side.
- /pdf-to-png opens the existing renderer in PNG mode. /png-to-pdf now has its own directory entry and canonical page. /pdf-to-gif creates one static 256-color image per selected page. PDF image batches and bulk resize outputs are capped at 100 MB.
- The tools use local files and FormFit styling. The English and Hindi directory, scrollable tool menu, footer, metadata and tests include the additions. External AI services were not connected. AI enhancement, AI upscaling, generative fill, AI editing and generation are Coming Soon alongside background removal.

Verification from FormFit_ui

- npm.cmd run test:engine exited 0 across 13 suites, including node tests/studio.node.mjs with generated images, native Canvas decoding, SVG rejection and round-trip cases, GIF dictionary resets and pixel checks.
- npm.cmd run build, npm.cmd test -- --reporter=dot and npm.cmd run test:review each stopped at esbuild spawn EPERM. Production output was not refreshed. No phase verification or deployment claimed.
- node_modules/@esbuild/win32-x64/esbuild.exe src/main.jsx --bundle --platform=node --packages=external --format=esm --jsx=automatic --outfile=node_modules/.studio-client.mjs '--define:import.meta.env={}' --loader:.css=empty and a node --input-type=module jsdom harness with native Canvas, mocked API, omitted CSS and a PDF worker URL stub opened all 11 routes through the footer, checked previews, batch selection, pixel sampling and PNG/GIF defaults. A separate node --input-type=module PDF.js smoke test used a local worker URL and a generated single-page PDF. PNG, JPG and GIF decoded to 90 by 60 with the expected sample color.
- HTTP GET on localhost:3000 returned 200 for /all-tools, /bulk-image-resizer and the inspected new source modules. Real browser layout, clipboard and actual download behavior remain unverified. No API or database changes. Backend tests were outside this frontend-only change.

## Connect uses FormFit colors - 2026-12-19

This supersedes the screenshot palette below. Connect keeps its two-panel layout and inherits the page background and heading color. Both actions use ff-btn-primary. Panels, fields and links follow the site's light and dark colors.

In FormFit_ui, node tests/content.node.mjs and node tests/seo.node.mjs passed. Using node_modules/@esbuild/win32-x64/esbuild.exe src/entry-server.jsx --bundle --platform=node --packages=external --format=esm --jsx=automatic with the PDF URL stub, then node --input-type=module with jsdom and PostCSS, confirmed theme classes on / and /contact against the running localhost:3000/src/index.css including primary blue #2563EB and dark blue #1E40AF. No browser screenshot check. npm.cmd run build and npm.cmd test -- --reporter=dot were blocked by spawn EPERM. No backend changes.

## Connect light theme colors - 2026-12-19

Matched the homepage and Contact section to the supplied image using System.Drawing.Bitmap.GetPixel. Dark mode retains its separate palette. From FormFit_ui, node_modules/@esbuild/win32-x64/esbuild.exe src/entry-server.jsx --bundle --platform=node --packages=external --format=esm --jsx=automatic with the PDF URL stub and node --input-type=module (jsdom and PostCSS) verified 13 light color classes per route against localhost:3000/src/index.css. All 26 passed. This checks markup and generated CSS, not browser pixels. node tests/content.node.mjs and node tests/seo.node.mjs passed. npm.cmd run build and npm.cmd test -- --reporter=dot each failed on spawn EPERM. No backend code affected.

## Two-panel Connect section - 2026-12-19

The homepage and /contact share a responsive English/Hindi contact panel and email draft form built with Tailwind and Lucide. Name, email and message are required. Subject is optional. The visitor reviews and sends the draft in their mail app. The existing FormFit address remains the only contact channel. No backend changes or applicable API tests.

Checks in FormFit_ui passed for node tests/content.node.mjs and node tests/seo.node.mjs. Direct node_modules/@esbuild/win32-x64/esbuild.exe bundles of src/main.jsx and src/features/foundation/ConnectSection.jsx with node --input-type=module and jsdom verified both forms, hash navigation, focus, scroll request, validation and EN/HI draft encoding. As below, the client check omitted CSS and stubbed the PDF worker URL. The local Vite server served ConnectSection.jsx. npm.cmd run build and npm.cmd test -- --reporter=dot both failed at startup with spawn EPERM. Static output remains stale. Visual browser checks and opening an actual mail app remain unverified.

## Connect navigation verification - 2026-12-19

The shared header links to /contact#lets-connect in English and Hindi. The target receives focus and scrolls into view. The homepage and Contact page use the existing published email address. This supersedes the earlier Coming Soon contact notes.

From FormFit_ui, node tests/content.node.mjs and node tests/seo.node.mjs passed. npm.cmd run build and npm.cmd test -- --reporter=dot both stopped at esbuild spawn EPERM. The existing dist output lacks the Connect card. Rebuild before serving static files.

Fallback checks used node_modules/@esbuild/win32-x64/esbuild.exe with src/entry-server.jsx and src/main.jsx separately (--bundle --platform=node --packages=external --format=esm --jsx=automatic), then node --input-type=module with jsdom. With CSS omitted and the PDF worker URL import stubbed, both rendered pages passed heading and mailto checks. A simulated header click passed hash, focus and scroll request checks. curl.exe -s localhost:3000/src/features/foundation/Navigation.jsx confirmed the running dev server serves the link. Browser layout and email delivery remain unverified. No backend changes or applicable backend tests.

## Contact page and homepage contact section - 2026-12-19 (latest)

The user asked to also add a contact section. FormFit previously had only a bare `/contact` legal placeholder, so this pass adds a real bilingual Contact page plus a Contact & support section on the homepage. No contact details were invented.

- [x] Added `features/foundation/content/contactContent.js` (`contactCopy.en` / `contactCopy.hi`) and `features/foundation/ContactPage.jsx`: header with a "Public support contact — Coming Soon" badge, an amber "Support contact is not active yet" notice (no support email, phone number, postal address or contact form in this release), four "Where to find answers now" cards linking to `/faq`, `/articles`, `/about` and `/privacy`, a "Preparing a useful report" checklist (what to describe; never attach personal documents; never send sensitive details to an unverified address), a "Your files stay local" sidebar linking to `/privacy`, and a closing CTA to `/all-tools` and `/faq`. No `mailto:`/`tel:` links, form fields or fabricated contact details; honest Coming Soon status is preserved.
- [x] Wired `<Route path="/contact" element={<ContactPage />} />` in `FoundationRoutes.jsx` and removed `/contact` from the `LegalPage` route list and the `legalContent` map (now only `/terms`, `/cookie-policy`, `/disclaimer`). `seoPages.js` imports `contactCopy`, adds `/contact` explicitly to `publicPaths`, and gives `/contact` localized metadata (`Contact FormFit | FormFit` / `FormFit से संपर्क करें | FormFit`) while keeping it non-indexable like the other legal/status pages; the 70 prerendered routes are unchanged.
- [x] Added a compact Contact & support section to `HomeSections.jsx` (`<section id="contact" aria-labelledby="home-contact-title">`) with an honest Coming Soon status badge and links to `/contact` ("Contact status") and `/faq` ("Read the FAQ"). It uses `.ff-card`, so it automatically receives GSAP reveal and hover motion.
- [x] Tests: `tests/content.node.mjs` validates every EN/HI contact copy field (4 help cards with real internal links, status/report arrays) and asserts contact copy publishes no email/`mailto:`/`tel:` placeholder; `tests/Foundation.test.jsx` adds 2 tests (now 23) covering the Contact page headings/status/links/metadata, no form/input or `mailto:`/`tel:` inside `<main>`, and the homepage `#contact` region heading/status/links. The icon-resolution test also covers all contact help-card icons. `tests/seo.node.mjs` still passes (unique titles, `/contact` excluded from the sitemap, non-indexable).

Actual verification (application directory `E:\FormFit\FormFit_ui`):

| Command | Result |
| --- | --- |
| `npm.cmd test -- --reporter=dot` | Exit 0; 1 file; **23 passed**. An initial run under parallel load hit a pre-existing 5-second lazy-load timeout in "filters tools and navigates to the working signature tool"; rerunning alone passed (that test took ~1.3s). Non-failing `act(...)` warnings remain in stderr. |
| `npm.cmd run test:engine` | Exit 0; all 12 node suites passed, including `content.node.mjs` (contact copy/link/no-fake-contact checks) and `seo.node.mjs`. |
| `npm.cmd run test:review` | Exit 0; 4 files; **14 passed**. |
| `npm.cmd run build` | Exit 0; client + SSR built; **70 release routes prerendered**; `dist/contact/index.html` present; 70 `index.html` files in `dist`. |
| `npx.cmd vite preview --port 4173 --strictPort` + HTTP | `/contact/` returned **200** `text/html` with title `Contact FormFit | FormFit`, H1 `How to reach FormFit`, canonical `http://localhost:3000/contact`, `robots=noindex,follow`; prerendered HTML contains the status and help headings, 20 `.ff-material-icon` spans, GSAP attributes and 0 `mailto:` links (the single `<form>` is the shared header search, not a contact form). `/` returned 200 with `id="contact"`, the home contact heading and a `/contact` link. `/faq/` returned 200 unchanged. Preview listener stopped after checks. |
| Real-browser visual/interaction QA | **Still pending/blocked**: headless Chrome returned an empty document earlier in this environment; responsive screenshots and hover feel are not claimed. |

No backend files, credentials, database data or volumes were touched; backend tests were not rerun (no backend changes). No commit, push, deployment or data deletion occurred. Temporary verification logs were removed.

## Google Material Symbols icons and GSAP motion pass - 2026-12-19

Follow-up to the iLovePDF-inspired pass: the user asked for Google Material Symbols icons, GSAP route/scroll/card animations, hover animation on every card, and responsive behavior.

- [x] Replaced Lucide React with self-hosted Google Material Symbols Rounded (`@fontsource/material-symbols-rounded@5.3.13`, CSS imported in `src/main.jsx`; no runtime Google Fonts request). `MaterialIcon.jsx` emits `<span class="ff-material-icon" data-icon="<ligature>">`; the glyph is painted by the CSS `::before { content: attr(data-icon) }` rule in `src/index.css`, so ligature text does not leak into DOM text. Decorative icons get `aria-hidden="true"`; passing `title` instead yields `role="img"` plus `aria-label`. Sizing accepts a numeric `size` or Tailwind `h-*`/`w-*` classes (including fractional and explicit px forms).
- [x] `components/common/icons.jsx` exports 90 Lucide-compatible named components mapped to Material Symbols glyph names, so existing `import * as Icons` and dynamic catalog/content lookups work unchanged. All Lucide imports in `src/` were replaced with the local icon module; the unused `lucide-react` package was removed from `package.json` and the lockfile with `npm.cmd uninstall lucide-react --no-audit --no-fund`. `rg` confirms no `lucide-react` imports remain in `src/` or `tests/` (the only "lucide" string is a negative DOM assertion in the test).
- [x] Added GSAP 3.15.1 motion in `components/common/PageTransition.jsx`, wrapping `<Routes>` in `FoundationRoutes.jsx` with `<PageTransition key={pathname}>`: route-enter fade/translate, IntersectionObserver-staggered reveal for `[data-gsap-reveal], .ff-card`, gentle `[data-gsap-float]` loop on the hero visual, and delegated pointer/focus lift for `.ff-card, [data-gsap-hover]` so existing and filter-added cards animate on hover/focus. Cleanup disconnects the observer/listeners, kills hover tweens tracked in a `Set`, and reverts the GSAP context.
- [x] Progressive enhancement/accessibility: `prefers-reduced-motion: reduce` users and environments without `IntersectionObserver` get static, fully visible content; reduced-motion cards never tween on pointer/focus; missing observer support never leaves content hidden.
- [x] Responsiveness: compact (<640px) GSAP travel/duration/stagger values; `PhotoResizerPage` control grids start at 2 columns on small screens (`grid-cols-2 sm:grid-cols-3`); `.ff-card` and `.ff-input` apply `min-w-0` to avoid long-content/grid overflow; `PageTransition`'s root wrapper is `min-w-0`.
- [x] Tests: extended `tests/Foundation.test.jsx` from 18 to 21 tests. Added assertions that every `icon` name in `foundationTools`, `fileSizeTools`, `ALL_TOOLS`, `articles` and `aboutCopy` resolves to an `icons.jsx` export function; a home card renders `.ff-material-icon` with `data-icon="image"`, matching inline size and `aria-hidden`; >10 Material icons render; no element has a `lucide` class; Tailwind/fractional sizes and `title` (`role="img"`/`aria-label`) work; an `a.ff-card` gets a GSAP tween on pointer-over and loses it on unmount; reduced-motion emulation creates zero tweens and no inline transform.

Actual verification (application directory `E:\FormFit\FormFit_ui`):

| Command | Result |
| --- | --- |
| `npm.cmd test -- --reporter=dot` | Exit 0; 1 file; **21 passed**. Non-failing `act(...)` warnings from async `ApiStatus` state updates remain in stderr. |
| `npm.cmd run test:engine` | Exit 0; all 12 node suites passed (preferences, image inputs/safety/loading/processing, reference tools, PDF, admin records, exam plan, EXIF, SEO, content integrity). |
| `npm.cmd run test:review` | Exit 0; 4 files; **14 passed**. Non-failing `act(...)` warnings remain in stderr. |
| `npm.cmd run build` | Exit 0; client + SSR built; **70 release routes prerendered** and 70 `index.html` files exist in `dist`. Pre-existing Vite warning: main JS chunk is 604,498 bytes (>500 kB). |
| `npx.cmd vite preview --port 4173 --strictPort` + HTTP | `/`, `/all-tools/`, `/faq/`, `/articles/`, `/articles/compress-image-to-exact-kb/`, `/about/`, `/merge-pdf/`, `/word-to-pdf/` returned **200** `text/html` with route-specific `<title>`, `<h1>`, canonical `http://localhost:3000/...` and `robots=noindex,follow`. `/sitemap.xml` returned 200 `text/xml` with 0 `<url>` entries (local noindex policy); `/robots.txt` returned 200 `text/plain`. Built CSS `/assets/index-B38jLncy.css` and JS `/assets/index-qdwJ5M30.js` returned 200; the CSS includes the `@font-face` for `Material Symbols Rounded` and the `.ff-material-icon` rule. Self-hosted fonts `material-symbols-rounded-latin-400-normal-CR4pCyhb.woff2` (375,996 bytes) and `.woff` (450,552 bytes) returned 200. Prerendered `/faq/` HTML contains 33 `.ff-material-icon` spans with `data-icon`, 22 `.ff-card` occurrences and GSAP `data-gsap-*` attributes. The preview listener was stopped after checks. |
| Real-browser visual/interaction QA | **Still pending/blocked**: headless Chrome returned an empty document earlier in this environment. jsdom/native checks do not establish real rendering, font glyph painting, responsive screenshots, hover feel or GSAP frame behavior. |

No backend files, credentials, database data or volumes were touched; backend tests were not rerun (no backend changes). No commit, push, deployment or data deletion occurred. Temporary `%TEMP%\ff-*` inspection/log artifacts were removed after verification.

## iLovePDF-inspired PDF tools, FAQ, articles and About - 2026-12-19

The user asked to use https://www.ilovepdf.com as a reference **only for functionality** when implementing tools, FAQ, articles and About content in FormFit. FormFit used its own branding, UI, copy, URLs and honest scope; no iLovePDF branding, copy, team details, contact details or fabricated claims were copied. Tools without a verified local engine remain explicitly Coming Soon.

- [x] Promoted 10 more working browser-local PDF tools into the supported foundation shell: Merge PDF (`/merge-pdf`), Split PDF (`/split-pdf`), Organize PDF (`/organize-pdf`), Remove PDF Pages (`/remove-pdf-pages`), Rotate PDF (`/rotate-pdf`), PDF to JPG (`/pdf-to-jpg`), Add Page Numbers (`/add-page-numbers`), PDF Watermark (`/pdf-watermark`), PDF Page Counter (`/pdf-page-counter`), and Extract PDF Pages (`/extract-pdf-pages`), alongside existing JPG to PDF and PDF Compressor.
- [x] Added working PDF engine helpers in `src/utils/pdfUtils.js` and `src/utils/pdfPreview.js`: `removePdfPages`, `splitPdf` (page groups), `addPageNumbers` (6 positions, start number, `n` or `n / total`), `addPdfWatermark` (text, opacity, font size, angle), and `renderPdfPagesToImages` (JPG/PNG, up to 50 pages per run, per-page or ZIP download). Limits stay honest: 50 MB total, 200 pages, render selection max 50 pages; every rewriting tool warns about invalidated signatures and changed forms/annotations/bookmarks/accessibility. Compressor still does not downsample images or guarantee a smaller file.
- [x] Wired reference-style and retained PDF aliases to the same working tools (`/merge_pdf`, `/split_pdf`, `/compress_pdf`, `/compress-pdf`, `/pdf-merger`, `/pdf-splitter`, `/png-to-pdf`, `/images-to-pdf`, `/multiple-images-to-pdf`, `/pdf_to_jpg`, `/pdf-to-image`, `/remove-pages`, `/rotate_pdf`, `/pdf-page-rotator`, `/pdf-page-reordering`, `/pdf-page-reorder`, `/pdf-page-extractor`, `/add_pdf_page_number`, `/pdf_add_watermark`).
- [x] Kept unsupported iLovePDF-style conversions honest as **Coming Soon** with no file input: Word/Excel/PowerPoint to PDF, PDF to Word, OCR PDF, Repair PDF, Protect PDF, Unlock PDF, Sign PDF. They are catalog entries with `status: 'coming-soon'` and `hiddenFromHome: true`, so they do not clutter the homepage or footer but have truthful status pages and About-page links.
- [x] Built a real FAQ page at `/faq` (`FAQPage.jsx`, `content/faqContent.js`): 20 original Q&As in 5 categories (Getting started, Privacy & files, Images & exam documents, PDF tools, Articles & support), search + category filter state in the URL (`?q=&category=`), result counts with singular/plural copy, empty state, internal links to working tools/legal pages, and full English/Hindi copy.
- [x] Built an Articles library at `/articles` plus article pages at `/articles/:slug` (`ArticlesPage.jsx`, `content/articlesContent.js`): searchable/filterable index, 6 original bilingual guides (exact KB compression, exam photo/signature checklist, merge/split/organize PDFs, PDF↔image direction, HEIC for online forms, browser-local processing), related working-tool cards, general-information disclaimer, "More guides" and an honest not-found state. Added a home "Articles" section with 3 featured guides.
- [x] Replaced the generic About info page with a dedicated `/about` page (`AboutPage.jsx`, `content/aboutContent.js`): mission, "At a glance" honesty card, 4 operating principles, 3-step local workflow, grouped available tools, planned Coming Soon tool links, trust/contact status (no invented team, address, email, phone, user counts or affiliations) and CTAs. `/privacy` continues to use `InfoPage`; legal Terms copy now correctly states that working tools show real output and unavailable tools are Coming Soon.
- [x] Updated footer/header navigation: footer now has 35 links with Articles in Company & legal; desktop/mobile nav link Articles and FAQ (mobile also About). Added home links to the full FAQ, articles and About.
- [x] Updated SEO/prerender data (`seoPages.js`): `/faq`, `/articles` and all 6 article routes are indexable on a public HTTPS origin (localhost stays `noindex,follow`), included in the public sitemap, with unique EN/HI titles/descriptions. `publicPaths` now yields 70 release routes. Legal/contact and Coming Soon pages remain non-indexable.

Actual verification in this pass (application directory `E:\FormFit\FormFit_ui`):

| Command | Result |
| --- | --- |
| UI: `npm.cmd test` | Exit 0; 1 file; 18 tests passed (added FAQ filter/URL/Hindi, Articles index/filter/Hindi, article detail/not-found, About honesty, home help links, and 12 working PDF tool routes + 3 Coming Soon routes) |
| UI: `npm.cmd run test:engine` | Exit 0; all existing suites passed including 20 PDF engine checks and updated SEO check; NEW `tests/content.node.mjs` passed (6 guides, 20 FAQs, About/legal EN/HI copy, real related-tool slugs, wired internal links) |
| UI: `npm.cmd run test:review` | Exit 0; 4 files; 14 tests passed |
| UI: `npm.cmd run build` | Exit 0; client + SSR built; 70 release routes prerendered (local origin: indexing disabled) |
| UI: `vite preview --port 4173 --strictPort` + HTTP | `/`, `/sitemap.xml` (200 `text/xml`, 0 `<url>` locally), `/robots.txt` (200 `text/plain`, `Disallow: /`). Trailing-slash clean URLs (`/faq/`, `/articles/`, `/articles/<slug>/`, `/about/`, `/privacy/`, 12 PDF tool routes, `/word-to-pdf/`, `/contact/`) returned 200 with route-specific prerendered `<title>`, H1, canonical and local `noindex,follow`. `/pdf-compressor/` and `/jpg-to-pdf/` returned the right title/canonical/robots but no H1 in static HTML because lazy `PdfToolPage` stays in Suspense during `renderToString` (pre-existing lazy SSR behavior; jsdom route test covers the hydrated client render). Vite preview serves extensionless `/faq` from root SPA fallback unless the host maps clean URLs to `<route>/index.html`; built directory files exist for every path. |
| Real-browser visual/interaction QA | Still pending/blocked: headless Chrome returned an empty document earlier in this environment. Pixel layout, responsive screenshots, real PDF upload/render/download flows and screen-reader behavior are **not** claimed from jsdom/native checks. |

No backend files, dependencies, credentials, data or volumes were changed. No commit, push, deployment or deletion was performed. Backend tests were not rerun in this pass (no backend changes).

## Footer redesign and template styling - 2026-12-19

After the first footer pass, the user shared a visual concept and asked for that type of template. The footer was restyled in FormFit's own implementation to match its direction: a floating rounded panel with a soft periwinkle/lavender gradient, navy text, indigo pill controls, a glass-like local-processing badge, and subtle wavy-line decoration. No reference branding, copy, imagery, or contact details were copied.

- [x] Extracted the active footer into `FormFit_ui/src/features/foundation/Footer.jsx`; `FoundationRoutes.jsx` now renders `<Footer />` inside the supported foundation shell (retained `components/layout/Footer.jsx` and `AppRoutes.jsx` untouched).
- [x] Added the full FormFit-relevant tool directory as three grouped navigation landmarks with 8 links each: Compress & resize, Convert images, and Edit, sign & PDF (24 core tools including Passport Photo Print Sheet, format converters, and aliases where distinct).
- [x] Added Company & legal links to real pages only: About, FAQ, Contact, Privacy Policy, Terms of Use, Cookie Policy, Disclaimer, and XML sitemap. No `Articles`, `Editorial Policy`, fake `Cookie Settings` control, fabricated email, or unreviewed route was added.
- [x] Coming Soon remains explicit: Background Remover and JPG/PNG/WebP to HEIC links carry a visible badge plus an accessible label, and still point to their honest Coming Soon pages.
- [x] Kept the "All tools" call-to-action, browser-local trust line, disclaimer, and dynamic copyright; added EN/HI copy for all new footer keys.
- [x] Added footer tests for grouped links, honest Coming Soon labels, link count (34), absence of fabricated reference links/emails, footer navigation, and Hindi rendering. Also corrected the `findByRole` wait-options argument so lazy-page assertions genuinely wait up to 5 seconds.
- [x] Responsive layout: single column on small screens, two columns at `sm`, five balanced columns at `lg`; dark mode uses a deep indigo panel with light text.

Actual verification in this pass (application directory shown):

| Command | Result |
| --- | --- |
| UI: `npm.cmd test` | 1 file passed; 12 tests passed |
| UI: `npm.cmd run test:engine` | Exit 0; all engine, reference-tool (29 checks), PDF, admin/exam, EXIF and SEO suites passed |
| UI: `npm.cmd run test:review` | 4 files passed; 14 tests passed |
| UI: `npm.cmd run build` | Exit 0; client + SSR built and 44 release routes prerendered |
| UI: `vite preview --port 4173 --strictPort` + HTTP | `/`, `/privacy`, `/all-tools` returned 200 `text/html`; `/sitemap.xml` returned 200 `text/xml` (empty local URL set by local noindex policy, expected); prerendered HTML contains the footer, groups, sitemap link and Coming Soon labels |
| Real-browser visual QA | Still pending: headless Chrome returned an empty document earlier in this environment; pixel appearance, responsive viewport screenshots and interaction acceptance are not claimed from jsdom/native tests |

The footer does not modify backend code. No commits, pushes, deployments or data deletions occurred.

## Reference-site parity tools implemented - 2026-12-19

User supplied https://imagecompressia.vercel.app as reference and authorized implementing its tool set in FormFit. The reference lists 20 tools in 5 categories (Compression 3, Resize/crop 3, Application photos 4, Conversion 7, Editing 3). FormFit now implements the equivalents in its own design/copy and existing engines; no reference branding, copy, presets, or contact details were copied, and no official exam requirement was invented.

**Implemented and now routed in the supported foundation surface** (`FoundationRoutes.jsx`, canonical flat paths; `/image-tools/<reference-slug>` aliases also resolve):
- [x] Image Compressor (`/image-compressor`), Photo/Image Resizer (`/photo-resizer`), Image Cropper, KB size pages 10/20/30/50/100/200/500 KB + 1 MB.
- [x] NEW Compress Image to Exact KB (`/compress-image-to-kb`): min/max KB window satisfying both ×1000 and ×1024 counting, optional verified dimension reduction (`compressToExactKb`).
- [x] NEW Bulk Image Compressor (`/bulk-image-compressor`): up to 50 files sequentially, optional per-file KB cap, per-file status, ZIP export (lazy JSZip).
- [x] NEW Social Media Image Resizer (`/social-media-image-resizer`): 6 export-size presets, cover/contain/blur-pad, focal point, ZIP.
- [x] Passport Photo Maker and NEW print-sheet alias (`/passport-photo-print-sheet`), Signature Resizer.
- [x] NEW Exam Photo and Signature Maker (`/exam-photo-signature`, alias `/exam-tools`): side-by-side panels with user-entered dimensions/KB only (editable example starting values, not official presets), optional signature trim, ZIP both.
- [x] JPG to PNG, PNG to JPG, WebP to JPG, JPG to WebP, PNG to WebP.
- [x] NEW Universal Image Converter (`/universal-image-converter`): batch JPG/PNG/WebP/AVIF/GIF/HEIC input to JPG/PNG/WebP, ZIP.
- [x] NEW HEIC Converter (`/heic-converter`): HEIC/HEIF decoded locally via lazy `heic2any` to a lossless PNG intermediate, then verified Canvas re-encode; batch + ZIP.
- [x] NEW Image Watermark Tool (`/image-watermark`): text/logo, tile or 3×3 position, opacity/angle/size, batch + ZIP.
- [x] NEW Photo Adjuster (`/photo-adjuster`): brightness/contrast/saturation/exposure/warmth/sharpness in the shared renderer; preview and export use the same pipeline.
- [x] Rotate and Flip Image (`/rotate-and-flip-image`): combined mode added to the retained transform page (free angle + flip H/V); separate rotator/flipper routes kept.
- [x] Clipboard paste (Ctrl+V) added to the shared `FileDropzone`; AVIF and still-GIF inputs accepted by the safety inspector (first frame only, conversion output stays JPG/PNG/WebP).
- [x] Foundation catalog/translations (EN/HI), directory/home cards, nav dropdowns, SEO metadata/sitemap, prerender list, and retained `AppRoutes` updated for the new tools. Live tools are indexable on a public HTTPS origin; localhost stays noindex.

**Honest Coming Soon (not faked):**
- [ ] Background Remover: no licensed, reliable browser model is bundled.
- [ ] JPG/PNG/WebP to HEIC (`/to-heic`): no maintained npm browser HEIC *encoder* could be installed (`@jsquash/heic` does not exist on npm; HEVC encoding in WASM is not available in the evaluated packages). The page stays Coming Soon instead of claiming a conversion that cannot run.

**Existing FormFit tools beyond the reference set** (retained review surface, not all on the foundation home): PDF tools (JPG/PNG/multiple images to PDF, merge, split/extract, rotate, reorder, counter, optimize, PDF-to-image), DPI Calculator, EXIF/metadata viewer and remover, image dimension/file-size checkers, Image to Base64, black-and-white converter, and the API-backed Government Exam Toolkit with SSC/RRB/UP Police preset routes (backend exam APIs remain unregistered in the foundation release).

Actual verification in this pass:

| Command (application directory) | Result |
| --- | --- |
| UI: `npm.cmd run test:engine` | Exit 0, including NEW `tests/referenceTools.node.mjs` (29 checks: GIF/AVIF headers, HEIC brand, adjustments, exact-KB window + noise dimension reduction, ZIP round-trip, social fit modes, watermark) |
| UI: `npm.cmd test` | 10 passed (Foundation tests updated for working tools, `/image-tools/*` alias, and `/to-heic` Coming Soon; hero-search label selector fixed) |
| UI: `npm.cmd run test:review` | 14 passed in 4 files |
| UI: `npm.cmd run build` | Exit 0; client + SSR built, 44 routes prerendered; all tool pages, JSZip, and heic2any are separate lazy chunks |
| UI: `vite preview` + HTTP | `GET /bulk-image-compressor` returned 200 while preview was running |
| API: `myvenv/Scripts/python.exe -m pytest -q` | 43 passed in 10.06s (backend unchanged) |
| Real-browser interaction QA | Headless Chrome `--dump-dom` returned an empty document in this environment (same access-denied class as prior records); upload/crop/download/memory acceptance in a real browser is still pending and is not claimed from jsdom/native tests |

New dependencies: `jszip` and `heic2any` (exact versions in `FormFit_ui/package.json`, both lazy-loaded). No commits, pushes, deployments, credential inventions, or data deletions occurred.

## Phase 2 validation and URL cleanup review - 2026-12-07 (latest)

Reviewed the retained photo/signature/compression/crop flow and shared file loader/encoder. **Tools remain disabled pending browser verification.**

- [x] Validate declared input type and byte limit before reading bytes. Compare supported declared MIME with actual header format before allocating a decoder.
- [x] Compare decoded dimensions against header dimensions and enforce decoded pixel limits. JPEG may swap axes during orientation-aware decoding; that case is permitted without claiming EXIF orientation verification.
- [x] Release object URLs on decoder constructor/source-assignment failures, decode errors and decoded-dimension rejection; detach image event handlers after completion. Successful input URLs remain owned by the calling component's existing replacement/unmount cleanup.
- [x] Ensure download URLs are scheduled for revocation even if DOM creation, insertion or clicking throws; remove temporary anchors.
- [x] Add 10 native/simulated loading, encoding and download lifecycle checks to `test:engine`. Existing native encoding suites cover real JPG/PNG/WebP output bytes/dimensions and impossible byte targets.
- [ ] Execute actual browser upload/crop/rotate/signature/conversion/download workflows, corrupt-file rejection, replacement/unmount cleanup, browser-format differences and memory checks. Simulated DOM/decoder checks do not satisfy browser acceptance.
- [ ] Run successful standard production build and Vitest before release review. No tools enabled.

Actual verification:

| Command (application directory) | Result |
| --- | --- |
| UI: `node tests/imageLoading.node.mjs` | 10 lifecycle checks passed after correcting the test strategy described below |
| UI: `npm.cmd run test:engine` | Exit 0; all existing suites plus 10 new lifecycle checks passed |
| UI: `npm.cmd run build` | esbuild `spawn EPERM` during config loading; no build verified |
| UI: `npm.cmd test` | Same startup failure; no assertions ran |
| UI: `npm.cmd run test:review` | Same startup failure; no assertions ran |
| API: `myvenv/Scripts/python.exe -m pytest -q` | 43 passed in 18.28s |

An initial malformed-PNG native decoder test terminated with exit 1 after seven checks and no diagnostic. Its cause was not established. That case now simulates the decoder error to verify application URL cleanup; successful PNG decoding still uses the native codec. Real-browser malformed-file decoding remains unverified. The previously demonstrated browser access-denied blocker remains open; it was not bypassed. No deployment, commit, push or destructive data operations occurred.

## Build and real-browser verification attempt - 2026-12-07 (latest)

**Blocked; production build, Vitest and real-browser acceptance are not complete.** No application code was changed in this diagnostic pass.

Actual checks:

- In `FormFit_ui`, a Node `child_process.spawnSync` diagnostic launching `process.execPath` with `--version` returned `EPERM` and no child exit status. Launching `./node_modules/@esbuild/win32-x64/esbuild.exe --version` returned the same result. This is broader than esbuild configuration; the exact host policy responsible has not been identified.
- `npm.cmd run build`, `npm.cmd test` and `npm.cmd run test:review` each failed at configuration loading with esbuild `spawn EPERM`. No production artifacts or Vitest assertion results were verified.
- Root PowerShell: `& 'C:\Program Files\Google\Chrome\Application\chrome.exe' --headless --dump-dom about:blank` produced fatal Mojo platform-channel access denied (`0x5`) and Crashpad launch errors; no DOM was returned. The shell's exit code 0 does not establish browser success.
- Available tool discovery found no browser-control tool. No browser sandbox/security controls were disabled and no elevated execution was attempted.

Required next environment: one permitting Node child processes and normal browser startup, or an authorized browser-control connection. This session cannot request shell elevation under its current permission policy.

Once available, run the three npm commands above and fix any newly exposed build/assertion failures. Then verify actual browser behavior at 320, 375, 768 and 1280 CSS-pixel viewport widths: no horizontal overflow or clipped controls; mobile menu open/close and Escape focus restoration; desktop dropdown keyboard access; search/category routing and browser history; English/Hindi labels and persistence after reload; light/dark/system changes, system-theme updates and persistence; console errors and live API status. Record browser/version, viewport, observed results and screenshots. All these acceptance checks remain pending, not passed by source inspection or native tests.

## Phase 2 started - 2026-12-07 (latest)

The user explicitly requested starting Phase 2. Proceeding with core-image implementation/review is authorized despite the open Phase 1 verification gate. **Neither phase is newly verified; foundation release routing remains unchanged.**

- [x] Fix photo cropping after quarter-turn rotation: target dimensions now follow the rotated crop rather than stretching it into the unrotated dimensions.
- [x] Reconcile target height to the source/crop aspect ratio when re-enabling aspect lock, and clear outdated output.
- [x] Add synchronous processing guards to photo and signature tools, released on success/failure, to prevent overlapping jobs before React updates disabled controls.
- [x] Add native checks for positive/negative quarter turns and invalid rotation/dimension inputs.
- [x] Add retained photo UI regressions for crop-after-rotation encoding arguments and re-locking mismatched dimensions. Included in `test:review`; assertions have not executed.

Actual commands after changes:

| Command | Result |
| --- | --- |
| UI: `npm.cmd run test:engine` | Exit 0; new quarter-turn checks and all existing native suites passed |
| UI: `npm.cmd run build` | Failed loading Vite config: esbuild `spawn EPERM`; build not verified |
| UI: `npm.cmd test` | Same startup failure; no foundation assertions executed |
| UI: `npm.cmd run test:review` | Same startup failure; no review assertions executed, including new photo workflow tests |
| UI: Node stdin with installed `@babel/parser` | Five changed source/test modules parsed successfully; syntax only |
| API: `myvenv/Scripts/python.exe -m pytest -q` | 43 passed in 19.98s |

Commands ran in their respective application directories. Phase 2 still requires full core-tool localization, browser upload/crop/transform/format/download/memory acceptance, successful UI tests and reviewed release integration. Keep unverified tools Coming Soon. No later-phase implementation was started in this continuation; no commit, push, deployment or destructive operation occurred.

## Phase 1 continuation - 2026-12-07 (latest)

Reviewed `TASKS.md` and resumed the earliest unfinished phase: foundation. **Phase 1 is not verified; later-phase release gates remain closed.**

- [x] Make standalone directory search URL-backed from its initial render. Edits preserve category filters, survive reload/remount, and replace history rather than adding an entry per keystroke. Clearing search removes only `q`; homepage search remains local.
- [x] Normalize invalid stored theme/language values and reducer inputs to supported defaults. Storage failures and server rendering retain safe initialization behavior.
- [x] Add and execute native preference checks; include them in `test:engine`.
- [x] Add a foundation UI regression for URL persistence, category retention, remount and history length. Written but not executed because Vitest cannot start.
- [ ] Run successful Vite client/SSR/prerender builds and foundation Vitest assertions.
- [ ] Complete real-browser mobile, keyboard, system-theme/language persistence, search/history and live API acceptance before marking Phase 1 complete.

Actual checks after changes:

| Command | Result |
| --- | --- |
| UI: `npm.cmd run test:engine` | Exit 0; new preference checks and all existing input/image/PDF/admin/exam/EXIF/SEO suites passed |
| UI: `npm.cmd run build` | Failed at Vite config loading: esbuild `spawn EPERM`; no build verified |
| UI: `npm.cmd test` | Same startup failure; no foundation assertions executed |
| UI: Node stdin using installed `@babel/parser` on `FoundationPages.jsx`, `uiSlice.js`, `Foundation.test.jsx`, `preferences.node.mjs` | Four modules parsed; syntax only |
| API: `myvenv/Scripts/python.exe -m pytest -q` | 43 passed in 11.69s |

Commands ran in the respective application directories. The phase order and remaining phases below still apply. No feature release, deployment, commit, push or destructive data operation occurred.

## Deep pending-work review - 2026-12-07

This is the latest verification record. **Incomplete; no phase is newly verified or released.** Continued the recorded all-phase authorization while foundation build/browser checks remain blocked.

Completed in this review:

- Exam sizing now uses one proportional scale, retains original dimensions when already within limits, and rejects incompatible aspect ratios with a crop-required message instead of stretching photos/signatures. No automatic crop is applied.
- Validate source dimensions, malformed format lists, dimensions that round below one pixel, and reversed physical ranges before rounding can hide them.
- The retained exam page displays minimum/maximum width and height separately, including unspecified bounds and explicit DPI. It explains proportional resizing and crop requirements.
- Add native planning regressions for proportional scaling, crop-required rejection, original-size preservation, pixel rounding, invalid inputs and dimension summaries. Actual PNG encoding confirms that a 320x240 source with 160x160 maxima produces 160x120 output.
- Add three retained UI regressions for late exam responses, late requirement responses and crop-required errors without encoding/download. Included in `test:review`; **these assertions have not executed** due to the Vitest startup blocker.
- Audit the existing EXIF reader/viewer and add nine native parser checks: endian/sliced-buffer handling, JPG/PNG/WebP extraction, malformed headers, offsets/cycles, field/tag limits, truncated binary previews, nested GPS rationals, truncated containers and absent EXIF. Included in `test:engine`. Synthetic metadata only; no personal files used.

Actual verification (application directories unless noted):

| Command | Result |
| --- | --- |
| UI: `npm.cmd run test:engine` | Passed: input validation; 11 image safety checks; 14 image/photo-sheet checks plus actual exam-output encoding; 10 PDF checks; admin-record and expanded exam-plan checks; 9 EXIF checks; SEO checks |
| UI: `npm.cmd run build` | Failed loading Vite config with esbuild `spawn EPERM`; no client/SSR/prerender build verified |
| UI: `npm.cmd test` | Same startup failure; no foundation assertions ran |
| UI: `npm.cmd run test:review` | Same startup failure, including new exam UI suite; no review assertions ran |
| UI: Node stdin with installed `@babel/parser` on the five changed planner/page/test modules | Parsed successfully; syntax only |
| API: `myvenv/Scripts/python.exe -m pytest -q` | 43 passed in 11.85s |
| API: `myvenv/Scripts/python.exe -m scripts.test_postgres` | 43 passed in 16.16s; isolated rolled-back schemas |

Pending work in phase order:

1. Foundation: successful standard build/Vitest and real-browser mobile, keyboard, theme/language and API acceptance. This remains the first release gate.
2. Core images: real-browser upload/crop/encode/download and memory/format checks; complete localization and review before enabling routes.
3. Exams/admin: execute new UI regressions, complete CRUD/role/pagination coverage and independent-session concurrency/security review. Current PostgreSQL tests use isolated schemas and do not establish concurrent-connection safety.
4. Additional tools: browser acceptance for PDF, passport and EXIF workflows; EXIF parser checks do not verify image decoding or UI. Proprietary MakerNotes/XMP/IPTC interpretation is not implemented. Background removal remains unavailable.
5. Business: finish tool/admin localization, verify existing prerender/sitemap build and provide owner-reviewed domain/contact/legal/consent configuration.
6. Production: successful CI/container execution, security/dependency/performance audits, HTTPS and backup/restore acceptance.

Foundation-only release routing is unchanged. No commits, pushes, deployments, user-data deletion or volume recreation occurred.

## Pending-work continuation ? 2026-12-07

This entry supersedes older verification counts. Continued from the recorded six-phase authorization; the original uploaded prompt was not available in this turn. **The application remains incomplete and no phase is newly verified.** Foundation release gating remains active.

- [x] Fix image transform cleanup: release the intermediate canvas on every exit and release incomplete output canvases when context creation, drawing or pixel processing fails.
- [x] Release signature-inspection canvases after both successful analysis and errors; report unavailable contexts explicitly.
- [x] Add regression checks covering five render failure paths and signature inspection success/failure. Existing encoded-output checks continue to verify successful rendering.
- [x] Include the existing exam-preset planning suite in `test:engine`, so the standard command checks missing DPI, supported formats and invalid bounds.
- [x] Confirm newer retained code already contains exam request stale-response guards, explicit missing-DPI handling, admin record helpers and SEO/prerender sources. These were present before this continuation; implementation presence does not establish browser or release acceptance.

Actual commands after changes (run in the corresponding application directory):

| Command | Result |
| --- | --- |
| UI: `npm.cmd run test:engine` | Exit 0: input validation, 11 image safety checks, 14 native image/photo-sheet checks, 10 PDF checks, admin record checks, exam-plan checks and SEO checks passed |
| API: `myvenv/Scripts/python.exe -m pytest -q` | 43 passed in 11.60s |
| API: `myvenv/Scripts/python.exe -m scripts.test_postgres` | 43 passed in 14.99s using isolated rolled-back schemas |
| UI: `npm.cmd run build` | Failed loading Vite configuration: esbuild `spawn EPERM`; client/SSR build and prerender execution not verified |
| UI: `npm.cmd test` | Same startup failure; foundation assertions did not execute |
| UI: `npm.cmd run test:review` | Same startup failure; retained UI assertions did not execute |

Remaining in phase order: foundation browser/mobile/keyboard/preferences acceptance; core image browser output/download/memory verification; complete exam/admin workflows and independent-session security review; remaining additional tools and browser verification; complete localization, SEO build acceptance and owner-reviewed business/legal configuration; production CI/container/security/performance/backup/restore acceptance. Existing infrastructure blockers are not waived. Native canvas checks do not establish browser memory behavior. No commits, pushes, deployment, data deletion, volume recreation or public route enablement occurred.

## Full prompt reconciliation ? 2026-12-04 (current authoritative status)

The user has now supplied the complete 31-section specification and authorized continuation through all six phases. This entry supersedes older status statements, including the statement that the original prompt was unavailable. **The application is incomplete and not production-ready. Implementation presence is not verification or release.**

### Implementation plan and phase audit

| Phase | Present implementation | Remaining acceptance / implementation |
| --- | --- | --- |
| 1 Foundation | Required React/JSX/Vite and FastAPI stack, PostgreSQL, two Alembic revisions, responsive foundation components, navigation, preferences, API status, legal drafts | Standard build/Vitest and real-browser mobile/keyboard/preferences acceptance remain blocked. Missing homepage sections were implemented in this continuation. |
| 2 Core image tools | Retained photo/signature/compression/crop/conversion pages and shared engine; actual-byte/header/dimension checks and native fixtures | Browser upload/crop/download, format support, memory and complete tool localization; reviewed release integration. Native tests do not verify UI. |
| 3 Examination management | 13 schema tables including sessions/publication; layered retained CRUD, JWT/Argon2/session rotation, visibility checks; admin review UI | Complete category/exam/notification editing, pagination/filter/sort UI and CRUD coverage; independent-session concurrency tests; exam-selection stale-response guards; remove implicit 200 DPI assumptions and define DPI-metadata validation. APIs stay unregistered. |
| 4 Additional tools | Passport sheets, dimensions/size/Base64/monochrome/metadata-removal/DPI pages, PDF engines and organizer | Full EXIF viewer, reliable licensed browser background removal, browser verification of PDF/page/download workflows. Background removal remains disabled as allowed by the specification. |
| 5 Business features | English/Hindi foundation and some tool pages, light/dark/system preferences, legal drafts, basic head metadata, manifest/favicon/robots, disabled ad/usage configuration | Full tool and admin localization, public-page prerendering and sitemap, original per-tool SEO content, consent-aware analytics/ads, owner domain/contact/legal review. No publisher IDs invented. |
| 6 Production readiness | Dockerfiles/Compose/Nginx, GitHub Actions configuration, backend and native engine tests | Playwright install/E2E, successful frontend build/tests and CI execution, Docker runtime/deployment, security/dependency/performance audit, HTTPS, backup/restore exercise. Workspace has no Git repository; no initialization/commit/push performed. |

Execution order: finish foundation acceptance when process access is available; validate/integrate core image tools; complete exam/admin workflow and security tests; finish additional tools; implement SEO/localization/consent; run production acceptance. Continue independent implementation while infrastructure is blocked, without enabling unverified release surfaces.

### Implemented in this continuation

- [x] Reconcile the full prompt with current source, dependencies, schema, routes and verification evidence.
- [x] Extract a maintainable bilingual homepage hero with a working directory-search form and photo/signature/all-tools navigation.
- [x] Add popular 10/20/30/50/100/200/500 KB and 1 MB links, searchable directory entries and honest noindex Coming Soon routes; no processing enabled.
- [x] Add the bilingual Why choose FormFit section without unsupported privacy/compliance claims.
- [x] Restore keyboard focus when Escape closes mobile navigation or a desktop dropdown.
- [x] Extend foundation tests for hero search, translated size search, noindex shortcut routes and keyboard focus. These tests were written but could not execute.
- [ ] Verify these interface changes in an actual browser and run all foundation assertions successfully.

### Actual commands and results

| Command / scope | Result |
| --- | --- |
| UI: `npm.cmd run build` (before and after changes) | Failed loading Vite config: esbuild `spawn EPERM`; no production build verified |
| UI: `npm.cmd test` | Same startup failure; no assertions executed |
| UI: `npm.cmd run test:engine` | Input validation plus 9 image safety, 14 native image/photo-sheet and 10 PDF checks passed |
| UI: installed `@babel/parser` via Node stdin, recursive `src`/`tests` JS/JSX scan | 66 modules parsed; syntax only |
| API: `myvenv/Scripts/python.exe -m pytest -q` | 41 passed in 4.64s |
| API: `myvenv/Scripts/python.exe -m scripts.check_database` | PostgreSQL connection successful |
| API: `myvenv/Scripts/python.exe -m alembic current` | `0002_sessions_publication (head)` |
| API: `myvenv/Scripts/python.exe -m alembic check` | No new upgrade operations detected; no migration applied |
| API: `myvenv/Scripts/python.exe -m scripts.run_server --port 8011` | Uvicorn started successfully; live HTTP requests returned 200 for health, live, docs and OpenAPI; test process stopped afterwards |
| Live OpenAPI route enumeration | Only `/api/v1/health` and `/api/v1/live` are exposed |
| Root: `docker compose config --quiet` | Passed; runtime is still unverified (previous engine-pipe failure remains open) |
| UI: `npm.cmd install --save-dev --save-exact @napi-rs/canvas --offline --ignore-scripts --fetch-retries=0`, then exact `@napi-rs/canvas@0.1.100` | Both failed `ENOTCACHED`. Existing 0.1.100 is installed transitively through PDF.js and present in the lockfile; a direct test dependency was not successfully added. No successful install claimed. |

Installed tool inspection: Node 22.14.0, Python 3.11 and Git 2.47 available; Docker CLI available. Required frontend/backend dependency manifests exist. Playwright is not installed. Existing native Canvas is usable locally, but clean CI execution remains unverified.

### Release and security boundaries

Frontend still mounts `FoundationRoutes`; retained `AppRoutes` is inactive. Backend still mounts the foundation router. No personal files are sent to the API, no new official presets were created, and no admin account, credentials, publisher ID or business contact was invented. No commits, pushes, deployment, data deletion or volume recreation occurred.


## Pending-work continuation — 2026-12-04 (latest)

The earlier prompt itself is not present in this conversation. Work continued from the recorded six-phase authorization below. **All pending work is not complete; no phase or public feature is newly verified.**

- [x] Implement retained PDF page preview and output organizer with earlier/later/remove/restore controls, English/Hindi text, one bounded thumbnail, stale-result guards and document/canvas cleanup.
- [x] Guard overlapping PDF processing and release the temporary render canvas on errors.
- [x] Add organizer interaction, invalid-selection and late-document-cleanup tests to `test:review`; these tests have NOT executed because Vitest startup is blocked.
- [x] Add separate admin verification/publication controls and correct the misleading verification success message.
- [x] Remove invented prefilled document sizes, dimensions, DPI, formats and background requirements from admin input. Add explicit unit/DPI/format/background controls and requirement editing. Blank optional dimensions/DPI remain null.
- [x] Preserve category/examination form input when saving fails.
- [ ] Browser-verify these review features, including keyboard focus after removal, rapid input replacement, PDF worker cleanup, admin role handling and publication behavior. Foundation routes and API release gating remain unchanged.

Actual verification in this continuation:

| Command | Result |
| --- | --- |
| API: `myvenv/Scripts/python.exe -m pytest -q` | 41 passed in 4.67s |
| API: `myvenv/Scripts/python.exe -m scripts.test_postgres` | 41 passed in 8.84s using isolated rolled-back schemas |
| UI: `npm.cmd run test:engine` | Input validation suite, 9 image safety, 14 image/photo-sheet and 10 PDF checks passed |
| UI: `npm.cmd test` | esbuild `spawn EPERM`; no assertions ran |
| UI: `npm.cmd run test:review` | Same startup blocker; includes new organizer tests, none executed |
| UI: `npm.cmd run build` (including after final source changes) | esbuild `spawn EPERM`; production build unverified |
| UI: PowerShell here-string piped to `node --input-type=module`, recursively invoking installed `@babel/parser` on `src` and `tests` JS/JSX | 64 files parsed; syntax only. Initial inline `node -e` attempt failed due to shell quoting, then corrected |
| Root: `docker info --format '{{.ServerVersion}}'` | Docker Desktop Linux engine pipe missing |

Remaining engineering still includes full admin CRUD/role UI coverage and concurrency review, comprehensive EXIF viewing, licensed background removal, tool-wide Hindi localization, prerendering/sitemap, consent-aware monetization, and production security/performance/backup/restore acceptance. Owner domain/contact details and reviewed legal content remain unavailable. Build, browser, CI and container release gates remain open. No commits, pushes, publication, user-data deletion or volume recreation occurred.


cation is still incomplete and not production-ready**. Foundation routing remains active. Later-phase pages are implemented for review in `AppRoutes.jsx`, not enabled publicly.

### Implemented or repaired

- [x] Reject blank, zero, nonfinite and oversized image dimensions; validate KB/MB ranges before rendering.
- [x] Add KB/MB controls, reset outdated results after changes, guard stale asynchronous failures and prevent overlapping processing in retained image tools.
- [x] Try the full 1–100% lossy quality range, release temporary canvas buffers and preserve unchanged pixels without resampling. A new regression test caught and confirmed the fix for unwanted edge-pixel changes.
- [x] Start signature brightness/contrast at neutral values; add optional black-and-white conversion and warn users to inspect faint strokes.
- [x] Associate image form labels with controls; add crop-dialog focus management, Escape handling and honest aspect-ratio labels. Fix file-input click bubbling and download extensions based on actual encoded format.
- [x] Implement passport-sheet engine and bilingual review page: custom dimensions/DPI, crop/position, A4/4×6, copy fit checks, individual JPG and printable JPG/PDF. PDF physical paper size and raster dimensions pass native tests. No official-compliance claims or background replacement.
- [x] Add bilingual review pages for dimension/file-size inspection, Base64 text export, black-and-white conversion, EXIF removal by PNG re-encoding and DPI calculation.
- [x] Wire existing PDF pages and new utility pages into retained review routes, including catalog aliases. Public foundation still shows Coming Soon.
- [x] Remove fabricated verified-exam fallback cards from the retained homepage; derive cards from published, active, verified notification responses.
- [x] Use same-origin `/api/v1` by default; disable aggregate usage reporting unless explicitly configured; remove ad slots from processing layouts.
- [x] Harden backend source URL/format/range validation, required-field PATCH validation, malformed admin JSON and safe deterministic sorting. Hide SQL bind parameters in logs.
- [x] Add English/Hindi contact, terms, cookie, disclaimer and FAQ pages to the foundation footer. Missing owner contact details remain explicit; legal drafts stay noindex pending owner review.
- [x] Extend CI configuration with PostgreSQL service, migration checks, isolated PostgreSQL tests and retained image UI tests. CI itself has not executed here.

### Verification performed after changes

| Command (application directory) | Actual result |
| --- | --- |
| API: `myvenv/Scripts/python.exe -m pytest -q` | **41 passed in 4.76s** |
| API: `myvenv/Scripts/python.exe -m scripts.test_postgres` | **41 passed in 12.20s**, isolated transactional schemas; public data unchanged |
| API: `myvenv/Scripts/python.exe -m alembic check` | No new upgrade operations detected |
| UI: `npm.cmd run test:engine` | Passed input validation suite, **9 image safety**, **14 image/photo-sheet** and **10 PDF checks** |
| UI: Node with installed Babel parser, all `src/**/*.js` and `src/**/*.jsx` | **58 modules parsed**; syntax only |
| UI: `npm.cmd run build` | Blocked during configuration load by esbuild `spawn EPERM` |
| UI: `npm.cmd test` and `npm.cmd run test:review` | Blocked by the same startup error; no Vitest assertions executed |
| UI: `npm.cmd install --save-dev @playwright/test @napi-rs/canvas --ignore-scripts --fetch-retries=0 --fetch-timeout=20000` | Failed with `ENOTCACHED`: npm uses `only-if-cached` and requested metadata is unavailable. No successful install claimed |

One intermediate native image test failed: unchanged pixels differed because smoothing was enabled. Formatting a large failing array diff exhausted Node's heap. The assertion now reports the maximum channel difference, the engine avoids identity resampling, and the complete native suite passes. This is resolved, not an infrastructure waiver.

### Outstanding release gates and features

- [ ] Successful Vite build, foundation/retained Vitest runs and actual browser/mobile E2E, including memory, downloads, keyboard interaction and language persistence.
- [ ] Install and run Playwright when dependency/process access is available. Existing Docker runtime blocker remains unresolved; no container deployment performed.
- [ ] Complete admin UI/CRUD coverage, concurrent-session/publication review, audit/privacy review and full examination workflow before enabling APIs.
- [ ] Complete PDF page-preview/reordering UX, comprehensive EXIF viewer and licensed browser background removal. New utility pages and existing PDF pages still require browser QA.
- [ ] Complete tool-wide Hindi translations (engine errors and retained controls still include English), SEO prerendering/sitemap, owner-reviewed business/legal content and consent-aware advertising setup.
- [ ] Production security/performance/dependency audit, backup/restore, HTTPS and end-to-end deployment acceptance.

No commits, pushes, user-data deletion, volume recreation, production deployment or public feature enablement occurred. Test schema changes were rolled back. No further permission is needed for already-authorized implementation; execution blockers are reported separately from unfinished engineering work.

## Current status — 2026-12-04

This section supersedes the older audits below. **The complete application is not production-ready and Phase 1 verification remains blocked.** All six phases are authorized, but retained tools and admin routes must remain disabled until their release checks pass.

### Work completed this session

- [x] Inspect current source, dependencies, roadmap and release routing; preserve existing implementations.
- [x] Add bilingual homepage examination-category preview, an honest empty state for verified requirements, and a three-step planned workflow in `HomeSections.jsx`.
- [x] Keep category examples separate from official presets; no official requirements or verification dates invented.
- [x] Run frontend build/test attempts, native image/PDF checks, backend tests, PostgreSQL connectivity, Alembic schema checks and Compose configuration checks.
- [x] Reconcile current implementation with stale documentation and update README and architecture notes.

### Existing implementation confirmed by inspection

- Desktop navigation dropdowns, navbar search and category filtering already exist.
- Dockerfiles, production/development Compose, Nginx configuration and GitHub Actions already exist; previous statements that these files are absent are historical.
- Image safety/processing and PDF engine tests exist. Passing engine tests does not verify browser uploads, previews or downloads.
- Models and migration `0002_sessions_publication` include admin sessions and notification publication status. The live database already reports that revision at head; no migration was applied in this session.
- Foundation routing still exposes Coming Soon pages; API release routing remains restricted to health/liveness. Existing session/publication code still needs complete integration and security verification before release.

### Actual commands and results

Commands ran from their application directories unless marked root.

| Command | Result |
| --- | --- |
| UI: `npm.cmd run build` | Failed loading Vite configuration: esbuild `spawn EPERM`; no production build verified |
| UI: `npm.cmd test` | Same subprocess error; no Vitest tests executed |
| UI: `npm.cmd run test:engine` | Passed: 9 image safety, 6 native image-processing and 10 PDF checks; not real-browser QA |
| UI: Node + installed `@babel/parser` on the three changed modules | Parsed `HomeSections.jsx`, `FoundationPages.jsx` and `translations.js`; syntax check only |
| API: `myvenv/Scripts/python.exe -m pytest -q` | 32 passed in 7.10s |
| API: `myvenv/Scripts/python.exe -m pytest tests -q --tb=short` | 32 passed in 3.11s |
| API: `myvenv/Scripts/python.exe -m scripts.check_database` | PostgreSQL connection successful |
| API: `myvenv/Scripts/python.exe -m alembic current` | `0002_sessions_publication (head)` |
| API: `myvenv/Scripts/python.exe -m alembic check` | No new upgrade operations detected |
| API: `myvenv/Scripts/python.exe -m pip check` | No broken requirements found |
| Root: `docker compose config --quiet` | Validated without diagnostics |
| Root: `docker compose -f docker-compose.yml -f docker-compose.dev.yml config --quiet` | Validated without diagnostics |
| Root: `docker info --format '{{.ServerVersion}}'` | Failed: Docker Desktop Linux engine pipe not found; containers not verified |
| Root: `git status --short` | Workspace is not a Git repository; no commits or pushes made |

### Remaining work in phase order

- [ ] Phase 1: run Vite/Vitest successfully in an environment permitting child processes; verify browser/mobile layouts, navigation, preferences and live API communication. Complete remaining homepage content without implying tool availability.
- [ ] Phase 2: integrate reviewed image tools and verify actual browser output, downloads, invalid files and impossible targets before public enablement.
- [ ] Phase 3: complete exam/admin UI and CRUD, public visibility, authorization, refresh replay/rotation/logout and PostgreSQL integration checks.
- [ ] Phase 4: integrate and verify PDF pages, passport sheets and remaining image utilities; keep background removal unavailable until licensed implementation is validated.
- [ ] Phase 5: complete tool-wide Hindi localization, legal pages, prerendering, sitemap and disabled-by-default monetization configuration.
- [ ] Phase 6: run browser E2E, security/performance checks, CI and real Docker deployment; document backups, HTTPS and production operations.

No production deployment, database data deletion, volume recreation or external publication occurred. The session restart interrupted a verification batch; its results were not assumed and the read-only checks were rerun.

## Active implementation plan

The latest request authorizes implementation across all six phases, including independent work while infrastructure verification is blocked. Preserve the supported release until each feature is reviewed and tested.

1. Harden the shared image engine: actual headers, decoded dimensions, memory bounds, output format checks, target validation and download correctness.
2. Restore reproducible Docker development/production configuration and CI to run standard builds and tests.
3. Complete core tool integration and real-browser workflows before enabling tools publicly.
4. Implement publication controls, durable admin sessions and complete examination/admin workflows.
5. Implement PDF/additional tools, localized business pages and SEO; keep unreliable background removal disabled.
6. Verify the full system, production configuration and operational documentation. Never substitute source inspection for execution evidence.

## Latest full-specification audit — 2026-12-03

**Not complete or production-ready.** This audit maps the latest six-phase specification to the older eight-phase history below. Retained code is not a released feature. Docker is required again by the latest specification; earlier removal records are historical.

| Latest phase | Current implementation | Missing or unverified |
| --- | --- | --- |
| 1 — Foundation | React/Vite/JSX/Tailwind foundation, health API, PostgreSQL, Alembic, basic homepage/navigation/footer, language/theme preferences | Build and Vitest blocked; real browser checks pending. Requested dropdowns, navbar search and full homepage sections absent from active foundation UI. |
| 2 — Core image tools | Retained photo/signature resizers, compressor, cropper, converters and downloads | Not mounted. Input bytes/formats, decoded pixel limits, actual output validation, asynchronous cleanup and crop download naming need fixes; browser tests pending. |
| 3 — Exams and admin | Twelve models, initial migration, retained APIs/services/repositories and UI | Missing publication_status and admin_sessions. Parent visibility, durable refresh rotation/revocation, logout, full CRUD and PostgreSQL integration tests incomplete. Endpoints disabled. |
| 4 — Additional tools | Retained rotation/flipping; PDF packages declared | PDF processing pages, passport sheets, licensed background removal and complete metadata/diagnostic tools absent. |
| 5 — Business | Foundation English/Hindi, themes, basic metadata, favicon, robots, manifest; retained ad component | Prerendering, sitemap, full legal/contact pages, tool-wide localization, consent-aware analytics/ads verification and Search Console setup incomplete. |
| 6 — Production | Foundation middleware/tests, manual startup instructions | Dockerfiles/Compose, GitHub Actions and Playwright setup absent. Full tests not green. Security/performance/backup/deployment verification pending. |

### Verified release surface

- `src/App.jsx` mounts `FoundationRoutes.jsx`; all nine tools render Coming Soon. Legacy `AppRoutes.jsx` is not active.
- Live OpenAPI exposes only `/api/v1/health` and `/api/v1/live`; admin, exams, feedback and analytics routes are not registered.
- Existing models: admins, exam_categories, examinations, exam_notifications, document_requirements, tools, tool_usage_daily, feedback, seo_metadata, advertisement_slots, site_settings and audit_logs. `admin_sessions` and notification `publication_status` are absent. Matching Alembic head does not mean the requested schema is complete.
- Retained auth refresh does not persist token revocation; logout only deletes cookies. Exam queries do not enforce publication and all parent visibility. Keep these endpoints disabled until repaired and tested.
- Image review found permissive file validation, missing decoded pixel limits, intermediate canvas allocation before output limits, trusted output metadata without decoding, and crop filenames based on the current selector instead of the encoded result. Exam-specific image examples lack verified attribution.

### Actual audit commands and results

Commands below ran in the corresponding application directory.

| Command | Result |
| --- | --- |
| API: `myvenv\Scripts\python.exe -m pytest -q` | 24 passed in 0.60s; foundation selection only |
| API: `myvenv\Scripts\python.exe -m pytest tests -q --tb=short` | 25 passed, 3 failed in 4.25s. Legacy admin and feedback/analytics tests receive 404 because routes are not registered. |
| API: `myvenv\Scripts\python.exe -m scripts.check_database` | PostgreSQL connection successful |
| API: `myvenv\Scripts\python.exe -m alembic current` | `0001_initial_schema (head)` |
| API: `myvenv\Scripts\python.exe -m alembic check` | No new upgrade operations detected |
| API: `myvenv\Scripts\python.exe -m pip check` | No broken requirements found |
| API: `myvenv\Scripts\python.exe -m scripts.run_server --port 8011` | Started; health/live/docs/OpenAPI returned HTTP 200; database healthy. Audit process stopped afterwards. |
| UI: `npm.cmd run build` | Vite configuration load failed: esbuild `spawn EPERM` |
| UI: `npm.cmd test` | Vite configuration load failed: esbuild `spawn EPERM`; no tests executed |
| `docker --version`; `docker compose version`; `git --version` | Docker 29.6.2, Compose 5.3.1 and Git 2.47.0.windows.1 installed; this is not container/deployment verification |

No new migrations, seeds, admin accounts, deployment, commits or pushes were performed. Database checks were read-only. Earlier browser access-denied results remain unresolved; no new browser success is claimed. This audit changed documentation only.

### Next implementation work

- [ ] Resolve frontend build/test/browser execution blockers and complete foundation acceptance.
- [ ] Repair and validate the core image tools before enabling them.
- [ ] Add publication/session migrations and complete verified exam/admin workflows.
- [ ] Implement additional tools and business features using the latest phase mapping above.
- [ ] Restore Docker under the renewed authorization, add CI/E2E coverage and verify operational deployment.

## Earlier roadmap and verification history

Status: Phase 1 implementation is in place, but its verification gate remains blocked. On the latest 2026-12-03 recheck, 24 backend tests, PostgreSQL connectivity, Alembic head/schema checks and Python dependency checks passed. The standard frontend build and Vitest fail at startup with `spawn EPERM`; Chrome terminates with access denied. Docker support was removed by request and is not a Phase 1 requirement. Phase 2 is already approved once Phase 1 passes. Earlier verification entries below are historical; this status and the latest recheck take precedence.

## Phase 1 — Project Foundation
- [x] Inspect existing implementation and installed tools; preserve later-phase source.
- [x] Create development instructions, architecture and complete roadmap before implementation.
- [x] Configure React/Vite JavaScript, Tailwind, Lucide and foundation routing.
- [x] Implement the responsive homepage, navigation, footer and reusable UI.
- [x] Implement English/Hindi and light/dark/system preferences.
- [x] Configure environment variables, FastAPI health endpoints and frontend proxy/status component.
- [x] Verify PostgreSQL and Alembic migrations against a real database.
- [x] Add Docker/Compose with readiness checks and private database networking; both Compose files validate.
- [x] Start API and verify backend tests: 24 passed; PostgreSQL connection and Alembic head reconfirmed.
- [ ] Complete frontend production build and Vitest: both currently blocked by esbuild `spawn EPERM`.
- [x] Verify the homepage, tool route, menu, Hindi and dark preferences, and live API communication in a simulated DOM.
- [ ] Verify mobile layouts, navigation and language/theme switching in a real browser. Headless Chrome exited with access denied in this session.
- [x] Configure ignored root Docker `.env` with independent random local secrets; default and development Compose validation passed using this configuration.
- [x] Remove Dockerfiles, Compose files, Docker ignore files and container-only Nginx configuration as requested. Container verification is no longer a Phase 1 requirement.

## Phase 2 — Core Image Tools
- [ ] Review retained photo/signature/compression/crop code; enable only after verification.
- [ ] Validate actual bytes, decoded dimensions, formats and impossible targets.
- [ ] Enforce input pixel/size limits and clean up object URLs.
- [ ] Browser tests for uploads, transformations, corrupt files and downloads.

## Phase 3 — Government Exam Tools
- [ ] Review normalized models, constraints and public APIs.
- [ ] Enforce verified, published and active notifications, including parent visibility.
- [ ] Seed repeatably with draft-only unverified requirements.
- [ ] Connect category/exam/cycle/document selection and output validation.
- [ ] Verify live-capture warnings and official source attribution.

## Phase 4 — Admin Dashboard
- [ ] Fix retained JWT code: persistent refresh sessions, rotation, replay revocation and logout.
- [ ] Validate CSRF, roles, secure initialization and audit logging.
- [ ] Complete paginated/filterable CRUD, analytics and settings UI.
- [ ] Test unauthorized access, validation and database constraints on PostgreSQL.

## Phase 5 — Advanced Image Tools
- [ ] Format conversions, metadata inspection/removal and image diagnostics.
- [ ] Passport photo crop, positioning and printable sheets.
- [ ] Evaluate licensed local background-removal model; disable until reliable.
- [ ] Fully localize controls, errors and instructions; verify accessibility.

## Phase 6 — PDF Tools
- [ ] Generate PDFs from images; merge, split, extract, rotate and reorder.
- [ ] Page previews/counting and PDF-to-image rendering.
- [ ] Distinguish lossless optimization from lossy compression; disclose signatures/forms impact.
- [ ] Test malformed/encrypted/large PDFs and memory limits.

## Phase 7 — SEO & Monetization
- [ ] Static prerendering, unique helpful page content, canonical metadata and sitemap.
- [ ] Owner-reviewed legal/contact information and Search Console configuration.
- [ ] Consent-aware AdSense and aggregate analytics; disabled by default.
- [ ] Add extension points for premium plans without restricting free tools.

## Phase 8 — Production Deployment
- [ ] Security/dependency review, limits, HTTPS, secrets and backup/restore.
- [ ] Performance/accessibility/mobile/browser testing and CI.
- [ ] Validate production Docker deployment and operational monitoring.
- [ ] Obtain owner deployment approval and record release evidence.

## Initial audit findings
- Build references a missing prerender script.
- Existing homepage falsely labels static fallback exams as recently verified.
- Existing authentication has no durable refresh-token revocation.
- Existing exam queries do not enforce publication status.
- Docker engine is unavailable; local PostgreSQL service is running, but example credentials fail authentication.

## Phase 1 verification record — 2026-12-03
- API started with Uvicorn; live/docs/OpenAPI returned 200.
- Health returned 503 with no sensitive details when the local database rejected example credentials.
- Offline PostgreSQL Alembic SQL generation succeeded; live migration remains blocked.
- Python dependency check passed; frontend dependencies already present and reused.
- Both default and development Docker Compose configurations validated.
- Babel parsed all 48 JS/JSX source/test files; all selected Lucide exports exist.
- Frontend build and Vitest cannot start: esbuild subprocess returns `spawn EPERM` in this environment. No successful frontend build, UI tests or browser QA claimed.
- Added foundation regression tests for health failures, CORS, deferred endpoint isolation, production settings and rate-limit spoofing.
- Final foundation Pytest execution: **10 passed**. This uses SQLite test fixtures, not a verified live PostgreSQL migration.
- Fixed health status semantics, Windows async policy, URL percent escaping in Alembic, UTC logging and client-IP spoofing/unbounded idle buckets in the active rate limiter.
- Removed missing prerender build step; full prerender implementation stays in phase 7.
- Preserved existing future-phase source and tests. The supported release does not expose legacy exam/admin routes or misleading fallback presets.
- **Gate remains closed:** resolve frontend subprocess restrictions and PostgreSQL/Docker availability, run live migrations and UI checks, then request approval for Phase 2.

## Phase 1 continuation
- [x] Re-read project guidance and recheck outstanding verification tasks.
- [x] Fix CORS environment parsing so JSON and comma-separated values reach the validator correctly.
- [x] Reject invalid/credential-bearing CORS origins, environment typos, invalid SameSite values and nonpositive rate limits.
- [x] Run configuration regression coverage: **23 foundation tests passed** in total.
- [ ] Frontend build and Vitest still fail before compilation with `spawn EPERM`.
- [x] Earlier database blocker resolved: backend `.env` configured, PostgreSQL connected and migration applied. Docker access remains a separate blocker.
- No Phase 2 code enabled. The database configuration blocker was subsequently resolved. Next action is frontend/browser verification in an environment that permits the required processes; Docker is not required.

## Latest verification — database blocker resolved
- User supplied the corrected local database name `postgres`; connection configuration is saved only in ignored `FormFit_api/.env`.
- Inspected public schema before migration: no existing tables. Applied `0001_initial_schema` successfully without dropping data.
- `alembic current` reports head; `alembic check` reports no new upgrade operations.
- Fixed Windows async startup: event-loop policy must be configured before Uvicorn creates the loop, not during database module import. Added `python -m scripts.run_server` and a launcher regression test.
- Live `/api/v1/health`, `/api/v1/live`, `/docs` and `/openapi.json` all returned **200**. Database status: **healthy**.
- Final backend suite: **24 passed**; standalone database check also passed.
- Frontend build and Vitest were rerun and still fail with `spawn EPERM` before compilation.
- Docker Desktop reports running, but this session receives permission denied when connecting to its engine. This supersedes the earlier stopped-engine diagnosis.
- Phase 1 still awaits frontend/browser verification. Container verification was subsequently removed from Phase 1 requirements. User has approved Phase 2 once Phase 1 passes; do not request the same approval again.

## Current Phase 1 verification
- PostgreSQL connected, Alembic reported `0001_initial_schema (head)`, and all 24 backend tests passed. The live API reported a healthy database.
- The standalone esbuild executable compiled the frontend JavaScript bundle and Tailwind compiled the CSS. Vite preview served the temporary JavaScript bundle and proxied `/api/v1/health` to the live backend with HTTP 200.
- The simulated DOM smoke check passed for the homepage, nine tool cards, mobile menu controls, saved dark theme and Hindi preferences, and navigation to a tool page. It also displayed the live database status.
- The standard Vite build and Vitest still stop with `spawn EPERM`. A minimal check reproduced the error when Node launches a child with piped I/O, including when the child is Node itself. Headless Chrome also stopped with access denied, so real browser and mobile layout checks remain pending.
- Docker is deferred as requested and is outside the current Phase 1 acceptance checks.

## Latest pending-work recheck — 2026-12-03

Commands were run from their respective application directories:

| Command | Actual result |
| --- | --- |
| API: `myvenv\Scripts\python.exe -m pytest -q` | 24 passed in 1.04s; foundation tests only |
| API: `myvenv\Scripts\python.exe -m scripts.check_database` | PostgreSQL connection successful |
| API: `myvenv\Scripts\python.exe -m alembic current` | `0001_initial_schema (head)` |
| API: `myvenv\Scripts\python.exe -m alembic check` | No new upgrade operations detected |
| API: `myvenv\Scripts\python.exe -m pip check` | No broken requirements found |
| UI: `npm.cmd run build` | Failed loading Vite config: esbuild `spawn EPERM`; no production build verified |
| UI: `npm.cmd test -- --run` | Failed loading Vite config: esbuild `spawn EPERM`; no Vitest tests executed |
| Chrome launch probe below | Fatal platform-channel access denied; no DOM returned and no browser QA completed, despite the launcher reporting exit code 0 |

Browser launch probe from the workspace root:

```powershell
& 'C:\Program Files\Google\Chrome\Application\chrome.exe' --headless --disable-gpu --no-first-run --user-data-dir=E:\FormFit\FormFit_ui\.browser-verification --dump-dom about:blank
```

The generated browser profile is ignored. No application code or database data was changed during this recheck. This session cannot request elevated shell execution under its permission policy. Phase 1 remains incomplete, so later phases were not enabled.

Remaining acceptance work in an environment that allows the required processes:

- [ ] Run `npm.cmd run build` and `npm.cmd test` successfully; record actual output and resolve any application failures.
- [ ] Start the API and frontend using README commands. In a real browser, check mobile (360px and 390px), tablet (768px), and desktop (1280px) layouts for clipping, overflow and usable controls.
- [ ] Verify search/category filters, tool navigation, mobile menu and Escape behavior, keyboard focus, and back/forward navigation.
- [ ] Verify English/Hindi and light/dark/system switching, reload persistence, and system-theme updates.
- [ ] Confirm the live API/database status and check the browser console for application errors. Record browser/version, viewport sizes and results before closing Phase 1.
 

## Content Audit, Humanization & SEO Enhancement (2026-12-19)

Completed full review of all public-facing Foundation release copy, 6 articles, 20 FAQs, About, Contact, legal pages, tool translations (EN/HI), SEO metadata, retained `locales/*.json`, and backend seed/router scope. See [CONTENT_AUDIT.md](CONTENT_AUDIT.md) for the complete audit report.

- [x] Redesigned `Navigation.jsx` and `NavigationMenus.jsx` for balanced desktop/tablet/mobile layout and compact `Language` / `Theme` controls.
- [x] Removed outdated "planned" / "preview" / "will be free" phrasing in `homeTranslations.js`, `translations.js`, and `index.html`.
- [x] Fixed factual contradiction in `faqContent.js` (`contact` FAQ claiming no contact form exists) and updated tool lists to include `PNG to PDF`, `PDF to PNG`, `PDF to GIF`, and AI Coming Soon tools.
- [x] Fixed Hindi typos (`ZIP पुराले` -> `ZIP फ़ाइल`) in `articlesContent.js` and `faqContent.js`, and tightened EN/HI prose across articles, legal pages, and tool descriptions.
- [x] Added dedicated EN/HI meta description for `/privacy` in `seoPages.js`.
- [x] Updated retained `locales/en.json` and `locales/hi.json` to remove unsupported preset claims and promotional wording.
- [ ] Pre-existing test issue flagged (unchanged): `ConnectSection.jsx` imports icons from `lucide-react` instead of `components/common/icons`, causing 1 failure in `tests/Foundation.test.jsx`.
- [ ] Manual review still required: official government exam presets, final legal/jurisdiction terms review, and `FormFit_api/scripts/seed_data.py` descriptions before enabling DB-driven tool APIs.
