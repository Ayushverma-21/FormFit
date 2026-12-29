# Production performance

Measured from the current Vite 6.4.6 production build output in this workspace. Units are decimal kilobytes. Entry assets include the main HTML-referenced script and stylesheet, excluding images, HTML, fonts and lazy route chunks. This is not a Lighthouse score.

| Asset | Baseline | Updated | Gzip baseline | Gzip updated |
|---|---:|---:|---:|---:|
| Main JavaScript | 776.40 | 802.63 | 238.01 | 246.86 |
| Main CSS | 66.75 | 67.86 | 13.13 | 13.43 |

The measured increase from baseline is 8.85 kB gzipped JavaScript and 0.30 kB gzipped CSS. Additional registry entries, translations, the homepage scanner CTA and five bilingual guides share the entry bundle. Scanner CSS is emitted as a separate lazy chunk (`Scanner-*.css`, 3.48 kB / 1.24 kB gzip) rather than inside the main stylesheet. Vite still reports a chunk-size warning. The main entry exceeds 500 kB and remains a candidate for splitting static editorial content.

Lazy loading and request boundaries:

- `/document-scanner` loads `Entry-*.js` (4.73 kB / 2.30 kB gzip) with the route. The mobile `Scanner-*.js` chunk (32.03 kB / 12.21 kB gzip plus 3.48 kB CSS before compression) is imported only when `isPhone()` is true.
- The desktop Coming Soon panel uses the local QR code and never requests the Scanner chunk, `/scan-detector.js`, `/engines/opencv-4.12.js`, `pdf-lib`, the PDF.js worker or `pdfPreview`. A Playwright desktop check with touch enabled confirmed zero `getUserMedia` calls and no matching heavy requests across 320–1920 px widths; see DOCUMENT_SCANNER.md.
- On phones, `/engines/opencv-4.12.js` (10.87 MB) is requested inside the camera worker only after the live camera starts. The build copies it from the installed `@techstark/opencv-js` package. The service worker precache contains the root shell and entry assets, and its runtime cache only accepts `/assets/*` JavaScript/CSS/font/image requests; `/engines/opencv-4.12.js` and model files are not cached by it, though normal browser HTTP caching may apply.
- Detection draws frames to a 360 px long-edge canvas and sends at most one frame every 220 ms after the worker is ready, discarding responses slower than 480 ms. Captures/imports are bounded at 2,048 px, rectified outputs at 5 MP, pages at 10 / 36 MiB, and PDF renders at 1,440 px (Standard) or 2,048 px (High).
- PDF creation dynamically imports `pdf-lib` (`pdf-*.js`, 365.12 kB / 107.61 kB gzip). `pdfPreview` (`pdfPreview-*.js`, 3.58 kB / 1.92 kB gzip) and the PDF.js worker load only after PDF generation for preview. TensorFlow.js, Tesseract.js, GIF encoding and background workers are also dynamically imported. On first AI portrait use, MODNet requires approximately 6.63 MB and ONNX WASM about 11.21 MB before transport compression.

The scanner's OpenCV detection and resource deletion run in its worker, but perspective correction and image filters still run on the main thread for each bounded page. GIF quantization can also occupy the main thread. Measure long tasks, heap peaks, thermal impact and slower devices before raising limits or claiming low-memory phone support. The browser output runs provide functionality checks rather than controlled latency benchmarks.
