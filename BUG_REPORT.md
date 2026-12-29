# Findings and regression notes

| Observation | Action | Evidence and limits |
|---|---|---|
| Live FormFit canonical pointed to localhost. | Shared the production origin fallback across client, SSR and sitemap generation. Explicit HTTPS origins still take precedence. | 144 canonical URLs and 132 indexed paths checked on the simulated production build. Deployment pending. |
| White Background had a basic method and a conditional model path. Background Remover was unavailable without assets. | Kept plain-edge editing separate, added local MODNet, shared brush and custom fills. | Synthetic portrait PNG exported. A missing worker argument found on the first run was fixed. |
| Standalone manifest only contained an SVG and no active shell worker. | Added raster icons, native installation flow, offline fallback and update notice. | Three offline home checks and one Chromium update reload passed. |
| EXIF reader existed without a public stripping workflow. | Reused the parser and re-encoded pixels as PNG. | PNG downloaded. Full metadata sanitization across proprietary tags remains unverified. |
| Assistant ranked visual PDF signing as signature resizing and refused video questions. | Resolve catalog titles and guide requests before generic intent rules. Added video intent routing and refreshed FAQs. | Registry test and local question benchmark passed. |
| New guide referenced an out-of-scope language flag during prerender. | Used the existing translation function. | Production prerender completed. |
| Initial neural enlargement stalled beyond 60 seconds on CPU. | Switched to local WASM and tiled inference. | 420 × 170 became 840 × 340. |
| Hindi recognition returned भारत सरकार 23 for भारत सरकार 123. | Keep the editable preview and confidence warning. | Accuracy limitation remains. |
| Desktop WebKit dropdown failed once in the keyboard-to-click discovery sweep. | Repeated the full discovery sweep with matching Playwright WebKit binaries. | Rerun passed. Cause of the initial timeout remains unconfirmed. |
| Assistant routed scanner/phone-camera requests to JPG-to-PDF and did not separate OCR/scanned-PDF text requests from plain scanner requests. | Added Document Scanner phrase, Hinglish and Hindi rules with OCR precedence; kept JPG-to-PDF for plain conversion; added benchmark cases. | `npm run test:chat` passed: 82 of 82 supported answers correct and grounded, 10 of 10 unrelated questions refused. |
| Document Scanner had no homepage entry point. | Added a homepage hero CTA linking to `/document-scanner` without changing the existing card pagination and added Foundation coverage. | `npm test` passed 120 tests across six files. |

Existing PDF exports passed the tested fixtures. No evidence supported replacing their engines. A clean test case cannot establish fidelity on all Office documents or PDFs.
