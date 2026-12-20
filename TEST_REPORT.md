# White Background and JPG to PDF follow-up

## Results

| Check | Recorded outcome |
| --- | --- |
| Production client and SSR build | Passed, 90 release routes. Emitted background worker and PDF.js worker. Local model flag off. |
| Lint and static release audit | Passed, 173 modules, 5,807 links across 90 pages, zero issues |
| Background suite | 11 passed including Node worker transfer and prepared image reuse |
| Media and engine | 51 media cases passed. Engine suite passed. |
| PDF layouts | 12 passed |
| React route harness | 54 of 55 available routes completed picker and drop workflows. All 55 rejected invalid input. A valid HEIC fixture remains unavailable. |
| Independent checks | 22 PDF cases, 51 raster images, 10 ZIPs. Nine background exports including the React download, plus a separate two-page PDF. Counts overlap. |
| React review suite | 16 passed |
| Foundation suite | 93 passed with four lazy-route lookups timing out initially. All 97 passed with 10 s async lookups and a 25 s per-test timeout. Assertions unchanged. |
| FastAPI | 107 passed, one migrated database case skipped, one warning |
| Playwright | Launch blocked for Chromium, Firefox and WebKit |

The UI test opened an opaque JPEG, changed all background presets, verified that foreground bytes stayed identical, compared the captured download with the preview Blob, reset and repeated through a drop event. The transparent option disabled JPEG. The actual downloaded PNG was 320 × 400. Pillow verified pure white on entire known background strips outside the synthetic subject. The PNG retained sampled eye, skin, hair, shirt and enclosed backdrop-colored detail pixels. JPEG is lossy, so exact original color preservation is only claimed for PNG samples. The transparent source, pairs and striped scene were synthetic fixtures. The striped scene required correction. No real indoor, outdoor or long-hair photograph quality acceptance was performed.

The independent file check initially found a changed JPEG strand near an edge. The revised algorithm now keeps that opaque sample. The print workflow rejected an uncropped aspect mismatch, then passed with an explicit 311 × 400 crop. The bulk compressor harness originally collected the first file before the second completed. It now waits for two results and requires the ZIP as well. The regression run used the same local React router and real image and PDF libraries in jsdom. Native file dialogs, visual layout, browser memory usage and operating system downloads are outside these results.

## Open verification

- The model package install returned ENOTCACHED and the configured network proxy could not reach package or model hosts. MODNet inference and WASM loading remain unverified. The optional code is inactive in the built application. Foreground separation uses the local border algorithm, existing alpha or manual correction.
- Playwright tests now include desktop and phone contexts. Chromium returned spawn EPERM. Firefox and WebKit executables were missing. Browser console, network, mobile input and rendered worker integration still require a browser-enabled run.
- The API test run had no configured migrated PostgreSQL test URL. No backend code, navigation or footer files changed.

See README.md for reproduction commands, TEST_CASES.md for scenario details and TOOL_AUDIT.md for individual public routes.
