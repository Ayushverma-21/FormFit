# Tool inventory and verification

The active registry has 55 available entries including eight size shortcuts. The migration retains their client implementations. No file-processing service was replaced. The separate exam directory provides official links. Unpublished AI, OCR, HEIC encoding and advanced Office routes retain their existing coming-soon status.

The table summarizes the last picker and drop run with synthetic files. For multiple outputs the count includes ZIP downloads. Pillow, PyMuPDF, ZIP CRC checks and format-specific assertions supplement UI checks. HEIC requires a real worker and has separate browser evidence in TEST_REPORT.md.

|Route|Evidence|
|---|---|
|/photo-resizer|1 file(s), reset and invalid input|
|/signature-resizer|1 file(s), reset and invalid input|
|/image-compressor|1 file(s), reset and invalid input|
|/compress-image-to-kb|1 file(s), reset and invalid input|
|/bulk-image-compressor|3 file(s), reset and invalid input|
|/bulk-image-resizer|3 file(s), reset and invalid input|
|/image-enlarger|1 file(s), reset and invalid input|
|/color-picker|On-screen result, reset and invalid input|
|/collage-maker|1 file(s), reset and invalid input|
|/meme-generator|1 file(s), reset and invalid input|
|/svg-converter|1 file(s), reset and invalid input|
|/png-to-svg|1 file(s), reset and invalid input|
|/white-background|1 file(s), reset and invalid input|
|/passport-photo-maker|3 file(s), reset and invalid input|
|/passport-photo-print-sheet|3 file(s), reset and invalid input|
|/image-cropper|1 file(s), reset and invalid input|
|/social-media-image-resizer|4 file(s), reset and invalid input|
|/rotate-and-flip-image|1 file(s), reset and invalid input|
|/image-rotator|1 file(s), reset and invalid input|
|/image-flipper|1 file(s), reset and invalid input|
|/photo-adjuster|1 file(s), reset and invalid input|
|/image-watermark|2 file(s), reset and invalid input|
|/universal-image-converter|2 file(s), reset and invalid input|
|/heic-converter|Browser-only valid decode, invalid input checked in Node|
|/jpg-to-png|1 file(s), reset and invalid input|
|/png-to-jpg|1 file(s), reset and invalid input|
|/webp-to-jpg|1 file(s), reset and invalid input|
|/jpg-to-webp|1 file(s), reset and invalid input|
|/png-to-webp|1 file(s), reset and invalid input|
|/exam-photo-signature|3 file(s), reset and invalid input|
|/pdf-compressor|1 file(s), reset and invalid input|
|/jpg-to-pdf|1 file(s), reset and invalid input|
|/merge-pdf|1 file(s), reset and invalid input|
|/split-pdf|4 file(s), reset and invalid input|
|/organize-pdf|1 file(s), reset and invalid input|
|/remove-pdf-pages|1 file(s), reset and invalid input|
|/rotate-pdf|1 file(s), reset and invalid input|
|/pdf-to-jpg|4 file(s), reset and invalid input|
|/pdf-to-png|4 file(s), reset and invalid input|
|/png-to-pdf|1 file(s), reset and invalid input|
|/pdf-to-gif|4 file(s), reset and invalid input|
|/add-page-numbers|1 file(s), reset and invalid input|
|/pdf-watermark|1 file(s), reset and invalid input|
|/pdf-page-counter|On-screen result, reset and invalid input|
|/extract-pdf-pages|1 file(s), reset and invalid input|
|/word-to-pdf|1 file(s), reset and invalid input|
|/pdf-to-word|1 file(s), reset and invalid input|
|/resize-image-to-10kb|1 file(s), reset and invalid input|
|/resize-image-to-20kb|1 file(s), reset and invalid input|
|/resize-image-to-30kb|1 file(s), reset and invalid input|
|/resize-image-to-50kb|1 file(s), reset and invalid input|
|/resize-image-to-100kb|1 file(s), reset and invalid input|
|/resize-image-to-200kb|1 file(s), reset and invalid input|
|/resize-image-to-500kb|1 file(s), reset and invalid input|
|/resize-image-to-1mb|1 file(s), reset and invalid input|

## Limits

- Exact KB targets are bounded by encoder capability. Inspect the byte result. The 50 KB upper-bound fixture produced 967 bytes. This does not establish exact equality with 50 KB.
- PDF optimization rewrites object streams without rasterizing or downsampling scans. The mixed three-page fixture went from 1,507 to 1,089 bytes. Some PDFs will grow. Keep originals, especially for signatures, bookmarks and interactive forms. Encrypted or damaged inputs can be rejected.
- White Background handles simple connected backgrounds and transparent input, with manual erase and restore. The optional portrait model is absent from the default build. Use the brush for complex backgrounds. PDF to Word and Word to PDF support a subset of layout and text. OCR is unavailable.
- Image format support depends on browser codecs. HEIC variants and very large batches can exceed device capabilities. The timer and size limits do not establish mobile memory safety for every document.

## Distribution review

The lockfile records MIT for pdf-lib, React, Redux, i18next and the cropper, Apache-2.0 for PDF.js, ISC for Lucide, OFL-1.1 for Material Symbols, and a choice of MIT or GPL for JSZip. Use the MIT option for JSZip. These licenses allow commercial use subject to their terms. The production build collects installed runtime package notices in third-party-notices.txt. Keep font notices. Canvas and Workers are browser APIs. No additional jsPDF dependency is needed.

GSAP is governed by its [Standard License](https://gsap.com/standard-license/). Review its restrictions on competing products if the product changes. The heic2any wrapper is MIT but includes libheif/libde265. [Upstream licensing discussion](https://github.com/alexcorvi/heic2any/issues/59) identifies separate LGPL obligations. Confirm corresponding source, relinking, notices and codec patent requirements before commercial release. Package metadata alone does not clear that bundle.

The optional [MODNet upstream](https://github.com/ZHKKKe/MODNet/blob/master/README.md) and [Xenova conversion](https://huggingface.co/Xenova/modnet) identify Apache-2.0. [ONNX Runtime](https://github.com/microsoft/onnxruntime/blob/main/LICENSE) uses MIT with third-party notices. scripts/portraitAssets.mjs pins runtime 1.22.0 and checks the model digest. Stage onnxruntime-web@1.22.0 under node_modules/.portrait-deps, run node scripts/portraitAssets.mjs and rebuild only after validating asset provenance, notices and browser inference. No model download occurs on the homepage.
