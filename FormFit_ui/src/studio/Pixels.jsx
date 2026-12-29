import FileDropzone from '../components/common/FileDropzone';
import { useState } from 'react';
import { readPhoto, drawSource } from '../utils/background';
import { Result } from './Studio';
export default function Pixels({ busy, slug, run, hi }) {
  const [out, set] = useState();
  async function process(file, signal, progress) {
    set(null);
    if (!file) return;
    if (typeof Worker === 'undefined') throw Error('This tool needs browser worker support.');
    const source = await readPhoto(file);
    let worker;
    try {
      signal.throwIfAborted();
      const c = document.createElement('canvas'),
        ctx = drawSource(c, source);
      if (slug === 'ai-upscaler' && c.width * c.height > 262144)
        throw Error('Use an image up to 0.26 megapixels for AI enlargement.');
      worker = new Worker(new URL('./pixels.worker.js', import.meta.url), { type: 'module' });
      const data = ctx.getImageData(0, 0, c.width, c.height);
      const image = await new Promise((resolve, reject) => {
        signal.onabort = () => reject(signal.reason);
        worker.onerror = () => reject(Error('Worker unavailable on this device.'));
        worker.onmessage = ({ data: d }) =>
          d.progress ? progress(d.progress) : d.error ? reject(Error(d.error)) : resolve(d);
        worker.postMessage({ data, slug }, [data.data.buffer]);
      });
      c.width = image.width;
      c.height = image.height;
      ctx.putImageData(image, 0, 0);
      const blob = await new Promise((r) => c.toBlob(r));
      signal.throwIfAborted();
      if (!blob) throw Error('PNG encoding failed.');
      set({ blob, size: c.width + ' × ' + c.height });
    } finally {
      worker?.terminate();
      URL.revokeObjectURL(source.url);
    }
  }
  return (
    <>
      <FileDropzone
        disabled={busy}
        accept="image/jpeg,image/png,image/webp"
        title={hi ? 'फ़ोटो चुनें या छोड़ें' : 'Choose or drop a photo'}
        hint="JPEG, PNG, WebP"
        maxSizeLabel={slug === 'ai-upscaler' ? '≤ 262,144 px' : undefined}
        onFilesSelected={(file) => run((...args) => process(file, ...args))}
      />
      {slug === 'ai-upscaler' && (
        <details>
          <summary>{hi ? 'डिवाइस समर्थन' : 'Device support'}</summary>
          <p>
            {hi ? 'इस मॉडल के लिए WebAssembly उपयोग होता है।' : 'This model uses WebAssembly.'} WebGPU API ·{' '}
            {typeof navigator !== 'undefined' && navigator.gpu ? 'detected' : 'unavailable'}
          </p>
        </details>
      )}
      {out && (
        <>
          <p>{out.size}</p>
          <Result blob={out.blob} name={slug + '.png'} />
        </>
      )}
    </>
  );
}
