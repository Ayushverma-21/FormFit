# FormFit route audit

Local production release candidate. The 90 entries count file-size shortcuts individually. The 55 previously active routes and 25 additions or activations produced 78 download workflows and two on-screen results. Coming soon entries have no processing interface.

A fully tested classification below applies to the named synthetic workflow. It does not imply device coverage, parity, visual quality, official acceptance or correctness on every input. A partial classification identifies a working path with coverage or scope limitations. Bytes reflect individual samples and may differ across runs.

|Route|Status|Method|Observed output|Remaining limits|
|---|---|---|---|---|
|/photo-resizer|Fully implemented and tested|Browser local|image/jpeg 948 B 32×20|Picker, drop, reset and invalid fixture exercised|
|/signature-resizer|Fully implemented and tested|Browser local|image/jpeg 2459 B 140×60|Picker, drop, reset and invalid fixture exercised|
|/image-compressor|Partially implemented|Browser local|image/jpeg 948 B 32×20|No guaranteed reduction|
|/compress-image-to-kb|Fully implemented and tested|Browser local|image/jpeg 967 B 32×20|Picker, drop, reset and invalid fixture exercised|
|/bulk-image-compressor|Partially implemented|Browser local|image/jpeg 933 B 32×20, image/jpeg 933 B 32×20, application/zip 2080 B|No guaranteed reduction|
|/bulk-image-resizer|Fully implemented and tested|Browser local|image/png 458 B 16×10, image/png 458 B 16×10, application/zip 1166 B|Picker, drop, reset and invalid fixture exercised|
|/image-enlarger|Fully implemented and tested|Browser local|image/png 2850 B 64×40|Picker, drop, reset and invalid fixture exercised|
|/color-picker|Fully implemented and tested|Browser local|Contrast readout|Picker, drop, reset and invalid fixture exercised|
|/collage-maker|Fully implemented and tested|Browser local|image/png 137403 B 1316×664|Picker, drop, reset and invalid fixture exercised|
|/meme-generator|Fully implemented and tested|Browser local|image/png 1239 B 32×20|Picker, drop, reset and invalid fixture exercised|
|/svg-converter|Fully implemented and tested|Browser local|image/png 165 B 60×40|Picker, drop, reset and invalid fixture exercised|
|/png-to-svg|Fully implemented and tested|Browser local|image/svg+xml 140 B|Picker, drop, reset and invalid fixture exercised|
|/white-background|Partially implemented|Browser local|image/png 14326 B 320×400|Plain backdrop or manual edit|
|/passport-photo-maker|Partially implemented|Browser local|image/jpeg 31492 B 413×531, image/jpeg 268921 B 2480×3508, application/pdf 269914 B|JPG and PDF sheets. Check official rules|
|/passport-photo-print-sheet|Partially implemented|Browser local|image/jpeg 31492 B 413×531, image/jpeg 268921 B 2480×3508, application/pdf 269914 B|JPG and PDF sheets. Check official rules|
|/image-cropper|Fully implemented and tested|Browser local|image/jpeg 967 B 32×20|Picker, drop, reset and invalid fixture exercised|
|/social-media-image-resizer|Fully implemented and tested|Browser local|image/jpeg 35788 B 1080×1080, image/jpeg 42817 B 1080×1350, image/jpeg 29470 B 1280×720, application/zip 108509 B|Picker, drop, reset and invalid fixture exercised|
|/rotate-and-flip-image|Fully implemented and tested|Browser local|image/jpeg 967 B 32×20|Picker, drop, reset and invalid fixture exercised|
|/image-rotator|Fully implemented and tested|Browser local|image/jpeg 967 B 32×20|Picker, drop, reset and invalid fixture exercised|
|/image-flipper|Fully implemented and tested|Browser local|image/jpeg 967 B 32×20|Picker, drop, reset and invalid fixture exercised|
|/photo-adjuster|Fully implemented and tested|Browser local|image/jpeg 956 B 32×20|Picker, drop, reset and invalid fixture exercised|
|/image-watermark|Fully implemented and tested|Browser local|image/jpeg 1043 B 32×20, application/zip 1183 B|Picker, drop, reset and invalid fixture exercised|
|/universal-image-converter|Fully implemented and tested|Browser local|image/jpeg 948 B 32×20, application/zip 1064 B|Picker, drop, reset and invalid fixture exercised|
|/heic-converter|Fully implemented and tested|Browser local|HEIC to JPEG download checked in three engines|Decoder support varies by file|
|/jpg-to-png|Fully implemented and tested|Browser local|image/png 1142 B 32×20|Picker, drop, reset and invalid fixture exercised|
|/png-to-jpg|Fully implemented and tested|Browser local|image/jpeg 22603 B 400×400|Picker, drop, reset and invalid fixture exercised|
|/webp-to-jpg|Fully implemented and tested|Browser local|image/jpeg 7997 B 320×180|Picker, drop, reset and invalid fixture exercised|
|/jpg-to-webp|Fully implemented and tested|Browser local|image/webp 760 B 32×20|Picker, drop, reset and invalid fixture exercised|
|/png-to-webp|Fully implemented and tested|Browser local|image/webp 18336 B 400×400|Picker, drop, reset and invalid fixture exercised|
|/exam-photo-signature|Fully implemented and tested|Browser local|image/jpeg 28516 B 500×500, image/jpeg 10704 B 500×200, application/zip 39462 B|Picker, drop, reset and invalid fixture exercised|
|/pdf-compressor|Partially implemented|Browser local|application/pdf 1089 B|No guaranteed reduction|
|/jpg-to-pdf|Fully implemented and tested|Browser local|application/pdf 17753 B|Picker, drop, reset and invalid fixture exercised|
|/merge-pdf|Fully implemented and tested|Browser local|application/pdf 1298 B|Picker, drop, reset and invalid fixture exercised|
|/split-pdf|Fully implemented and tested|Browser local|application/pdf 796 B, application/pdf 796 B, application/pdf 796 B, application/zip 2752 B|Picker, drop, reset and invalid fixture exercised|
|/organize-pdf|Fully implemented and tested|Browser local|application/pdf 1125 B|Picker, drop, reset and invalid fixture exercised|
|/remove-pdf-pages|Fully implemented and tested|Browser local|application/pdf 961 B|Picker, drop, reset and invalid fixture exercised|
|/rotate-pdf|Fully implemented and tested|Browser local|application/pdf 1128 B|Picker, drop, reset and invalid fixture exercised|
|/pdf-to-jpg|Fully implemented and tested|Browser local|image/jpeg 2978 B 240×360, image/jpeg 2986 B 360×240, image/jpeg 3000 B 240×360, application/zip 9310 B|Picker, drop, reset and invalid fixture exercised|
|/pdf-to-png|Fully implemented and tested|Browser local|image/png 4164 B 240×360, image/png 4150 B 360×240, image/png 4360 B 240×360, application/zip 13020 B|Picker, drop, reset and invalid fixture exercised|
|/png-to-pdf|Fully implemented and tested|Browser local|application/pdf 57537 B|Picker, drop, reset and invalid fixture exercised|
|/pdf-to-gif|Fully implemented and tested|Browser local|image/gif 2391 B 240×360, image/gif 2409 B 360×240, image/gif 2399 B 240×360, application/zip 7545 B|Picker, drop, reset and invalid fixture exercised|
|/add-page-numbers|Fully implemented and tested|Browser local|application/pdf 1969 B|Picker, drop, reset and invalid fixture exercised|
|/pdf-watermark|Fully implemented and tested|Browser local|application/pdf 2151 B|Picker, drop, reset and invalid fixture exercised|
|/pdf-page-counter|Fully implemented and tested|Browser local|Three pages counted|Picker, drop, reset and invalid fixture exercised|
|/extract-pdf-pages|Fully implemented and tested|Browser local|application/pdf 965 B|Picker, drop, reset and invalid fixture exercised|
|/ai-image-enhancer|Coming soon|Unavailable|No active control|Requires a compatible licensed engine|
|/generative-fill|Coming soon|Unavailable|No active control|Requires a compatible licensed engine|
|/ai-image-editor|Coming soon|Unavailable|No active control|Requires a compatible licensed engine|
|/ai-image-generator|Coming soon|Unavailable|No active control|Requires a compatible licensed engine|
|/to-heic|Coming soon|Unavailable|No active control|Requires a compatible licensed engine|
|/word-to-pdf|Partially implemented|Browser local|application/pdf 895 B|Basic document conversion only|
|/pdf-to-word|Partially implemented|Browser local|application/vnd.openxmlformats-officedocument.wordprocessingml.document 2996 B|Basic document conversion only|
|/excel-to-pdf|Coming soon|Unavailable|No active control|Requires a compatible licensed engine|
|/powerpoint-to-pdf|Coming soon|Unavailable|No active control|Requires a compatible licensed engine|
|/repair-pdf|Coming soon|Unavailable|No active control|Requires a compatible licensed engine|
|/protect-pdf|Coming soon|Unavailable|No active control|Requires a compatible licensed engine|
|/unlock-pdf|Coming soon|Unavailable|No active control|Requires a compatible licensed engine|
|/qr-generator|Partially implemented|utility|13529 B · PNG dimensions decoded|Single example, Chromium|
|/strip-exif|Partially implemented|utility|7549 B · PNG dimensions decoded|Single example, Chromium|
|/duplicate-images|Fully implemented and tested|utility|19 B · TXT lists duplicate|Single example, Chromium|
|/image-expand|Partially implemented|utility|15547 B · PNG dimensions decoded|Single example, Chromium|
|/document-scanner|Partially implemented|OpenCV.js worker + Canvas + pdf-lib|12678 B · two-page Letter landscape PDF (792×612 pt) · cropped/rotated 329×531 PNG in editor regression|Mocked camera and synthetic frames only; physical phone, lighting, varied boundaries and download/share unverified|
|/image-to-text|Partially implemented|Tesseract.js|12 B · TXT contains 123|Review recognition errors|
|/ocr-pdf|Partially implemented|Tesseract.js|12 B · TXT contains 123|Review recognition errors|
|/pdf-text|Fully implemented and tested|PDF.js|12 B · TXT contains 123|Text layer only|
|/sign-pdf|Partially implemented|pdf-lib|5784 B · PDF has one page|Fixed lower right image only|
|/background-remover|Partially implemented|MODNet ONNX|64880 B · 420×520 PNG decoded|People only, real portraits ungraded|
|/ai-upscaler|Partially implemented|TensorFlow.js RDN|90767 B · PNG dimensions decoded|Image quality not graded|
|/image-enhancement|Partially implemented|pixels|7549 B · PNG dimensions decoded|Image quality not graded|
|/denoise|Partially implemented|pixels|7458 B · PNG dimensions decoded|Image quality not graded|
|/sharpen|Partially implemented|pixels|5732 B · PNG dimensions decoded|Image quality not graded|
|/restore-photo|Partially implemented|pixels|7458 B · PNG dimensions decoded|Image quality not graded|
|/low-light|Partially implemented|pixels|7582 B · PNG dimensions decoded|Image quality not graded|
|/video-compressor|Partially implemented|video|34682 B · WebM, decoded video dimensions|Chromium short clip only|
|/video-trimmer|Partially implemented|video|36968 B · WebM, decoded video dimensions|Chromium short clip only|
|/video-resizer|Partially implemented|video|69820 B · WebM, decoded video dimensions|Chromium short clip only|
|/video-converter|Partially implemented|video|38001 B · WebM, decoded video dimensions|Chromium short clip only|
|/video-to-gif|Partially implemented|video|4686 B · GIF header|Chromium short clip only|
|/video-frame|Fully implemented and tested|video|1964 B · 320×180 PNG|Chromium short clip only|
|/mute-video|Partially implemented|video|19650 B · WebM, decoded video dimensions|Chromium short clip only|
|/extract-audio|Partially implemented|video|18074 B · WebM, nonzero decoded signal|Chromium short clip only|
|/rotate-video|Partially implemented|video|36973 B · WebM, decoded video dimensions|Chromium short clip only|
|/resize-image-to-10kb|Fully implemented and tested|Browser local|image/jpeg 948 B 32×20|Picker, drop, reset and invalid fixture exercised|
|/resize-image-to-20kb|Fully implemented and tested|Browser local|image/jpeg 948 B 32×20|Picker, drop, reset and invalid fixture exercised|
|/resize-image-to-30kb|Fully implemented and tested|Browser local|image/jpeg 948 B 32×20|Picker, drop, reset and invalid fixture exercised|
|/resize-image-to-50kb|Fully implemented and tested|Browser local|image/jpeg 948 B 32×20|Picker, drop, reset and invalid fixture exercised|
|/resize-image-to-100kb|Fully implemented and tested|Browser local|image/jpeg 948 B 32×20|Picker, drop, reset and invalid fixture exercised|
|/resize-image-to-200kb|Fully implemented and tested|Browser local|image/jpeg 948 B 32×20|Picker, drop, reset and invalid fixture exercised|
|/resize-image-to-500kb|Fully implemented and tested|Browser local|image/jpeg 948 B 32×20|Picker, drop, reset and invalid fixture exercised|
|/resize-image-to-1mb|Fully implemented and tested|Browser local|image/jpeg 948 B 32×20|Picker, drop, reset and invalid fixture exercised|
