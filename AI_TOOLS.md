# Local image models

## Portrait segmentation

AI Background Remover uses quantized [MODNet](https://huggingface.co/Xenova/modnet) for portraits. Its model card declares Apache 2.0. The original [project](https://github.com/ZHKKKe/MODNet), model provenance, SHA-256, license and runtime notices are recorded in public/portrait-v1. The optional scripts/portraitAssets.mjs refreshes that pinned model and validates its hash. ONNX Runtime Web 1.22.0 has an MIT license. Normal builds copy its single-thread WASM runtime locally.

A module worker downsamples, normalizes RGB, runs inference and interpolates the matte onto original dimensions. Loading stages, model transfer size and inference are shown. Reset aborts the worker. Check flyaway hair and translucent clothing against contrasting fills. The tool handles people, with no general product segmentation guarantee. White Background retains the distinct transparent-input and connected-border methods. Manual erase and restore are available for edge correction. Custom photo fills stretch to the output rectangle. JPEG requires an opaque fill.

## Enlargement and filters

The MIT-licensed @upscalerjs/default-model package supplies the 2× RDN weights. TensorFlow.js and its WASM backend use Apache 2.0. Inference uses overlapping tiles in a worker and limits inputs to 262,144 pixels. The output is opaque RGB. CPU-only inference exceeded the initial 60-second browser test. WASM passed. Device support in AI Upscaler reports WebGPU API presence, which does not prove adapter availability. Both production paths use WASM. The current runtimes avoid requiring GPU adapters, cross-origin isolation and a second large runtime. GPU performance is unmeasured.

Image Enhancement stretches luminance contrast. Noise reduction uses a five-point median. Sharpening uses a four-neighbour kernel. Restoration combines median filtering and contrast adjustment. Low light applies gamma correction. These filters cannot reconstruct missing faces or verify identity. Always follow the current application notice.

## Recognition

Tesseract.js uses local English and Hindi data. PDF.js renders at most twelve scanned pages per OCR job. PDF Text reads embedded characters directly. OCR returns editable text, not a searchable replica. Hindi sample recognition dropped one numeral. Check names, figures and vowel marks against the original. Do not rely on confidence as a guarantee.
