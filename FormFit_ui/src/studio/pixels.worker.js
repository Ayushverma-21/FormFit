const progress = (p) => self.postMessage({ progress: p });
async function upscale(image) {
  progress('Loading 2× RDN model…');
  if (!self.WebAssembly) throw Error('This device does not support WebAssembly.');
  const tf = await import('@tensorflow/tfjs');
  const wasm = await import('@tensorflow/tfjs-backend-wasm');
  wasm.setWasmPaths(self.location.origin + '/engines/');
  wasm.setThreadsCount(1);
  if (!(await tf.setBackend('wasm')))
    throw Error('WebAssembly unavailable. Use Image Enlarger for standard interpolation.');
  const model = await tf.loadLayersModel(self.location.origin + '/engines/rdn/model.json');
  const { width: w, height: h } = image,
    out = new ImageData(w * 2, h * 2);
  const input = tf.browser.fromPixels(image);
  for (let y = 0; y < h; y += 64)
    for (let x = 0; x < w; x += 64) {
      const left = Math.max(0, x - 6),
        top = Math.max(0, y - 6);
      const width = Math.min(64, w - x) * 2,
        height = Math.min(64, h - y) * 2;
      const rgb = tf.tidy(() => {
        const tile = input.slice([top, left, 0], [Math.min(h, y + 70) - top, Math.min(w, x + 70) - left, 3]);
        return model
          .predict(tile.toFloat().expandDims())
          .slice([0, (y - top) * 2, (x - left) * 2, 0], [1, height, width, 3])
          .dataSync();
      });
      for (let j = 0; j < height; j++)
        for (let i = 0; i < width; i++) {
          const k = ((2 * y + j) * 2 * w + 2 * x + i) * 4;
          for (let c = 0; c < 3; c++) out.data[k + c] = rgb[(j * width + i) * 3 + c];
          out.data[k + 3] = 255;
        }
      progress('Upscaling ' + Math.round((100 * (y * w + x)) / (w * h)) + '%');
    }
  model.dispose();
  input.dispose();
  return out;
}
function filter({ data: a, width: w, height: h }, slug) {
  const out = new ImageData(w, h),
    b = out.data;
  let min = 255,
    max = 0;
  for (let i = 0; i < a.length; i += 4) {
    const l = (a[i] + a[i + 1] + a[i + 2]) / 3;
    min = Math.min(min, l);
    max = Math.max(max, l);
  }
  const row = w * 4;
  for (let y = 0; y < h; y++) {
    if (y % 100 === 0) progress(Math.round((100 * y) / h) + '%');
    for (let x = 0; x < w; x++) {
      const i = y * row + x * 4;
      b[i + 3] = a[i + 3];
      for (let j = i; j < i + 3; j++) {
        let v = a[j];
        if (x && y && x < w - 1 && y < h - 1) {
          if (slug === 'sharpen') v = 5 * v - a[j - 4] - a[j + 4] - a[j - row] - a[j + row];
          if (slug === 'denoise' || slug === 'restore-photo')
            v = [v, a[j - 4], a[j + 4], a[j - row], a[j + row]].sort((l, r) => l - r)[2];
        }
        if (slug === 'low-light') v = 255 * (v / 255) ** 0.62;
        if ((slug === 'image-enhancement' || slug === 'restore-photo') && max - min > 15)
          v = ((v - min) * 255) / (max - min);
        b[j] = v;
      }
    }
  }
  return out;
}
self.onmessage = async ({ data: { data, slug } }) => {
  try {
    const result = slug === 'ai-upscaler' ? await upscale(data) : filter(data, slug);
    self.postMessage(result, [result.data.buffer]);
  } catch (e) {
    self.postMessage({ error: e.message });
  }
};
