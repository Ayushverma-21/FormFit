# FormFit defect report

## White Background left opaque photos unchanged

**Impact** A JPEG or opaque PNG download could preserve its entire original backdrop. The old test asserted successful white fill on a transparent PNG, so a passing result did not demonstrate foreground separation.

**Reproduction** In the old imageStudio.processImage branch a synthetic portrait.jpeg had RGBA [21, 73, 175, 255] at the origin both before and after the PNG operation. The branch painted a white rectangle and drew every source pixel on top. The catalog described this alpha-only behavior. No model, ONNX session, worker, WASM file or network call was involved. A model load failure or CORS failure could not have caused that behavior.

**Change** FoundationRoutes now lazy-loads BackgroundPage for this existing slug. BackgroundPreview displays the original and the exact export Blob side by side. The utilities in background.js, backgroundMask.js and background.worker.js separate a uniform, connected border, preserve existing transparency and unmix partial edge pixels. The transparent canvas is reused for six fills and brush edits. A near-opaque hair pixel initially lost eight alpha levels in the new edge pass. The threshold was adjusted and that pixel now has a dedicated test. Empty or ambiguous mattes provide no automatic download. Manual erase and restore are available when a decoded subject cannot be isolated. PNG is enforced for transparency.

**Limits** The default algorithm estimates the backdrop from the image boundary. It cannot identify people semantically. Similar clothing and background colors, shadows, enclosed gaps and detailed scenes can require brush work. Review the preview. The optional portraitMatte.js path needs local assets staged by scripts/portraitAssets.mjs and detected by vite.config.js. Those assets were unavailable in this workspace. This feature remains partially verified.

## JPG to PDF and adjacent tools

The preceding fixes normalized EXIF-oriented JPEGs, validated source identity and output geometry, appended additional selections, added paper and image layout controls and repaired ZIP downloads. Regression cases cover aliases, ordering, Unicode names, page selection, cancellation, malformed inputs and independent rendering. A new test sends both prepared PNG and JPEG files through the same PDF pipeline. No new PDF dependency or backend upload was added.

## Files and evidence

Other affected files include imageStudio.js, studioCatalog.js, tests/fixtures.py, tests/studio.node.mjs, tests/background.node.mjs, tests/toolFlows.node.mjs, tests/verifyOutputs.py and e2e/audit.mjs. The bulk compressor test now waits for both results before collecting the ZIP. Individual downloads can become available while that batch is still processing. See TEST_REPORT.md for run results and open checks.
