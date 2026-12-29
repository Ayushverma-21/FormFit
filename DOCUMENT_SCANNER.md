# FormFit Document Scanner

The Document Scanner is a mobile-first, entirely local workflow for capturing paper pages with a phone camera, correcting their perspective, enhancing them, and exporting one or more pages as images or a PDF. Desktops and laptops intentionally show a **Coming Soon** panel with a QR code to continue on a phone; they do not request camera access or load the scanner runtime.

## Route, discovery and entry points

| Surface | Behavior |
| --- | --- |
| Canonical route | `/document-scanner` |
| Alias route | `/tools/document-scanner` (resolves to the same tool) |
| Tool registry | `FormFit_ui/src/studio/tools.js` and `FormFit_ui/src/features/foundation/catalog.js` |
| Category | PDF Tools, under the `organize` group |
| Search and navigation | Global search, desktop and mobile menus, footer explore links, PDF Tools category, All Tools directory and homepage hero CTA |
| Related tools | Shown from `ocr-pdf`, `pdf-text`, `jpg-to-pdf` and `sign-pdf`; the scanner lists `ocr-pdf`, `organize-pdf` and `jpg-to-pdf` |
| Assistant | `shared/chatbot/retrieval.js` and `shared/chatbot/tools.js` answer scanner questions and link to the scanner; OCR or "scanned PDF text" questions still route to `/ocr-pdf` |
| Guide | `/articles/scan-to-pdf` |

The scanner is registered as `mobileOnly` with formats Camera, JPEG, PNG and WebP. Availability labels derive from the same registry: `Soon` on desktop, `Scan on phone` on a supported phone, and `Camera unavailable` over an insecure context or without `getUserMedia`.

## Phone workflow

1. Open FormFit on a phone over HTTPS and open **Document Scanner**.
2. Tap **Start Scanning**. This is the first and only action that requests camera permission.
3. Frame the page in the full-screen camera view. Use **Manual** capture, or enable **Auto** once the detector reports ready and hold the phone steady. Flashlight and camera switching are offered when the active track supports them.
4. Capture the page. The stream stops immediately and the captured frame opens in **Crop and enhance**.
5. Adjust the four corners, rotate left or right, change brightness or contrast, choose Original colour, Grayscale, Black-and-white or Enhance document, and compare against the real processed preview. Use **Retake**, **Reset changes**, **Cancel**, or **Confirm page**.
6. Use **Add another page** to capture or import more pages (up to 10 pages or 36 MiB of source images per batch). Reorder, edit, retake or delete pages from the list.
7. Open **PDF settings**, choose paper size, orientation, margin, quality and filename, then choose **Create PDF**. A PDF.js preview renders each page and the filename, page count and exact byte size are displayed.
8. Download the PDF (or open it if the browser blocks direct downloads). Unsaved pages are held only in tab memory and are discarded when leaving the scanner.

The interface, hints, errors, settings and privacy note are available in English and Hindi (`src/studio/scanner/*` and `src/studio/Scanner.jsx`).

## Desktop and laptop behavior

`Entry.jsx` evaluates `isPhone()` before loading the mobile scanner. When it is false, only the Coming Soon panel is rendered:

- a local QR code (`qrcode.react`) pointing to the canonical scanner URL (the configured non-local `VITE_SITE_URL`, otherwise `https://form-fit-blue.vercel.app/document-scanner`);
- **Copy scanner link**, using the Clipboard API with a visible fallback instruction if clipboard access fails;
- **Back to PDF Tools**;
- no `getUserMedia` request, no `<video>` or file input, no OpenCV download, no scanner worker and no scanner/PDF chunks.

The decision does not depend on screen width. A desktop or touch laptop remains on the Coming Soon panel at narrow viewports, while a phone keeps the mobile scanner in landscape or when resized. The page is reachable through both `/document-scanner` and `/tools/document-scanner`.

## Device detection

`FormFit_ui/src/studio/scanner/device.js` implements:

- `maxTouchPoints > 0` is required;
- user agents containing `Windows NT`, `CrOS`, `iPad`, `Macintosh` or `X11` are rejected so touch laptops and tablets do not enable the phone scanner;
- `iPhone`/`iPod` user agents are accepted;
- `navigator.userAgentData.mobile === false` is rejected;
- Android is accepted only with `Mobile` in the user agent or `userAgentData.mobile === true`.

Width, orientation and pointer type are not used. Camera support is then checked separately with `isSecureContext` and `navigator.mediaDevices.getUserMedia`.

## Camera lifecycle and full-screen scan UI

`Camera.jsx` renders the live scanner into a body portal with a fixed, full-viewport dialog. The page root is made `inert`, body scrolling is locked, focus moves into the dialog and returns on close, and Escape closes it. Safe-area insets, 44 px minimum controls and responsive stages support portrait and landscape phones.

Camera access:

- `getUserMedia` is called only from the **Start Scanning** / **Add another page** click handler.
- Constraints request no audio, rear camera as `{ ideal: 'environment' }` on start, front camera as `{ exact: 'user' }` when switched, 1920×1440 ideal video, and frame rate ideal 24 / maximum 30.
- Camera switching appears only when more than one video input exists. Flashlight appears only when `track.getCapabilities().torch` is truthy and is toggled with `applyConstraints`.
- A 30-second request timer closes a hung request and shows a timeout message.
- Tracks are stopped and `srcObject` cleared on close, capture, camera switch, tab visibility loss, `pagehide`, component unmount or navigation. A track ending unexpectedly closes the camera with an error.
- A single `capturing` guard prevents duplicate capture before the camera closes.

Loading shows **Starting camera…**. The stage overlays a dashed alignment frame and, when available, a detection polygon. The polygon is green for `detected` and yellow for other hints. Hints are localized: align the document, improve lighting, move closer, hold steady / document detected, or manual detection fallback.

## Live document detection

The detector runs in a classic Web Worker, `/scan-detector.js`, created only while the live camera view is open. The worker calls `importScripts('/engines/opencv-4.12.js')`; the build copies that file from `@techstark/opencv-js` (about 10.87 MB). OpenCV.js is not loaded on the homepage, on the desktop Coming Soon panel, or before a phone starts the live camera. A worker load or runtime failure posts `{ hint: 'manual' }` and the UI stops advertising detector readiness.

Frame sampling and detection:

- Live video is drawn to a small canvas scaled to a 360 px long edge with `willReadFrequently`.
- Once the worker reports ready, a frame is sent every 220 ms when the previous frame has completed and the video has advanced.
- A response longer than 480 ms is discarded and the stability tracker is reset.
- The worker converts the frame to grayscale, applies a 5×5 Gaussian blur, Canny edges (38/105), a 3×3 morphological close, external contours and polygon approximation (2.3% perimeter).
- Candidates must be a convex four-vertex quadrilateral with 5.5%–95% frame area, approximation area within 12% of the contour, no corner within 1.8% of the frame edge, minimum edge length of 22% of the short frame side, and roughly perpendicular adjacent edges (cosine threshold 0.62).
- Results are `{ hint: 'dark' }` for low average brightness, `{ hint: 'align' }` with no valid quadrilateral, `{ hint: 'closer' }` with a quadrilateral smaller than 29% of the frame, or `{ hint: 'detected', points }` with normalized corners.
- All allocated OpenCV `Mat`, `MatVector`, contour and kernel objects are deleted in `finally` blocks; the worker is terminated when the live effect ends.

No detection result is fabricated. The UI only draws points returned by the worker, and if the worker fails, times out (30 s startup or 4 s per frame) or reports failure, it switches to the **Detection unavailable. Capture and crop manually.** hint and keeps manual capture available. Poor lighting produces the dedicated lighting hint.

When a page is captured, a detection result received within the last 650 ms is used as the initial four corners; otherwise a local bright-sheet corner heuristic (`corners()` in `render.js`) proposes corners or falls back to the full frame. Those corners are always visible and editable in the editor.

### Auto capture

**Auto** is disabled until the worker reports ready. The stability tracker in `stability.js` accepts only `detected` results with points. It anchors a corner set, resets on movement greater than 1.8% of the frame, a hint change, or a gap longer than 520 ms, and fires once after at least 7 observations spanning at least 1300 ms. The capture guard and camera closure prevent duplicate captures. Manual mode is the default.

## Capture, editor and rendering

A captured frame is scaled to a max 2048 px long edge, encoded as JPEG at quality 0.96 as the draft source, and clipped to the selected corners by the editor. Imported JPG, PNG and WebP photos follow the same path; unsupported or corrupt files show an actionable error.

`Editor.jsx` provides:

- four draggable corner handles, numbered 1–4, with Arrow-key fine adjustment (0.005 normalized step), clamped to the image;
- a live **Processed preview** canvas rendered from the source with a perspective homography, validating clockwise/spread corners and rejecting degenerate, too-small or over-5,000,000-pixel outputs;
- rotate left / rotate right in quarter turns, **Full page**, **Reset changes**, **Retake**, **Cancel** and **Confirm page**;
- brightness −100 to 100, contrast 10 to 250 (pivot 128), and four modes: Original colour, Grayscale, Black-and-white (threshold 148) and Enhance document (grayscale contrast stretch);
- PNG and JPEG export of the processed page (max 2048 px); Confirm is enabled only when the preview matches the current draft.

Rendering uses Canvas `ImageData` directly: `rectify()` maps output pixels through a projective transform back to source pixels, rotates, applies filters and writes an opaque result. Previews debounce 75 ms and decode at 760 px; thumbnails render at 240 px and encode as JPEG 0.84. Temporary canvases are reset (`width = 1`) after use.

## Multi-page state and limits

Pages live only in React state (`Scanner.jsx`) as source blobs, initial settings and thumbnail blobs. There is no local storage, IndexedDB, server sync or persistent draft.

- Maximum 10 pages and 36 MiB total source image bytes per batch; checks run on import, capture and confirm. Exceeding either shows a clear limit message.
- Page rows show a thumbnail, localized page number, total page count, Earlier/Later reorder controls, Edit and Delete.
- Retake opens the camera and replaces the edited page. Multiple chosen photos are queued and confirmed one at a time.
- Editing, reordering, deleting or changing PDF settings clears the generated PDF preview.
- Cancellation aborts active processing; unmount aborts work and object URLs are revoked when replaced or unmounted.

## PDF and image export

PDF creation uses the existing `pdf-lib` dependency, dynamically imported inside `makePdf()`.

| Setting | Options / behavior |
| --- | --- |
| Paper | A4 (595.28 × 841.89 pt), Letter (612 × 792 pt), Original (corner-derived CSS-pixel size at 0.75 pt/px plus margins) |
| Orientation | Default (keeps paper orientation), Portrait, Landscape |
| Margin | 0–40 mm slider, converted at 72 / 25.4 pt/mm |
| Quality | Standard: 1440 px long edge, JPEG 0.86; High: 2048 px long edge, JPEG 0.96 |
| Filename | Text input up to 80 characters; characters `\\ / : * ? " < > |` and control characters become `-`; a trailing `.pdf` is removed; empty falls back to `FormFit-scan`; `.pdf` is appended |

Each page is rendered to its processed canvas, encoded as JPEG, embedded, scaled to fit inside the margins and centered on a new PDF page. The saved document is checked to be non-empty and to have exactly the selected page count before becoming a Blob.

The preview is loaded only after PDF generation through the existing `pdfPreview` helper (PDF.js, dynamically imported). It validates the page count, renders the initially selected page to a canvas, provides Previous/Next navigation, and shows the sanitized filename, page count and exact `blob.size`. Download uses a local object URL with the generated filename; an Open PDF link is also offered. If a download does not start, the UI advises opening the PDF and using Share → Save to Files. If preview fails, the PDF can still be opened or downloaded.

Individual page PNG/JPEG downloads use the same editor rendering and display actual byte size via the existing `Result` component.

## Error handling

| Situation | Message / behavior |
| --- | --- |
| Permission denied or security error | Camera permission was denied. Allow camera access in site settings and try again. |
| No matching camera / constraint failure | No matching camera. Try another camera or choose a photo. |
| Camera in use or aborted | Camera busy. Close other camera apps and try again. |
| Other camera startup failure | Camera could not start. Reopen in your phone browser or choose a photo. |
| 30 s permission/start timeout | Camera request timed out. Check permissions. |
| Browser lacks live video | This browser cannot use live video. Try Chrome or Safari, or choose a photo below. |
| Insecure context | Open FormFit over HTTPS to use the camera. |
| Detector failure / timeout | Detection unavailable. Capture and crop manually. |
| Poor lighting | Improve lighting. |
| Detector frame invalid or too small | Position your document inside the frame / Move closer to the document. |
| Low memory or unreadable page | Cannot process this page. Choose a smaller JPG, PNG or WebP, or close other tabs and retry. |
| Capture failure | Could not capture. Close other tabs and retry. |
| Page count / size limit | Scan up to 10 pages or 36 MiB. Save this batch before starting another. |
| Invalid crop corners / too large crop | Keep each corner in clockwise order and spread them apart. / Select a smaller crop. |
| PDF creation failure | PDF creation failed. Try Standard quality or fewer pages. |
| PDF preview failure | Preview unavailable. Open the PDF to check it before sharing. |
| Download not starting | Guidance to open the PDF and use Share → Save to Files. |
| Flashlight failure | Flashlight unavailable. Use ambient light. |
| Clipboard copy blocked (desktop) | Copy the address under the code manually. |
| Corrupt/unsupported imported image | Page read error with retake guidance or file-type guidance. |

## Privacy and resource cleanup

- Scanner processing is local in the browser. There is no upload endpoint, server storage, AI upload or scanner-related network POST; the end-to-end browser test asserts zero POST requests during the mocked mobile flow.
- No scanner state is written to persistent browser storage. Pages are discarded on navigation or unmount.
- Camera tracks stop on capture, close, switch, visibility change, pagehide, unmount/navigation and track end. The camera worker is terminated and the OpenCV runtime stays inside that worker.
- Object URLs created from blobs are revoked through `useUrl` cleanup and immediate revocation after decode. Canvas buffers are released by setting dimensions to 1. Local downloads and clipboard contents remain under the user's control.
- The desktop QR code is generated locally. The site's Privacy Policy (English and Hindi) explains camera permission on **Start Scanning**, in-memory local processing, track stopping, discarding unsaved pages and no upload or persistence.

## Performance and loading

- `/document-scanner` is a lazy route. `Entry.jsx` lazy-loads the mobile `Scanner` only when `isPhone()` is true.
- The scanner chunk is small and separate from the entry bundle (`Scanner-*.js` 32.03 kB / 12.21 kB gzip plus `Scanner-*.css` 3.48 kB / 1.24 kB gzip in the recorded production build). `Entry-*.js` is 4.73 kB / 2.30 kB gzip.
- `pdf-lib` (365.12 kB / 107.61 kB gzip) and `pdfPreview` (3.58 kB / 1.92 kB gzip) load on demand only for PDF preview/export; PDF.js worker is only requested when preview loads.
- `/engines/opencv-4.12.js` (10.87 MB) loads in the worker only after a phone starts the live camera. It is a public runtime asset, not part of the entry bundle and not precached by the service worker.
- Detection frames are capped near 360 px and sent at most every 220 ms with slow responses discarded; captures/imports/renders are bounded (2048 px source, 5 MP rectified output), pages are capped at 10 / 36 MiB, and PDF quality bounds render resolution.
- Perspective correction and image filters still run on the main thread for each bounded page; no long-task or low-memory phone benchmark has been measured.

## Verification status

Run from `FormFit_ui` after a production build (`npm run build`):

```powershell
npm run test:scanner
```

This runs:

- `tests/scanner.node.mjs` — device detection user agents/touch combinations, registry/category/search/related/alias integration, auto-capture stability tracker;
- `e2e/detector.mjs` — real OpenCV.js worker hints on synthetic frames: dark, empty, circle, small, clipped, flat paper, and tilted paper (repeated), including corner coordinate tolerance;
- `e2e/scanner.mjs` — mocked Chromium desktop flow (QR, clipboard, `/tools/document-scanner` alias, six widths, light/English then dark/Hindi, zero camera calls, no file input/video/Start button, no OpenCV/scanner/pdf heavy requests) and mocked Chromium Pixel 5 flow (corrupt import, denied permission, manual/torch/switch constraints, landscape fit, corner/rotate/reset/brightness/enhance edits, multi-page add/reorder/retake/delete, auto disabled until ready, moving scene ignored, stable auto capture, two-page Letter landscape PDF 12,678 bytes with 792×612 pages downloaded as `My Scan.pdf`, actual preview canvas and byte display, PDF cleared on deletion, stream stop counts and navigation cleanup, zero POSTs);
- `e2e/scanner.mjs` WebKit iPhone 13 — corrupt input and denied-permission checks. Playwright WebKit on Windows has no `HTMLCanvasElement.captureStream`, so the full mocked live-stream auto/PDF flow is skipped there by the test;
- `e2e/edits.mjs` — cropped, rotated Black-and-white trapezoid page PNG at 329×531, two-page Letter PDF with margin/reorder/delete, plus existing custom background/JPEG regression.

Additional local verification recorded in [TEST_REPORT.md](TEST_REPORT.md):

- `npm test`: 120 passed across 6 Vitest files, including a new Foundation test checking the homepage hero link, global search, PDF navigation menu and footer link for the scanner.
- `npm run test:chat`: 82 of 82 supported scanner/OCR/other benchmark answers routed and grounded; 10 of 10 unrelated questions refused. Scanner routing covers "scan to PDF", "scan a document with my phone", "phone camera" and Hindi while excluding OCR / scanned-PDF text intents.
- `npm run test:matrix`: scanner route included in 31-route English/light + dark/Hindi width sweep with no horizontal overflow, and zero axe violations for selected WCAG tags on `/document-scanner`.
- `npm run test:engine` and `npm run test:media` passed; `node tests/cards.node.mjs` passed.

### Not verified

Physical phone and tablet testing has **not** been performed. There is no evidence yet from a real device camera, real permission prompts, real torch/camera switching, real lighting/glare/shadows, folded or curled pages, varied real-world document boundaries, real browser downloads on Android/iOS, sustained multi-page/low-memory phone use, installed-PWA camera behavior, or operating-system installation. The Playwright checks use mocked `getUserMedia` canvas streams and synthetic frames; WebKit coverage on this host is limited to corrupt input and denied-permission checks.

Known scope limits: desktop live scanning remains Coming Soon by design; there is no cloud sync, OCR inside the scanner (use OCR PDF separately), explicit shadow-removal or paper-white filter, or persistent draft storage.
