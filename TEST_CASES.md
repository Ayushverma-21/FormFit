# Standalone verification

Use Node 22 in FormFit_ui. Python is only an independent QA decoder and synthetic fixture generator. Use a separate QA environment for Pillow, PyMuPDF and pillow-heif. No database setup is needed.

```powershell
npm.cmd ci
npm.cmd ci --prefix e2e --ignore-scripts
python -m pip install "Pillow>=11.3,<13" "PyMuPDF>=1.25,<2" pillow-heif
python tests/fixtures.py
npm.cmd run lint
npm.cmd run test:coverage
npm.cmd run test:engine
npm.cmd run test:media
node tests/background.node.mjs
node tests/pdfLayout.node.mjs
npm.cmd run test:outputs
npm.cmd run build
node tests/release.node.mjs
node tests/static.node.mjs
node tests/cards.node.mjs
node tests/navbar.node.mjs
node tests/footer.node.mjs
node e2e/node_modules/playwright-core/cli.js install chromium firefox webkit
node e2e/navbar.mjs
node e2e/navbar-controls.mjs firefox chromium
node e2e/navbar-states.mjs
node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4173 --strictPort
```

Run npm.cmd run test:e2e from another terminal. QA_CHROME=1 selects installed Chrome. Unset QA_FOCUS for the full matrix. test-results contains synthetic files, decoded output measurements and browser logs. Do not publish that directory.

1. With only static hosting, check a direct guide link, refresh, internal links, history, active Home, repeated menu selection, search, theme, Hindi, footer, cookie rejection, settings, expiry and withdrawal. Fail any obsolete API call or unexpected external request.
2. For each available route, select and drop valid files, change options, process, compare preview and actual downloads, reset, repeat, then try invalid files. Check images by MIME, dimensions and bytes. Compare PDF page count, rendered content, rotation, order and layout. Check archive entries and CRC. Verify counter and picker text directly. Use a browser for HEIC.
3. Test 320–1920 px, keyboard focus, reduced motion, and real low-memory devices separately. Check the homepage network waterfall for early decoder and model loads.
4. With FORMFIT_PORT set to 4310, run docker compose config and docker compose up -d --build from the repository root. Run node tests/docker.node.mjs from FormFit_ui. Set QA_DOCKER=1 and QA_FOCUS=^render- to exercise the PDF.js worker against Nginx with npm.cmd run test:e2e. Test /, /jpg-to-pdf, an article, a retained alias, an asset, a missing asset and security headers. Validate Vercel metadata with the intended public HTTPS origin before release.
