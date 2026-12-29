import FileDropzone from '../components/common/FileDropzone';
import { useState } from 'react';
import { Result, useUrl } from './Studio';

function wait(v, event, signal) {
  return new Promise((resolve, reject) => {
    const stop = () => {
      clearTimeout(timer);
      v.removeEventListener(event, done);
      signal.removeEventListener('abort', fail);
      v.removeEventListener('error', fail);
    };
    const done = () => {
        stop();
        resolve();
      },
      fail = () => {
        stop();
        reject(Error('Video could not be decoded. Try another clip.'));
      };
    const timer = setTimeout(fail, 12000);
    v.addEventListener(event, done);
    signal.addEventListener('abort', fail);
    v.addEventListener('error', fail);
  });
}
async function encode(url, slug, start, end, width, signal, progress) {
  const v = document.createElement('video'),
    c = document.createElement('canvas'),
    ctx = c.getContext('2d');
  const gif = slug === 'video-to-gif',
    still = slug === 'video-frame',
    rotate = slug === 'rotate-video',
    audio = slug === 'extract-audio';
  let stream, rec, frame, context;
  try {
    v.playsInline = true;
    v.src = url;
    v.muted = true;
    await wait(v, 'loadeddata', signal);
    const w = gif ? Math.min(v.videoWidth, 360) : slug === 'video-resizer' ? width : v.videoWidth,
      h = Math.round((w * v.videoHeight) / v.videoWidth);
    if (!Number.isInteger(w) || w < 1 || h < 1 || w * h > 2200000 || Math.max(w, h) > 4096)
      throw Error('Choose smaller dimensions.');
    c.width = rotate ? h : w;
    c.height = rotate ? w : h;
    if (rotate) {
      ctx.translate(h, 0);
      ctx.rotate(Math.PI / 2);
    }
    const draw = () => ctx.drawImage(v, 0, 0, w, h);
    async function seek(time) {
      v.currentTime = time;
      await wait(v, 'seeked', signal);
      draw();
    }
    await seek(start);
    if (still) return await new Promise((r) => c.toBlob(r));
    if (gif) {
      const { GIFEncoder, quantize, applyPalette } = await import('gifenc');
      const encoder = GIFEncoder();
      for (let t = start; t < end; t += 0.125) {
        signal.throwIfAborted();
        await seek(t);
        const data = ctx.getImageData(0, 0, w, h).data,
          palette = quantize(data, 128);
        encoder.writeFrame(applyPalette(data, palette), w, h, { palette, delay: 125 });
        progress('GIF ' + Math.round((100 * (t - start)) / (end - start)) + '%');
      }
      encoder.finish();
      return new Blob([encoder.bytes()], { type: 'image/gif' });
    }
    const mime = audio ? 'audio/webm;codecs=opus' : 'video/webm;codecs=vp8';
    if (!window.MediaRecorder?.isTypeSupported(mime) || !c.captureStream)
      throw Error('WebM recording unavailable. Try Chrome or Edge.');
    stream = audio ? new MediaStream() : c.captureStream(30);
    if (slug !== 'mute-video') {
      if (!v.captureStream && !v.mozCaptureStream)
        throw Error('Audio capture unavailable. Try Chrome or use Remove Audio.');
      context = (v.captureStream || v.mozCaptureStream).call(v);
      const tracks = context.getAudioTracks();
      if (audio && !tracks.length) throw Error('No supported audio track found.');
      tracks.forEach((track) => stream.addTrack(track));
    }
    const chunks = [];
    rec = new MediaRecorder(stream, {
      mimeType: mime,
      videoBitsPerSecond: slug === 'video-compressor' ? 480000 : 2400000,
    });
    rec.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    const result = await new Promise((resolve, reject) => {
      const timer = setTimeout(
        () => reject(Error('Recording timed out. Keep this tab visible.')),
        (end - start + 12) * 1000,
      );
      const done = () => clearTimeout(timer);
      signal.onabort = () => {
        done();
        reject(signal.reason);
      };
      rec.onerror = () => {
        done();
        reject(Error('Recording failed. Try a shorter video.'));
      };
      rec.onstop = () => {
        done();
        resolve(new Blob(chunks, { type: audio ? 'audio/webm' : 'video/webm' }));
      };
      function tick() {
        if (rec.state !== 'recording') return;
        draw();
        progress(
          'Recording ' + Math.min(100, Math.round((100 * (v.currentTime - start)) / (end - start))) + '%',
        );
        if (v.ended || v.currentTime >= end) rec.stop();
        else frame = requestAnimationFrame(tick);
      }
      rec.start();
      v.play().then(tick, (e) => {
        done();
        reject(e);
      });
    });
    if (!result.size) throw Error('The browser returned an empty recording.');
    const { default: fix } = await import('fix-webm-duration');
    return fix(result, Math.round((end - start) * 1000));
  } finally {
    cancelAnimationFrame(frame);
    if (rec?.state === 'recording') rec.stop();
    for (const s of [stream, context]) s?.getTracks().forEach((t) => t.stop());
    v.pause();
    v.removeAttribute('src');
    v.load();
    c.width = 1;
  }
}
export default function Video({ busy, slug, run, hi }) {
  const [file, set] = useState(),
    url = useUrl(file),
    [duration, measure] = useState(0),
    [start, from] = useState(0),
    [end, to] = useState(0),
    [width, resize] = useState(640),
    [blob, save] = useState(),
    [error, fail] = useState('');
  const limit =
    typeof navigator !== 'undefined' &&
    (navigator.deviceMemory <= 4 || /Android|iPhone|iPad/.test(navigator.userAgent))
      ? 25
      : 80;
  const still = slug === 'video-frame',
    gif = slug === 'video-to-gif';
  function select(f) {
    save(null);
    from(0);
    measure(0);
    fail('');
    set(null);
    if (!f) return;
    if (!['video/mp4', 'video/webm'].includes(f.type) || !f.size || f.size > limit * 1048576)
      return fail('Choose a supported file within the size limit.');
    set(f);
  }
  async function process(signal, progress) {
    save(null);
    if (
      start < 0 ||
      start >= duration ||
      (!still && (end <= start || end > duration || end - start > (gif ? 6 : 120)))
    )
      throw Error('Check start and end. Maximum ' + (gif ? 6 : 120) + ' seconds.');
    const result = await encode(url, slug, start, end, width, signal, progress);
    signal.throwIfAborted();
    save(result);
  }
  return (
    <>
      <FileDropzone
        disabled={busy}
        paste={false}
        accept="video/mp4,video/webm"
        onFilesSelected={select}
        title={hi ? 'वीडियो चुनें या छोड़ें' : 'Choose or drop a short video'}
        hint={hi ? 'ब्राउज़र में चलने वाला MP4 या WebM' : 'MP4 or WebM playable in this browser'}
        maxSizeLabel={limit + ' MiB'}
      />
      {url && (
        <video
          controls
          playsInline
          src={url}
          onError={() => fail('Unsupported or damaged video.')}
          onLoadedMetadata={({ currentTarget: v }) => {
            if (
              !Number.isFinite(v.duration) ||
              v.duration <= 0 ||
              !v.videoWidth ||
              v.videoWidth * v.videoHeight > 2200000
            )
              return fail('Requires known duration and up to 2.2 MP per frame.');
            measure(v.duration);
            to(Math.min(v.duration, gif ? 6 : 120));
          }}
        />
      )}
      {error && <p role="alert">{error}</p>}
      {!!duration && (
        <>
          <p>
            {duration.toFixed(2)} s · {file.size.toLocaleString()} bytes.{' '}
            {still
              ? 'PNG'
              : gif
                ? 'GIF · up to 6 s'
                : hi
                  ? 'WebM · 120 सेकंड तक। टैब खुला रखें। फ़ाइल बड़ी हो सकती है।'
                  : 'WebM · real-time export up to 120 s. Keep this tab open. File size may increase.'}
          </p>
          <div className="flex flex-wrap gap-4" onChange={() => save(null)}>
            <label>
              {hi ? 'शुरू (सेकंड)' : 'Start (s)'}
              <input type="number" min="0" step=".1" value={start} onChange={(e) => from(+e.target.value)} />
            </label>
            {!still && (
              <label>
                {hi ? 'अंत (सेकंड)' : 'End (s)'}
                <input type="number" step=".1" value={end} onChange={(e) => to(+e.target.value)} />
              </label>
            )}
            {slug === 'video-resizer' && (
              <label>
                {hi ? 'चौड़ाई (px)' : 'Width (px)'}
                <input type="number" value={width} onChange={(e) => resize(+e.target.value)} />
              </label>
            )}
          </div>
          <button className="ff-btn-primary" onClick={() => run(process)}>
            {hi ? 'निर्यात करें' : 'Export'}
          </button>
          <Result blob={blob} name={slug + (gif ? '.gif' : still ? '.png' : '.webm')} />
        </>
      )}
    </>
  );
}
