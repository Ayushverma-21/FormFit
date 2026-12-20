# White Background and PDF regression cases

All fixtures are synthetic. Regenerate them using the commands in README.md. Do not use private photographs for these checks.

| Case | Input and action | Expected result |
| --- | --- | --- |
| BG01 | Open a solid green scene with a subject wearing light and dark clothing | Background alpha is zero. Face, eyes, hair, both clothing regions and an enclosed green detail are preserved. |
| BG02 | Use two silhouettes, then 32 × 40 and 1600 × 2000 inputs | Keep visible subjects and preserve original dimensions. |
| BG03 | Use a JPEG, switch white, light blue, blue, red, custom and transparent | Reuse identical foreground bytes. Verify background strips, edge strand and interior samples on decoded exports. |
| BG04 | Choose transparency with JPEG selected | Output is PNG. Existing transparent artwork keeps its visible stroke and alpha. |
| BG05 | Use a striped scene, then erase and restore | Without the optional model, report ambiguity and withhold automatic output. Manual mask must have both clear and visible pixels. |
| BG06 | Disguised PNG, empty image, damaged JPEG, text, aborted operation | Reject or cancel. No new successful export. |
| BG07 | Run foreground separation through a worker with a transferred array | Original buffer detaches. Returned matte contains a removed corner. Reject empty model masks. |
| BG08 | Send the prepared image through resize, exam limits, Exact KB, converter, cropped passport sheet and image PDF | Respect size limits, ratio, sheet layout and both PDF pages. |
| BG09 | Exercise picker then reset then drop. Change each control and capture download | Export bytes match preview. Reset clears output. |
| BG10 | Native desktop and mobile contexts for Chromium, Firefox and WebKit | Worker loads locally. Check preview bytes and actual download pixels, reset and errors. |
| BG11 | Locally staged portrait model and representative consented indoor and outdoor photos | Check hair, face, light and dark clothing, multiple subjects, timing and peak memory. Reject failed masks. Pending actual assets and browser. |
| PDF01 | Single JPEG, duplicate portraits, mixed PNG and JPG, EXIF 6, spaces and Unicode | Correct page count, image orientation and filename. |
| PDF02 | A4, A5, Letter, original, portrait, landscape, auto, scale, margins | Check page geometry, placement, aspect ratio and rendered colors with PyMuPDF. |
| REG01 | Exercise each available registry route with both input methods and invalid data | Verify results, downloads where applicable, reset and input errors. Track missing HEIC fixture separately. |
