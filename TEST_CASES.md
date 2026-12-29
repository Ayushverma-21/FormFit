# Reproducing the checks

Use Node 22 and npm in FormFit_ui. Start with npm ci, then install the matching Playwright browsers with node node_modules/playwright-core/cli.js install chromium firefox webkit. The existing media verification also needs the Python libraries imported by tests/verifyOutputs.py and locally generated fixtures in test-results/fixtures. The new browser suite generates its own PNG, portrait illustration, PDF and audio/video input.

| Command | Check | Pass criterion |
|---|---|---|
| npm test | Router, menus, upload races, scroll restoration, consent, chat, contact and scanner discovery | All Vitest assertions pass with service mocks |
| npm run test:review | Image, exam, PDF organizer and photo flows | Component tests pass |
| npm run test:engine | File safety, geometry, formats, SEO, PDF and articles | All Node assertion scripts complete |
| npm run test:media | Size limits and core, advanced and document processing | No failing subtests |
| npm run test:outputs | Existing 55 routes | Inspect test-results/tool-audit/flows.json, verify files in Python and exercise valid HEIC separately in Playwright |
| npm run test:chat | Local assistant routing and evidence | 82 supported benchmark answers routed and grounded; 10 unrelated refusals |
| npm run lint | Syntax, imports, conflict markers | No reported errors |
| npm run build | Vite client, SSR, prerender, worker and engine asset copy | dist/sw.js, route HTML and public runtimes exist |
| npm run test:scanner | After npm run build: device/registry/stability assertions, OpenCV worker synthetic frames, mocked Chromium desktop and Pixel 5 scanner flows, WebKit iPhone denied/corrupt checks, scanner editor/PDF regression | All assertions pass; this is mocked camera and synthetic-frame coverage, not physical device testing. Starts its own preview ports 4190/4191 and static port 4194 |
| npm run test:studio | Production preview at 127.0.0.1 port 4173 | Each active studio operation downloads a nonempty result and passes its specific assertions |
| npm run test:e2e | Existing browser scenarios at the same preview | Inspect individual rows in test-results/e2e/results.json. QA_FOCUS can restrict the run |
| npm run test:matrix | Starts port 4181 itself | Chromium update reload, responsive checks in English/light and Hindi/dark, axe samples and public cache inventory |
| node e2e/edits.mjs | Starts port 4190 itself | Perspective crop, rotated PNG, Letter PDF, reorder/delete, custom background and JPEG |
| node e2e/negative.mjs | Starts port 4182 itself | Reject invalid file data, inspect Hindi output, cancel upscaling and repeat denoise |

Build first with npm run build for preview-based checks because Vite preview serves dist. npm run test:scanner starts its own preview servers on 4190, 4191 and static HTTP on 4194, and expects public/engines/opencv-4.12.js to have been copied by the build. Run node node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4173 in a separate terminal for tests that need that fixed production preview. Use node e2e/live.mjs and node e2e/reference-export.mjs only for public-site comparisons. These scripts use generated samples and depend on remote availability.

## Assertions and gaps

The studio test decodes PNG dimensions, reads PDF page counts, looks for the expected digits in text, checks WebM container bytes and media dimensions, decodes nonzero extracted audio and checks the GIF header. It does not measure perceptual fidelity, compression ratios, exact frame boundaries or every PDF drawing command. Verify a real portrait manually and test light and dark hair against both light and dark backgrounds. Check a scanned sheet with skew, partial shadows, folds and handwritten margins.

The scanner browser checks use mocked getUserMedia canvas streams and synthetic OpenCV frames. They verify the desktop Coming Soon gate, QR/copy link, alias route, no desktop camera call or heavy scanner downloads, dark/Hindi rendering, mocked manual/torch/switch capture, stability-gated auto capture, editing, multi-page ordering/retake/delete, PDF preview/download and track cleanup. Playwright WebKit on Windows cannot provide a live canvas capture stream, so iPhone checks cover corrupt input and denied permission only. See DOCUMENT_SCANNER.md and TEST_REPORT.md for exact results.

For release, test real phones with camera access denied and granted. Confirm app launch and removal on each operating system. On physical phones verify rear/front switching, torch, permission prompts, lighting/glare/shadows, skewed/folded/curled pages, real download/share behaviour and low-memory multi-page use. Try near-limit assets on low-memory hardware. Test the deployed API endpoints with approved provider credentials and a controlled recipient. Do not send real applicant documents or identity details.
