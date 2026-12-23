# Local migration verification · 23 December 2026

## Isolation

Stopped the FormFit FastAPI process. Only formfit-ui is configured in both Compose profiles. No database container or database credentials were provided to the static preview or Nginx test project. The machine-wide PostgreSQL Windows service was left alone because it is outside the isolated project. No claim of a host-wide shutdown. The browser audit rejects backend paths, non-GET requests, request bodies and unauthorized origins. It intercepts the optional font stylesheet. No obsolete API requests were seen.

## Completed checks

- Production client, build-time rendering and static output passed for 91 routes and 5,871 internal links. The asset and backend-reference checks passed. The local build deliberately suppresses indexing. The Vite entry measured about 656 kB before gzip and 203 kB gzipped. Large chunk warning remains.
- Vitest coverage run with one worker passed 117 tests across nine files. V8 reported 47.56% lines. A concurrent run had one timeout described in BUG_REPORT.md. The engine suite passed, including size guards, resource cleanup, encoding, EXIF, PDF operations and SEO. Media suites passed 51 tests and background checks passed 11.
- Of 55 available tool entries, 54 completed the synthetic DOM picker, drop, invalid-input and reset checks. Color picker and page count have on-screen results. Valid HEIC conversion was verified separately in real browsers. See TOOL_AUDIT.md for output counts.
- Pillow and PyMuPDF independently verified 22 PDFs, 51 images, 10 ZIPs, nine background outputs and a two-page prepared PDF. These checks include real decoding, page rendering and archive contents. Counts describe assertions and may overlap.
- Focused Playwright checks ran against Vite preview on Windows with installed Chrome, Firefox and WebKit. Chrome and Firefox passed 41 combined non-HEIC scenarios in the first focused run. Missing HEIC fixture was resolved. Both passed all 24 combined follow-up consent and download scenarios. WebKit passed 22 focused scenarios after fixes. All three then passed nine combined official-source and PDF-to-JPG/PNG tests. The network guards remained active.
- Chrome and Firefox desktop and mobile navbar control checks passed. Firefox repeated selection tests covered 320, 390, 768, 1024 and 1440 px. Compiled navbar, footer and card checks passed. Tested viewport emulation does not establish behavior on physical devices.
- Chrome also passed 69 route checks, exercising file selection where available and confirming placeholders did not expose a file picker. These are distinct from file validation.
- Vercel configuration passed instance validation against the downloaded openapi.vercel.sh/vercel.json schema. The schema itself did not pass Python's separate meta-schema check. No live deployment or GitHub-hosted workflow was run.

## Docker verification

The isolated formfit-static-test Compose project built on port 4310. An intermediate rebuild timed out fetching yallist from npm. The final build reused the successfully installed dependency layer and ran the Vite and prerender steps. Both Compose definitions list only formfit-ui. Tested 91 canonical responses with frame protection, nested URL access, an SPA alias, missing asset 404, robots, sitemap, notices and the PDF.js worker MIME type. Chrome passed five Nginx scenarios covering preferences, exam links, PDF creation, JPG and PNG rendering.

## Scope

Browser tests used synthetic fixtures and focused scenarios, not an exhaustive Cartesian product of every device, format and engine. Full-engine CI is configured. Optional portrait inference, a public production domain, live ads and tracking, commercial codec clearance and physical device testing remain outside the verified results.

## Language selector follow-up · 23 December 2026

The production build passed. The release check found zero issues across 91 routes and 5,871 links. Syntax and relative import checks passed for 173 modules. The rebuilt Nginx service reported healthy and passed its 91-route check.

The new e2e/language-selector.mjs suite passed six runs covering installed Chrome, Firefox and WebKit at 1280 and 320 CSS pixels, including emulated touch. Each run checked the light and dark palettes, English and Hindi labels and selection, keyboard navigation, Escape, click-away, repeated opening, upward placement, popup bounds, unchanged page and footer heights, a live system theme change, navbar synchronization, a retained photo and width setting, and consented persistence after reload. Desktop runs also checked hover. Native option styles were sampled on the photo unit selector. Native OS popup chrome and physical phones were not tested.

The Firefox repeated-navigation suite passed at five widths. Chrome and Firefox passed the desktop and mobile navbar control checks. Compiled navbar and footer checks passed at 17 and 10 widths respectively. The accordion tests now target the four link groups separately from the language combobox.

To reproduce, generate the fixtures and build as described in TEST_CASES.md, install the Playwright browsers, then run node e2e/language-selector.mjs from FormFit_ui. Screenshots are written to test-results/language. Language storage still requires preference consent. Without that permission the language change applies in the current tab.

The full uninstrumented Vitest suite passed 117 of 117 tests in nine files with one worker. The separate V8 coverage runs passed 116 of 117. The existing five-second wait for the 100 KB shortcut heading timed out even in the serial coverage run. No processing logic or timeout threshold was changed.

## Navbar state and focus fix - 23 December 2026

Source checks after the fix:

- `npm run lint` passed syntax, relative import and conflict-marker checks for 174 modules.
- `npm test` passed 4 files and 98 tests. `npx vitest run --maxWorkers=1` passed 9 files and 117 tests. `npm run test:review` passed 4 files and 16 tests.
- `npm run build` completed the client, server and prerender builds for 91 routes. `node tests/release.node.mjs` reported 91 pages, 5,871 local links and 0 issues; entry asset measured 659,860 bytes. `node tests/static.node.mjs` and `node tests/cards.node.mjs` passed.
- `node tests/navbar.node.mjs` passed at 17 widths, including the new assertions that compiled navbar hover rules are fine-pointer gated and exclude the selected primary route. `node tests/footer.node.mjs` passed at 10 widths.
- `npm run test:engine` and `npm run test:media` (16/16 tests) passed.

Browser checks against the production preview:

- `node e2e/navbar-states.mjs` passed in installed Chrome and Firefox at 1280, 390 and 768 px (6 runs), and in WebKit from the existing `test-results/pw` browser install at the same widths (3 runs). The suite checks active styling while the selected item is hovered, light and dark palettes, EN/HI, desktop/mobile touch emulation, repeated and double clicks, rapid pointer movement, dropdown toggling, Escape focus return, history, direct tool URLs, reload and bounding-box stability.
- `node e2e/navbar.mjs` passed at 320, 390, 768, 1024 and 1440 px, including repeated tool selection history and scroll stability.
- `node e2e/navbar-controls.mjs firefox chrome` passed desktop and mobile primary links, search, preferences, language and all image/PDF/exam tool links for both engines.
- `node e2e/language-selector.mjs` passed Chrome and Firefox at 1280 and 320 px, and WebKit at the same widths (6 runs).

The browser runs used Windows Playwright with installed Chrome, bundled Firefox and the existing WebKit build. Mobile/touch cases were viewport and touch emulation, not physical devices. The failures observed before the fix (Firefox focus after Escape and WebKit geometry at 1280 px) are covered by the passing state suite.
