# Toolkit release verification • 27 December 2026

This section supersedes the older release counts below. The tests ran locally. No deployment or real provider messages were sent.

| Check | Observed result |
|---|---|
| Production build | Passed. Vite client, server rendering, 144 prerendered paths and generated service worker. Chunk-size warning remains. A simulated production Vercel build verified all 144 canonical URLs and 132 sitemap inclusions against the route metadata. |
| Vitest | 120 passed across six files in the main suite; 16 passed across four files in review |
| Assistant | 82 of 82 supported benchmark answers correct and grounded, 10 unrelated questions refused. Generated knowledge covers 144 public paths, 158 passages and one verified examination notice. Scanner questions route to `/document-scanner`; OCR and scanned-PDF text questions route to `/ocr-pdf`. |
| Engine and media | Node engine and content tests passed (12 scripts). Four media groups passed 3, 28, 4 and 16 subtests. Card-grid checks passed at twelve widths with 24 decoded SVGs and 128 prerendered links. |
| Existing output suite | 54 picker, drop, reset and invalid-file cases passed. HEIC invalid input handled separately. Valid HEIC conversion downloaded in Chromium, Firefox and WebKit. Python verified 22 PDFs, 51 images, 10 ZIPs, nine background exports and a two-page prepared PDF. These are overlapping fixture counts. |
| New workflows | 25 Chromium download checks passed. See TOOL_AUDIT.md for actual sample sizes, output assertions and qualifications. |
| Error handling | All 24 new file-input workflows rejected corrupt samples. QR uses typed text. Upscaler cancellation and repeated denoise/reset passed. |
| Scanner | `npm run test:scanner` passed against the production build. OpenCV worker synthetic frames returned dark, align, closer and detected hints with expected polygons. Mocked Chromium desktop: QR, copy link, `/tools/document-scanner` alias, six widths, light/English and dark/Hindi, zero camera calls, no file input/video/Start button and no OpenCV/scanner/PDF heavy requests. Mocked Pixel 5: corrupt import, denied permission, manual/torch/switch, stable-only auto capture, edits, multi-page reorder/retake/delete, two-page Letter landscape 792×612 pt PDF at 12,678 bytes with preview/download bytes and navigation cleanup, zero POST requests. WebKit iPhone 13 covered corrupt and denied input only (no canvas capture stream on Windows). Editor regression produced a cropped/rotated 329×531 PNG and Letter margin/reorder/delete PDF. These are mocked camera and synthetic-frame results, not physical-device tests. |
| Portrait and backgrounds | Synthetic portrait PNG, local model and 2× RDN dimensions passed. Custom background pixels matched blue fill and preserved red subject. Blue JPEG had the expected signature. |
| Recognition | Image OCR, PDF OCR and embedded PDF text TXT contained the expected English sample digits. Hindi read भारत सरकार 123 as भारत सरकार 23. |
| Browser subset | 14 Chromium, 13 Firefox and 13 WebKit checks passed on the first targeted run. One WebKit discovery timeout passed on a separate rerun after installing matching WebKit. No persistent cause established. |
| Layout | 31 Chromium routes, including `/document-scanner`, at 320, 390, 768, 1024, 1440 and 1920 CSS pixels in English/light and Hindi/dark. No horizontal overflow recorded. The download page also passed all six widths on Firefox and WebKit. |
| Accessibility | Sampled pages including `/document-scanner` reported no axe violations under the selected WCAG tags in the tested state. This is not a conformance assessment. |
| PWA | Chromium reported no installability errors. Worker replacement and reload passed. The inspected cache contained 24 public entries. Offline homepage reload succeeded on all three engines. |
| Integrations | Mocked contact, assistant, consent, language, navigation and scroll tests passed. Live provider delivery, credentials and production edge settings were not exercised. |

## Document Scanner verification detail

`npm run test:scanner` ran on 27 December 2026 after a fresh production build. Device/registry/stability assertions passed; Playwright desktop and mobile output reported:

- Desktop QR, clipboard, alias, six widths, Hindi, theme and asset gate passed.
- Pixel 5 corruption and denied-permission checks passed. Pixel 5 live manual capture, camera switching, torch and stable-only auto capture passed (moving scene did not trigger; stable scene did).
- Pixel 5 downloaded a 12,678-byte two-page PDF as `My Scan.pdf`; preview, retake, reorder, deletion and navigation cleanup passed.
- iPhone 13 (WebKit) corruption and denied-permission checks passed; the mocked live-stream flow was skipped because this Windows WebKit build lacks `HTMLCanvasElement.captureStream`.
- Detector frames produced the expected dark, align, closer and detected results; editor regression produced a rotated 329×531 PNG and Letter PDF checks; existing custom background/JPEG regressions passed.

The scanner flow asserts zero POST requests in the mocked mobile run. Desktop scanner checks confirmed zero `getUserMedia` calls and no OpenCV, scanner, PDF worker or PDF preview requests. `npm run test:matrix` included `/document-scanner` in the 31-route layout sweep with no horizontal overflow and no selected-tag axe violations.

## Outstanding coverage

Physical phone camera behaviour has not been tested: real permission prompts, rear/front switching, torch, glare, shadows, poor lighting, skewed/folded/curled pages, real browser download/share flows and sustained low-memory multi-page scans remain unverified. Installed-PWA camera use, real operating-system installation, large-file stress across all routes, full cross-browser exports for the new studio, mixed-script OCR, near-limit decoder inputs, exact trim timing, accessibility with assistive technology and every permutation of theme and language remain unverified. The browser comparison used synthetic files and publicly accessible pages. No claim of feature parity follows from these checks or from mocked camera streams.

## Historical contact email verification

| Check | Outcome |
| --- | --- |
| npm test | 109 tests passed across five files, including mocked Resend and form state tests |
| npm run build | Passed, 115 prerendered routes |
| Content, static and release checks | Passed |
| npm audit --audit-level=high | Zero reported vulnerabilities |
| Chromium contact check | Passed at 320, 768 and 1280 pixels in English and Hindi, both themes |
| Local Vercel CLI | Version 48.12.1 served the page and function together. Version 69 encountered Windows symlink permissions. |
| Protected Vercel preview | Contact page contained the correct form action. Empty JSON returned 422. Valid input without sender credentials returned 503. |
| Bundle check | No Resend API key, private environment names or Resend API hostname detected in dist |
| Real sending and inbox delivery | Pending a verified sender. No real email sent. |
| Distributed throttling | Rule staged. Live enforcement pending publication. |

The unit tests exercise empty and invalid inputs, optional subject, boundary lengths, escaped content, header injection, unexpected fields, origin and size restrictions, the honeypot, repeated requests, local throttling, configuration errors and provider failures. Browser requests were intercepted for success and retry checks. The local Vercel browser test confirmed a configuration error preserves the message. The preview did not receive a production key.
