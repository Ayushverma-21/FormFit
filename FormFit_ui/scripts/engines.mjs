import { mkdir, cp, copyFile } from 'node:fs/promises';
const base = 'public/engines/';
await mkdir(base, { recursive: true });
for (const lang of ['eng', 'hin'])
  await copyFile(
    'node_modules/@tesseract.js-data/' + lang + '/4.0.0_best_int/' + lang + '.traineddata.gz',
    base + lang + '.traineddata.gz',
  );
for (const file of ['tesseract-core-lstm.wasm.js', 'tesseract-core-simd-lstm.wasm.js'])
  await copyFile('node_modules/tesseract.js-core/' + file, base + file);
await copyFile('node_modules/tesseract.js/dist/worker.min.js', base + 'worker.min.js');
await cp('node_modules/@upscalerjs/default-model/models', base + 'rdn', { recursive: true });
for (const name of ['ort.wasm.min.mjs', 'ort-wasm-simd-threaded.mjs', 'ort-wasm-simd-threaded.wasm'])
  await copyFile('node_modules/onnxruntime-web/dist/' + name, 'public/portrait-v1/' + name);

for (const suffix of ['', '-simd', '-threaded-simd']) {
  const name = 'tfjs-backend-wasm' + suffix + '.wasm';
  await copyFile('node_modules/@tensorflow/tfjs-backend-wasm/dist/' + name, base + name);
}

await copyFile('node_modules/@techstark/opencv-js/dist/opencv.js',base+'opencv-4.12.js')
