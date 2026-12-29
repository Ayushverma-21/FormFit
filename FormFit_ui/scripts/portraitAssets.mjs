// Optional build step. Serve all inference assets from FormFit's own origin.
import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const root = 'public/portrait-v1/';
const runtime = 'node_modules/onnxruntime-web/';
const version = '1.22.0';
const fingerprint = '92e49898c3e05a6d7a944fc67a8cb87c4aad754ffb6ebd949528c7d1105fee3a';
async function get(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(90000) });
  if (!response.ok) throw new Error('Asset unavailable: ' + response.status);
  return Buffer.from(await response.arrayBuffer());
}
if (JSON.parse(await readFile(runtime + 'package.json', 'utf8')).version !== version)
  throw new Error('Expected onnxruntime-web ' + version);
const model = await get('https://huggingface.co/Xenova/modnet/resolve/main/onnx/model_quantized.onnx');
if (createHash('sha256').update(model).digest('hex') !== fingerprint)
  throw new Error('Unexpected model revision.');
const license = await get('https://www.apache.org/licenses/LICENSE-2.0.txt');
if (!license.includes('Apache License')) throw new Error('Missing Apache license');
await mkdir(root, { recursive: true });
for (const name of ['ort.wasm.min.mjs', 'ort-wasm-simd-threaded.mjs', 'ort-wasm-simd-threaded.wasm'])
  await copyFile(runtime + 'dist/' + name, root + name);
for (const name of ['LICENSE', 'ThirdPartyNotices.txt']) {
  const notices = await get(
    'https://raw.githubusercontent.com/microsoft/onnxruntime/v' + version + '/' + name,
  );
  await writeFile(root + name, notices);
}
await writeFile(root + 'Apache-2.0.txt', license);
await writeFile(
  root + 'MODEL.txt',
  'MODNet by Zhang et al. https://github.com/ZHKKKe/MODNet\nQuantized ONNX by Xenova https://huggingface.co/Xenova/modnet (Apache-2.0)\n' +
    fingerprint,
);
await writeFile(root + 'modnet.onnx', model);
console.log('Local portrait files installed. Restart Vite and rebuild.');
