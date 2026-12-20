# FormFit public tool audit

The release uses FoundationRoutes and the registry in FormFit_ui/src/features/foundation/catalog.js. Of 55 available entries, 54 completed the automated workflow twice. HEIC rejected an invalid file but lacks a positive decode test. The other 14 entries are Coming Soon. Legacy implementations and admin-only features were left disabled.

## Reading the results

Working means the tested React workflow passed with synthetic files. Each passing route mounted through React Router, accepted a file input change, processed it, returned the listed results, reset, then repeated with a drop event on the same mount. The harness captured Blob downloads through the anchor handler before URL revocation. The color picker and page counter return values directly. All 55 routes showed an error for an invalid input. Tests used empty images, encrypted PDFs, a damaged DOCX or a JPEG labeled HEIC as appropriate.

React Testing Library, jsdom and native canvas ran the real processing code. Browser dialogs, actual OS downloads, visual quality on devices, every setting combination, progress timing and cancellation on every route remain unverified. Results below describe the checked workflow. Partially working indicates a limited subset of the requested conversion. Requires improvement indicates an outstanding verification gap. Not implemented refers to the public release only.

## Defects and retests

- Raw JPEG embedding ignored EXIF orientation. Metadata-bearing JPEGs now use the oriented decoder output. Other JPEGs retain the compressed source bytes. PyMuPDF rendered a 120 × 80 EXIF 6 source upright at 80 × 120 and matched four colored regions against Pillow. Transparent PNG output was checked on a white page.
- Adding an image previously replaced the selection. Tests appended, reordered and removed images, inspected thumbnails, switched PDF preview pages and verified their content order. Single Unicode JPEG, duplicate images, mixed sources, original sizing, A4, A5, Letter, auto, portrait, landscape, 36 pt margins and 75% scale were exercised. Original means one point per pixel plus margins. The aliases /images-to-pdf and /multiple-images-to-pdf use /jpg-to-pdf.
- Added matching image type checks and consistent PDF header, extension and declared-type checks. Verified malformed, unsupported, empty, mislabeled, oversized, encrypted and 201-page cases. Saved PDF page counts and dimensions are rechecked. PDF raster exports use verified JPEG and PNG encoding.
- Fixed the missing PDF ZIP import, download repetition and stale results. Exercised cancel, a route change during merge and an immediate double download. Merge, split and rendering can stop between pages or files. An in-flight codec call can finish before cancellation takes effect.
- Fitted the full PDF watermark on small portrait and landscape pages. The original output clipped CONFIDENTIAL. Reject image-only PDF to Word conversions with OCR guidance. Reject empty studio inputs and prevent color sampling before decode.
- Removed the default 10 KB signature minimum. The synthetic 140 × 60 signature produced 2,459 bytes with the 20 KB maximum. User-entered minima still apply. Exact KB checks use a conservative ceiling of 1,000 bytes per KB and a minimum of 1,024 bytes per KB. The existing size shortcuts use 1,024 bytes per KB. These are limits, not padding targets.

## Output checks

PyMuPDF reopened and rendered 22 PDFs including six extra layout and alias cases. Checks covered unrepaired structure, page count, geometry, orientation, placement, nonblank renders, expected text and ordering where applicable. Pillow decoded 51 downloaded raster files. Python verified 10 ZIP files against the individual downloads byte for byte. JSZip checked DOCX XML for the fixture text. SVG export had a markup check. A4, A5 and 4 × 6 sheet calculations were also exercised by the media suite.

### White Background follow-up

The old transparency-only result was insufficient. The new regression starts from an opaque 320 × 400 JPEG. The React download matched its preview byte for byte. Pillow verified exact white and selected background strips and foreground samples on nine exports, including the UI result. A separate two-page PDF prepared from the processed PNG and JPEG passed PyMuPDF inspection. See [BUG_REPORT.md](BUG_REPORT.md), [TEST_CASES.md](TEST_CASES.md) and [TEST_REPORT.md](TEST_REPORT.md). The optional local MODNet model is absent from this build. Real indoor and outdoor photographs and native browsers remain open.

The table shows sample output dimensions in pixels and file lengths in bytes. File names may be repeated across independent tests.

| Tool | Route | Status | Observed result |
| --- | --- | --- | --- |
| Photo Resizer | /photo-resizer | Working | JPG 32x20 948 B |
| Signature Resizer | /signature-resizer | Working | JPG 140x60 2459 B |
| Image Compressor | /image-compressor | Working | JPG 32x20 948 B |
| Compress Image to Exact KB | /compress-image-to-kb | Working | JPG 32x20 967 B |
| Bulk Image Compressor | /bulk-image-compressor | Working | JPG 32x20 933 B, JPG 32x20 933 B, ZIP 2080 B |
| Bulk Image Resizer | /bulk-image-resizer | Working | PNG 16x10 458 B, PNG 16x10 458 B, ZIP 1166 B |
| Image Enlarger | /image-enlarger | Working | PNG 64x40 2850 B |
| Image Color Picker | /color-picker | Working | Sample and contrast ratio |
| Collage Maker | /collage-maker | Working | PNG 1316x664 137403 B |
| Meme Generator | /meme-generator | Working | PNG 32x20 1239 B |
| SVG Converter | /svg-converter | Working | PNG 60x40 165 B |
| PNG to SVG | /png-to-svg | Working | SVG 140 B |
| White Background | /white-background | Partially working | Opaque JPEG to 320 × 400 PNG (14,326 bytes), six fills and manual repair verified. Automatic complex portrait inference pending. |
| Passport Photo Maker | /passport-photo-maker | Working | JPG 413x531 31492 B, JPG 2480x3508 268921 B, PDF 269915 B |
| Passport Photo Print Sheet | /passport-photo-print-sheet | Working | JPG 413x531 31492 B, JPG 2480x3508 268921 B, PDF 269915 B |
| Image Cropper | /image-cropper | Working | JPG 32x20 967 B |
| Social Media Image Resizer | /social-media-image-resizer | Working | JPG 1080x1080 35788 B, JPG 1080x1350 42817 B, JPG 1280x720 29470 B, ZIP 108509 B |
| Rotate and Flip Image | /rotate-and-flip-image | Working | JPG 32x20 967 B |
| Image Rotator | /image-rotator | Working | JPG 32x20 967 B |
| Image Flipper | /image-flipper | Working | JPG 32x20 967 B |
| Photo Adjuster | /photo-adjuster | Working | JPG 32x20 956 B |
| Image Watermark Tool | /image-watermark | Working | JPG 32x20 1043 B, ZIP 1183 B |
| Universal Image Converter | /universal-image-converter | Working | JPG 32x20 948 B, ZIP 1064 B |
| HEIC Converter | /heic-converter | Requires improvement | Invalid HEIC rejected. Valid HEIC fixture unavailable. |
| JPG to PNG | /jpg-to-png | Working | PNG 32x20 1142 B |
| PNG to JPG | /png-to-jpg | Working | JPG 400x400 22603 B |
| WebP to JPG | /webp-to-jpg | Working | JPG 320x180 7997 B |
| JPG to WebP | /jpg-to-webp | Working | WEBP 32x20 760 B |
| PNG to WebP | /png-to-webp | Working | WEBP 400x400 18336 B |
| Exam Photo and Signature Maker | /exam-photo-signature | Working | JPG 500x500 28516 B, JPG 500x200 10704 B, ZIP 39462 B |
| PDF Compressor | /pdf-compressor | Working | PDF 1089 B |
| JPG to PDF | /jpg-to-pdf | Working | PDF 17753 B |
| Merge PDF | /merge-pdf | Working | PDF 1297 B |
| Split PDF | /split-pdf | Working | PDF 796 B, PDF 796 B, PDF 796 B, ZIP 2752 B |
| Organize PDF | /organize-pdf | Working | PDF 1125 B |
| Remove PDF Pages | /remove-pdf-pages | Working | PDF 961 B |
| Rotate PDF | /rotate-pdf | Working | PDF 1129 B |
| PDF to JPG | /pdf-to-jpg | Working | JPG 240x360 2978 B, JPG 360x240 2986 B, JPG 240x360 3000 B, ZIP 9310 B |
| PDF to PNG | /pdf-to-png | Working | PNG 240x360 4164 B, PNG 360x240 4150 B, PNG 240x360 4360 B, ZIP 13020 B |
| PNG to PDF | /png-to-pdf | Working | PDF 57537 B |
| PDF to GIF | /pdf-to-gif | Working | GIF 240x360 2391 B, GIF 360x240 2409 B, GIF 240x360 2399 B, ZIP 7545 B |
| Add Page Numbers | /add-page-numbers | Working | PDF 1969 B |
| PDF Watermark | /pdf-watermark | Working | PDF 2151 B |
| PDF Page Counter | /pdf-page-counter | Working | 3 pages |
| Extract PDF Pages | /extract-pdf-pages | Working | PDF 966 B |
| Background Remover | /background-remover | Not implemented | Coming Soon |
| AI Image Enhancer | /ai-image-enhancer | Not implemented | Coming Soon |
| AI Image Upscaler | /ai-upscaler | Not implemented | Coming Soon |
| Generative Fill | /generative-fill | Not implemented | Coming Soon |
| AI Image Editor | /ai-image-editor | Not implemented | Coming Soon |
| AI Image Generator | /ai-image-generator | Not implemented | Coming Soon |
| JPG, PNG, WebP to HEIC | /to-heic | Not implemented | Coming Soon |
| Word to PDF | /word-to-pdf | Partially working | PDF 895 B |
| PDF to Word | /pdf-to-word | Partially working | DOCX 2996 B |
| Excel to PDF | /excel-to-pdf | Not implemented | Coming Soon |
| PowerPoint to PDF | /powerpoint-to-pdf | Not implemented | Coming Soon |
| OCR PDF | /ocr-pdf | Not implemented | Coming Soon |
| Repair PDF | /repair-pdf | Not implemented | Coming Soon |
| Protect PDF | /protect-pdf | Not implemented | Coming Soon |
| Unlock PDF | /unlock-pdf | Not implemented | Coming Soon |
| Sign PDF | /sign-pdf | Not implemented | Coming Soon |
| Compress image to 10 KB | /resize-image-to-10kb | Working | JPG 32x20 948 B |
| Compress image to 20 KB | /resize-image-to-20kb | Working | JPG 32x20 948 B |
| Compress image to 30 KB | /resize-image-to-30kb | Working | JPG 32x20 948 B |
| Compress image to 50 KB | /resize-image-to-50kb | Working | JPG 32x20 948 B |
| Compress image to 100 KB | /resize-image-to-100kb | Working | JPG 32x20 948 B |
| Compress image to 200 KB | /resize-image-to-200kb | Working | JPG 32x20 948 B |
| Compress image to 500 KB | /resize-image-to-500kb | Working | JPG 32x20 948 B |
| Compress image to 1 MB | /resize-image-to-1mb | Working | JPG 32x20 948 B |

## Scope and remaining work

- Word conversion is text-oriented. Layout fidelity, embedded pictures, scans and all scripts are outside the verified subset. PDF optimization rewrites structure without guaranteed savings. PNG to SVG is pixel art up to 256 pixels per side.
- Exam preparation uses manual values. No named official exam preset was published on these routes. No official specification or acceptance claim was inferred. Physical print accuracy needs a calibrated printer.
- The public API serves health and compliance. Processing stays in browser code. Proxy health and compliance returned 200, anonymous management returned 401 and the localhost CORS preflight returned 200. No backend upload route was needed. The production build emitted a local PDF.js worker and standard fonts. Node used the worker module and local font files. Browser worker startup, HEIC decoding and WASM remain pending.
- Chromium launch returned spawn EPERM. Playwright Firefox and WebKit were missing. Chrome, Edge, mobile selection, real browser memory behavior and network traces remain open. Docker Compose configuration validated but the daemon was unavailable. The live PostgreSQL migration test was skipped. The reference URL https://imagecompressia.vercel.app/image-tools was unreachable. Expected behavior came from the request and local source.
- Reproduction commands and infrastructure details are in README.md and TASKS.md. Generated artifacts stay under FormFit_ui/test-results.
