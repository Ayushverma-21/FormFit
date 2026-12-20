# FormFit

## White Background

The route uses an edge-connected background mask for plain backdrops or preserves a transparent source. Choose a fill, use Erase or Restore to refine the subject, switch to Preview and download. PNG preserves exact RGB values and transparency. Reopen the export in a resizing, compression, passport or PDF tool. The default deployment requires no model or external photo service.

After python tests/fixtures.py and npm.cmd run test:media, run node tests/background.node.mjs before the esbuild, toolFlows and verifyOutputs commands below. The focused suite passed 11 tests. In this follow-up the Foundation command below initially passed 93 out of 97 tests. Four lazy route queries timed out under load. The same file list passed all 97 tests using node node_modules/.audit-slow.mjs --test with a local copy of the same fallback configured for 10 s Testing Library waits and 25 s Vitest timeouts. The review suite passed 16 tests. The current backend run reproduced 107 passed, one skipped and one warning. The independent check now also validates nine background exports and a two-page application PDF. The browser and live model checks remain open in TEST_REPORT.md.

### Optional portrait model for a network-enabled build machine

From FormFit_ui, the following preparation stages local assets. The installation attempt returned ENOTCACHED here. This optional path has not passed inference acceptance. Keep it out of production until representative portraits and target browsers pass. It uses the model only for ambiguous backgrounds in a worker. The runtime and weights are served from /portrait-v1/ on the site origin. Serve .mjs as JavaScript and .wasm as application/wasm. Preserve license and third-party notices. The worker requests the model with force-cache. Restart Vite after staging.

```powershell
npm.cmd install --prefix node_modules/.portrait-deps --ignore-scripts --no-save --no-package-lock --no-audit --no-fund onnxruntime-web@1.22.0
node scripts/portraitAssets.mjs
npm run build
```

The [MODNet authors](https://github.com/ZHKKKe/MODNet#license) and [quantized model publisher](https://huggingface.co/Xenova/modnet/blob/main/onnx/model_quantized.onnx) specify [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0). [ONNX Runtime](https://github.com/microsoft/onnxruntime/blob/main/LICENSE) uses MIT. These licenses permit commercial use subject to their conditions. The staging script pins the model SHA-256, copies runtime notices and includes the model license and source attribution. No model or runtime binaries were bundled in this checkout.


## Public tool verification

See [TOOL_AUDIT.md](TOOL_AUDIT.md) for the route-by-route results and [TASKS.md](TASKS.md) for outstanding checks. The QA harness uses synthetic files, jsdom, the installed native canvas adapter and local PDF.js assets. Python needs Pillow and PyMuPDF. Optional pillow-heif enables HEIC fixture generation. Use Node 22 and run these PowerShell commands in FormFit_ui after installing project dependencies.

```powershell
python tests/fixtures.py
npm.cmd run test:media
npm.cmd run test:engine
node tests/pdfLayout.node.mjs
.\node_modules\@esbuild\win32-x64\esbuild.exe tests/auditEntry.jsx --bundle --platform=node --packages=external --format=esm --jsx=automatic --outfile=node_modules/.formfit-audit.mjs '--define:import.meta.env={}' --loader:.css=empty
node tests/toolFlows.node.mjs
python tests/verifyOutputs.py
npm.cmd run lint
npm run build
node tests/release.node.mjs
```

On other platforms use the installed esbuild executable with the same arguments. The media tests create sample.docx. The full route run writes test-results/tool-audit/flows.json and download bytes. Pass one or more slugs to toolFlows.node.mjs for diagnosis. Rerun the full suite before independent verification. A blocked HEIC row is reported separately from failures.

The media suite passed 51 tests, engine checks passed and 12 additional PDF cases passed. Both simulated upload methods passed on 54 routes. All 55 rejected invalid data. The independent checker passed 22 PDFs, 51 raster downloads and 10 archives. The client and SSR builds passed with a chunk size warning. Lint checked 165 modules. Release checks found zero issues in 5,807 links on 90 pages.

Use npm.cmd test and npm.cmd run test:review normally. The local environment blocked normal child process launch. These existing local fallback commands ran Vitest in process and passed 97 and 16 tests respectively. Some React async updates emitted act warnings. The fallback file lives in ignored node_modules and is specific to this workspace.

```powershell
node node_modules/.cards-vite.mjs --test tests/Foundation.test.jsx tests/Consent.test.jsx tests/UploadRace.test.jsx tests/ScrollManager.test.jsx
node node_modules/.cards-vite.mjs --test tests/ImageTools.test.jsx tests/PdfPageOrganizer.test.jsx tests/ExamToolkit.test.jsx tests/PhotoWorkflow.test.jsx
```

For native browser testing serve the production preview at 127.0.0.1 on port 4173 and run npm.cmd run test:e2e with playwright-core and browsers installed. Here node --check e2e/audit.mjs passed. With NODE_PATH pointing to node_modules/.qa-deps/node_modules and QA_CHROME=1, Chromium launch returned EPERM and Firefox and WebKit binaries were missing. HEIC generation was unavailable. Node emitted PDF.js warnings when tests disposed pending previews. Native worker startup and browser downloads remain unverified.

From FormFit_api, myvenv/Scripts/python.exe -m pytest -q --tb=no --disable-warnings returned 107 passed, one skipped and one warning. The migrated PostgreSQL test requires FORMFIT_TEST_DATABASE_URL. With the API listening on 127.0.0.1 port 8000, GET through Vite on port 3000 returned 200 for /api/v1/health and /api/v1/compliance and 401 for anonymous /api/v1/compliance/manage. OPTIONS for localhost port 3000 returned 200. From the repository root docker compose config --quiet passed and docker compose ps --services failed because the Docker engine pipe was unavailable.


## Responsive footer

The Foundation footer has a 168px home logo and four link groups. Below 768px the groups expand independently. Tablets use two link columns and screens from 1024px use five columns including branding. Footer placement for popular tools is set by footerRank in the public registry. Cookie Settings opens the shared preference center. The bottom row uses the existing language and theme preferences. Back to Top keeps the URL and honors reduced motion.

The light footer uses the requested #64748B text token mixed with 6% heading color for small text contrast on #F1F5F9. Contact points to the existing Contact page. No unverified social destinations were added.

From FormFit_ui, npm run build passed the client, SSR and 90 prerendered routes with a large chunk warning. npm.cmd run lint passed 159 modules. node tests/release.node.mjs found zero issues across 5,807 local links. node tests/footer.node.mjs passed logo, unique link, accordion CSS, palette and reduced-motion checks at 320, 375, 390, 480, 768, 1024, 1280, 1440 and 1920px. node tests/navbar.node.mjs, node tests/cards.node.mjs and node tests/content.node.mjs passed.

The workspace Vitest runner node node_modules/.cards-vite.mjs --test tests/ScrollManager.test.jsx tests/Foundation.test.jsx tests/Consent.test.jsx tests/UploadRace.test.jsx passed 96 tests with existing React act warnings. After adding one more footer traversal, node node_modules/.cards-vite.mjs --test tests/ScrollManager.test.jsx passed all 13 scroll tests, including navigation to all 20 internal footer destinations from a simulated scroll offset. The XML sitemap is a file link.

node --check e2e/audit.mjs passed. With NODE_PATH set to node_modules/.qa-deps/node_modules and QA_CHROME=1, npm.cmd run test:e2e stopped at Chromium spawn EPERM and missing Firefox and WebKit executables. Actual wrapping, touch, keyboard focus visibility and cookie banner overlap remain unverified on devices. There is no fixed bottom navigation in the active shell.

## Page scroll behavior

The Foundation shell scrolls the document. React Router retains the same viewport and footer across pages. Previously a new page could inherit the outgoing scroll offset. Global CSS already uses auto scrolling. GSAP moved and faded the entire route during entry and separate contact and directory effects could override history navigation.

ScrollManager sits inside Suspense before the keyed page. It positions the document before paint once lazy content commits. A new pathname starts at the top unless an anchor is requested. Back and Forward use the last recorded offset for each history entry, including pages with anchors. The last 100 visited entries are held in memory for this app session. Filters, language and theme changes leave the viewport alone. Category shortcuts keep their own deliberate scroll. GSAP retains below-the-fold reveals, hover effects and pagination motion.

From FormFit_ui, npm run build passed the production client, SSR and 90 prerendered routes with a large chunk warning. npm.cmd run lint passed 156 modules. node tests/release.node.mjs checked 6,077 internal links with zero issues. npm.cmd test hit esbuild spawn EPERM. The existing in-process Vitest runner node node_modules/.cards-vite.mjs --test tests/ScrollManager.test.jsx tests/Foundation.test.jsx tests/Consent.test.jsx tests/UploadRace.test.jsx passed all 94 tests after correcting a related-link selector and matchMedia test setup. Existing async React act warnings remain.

node --check e2e/audit.mjs passed. With NODE_PATH pointing to node_modules/.qa-deps/node_modules and QA_CHROME=1, npm.cmd run test:e2e stopped before browser scenarios. Chromium spawn returned EPERM. Firefox and WebKit executables were absent. Real-device scroll positions, animation timing and first-frame rendering remain unverified. No backend changes.

## Foundation navigation and tools · 20 December 2026

This section supersedes the older navbar and pagination notes. The 64px header uses the existing indigo artwork with a 28,638-byte WebP version and the original PNG fallback. Home, three tool menus and Guides share a row with search, language and theme controls. Below 1024px use the drawer for categories and language. Ctrl+K or Cmd+K opens tool search. Use Up, Down, Enter or Escape.

Browse [Image Tools](http://localhost:3000/image-tools), [PDF Tools](http://localhost:3000/pdf-tools) and [Exam Tools](http://localhost:3000/exam-tools) in the running app. There are 55 available entries including eight size shortcuts. The combined workspace remains at /exam-photo-signature. Exam names are search keywords for manual preparation. Check official notices for applicable dimensions.

Exact KB checks actual encoded bytes. The compressor includes a comparison slider. Apply a percentage to the original or rotated crop in Photo Resizer, or choose Freeform in Image Cropper. Passport sheets support A4, A5 and 4×6. Print the PDF at actual size. The alignment outline stays out of downloads. The bulk compressor and universal converter process sequentially and cap retained results at 100 MiB per batch. AVIF output appears only after a verified browser encoding probe. HEIC encoding remains Coming Soon.

See [architecture](NAVIGATION_ARCHITECTURE.md), [UX audit](UI_UX_AUDIT.md), [comparison](FEATURE_COMPARISON.md) and [test report](TEST_REPORT.md). No release or phase sign-off.

From FormFit_ui, npm.cmd run lint passed for 154 modules. npm run build passed client, SSR and 90 prerendered routes with a large chunk warning. node tests/release.node.mjs checked 6,077 internal links with zero issues. node tests/navbar.node.mjs and node tests/cards.node.mjs passed compiled CSS checks at 17 and 12 widths respectively. npm.cmd run test:media passed 50 tests and npm.cmd run test:engine passed 13 suites.

The initial npm.cmd run build and npm.cmd test hit esbuild spawn EPERM. The direct standard build succeeded. The local Vitest fallback node node_modules/.cards-vite.mjs --test tests/Foundation.test.jsx tests/UploadRace.test.jsx tests/Consent.test.jsx passed 82 tests with React act warnings. node node_modules/.cards-vite.mjs --test tests/ImageTools.test.jsx tests/PdfPageOrganizer.test.jsx tests/ExamToolkit.test.jsx tests/PhotoWorkflow.test.jsx passed 16. npm.cmd run test:e2e could not resolve playwright-core initially. After pointing NODE_PATH at node_modules/.qa-deps/node_modules and setting QA_CHROME=1, Chromium spawn was denied and Firefox and WebKit were missing.

From FormFit_api, .\myvenv\Scripts\python.exe -m pytest -q --tb=no --disable-warnings passed 107 with one warning and one skipped PostgreSQL contract because FORMFIT_TEST_DATABASE_URL was unset. Through Vite, curl.exe returned 200 for health and compliance and 401 for anonymous management access. From the root, docker compose config --quiet passed and docker compose ps --services failed because the Docker Desktop Linux engine pipe was missing. Browser, authenticated admin and infrastructure verification remain open.

## Tool pagination

The homepage and directory show 12 tools per page. Search and category filtering run first. Page links preserve filters in the URL and return focus to the tool section. The eight file-size shortcuts remain separate. GSAP animates only the grid for 200ms on page changes and skips the transition for reduced motion.

From FormFit_ui, `npm.cmd run lint` passed and `node node_modules/.cards-vite.mjs --test tests/Foundation.test.jsx` passed 37 tests including both full catalog traversals. `npm.cmd run build` hit spawn EPERM. After `node node_modules/.cards-vite.mjs`, `node tests/release.node.mjs`, `node tests/cards.node.mjs` and `node tests/navbar.node.mjs` passed for 86 pages, 10,381 local links, 12 grid widths and 17 navbar widths. Browser appearance remains unverified.

## Site logo

The original horizontal artwork is `FormFit Tropical Sunset Logo.png`. The lavender and indigo adaptation is `FormFit Indigo.png`, copied to `FormFit_ui/public/formfit-indigo.png`. Both layouts share `src/components/common/BrandLogo.jsx`. The browser icon and manifest use the same transparent PNG.

The Foundation navbar uses one row. Desktop links appear at 1024px and contact moves inside the menu below 480px. Search stays inline and grows with available space up to 24rem. An empty submission focuses the field. A query opens the filtered tool directory. From FormFit_ui, `node node_modules/.cards-vite.mjs --test tests/Foundation.test.jsx` passed 33 tests. Earlier lazy route tests intermittently timed out. `node tests/navbar.node.mjs` passed at 17 compiled CSS widths from 320 to 1920px. Localhost port 3000 served the updated component. Chrome launch stopped at spawn EPERM and Edge exited with access denied before layout measurements.

From FormFit_ui, `npm.cmd run lint` passed. `npm.cmd run build` was blocked by esbuild spawn EPERM. The local fallback `node node_modules/.cards-vite.mjs` and `node tests/release.node.mjs` passed across 86 prerendered pages, checking both logo home links, the favicon, manifest and copied asset. Browser appearance remains unverified.

## Foundation QA audit — 2026-12-19

**Release held.** [Test report](TEST_REPORT.md) contains the phase results and exit codes. [Inventory](TEST_CASES.md) covers the route and input matrix. See [defects](BUG_REPORT.md) and [reference comparison](FEATURE_COMPARISON.md). The reference site was unreachable. No official presets, admin routes, ads or analytics were enabled.

- FormFit_ui — `python tests/fixtures.py`, `npm.cmd run lint`, `npm.cmd run test:media` and `npm.cmd run test:engine` passed. 49 media and boundary tests and 13 separate engine suites. Install Pillow and PyMuPDF for synthetic fixtures. CI also requests pillow-heif for genuine HEIC test input.
- `npm.cmd run build`, `npm.cmd test -- --reporter=dot`, `npm.cmd run test:review` and `npm.cmd run test:coverage` stopped at spawn EPERM. The workspace-only fallback `node node_modules/.cards-vite.mjs` prerendered 86 paths. `node node_modules/.cards-vite.mjs --test tests/Foundation.test.jsx tests/UploadRace.test.jsx` passed 36. `node node_modules/.cards-vite.mjs --test tests/ImageTools.test.jsx tests/PdfPageOrganizer.test.jsx tests/ExamToolkit.test.jsx tests/PhotoWorkflow.test.jsx` passed 14. `node tests/release.node.mjs` and `node tests/cards.node.mjs` passed including 10,454 local links and 12 compiled grid widths. Use the standard build in CI.
- `npm.cmd run test:e2e` exited 1. Chromium spawn EPERM, Firefox and WebKit absent. Browser installation blocked. `npm.cmd audit --audit-level=high` exited 0 offline, with no live advisory assurance.
- FormFit_api — on isolated PostgreSQL 18 with a dedicated local database ending in _test, `python -m alembic upgrade head`, `python -m alembic check` and `python -m pytest -q --tb=line --disable-warnings` passed. 105 tests and one warning. Explicit FORMFIT_TEST_DATABASE_URL required for PostgreSQL. Set DATABASE_URL only in the isolated migration environment. `python -m pip check` passed. pytest-cov, Ruff and pip-audit unavailable locally.
- Root — `docker compose config --quiet` passed. `docker compose ps --services` failed because Docker Desktop Linux engine was unavailable. GitHub Actions now includes fixtures, lint, coverage, browser, dependency and report steps. The workflow has not run remotely.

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

FormFit now has a real bilingual Contact page at `/contact` and a Contact & support section on the homepage. Public support details are honestly marked **Coming Soon** — no email address, phone number, postal address, contact form or other contact detail was invented.

- **Contact page (`/contact`):** `ContactPage.jsx` + `content/contactContent.js` (EN/HI). Header with "Public support contact — Coming Soon" badge; amber status notice explaining that no support email, phone, address or contact form is active yet; four help cards linking to FAQ, Articles, About and Privacy; a "Preparing a useful report" checklist with a warning never to send personal documents or sensitive details to an unverified address; a "Your files stay local" sidebar; and a closing CTA to all tools and the FAQ. No `mailto:`/`tel:` links, no form fields, no stored contact data.
- **Homepage section:** `HomeSections.jsx` renders `<section id="contact">` with a "Questions or need a hand?" heading, honest Coming Soon badge and links to `/contact` and `/faq`. It uses `.ff-card`, so the existing GSAP reveal/hover motion applies automatically.
- **Routing/SEO:** `/contact` now renders `ContactPage` instead of the generic `LegalPage`; `seoPages.js` supplies localized contact metadata and keeps `/contact` non-indexable and out of the sitemap (70 prerendered routes unchanged). `legalContent` now holds only Terms, Cookie Policy and Disclaimer.
- **Tests:** `tests/Foundation.test.jsx` is now 23 tests (Contact page content/links/metadata/no fake form or contact links; homepage contact section; contact icons resolved). `tests/content.node.mjs` validates all EN/HI contact copy, help-card links and the absence of fabricated email/`mailto:`/`tel:` details.

Verification in this pass: `npm.cmd test` **23 passed**; `npm.cmd run test:engine` exit 0 (all 12 node suites); `npm.cmd run test:review` **14 passed** in 4 files; `npm.cmd run build` exit 0 with **70 prerendered routes** including `dist/contact/index.html`; Vite preview on port 4173 returned 200 for `/contact/` (title `Contact FormFit | FormFit`, H1 `How to reach FormFit`, canonical, `noindex,follow`, 20 Material icon spans, 0 `mailto:` links), `/` (with `id="contact"` and links to `/contact` and `/faq`) and `/faq/`. Real-browser visual/interaction QA remains pending because headless Chrome returned an empty document in this environment. Full command table is at the top of [TASKS.md](TASKS.md). No backend files changed.

## Google Material Symbols icons and GSAP motion pass - 2026-12-19

Follow-up to the iLovePDF-inspired pass. FormFit now uses self-hosted Google Material Symbols Rounded icons and GSAP-powered motion, with no runtime dependency on Google Fonts or `lucide-react`.

- **Icons:** `@fontsource/material-symbols-rounded@5.3.13` is bundled locally (imported in `src/main.jsx`). `MaterialIcon.jsx` renders `<span class="ff-material-icon" data-icon="<ligature>">` and the glyph is painted via CSS `::before { content: attr(data-icon) }`; decorative icons are `aria-hidden`, and `title` switches to `role="img"` + `aria-label`. `components/common/icons.jsx` keeps 90 familiar icon component names mapped to Material Symbols glyphs so catalogs and content lookups work unchanged. `lucide-react` was removed from `package.json`/lockfile.
- **GSAP motion:** `gsap@3.15.1`; `components/common/PageTransition.jsx` wraps routed content (`<PageTransition key={pathname}>` in `FoundationRoutes.jsx`) with route-enter fade/translate, IntersectionObserver-staggered scroll reveal for `[data-gsap-reveal]` and `.ff-card`, a gentle float loop on `[data-gsap-float]` hero elements, and delegated pointer/focus hover lift for every `.ff-card`/`[data-gsap-hover]` card (including cards added later by filters). Cleanup disconnects the observer/listeners and kills hover tweens; nothing is left hidden when JS/observer support is absent.
- **Accessibility & responsiveness:** `prefers-reduced-motion: reduce` disables route/reveal/float/hover motion and leaves content static and visible. Compact (<640px) viewports use shorter travel/durations; cards and inputs carry `min-w-0`; the Photo Resizer control grids collapse to 2 columns on small screens (`grid-cols-2 sm:grid-cols-3`).
- **Tests:** `tests/Foundation.test.jsx` now has 21 tests, adding icon-name resolution for every catalog/content icon, Material icon rendering/sizing/labelling, absence of Lucide classes, GSAP hover tween creation/cleanup and the reduced-motion path.

Verification in this pass: `npm.cmd test` **21 passed**; `npm.cmd run test:review` **14 passed** in 4 files; `npm.cmd run test:engine` exit 0 (12 node suites); `npm.cmd run build` exit 0 with **70 prerendered routes**; Vite preview on port 4173 returned 200 with route-specific titles/H1/canonical/robots for `/`, `/all-tools/`, `/faq/`, `/articles/`, an article page, `/about/`, `/merge-pdf/` and `/word-to-pdf/`, plus 200 for the built CSS/JS and both self-hosted `woff2`/`woff` font files (CSS contains the `Material Symbols Rounded` `@font-face`; prerendered `/faq/` HTML includes 33 Material icon spans). Real-browser visual/interaction QA (actual glyph painting, hover feel, screenshots) remains pending because headless Chrome returned an empty document in this environment. Full command table and caveats are at the top of [TASKS.md](TASKS.md). No backend files changed.

## iLovePDF-inspired functionality pass - 2026-12-19

Using iLovePDF only as a functional reference, FormFit now offers a broader browser-local PDF toolkit plus real FAQ, Articles and About pages. Everything uses FormFit's own design, copy and URLs; no reference branding, copy, team/contact details or unverified claims were copied.

- **PDF tools now working in the supported shell:** Merge PDF, Split PDF, Organize PDF, Remove PDF Pages, Extract PDF Pages, Rotate PDF, PDF to JPG (JPG/PNG pages, per-page or ZIP, max 50 pages per run), Add Page Numbers, PDF Watermark, PDF Page Counter, plus existing JPG to PDF and PDF Compressor. Limits: 50 MB total and 200 pages; rewriting warns about signatures/forms/annotations and optimization does not promise a smaller file.
- **Honest Coming Soon:** Word/Excel/PowerPoint to PDF, PDF to Word, OCR PDF, Repair PDF, Protect PDF, Unlock PDF and Sign PDF show Coming Soon status pages with no file input, as do existing Background Remover and `/to-heic`.
- **FAQ (`/faq`):** 20 bilingual questions in 5 searchable/filterable categories, URL-persisted search/category state, internal links to working tools and legal pages.
- **Articles (`/articles`, `/articles/:slug`):** index with search/category filters and 6 original bilingual guides with related working tools, disclaimers and next-guide links; home features 3 guides.
- **About (`/about`):** mission, principles, local workflow, available tool groups, planned tools and honest contact/trust status (no invented team, address, email or phone).
- **Navigation/SEO:** footer now has 35 links including Articles; header adds Articles/FAQ; `/faq`, `/articles` and article pages are indexable on public HTTPS origins and listed in the public sitemap, while localhost/Coming Soon/legal remain non-indexable. `npm.cmd run build` prerenders 70 routes.

Verification in this pass: `npm.cmd test` 18 passed; `npm.cmd run test:engine` exit 0 (includes updated SEO suite, 20 PDF checks and new `tests/content.node.mjs` content/link integrity check); `npm.cmd run test:review` 14 passed in 4 files; `npm.cmd run build` exit 0 with 70 prerendered routes; Vite preview checks on port 4173 returned 200 with route-specific prerendered titles/H1/canonical for FAQ, Articles, article pages, About and the PDF tools (local sitemap empty, robots disallow all). Real-browser visual/interaction QA remains pending because headless Chrome returned an empty document earlier in this environment; see [TASKS.md](TASKS.md) for the full command table and preview notes. No backend changes.

## Footer redesign in periwinkle template style - 2026-12-19

The footer is now a dedicated component (`FormFit_ui/src/features/foundation/Footer.jsx`) rendered by the foundation routes. Following a user-shared visual concept, it uses a floating rounded panel with a soft periwinkle/lavender gradient, navy typography, indigo pill controls, a glass local-processing badge and subtle wave-line decoration in light and dark modes. It keeps FormFit's own branding and copy.

It links 24 core tools in three groups (Compress & resize; Convert images; Edit, sign & PDF), plus real company/legal pages only (About, FAQ, Contact, Privacy Policy, Terms of Use, Cookie Policy, Disclaimer) and the built `/sitemap.xml`. Background Remover and JPG/PNG/WebP to HEIC keep visible and accessible **Coming Soon** labels. No reference contact email, Articles page, Editorial Policy page, fake Cookie Settings control or copied visual assets were added. English and Hindi labels are included.

Verification: `npm.cmd test` 12 passed; `npm.cmd run test:review` 14 passed; `npm.cmd run test:engine` exit 0; `npm.cmd run build` succeeded and prerendered 44 routes; Vite preview (port 4173) returned 200 for `/`, `/privacy`, `/all-tools` and `/sitemap.xml` (`text/xml`, empty local URL set by design). Real-browser visual QA/screenshots remain pending because headless Chrome returned an empty document in this environment, so pixel-level appearance is not claimed. Details and the command table are at the top of [TASKS.md](TASKS.md). No backend files changed.

## Reference-site parity tools - 2026-12-19

Following the reference site the user supplied (imagecompressia.vercel.app, 20 tools), FormFit now implements the equivalent tool set in its own design and copy, routed in the supported foundation surface. Canonical flat paths (for example `/bulk-image-compressor`, `/heic-converter`, `/exam-photo-signature`); reference-style `/image-tools/...` URLs also resolve.

Working now: Image Compressor, Compress Image to Exact KB (20/50/100/200/500 KB presets or custom, optional verified dimension reduction), Bulk Image Compressor (batch + ZIP), Photo Resizer, Image Cropper, Social Media Image Resizer, Passport Photo Maker + Print Sheet, Signature Resizer, Exam Photo and Signature Maker (your own entered sizes — starting values are editable examples, not official presets), JPG↔PNG/WebP converters, Universal Image Converter (batch, incl. AVIF/GIF/HEIC inputs), HEIC Converter (local `heic2any` decode), Image Watermark Tool, Photo Adjuster, Rotate and Flip Image, KB size pages (10 KB–1 MB), JPG to PDF, and PDF Compressor. Every tool processes files only in the browser; outputs are re-inspected and re-decoded before download, and sources support Ctrl+V paste.

Still honestly **Coming Soon**: Background Remover (no licensed browser model bundled) and JPG/PNG/WebP to HEIC (no maintainable browser HEIC encoder was installable). The API-backed Government Exam Toolkit (SSC/RRB/UP Police presets) and the remaining PDF/metadata utilities stay in the retained review surface (`AppRoutes.jsx`); their backend APIs are not registered in the foundation release.

Verification for this pass (real results, not claims): `npm.cmd run test:engine` passed including 29 new reference-tool engine checks; `npm.cmd test` 10 passed; `npm.cmd run test:review` 14 passed; `npm.cmd run build` succeeded and prerendered 44 routes; backend `pytest -q` 43 passed. Real-browser upload/download QA is still pending — headless Chrome returned an empty document in this environment — so browser acceptance is not claimed. Full table and tool-by-tool mapping are at the top of [TASKS.md](TASKS.md). New dependencies: `jszip`, `heic2any` (lazy-loaded).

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

## Full specification status ? 2026-12-04 (current)

**Not complete or production-ready.** The complete 31-section prompt has now been reconciled against the workspace. See the current phase matrix and implementation plan at the top of [TASKS.md](TASKS.md). Earlier records below are historical.

This continuation filled foundation homepage gaps: English/Hindi hero search, photo/signature/all-tools links, eight file-size shortcuts with searchable directory entries and noindex Coming Soon routes, a Why choose FormFit section, and Escape focus restoration for menus. Public tools and admin APIs remain disabled pending acceptance.

Verified now: 41 backend tests, PostgreSQL connectivity, Alembic head `0002_sessions_publication` with no drift, actual API startup and HTTP 200 for health/live/docs/OpenAPI, Compose configuration, native image/PDF checks, and syntax parsing of 66 JS/JSX files. Vite build and Vitest still fail before compilation/assertions with esbuild `spawn EPERM`. New UI tests are therefore unexecuted. Docker runtime, Playwright and CI execution are not verified. Offline attempts to add a direct native Canvas test dependency failed `ENOTCACHED`; the existing transitive installation supports the passing local native tests.

Schema: 13 tables cover admins/sessions, categories/examinations/notifications/requirements, tools/daily usage, feedback, SEO metadata, advertisement slots, site settings and audit logs. No uploaded documents are stored. Live API exposes only `/api/v1/health` and `/api/v1/live`; public examination/content and protected admin CRUD routes exist in retained code but are not registered.

Remaining work: browser acceptance and release integration of image tools; full admin/exam editing and concurrency/visibility/security coverage; EXIF viewing and reliable licensed background removal; full localization; prerendering/sitemap and consent-aware monetization; production security/performance, HTTPS and backup/restore verification. Owner domain/contact/legal information remains required. No new third-party services, credentials, official presets, publication or destructive operations were introduced.

Local startup (two terminals):

```powershell
cd E:\FormFit\FormFit_api
myvenv\Scripts\python.exe -m scripts.check_database
myvenv\Scripts\python.exe -m scripts.run_server --reload --port 8000
```

```powershell
cd E:\FormFit\FormFit_ui
npm.cmd run dev
```

Open `http://localhost:3000`; development API docs are at `http://localhost:8000/docs`. The Windows launcher sets Psycopg's required event-loop policy. Existing environment files must be preserved. For a new installation use the detailed setup below; run migrations only against the intended configured database.

Deployment configuration is present: after Docker is available and private root environment values are configured, `docker compose up --build` starts UI/API/PostgreSQL with internal database networking and startup migrations. This is an unverified deployment instruction, not production acceptance. Complete build/browser/security gates, HTTPS and backup/restore validation before production use.


## Pending-work continuation — 2026-12-04 (latest)

**The full application remains incomplete and unreleased tools remain disabled.** The retained PDF interface now has a bounded page preview and move/remove/restore controls. Admin review code now separates verification from publication, supports requirement editing and explicit requirement inputs, removes fabricated preset values, and preserves category/exam input after failed saves.

Verification: 41 backend tests passed on SQLite and 41 on isolated PostgreSQL schemas; native input/image/photo-sheet/PDF suites passed; 64 JavaScript/JSX source/test files parsed. `npm.cmd run build`, `npm.cmd test` and `npm.cmd run test:review` still fail at esbuild startup with `spawn EPERM`. New organizer tests are present but have not run. `docker info --format '{{.ServerVersion}}'` fails because the Linux engine pipe is missing. No real-browser verification or deployment is claimed.

See the latest [TASKS.md](TASKS.md) entry for exact commands and remaining features. Full admin workflows, metadata viewing, licensed background removal, localization/SEO/consent and production acceptance are still pending. Production domain, business contact details and owner-reviewed legal content are also needed. Foundation release routing remains unchanged; no commits, pushes or destructive operations occurred.


## Latest continuation — 2026-12-04

**Still incomplete; public file tools remain Coming Soon.** The foundation now includes bilingual contact, terms, cookie, disclaimer and FAQ pages. Owner contact information is explicitly unavailable and legal drafts require review before production.

Retained review code now includes stricter image input validation, KB/MB controls, neutral signature adjustments with optional black-and-white conversion, crop accessibility, guarded processing, correct download extensions and canvas cleanup. Identity transforms no longer resample unchanged pixels. The passport-sheet engine/page supports custom dimensions, A4/4×6, crop/position, copy fit validation, individual JPG and printable JPG/PDF. New review pages provide image dimensions/size, Base64 export, black-and-white conversion, EXIF removal through fresh PNG encoding and DPI calculation. Their routes and existing PDF pages are connected in the **inactive** `AppRoutes.jsx`; they are not released features.

The backend now rejects malformed source URLs, unsupported formats, nonfinite requirement dimensions, null required PATCH values and malformed role-authorized request bodies. SQL bind values are hidden in logs. The API client uses the same-origin proxy, usage reporting defaults off, and processing layouts contain no ad slots. No verified examination cards are fabricated when the API has no published notifications.

Latest checks: **41 backend tests passed on SQLite and 41 on real PostgreSQL**, using isolated schemas rolled back after each test. Alembic reports no schema drift. Native frontend checks passed: input validation plus **9 image safety, 14 image/photo-sheet and 10 PDF checks**. All **58 source modules** parse. An intermediate pixel regression was fixed and the native suite rerun successfully.

`npm.cmd run build`, `npm.cmd test` and `npm.cmd run test:review` remain blocked at esbuild startup with `spawn EPERM`. Playwright installation failed with `ENOTCACHED` under npm's cache-only configuration. No browser/E2E or Docker runtime success is claimed. CI was extended to run PostgreSQL migrations/tests and retained UI tests, but has not run here. See [TASKS.md](TASKS.md) for commands, results and the complete remaining work.

Additional verification commands:

```powershell
# E:\FormFit\FormFit_api: uses configured PostgreSQL, isolated rolled-back test schemas
myvenv\Scripts\python.exe -m scripts.test_postgres

# E:\FormFit\FormFit_ui
npm.cmd run test:engine
npm.cmd run test:review
```

Startup commands below remain applicable. Production deployment must wait for the frontend/browser/container gates and unfinished admin, SEO, localization and security work. No commits, pushes, destructive data operations or public tool enablement occurred.

## Current status — 2026-12-04

**Incomplete; not ready for production deployment.** This section supersedes the historical audit below. The foundation remains the supported release with nine Coming Soon tools. This session added English/Hindi examination-category previews, a truthful empty state for verified requirements, and a planned three-step workflow. No file-processing tools or admin APIs were enabled.

Current files already include Dockerfiles, both Compose configurations, Nginx, GitHub Actions, tested image/PDF engines, and migration `0002_sessions_publication`. The schema now includes admin sessions and notification publication status; the older claims that these are absent are outdated. Schema presence alone does not establish complete authentication or publication security.

Verification: `myvenv/Scripts/python.exe -m pytest -q` passed **32 tests**; explicit `-m pytest tests -q --tb=short` also passed **32 tests**. PostgreSQL connectivity, `alembic current` (0002 at head), `alembic check` and `pip check` passed. `npm.cmd run test:engine` passed **9 image safety, 6 native image-processing and 10 PDF checks**. The three changed UI modules parsed successfully with Babel. `npm.cmd run build` and `npm.cmd test` still fail before compilation with esbuild `spawn EPERM`; browser/mobile QA is unverified.

Both `docker compose config --quiet` and the development override configuration validated. `docker info` failed because the Docker Desktop Linux engine pipe was not found. Container startup and deployment are therefore unverified. Full commands and results are recorded in [TASKS.md](TASKS.md).

Local startup with existing environment configuration:

```powershell
# Terminal 1, from E:\FormFit\FormFit_api
myvenv\Scripts\python.exe -m scripts.check_database
myvenv\Scripts\python.exe -m scripts.run_server --reload --port 8000

# Terminal 2, from E:\FormFit\FormFit_ui
npm.cmd run dev
```

For a new database, configure `.env` and run `alembic upgrade head` after connectivity succeeds. Do not replace existing environment files. Open `http://localhost:3000`; the API serves `/api/v1/live` and `/api/v1/health`, with Swagger at `/docs` in development.

Container setup: configure root `.env` from its example with independent private secrets, start Docker Desktop, then run `docker compose up --build`. Development override: `docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build`. These are setup instructions, not verified deployment results. Production still requires HTTPS, production environment/cookie settings, dependency/security review, backups and successful release checks; PostgreSQL has no published host port.

Remaining features include browser-verified image tools, exam/admin integration and security checks, additional tools, full localization/SEO/legal pages and production acceptance. No credentials, official requirements or business contacts were invented. No commits, pushes, data deletion or volume recreation occurred. The workspace currently has no Git repository.

## Historical records

The following audit describes earlier states; use the current status above and TASKS.md for present decisions.

## Latest full-specification audit — 2026-12-03

**The full requested application is not implemented or production-ready.** The active frontend is the foundation UI with nine Coming Soon tools. Live OpenAPI lists only health and liveness endpoints. Retained image/exam/admin code is disabled and has unresolved correctness and security gaps. PDF tools, passport sheets, background removal, full legal pages, prerendering, sitemap, CI and Docker configuration are missing. Foundation themes and translations do not establish localization coverage for the retained tools.

Verification rerun: `myvenv\Scripts\python.exe -m pytest -q` passed 24 foundation tests; explicitly running `myvenv\Scripts\python.exe -m pytest tests -q --tb=short` produced **25 passed, 3 failed** because legacy admin and feedback/analytics routes return 404. PostgreSQL connection, Alembic current/check and pip check passed. A temporary API on port 8011 returned HTTP 200 for health, live, docs and OpenAPI, with a healthy database; it was stopped after inspection. `npm.cmd run build` and `npm.cmd test` both failed at configuration loading with esbuild `spawn EPERM`; no frontend tests ran.

The schema contains 12 domain tables but lacks `admin_sessions` and notification `publication_status`. Persistent refresh-token revocation and publication/parent visibility controls must be implemented before enabling retained APIs. Real browser QA remains blocked by the previously observed access-denied failure. The latest specification restores Docker as a requirement; the older removal notes below are historical. `docker compose up --build` is currently unsupported because Compose/Dockerfiles are absent. Do not deploy this as a completed production application.

See the latest audit at the top of `TASKS.md` for the six-phase requirements matrix, exact commands and pending work. Existing manual Windows startup instructions below remain applicable. This audit changed documentation only; it did not enable features or alter database data.

Free Government Form Photo & Document Toolkit — **Phase 1 foundation release, verification incomplete**.

The existing workspace contained substantial unfinished later-phase code. It is preserved. The supported release uses `src/features/foundation` and `FoundationRoutes.jsx`; the API registers only `foundation_router.py`. All nine planned tools are clearly labelled **Coming Soon**. No file uploads, admin login, payments, advertising or analytics are enabled. FormFit is independent of all government organizations.

## Included

- React 18, JavaScript/JSX, Vite, Tailwind, Lucide, React Router, Redux, Axios and React-i18next.
- Responsive homepage, searchable/category-filtered tool directory, coming-soon routes, about/privacy information, one navbar and footer.
- English/Hindi content and locally persisted light/dark/system preferences.
- Reusable buttons, labelled inputs/selects, status messages and tool cards.
- FastAPI modular structure, Pydantic settings, SQLAlchemy async sessions with Psycopg 3 and an existing versioned Alembic migration.
- Real API/database connection status on the homepage. Vite proxies `/api` to the backend.
- Local development startup with Vite and the Windows-compatible FastAPI launcher.
- Basic titles/descriptions/canonicals, favicon, manifest and robots exclusion for admin. Full static prerendering is phase 7, not implemented here.

## Windows local startup

Prerequisites: Node.js 22, Python 3.11+, and a dedicated PostgreSQL database. Existing dependencies were already installed and reused; no new dependencies were added. Do not replace an existing `.env` without checking it.

In `FormFit_api`, copy `.env.example` to `.env` if absent. Set `DATABASE_URL` to your own dedicated database using the `postgresql+psycopg://USER:PASSWORD@HOST:5432/DATABASE` format. URL-encode reserved characters in credentials. Keep CORS origins as a JSON array. Never put database or JWT credentials into `VITE_*` variables.

```powershell
cd E:\FormFit\FormFit_api
python -m venv myvenv
myvenv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m scripts.check_database
alembic upgrade head
python -m scripts.run_server --reload --port 8000
```

Use the existing virtual environment if it is already present. In Command Prompt, activate with `myvenv\Scripts\activate`. Migrations must run only after connectivity succeeds. No seed or administrator account is needed for Phase 1.

The launcher sets a Selector event loop before starting Uvicorn on Windows, as required by Psycopg async connections. Direct Uvicorn without reload can create an incompatible Proactor loop before importing the app. Linux Docker startup is unaffected. The local ignored `.env` is now configured with the user-supplied `postgres` database; credentials are not recorded in this document.

In a second terminal:

```powershell
cd E:\FormFit\FormFit_ui
npm.cmd install
npm.cmd run dev
```

Open `http://localhost:3000`. The frontend defaults to `/api/v1`, proxied to `127.0.0.1:8000`. Its optional `.env` can be copied from `.env.example`. Use `npm ci` for reproducible installation from the existing lockfile.

## API and schema

| Endpoint | Behavior |
| --- | --- |
| `GET /api/v1/live` | HTTP 200 while the API process responds; does not query PostgreSQL |
| `GET /api/v1/health` | Executes `SELECT 1`; HTTP 200 when connected, HTTP 503 when unavailable |
| `/docs`, `/openapi.json` | Swagger/OpenAPI in development |

Health checks have a three-second database timeout and do not reveal exception/credential details. API docs are disabled in production. Future public/admin routes are deliberately unregistered.

The retained initial migration creates 12 domain tables: admins, exam_categories, examinations, exam_notifications, document_requirements, tools, tool_usage_daily, feedback, seo_metadata, advertisement_slots, site_settings and audit_logs. It uses UUIDs, foreign keys, unique/check constraints, indexes, JSONB and UTC timestamps. Uploaded files are not stored. Durable admin sessions and publication status are still pending; the existing schema is not a completed admin/exam implementation.

## Runtime scope

Docker support has been removed at the user?s request. Use the local Windows startup commands above for Vite, FastAPI and PostgreSQL. The backend uses `FormFit_api/.env`; the frontend uses its optional `FormFit_ui/.env`. The root environment files are no longer used by a container workflow. Previously recorded Docker checks below are historical and are not Phase 1 acceptance requirements.

## Verification

```powershell
cd E:\FormFit\FormFit_api
myvenv\Scripts\python.exe -m pytest -q
myvenv\Scripts\python.exe -m pip check
myvenv\Scripts\python.exe -m scripts.check_database
myvenv\Scripts\python.exe -m alembic upgrade head

cd E:\FormFit\FormFit_ui
npm.cmd test
npm.cmd run build
```

Default tests target the supported foundation release. Retained `test_exams_and_admin.py`, `ImageTools.test.jsx` and `HomePage.test.jsx` concern unreleased legacy code and are not evidence that those phases are complete.

Actual results on 2026-12-03:

| Check | Result |
| --- | --- |
| Foundation Pytest | **24 passed** (unit/API fixtures use SQLite; real PostgreSQL checks below are separate) |
| Python dependency consistency | Passed: `pip check` reported no broken requirements |
| Uvicorn startup | Passed on `127.0.0.1:8000` |
| Live HTTP requests | `/api/v1/live`, `/api/v1/health`, `/docs`, `/openapi.json`: **200**; database **healthy** using the Windows-safe launcher |
| Alembic PostgreSQL migration | Applied `0001_initial_schema` to the user-selected local database after confirming no public tables; `current` reports head and `check` reports no new operations |
| Production and development Compose configuration | Both validated with `docker compose ... config --quiet` using temporary validation values |
| JavaScript/JSX syntax | 48 source/test files parsed successfully with the installed Babel parser |
| Frontend build and Vitest | **Blocked** before compilation by environment `esbuild` subprocess `spawn EPERM`; no frontend tests claimed passed |
| PostgreSQL connection | **Passed** with user-provided local configuration |
| Docker runtime | **Blocked**: Docker Desktop reports running; this session is denied access to its engine pipe |
| Frontend smoke check and live API proxy | Passed with a standalone esbuild bundle served by Vite preview. A simulated DOM confirmed the homepage, tool navigation, menu controls, saved dark theme and Hindi preferences, and the live database status. |
| Real browser and mobile layout | Pending. Headless Chrome stopped with access denied. |

Resolve the frontend subprocess restriction, then rerun the build, tests and browser checks. Docker checks are deferred by user request. Database/migration verification is now complete. Phase 1 remains incomplete until the outstanding checks pass. The user has approved starting Phase 2 once Phase 1 passes.

CORS environment parsing supports both JSON arrays (recommended) and comma-separated origins; wildcard origins, embedded credentials, paths and invalid ports are rejected. Environment names, cookie SameSite values and positive rate limits are validated at startup. The latest continuation also fixed Windows async startup and verified the real database and migrations. Frontend build/tests remain blocked before compilation, not passed.

## Known limitations and audit findings

### Latest pending-work recheck (2026-12-03)

Re-ran `myvenv\Scripts\python.exe -m pytest -q` in `FormFit_api`: **24 passed in 1.04s**. The same interpreter successfully ran `-m scripts.check_database`, `-m alembic current` (head), `-m alembic check` (no new operations), and `-m pip check` (no broken requirements).

In `FormFit_ui`, `npm.cmd run build` and `npm.cmd test -- --run` both failed while loading Vite configuration because esbuild could not spawn (`EPERM`). No frontend tests executed. A standard headless Chrome launch against `about:blank` failed with fatal platform-channel access denied and returned no DOM; the shell exit code of 0 did not indicate browser success. The exact browser command and outstanding browser acceptance checklist are recorded in `TASKS.md`.

Phase 1 remains blocked on these frontend/browser checks. This session's permission policy does not permit elevated shell execution. Run the documented frontend commands and browser checklist in an environment that permits these processes, then record the results before advancing. Phase 2 approval is already recorded, conditional on Phase 1 passing. Docker support has been removed and is not an acceptance requirement; earlier Docker results are historical.

The retained legacy admin code lacks persistent refresh-token revocation; exam queries do not enforce publication status. The legacy homepage includes misleading fallback verified entries. Those modules are not reachable in the foundation release. They must be repaired and tested before their phases are enabled. The missing prerender script was removed from the Phase 1 build command; actual prerendering remains scheduled for phase 7. No official examination requirements have been published or invented.

The active rate limiter now ignores untrusted forwarded-IP headers, expires idle buckets and bounds client bookkeeping. It remains per-process; production reverse proxies must apply perimeter rate limits and configure trusted proxy addresses explicitly. Application log timestamps now use UTC. Dependency vulnerability auditing and full production security review remain pending.

Files added/modified for this release: root `AGENTS.md`, `ARCHITECTURE.md`, `TASKS.md`, `README.md`, `.env.example`, Compose files; frontend `App.jsx`, foundation features/routes/UI components, i18n wiring, CSS, Vite/package configuration, public manifest/robots, environment example, Docker/Nginx files and foundation tests; backend foundation router, health/settings/session/logging/rate-limit modules, Alembic environment, database checker, Docker files, environment example and foundation test configuration. Original tool/admin source and the initial schema migration were preserved.

No files were uploaded, no database data was deleted, and no Git commits or pushes were created. See `TASKS.md` for the complete eight-phase roadmap and `ARCHITECTURE.md` for component boundaries.
