# FormFit architecture

## Toolkit expansion

The public registry in FormFit_ui/src/features/foundation/catalog.js merges the existing entries and src/studio/tools.js. Each addition has one bilingual record and an engine key. The registry derives stable routes, search terms, availability, related entries, formats and metadata. FoundationRoutes maps active engine keys to lazy React pages. The same registry feeds categories, cards, footer, title generation and scripts/buildKnowledgeBase.js. Run npm run knowledge after catalog edits.

Studio.jsx coordinates cancellation and reset with an AbortController. Blob preview URLs have component lifetimes. Pixels and portrait extraction transfer pixel buffers to workers. Tesseract runs OCR in its own worker. PDF.js reads embedded text or renders bounded pages to Canvas. pdf-lib creates PDFs and places a visual signature. Full Office conversion and password editing require capabilities beyond these libraries.

Document Scanner is a lazy mobile route; desktops and laptops render a Coming Soon QR panel without requesting camera permission or loading scanner code. On supported phones, Start Scanning requests the rear camera, shows a full-screen live preview and stops tracks on capture, close, switch, tab visibility loss, pagehide or unmount. Live detection runs in `/scan-detector.js`, a classic worker that lazily imports `/engines/opencv-4.12.js` and returns four-corner quadrilaterals or guidance hints; load, runtime or timeout failures fall back to manual capture. Auto capture requires a stable tracked quadrilateral over consecutive frames and a guard prevents duplicate captures. The editor applies a Canvas perspective homography and bounded filters, and multi-page state stays in memory (10 pages / 36 MiB). `pdf-lib` and `pdfPreview` load on demand for PDF creation, preview and download; page images and PDFs are never uploaded. See DOCUMENT_SCANNER.md for controls, limits, resource cleanup and test coverage.

A Vite post-build step emits a service worker using the actual hashed asset paths. Its navigation fallback loads the root shell. Engine assets are served by the same origin and loaded when needed. See PWA_SETUP.md for cache policy and VIDEO_TOOLS.md for codec requirements.


FormFit prerenders React routes at build time. Image, PDF and exam tools continue to process files in the browser. There is no database, user account or background mail worker.

## Contact workflow

1. `FormFit_ui/src/features/foundation/ConnectSection.jsx` renders the existing form on the homepage and Contact page. The English and Hindi strings live in `content/contactContent.js`. Form entries remain in the controls. No message data is saved to browser storage.
2. The component and function share `shared/contact.js` validation. The browser sends JSON to the same origin at `POST /api/contact` with name, email, optional subject, message and an empty website trap. The request start header stabilizes retries. The browser blocks concurrent submissions and times out after 20 seconds.
3. Vercel Firewall provides the deployment-level limit once published. The Node handler in `api/contact.js` checks method, origin, media type, IP limits, 24 KiB size, allowed fields, trap and field values. Each warm instance stores only temporary IP counters. The application does not log request content.
4. `server/contactEmail.js` renders escaped HTML and plain text. The server supplies the recipient, verified From mailbox, source and reference. Only Reply-To uses the visitor's email. A keyed digest of the source, normalized submission and UTC minute provides the reference and Resend idempotency key.
5. Only a Resend success with a provider ID yields HTTP 202 and clears the form. Errors preserve user input. The response exposes a status code and, where appropriate, field names or a reference. No attachments, uploaded documents or automatic replies are included.

## Responses

| HTTP | Meaning |
| --- | --- |
| 202 | Accepted by Resend |
| 400, 403, 405, 413, 415 | Invalid payload, origin, method, size or media type |
| 422 | Field validation failed |
| 429 | Rate limit |
| 502 | Provider failure or unconfirmed response |
| 503 | Incomplete or rejected mail configuration |

See [email operations](EMAIL_SERVICE.md) for DNS, deployment and troubleshooting.

## FormFit Assistant

The launcher lives inside BrowserRouter and outside the route transition so navigation keeps one conversation. The panel, local search and public index load at first open. A native dialog provides focus management. The assistant reads the normalized public route and language. It receives no file objects, form values, query strings or URL fragments.

The browser answers common requests directly. More involved tool questions can use the same-origin Node handler in `api/chat.js`. Client and function share retrieval under `shared/chatbot`. The function rebuilds evidence from the public index and never accepts a client-provided model, prompt, source list or target URL. Only the server-side adapter imports the Google SDK. Public generation has a hard zero allowance.

Responses use plain React text and separate links validated against public routes and the official exam source list. The chat has no action or email tools. A visitor may copy an answer and open Contact manually. See [service controls](CHATBOT_SERVICE.md).
