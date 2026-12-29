import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowLeft, Camera as CameraIcon, SwitchCamera, Flashlight, FileDown, Images } from 'lucide-react';
import { newTracker } from './stability';
import { isPhone } from './device';
import { full } from './render';
import { useUrl } from '../Studio';
const stop = (stream) => stream?.getTracks().forEach((track) => track.stop());

function cameraError(error, s) {
  switch (error?.name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return s(
        'Camera permission was denied. Allow camera access in site settings and try again.',
        'साइट सेटिंग में कैमरे की अनुमति देकर फिर कोशिश करें।',
      );
    case 'NotFoundError':
    case 'OverconstrainedError':
      return s(
        'No matching camera. Try another camera or choose a photo.',
        'कैमरा नहीं मिला। दूसरा कैमरा या फ़ोटो चुनें।',
      );
    case 'NotReadableError':
    case 'AbortError':
      return s(
        'Camera busy. Close other camera apps and try again.',
        'कैमरा व्यस्त है। दूसरे कैमरा ऐप बंद करके फिर कोशिश करें।',
      );
    default:
      return s(
        'Camera could not start. Reopen in your phone browser or choose a photo.',
        'कैमरा शुरू नहीं हुआ। फ़ोन के ब्राउज़र में खोलें या फ़ोटो चुनें।',
      );
  }
}

export default function Camera({ s, title, pages, disabled, onShot, onFinish, label }) {
  const video = useRef(),
    active = useRef(),
    requestTimer = useRef(),
    epoch = useRef(0),
    focus = useRef(),
    capturing = useRef(false);
  const [phase, setPhase] = useState('closed'),
    [error, fail] = useState(''),
    [auto, setAuto] = useState(false);
  const [lamp, setLamp] = useState(null),
    [switchable, setSwitch] = useState(false),
    [facing, face] = useState('environment');
  const [size, setSize] = useState([1, 1]),
    [result, show] = useState({ hint: 'align' }),
    [ready, setReady] = useState(false);
  const thumb = useUrl(pages.at(-1)?.thumb);
  const open = phase !== 'closed';
  const live = phase === 'live';
  const secure = window.isSecureContext;
  const supported = secure && !!navigator.mediaDevices?.getUserMedia;
  const hints = {
    load: s('Starting camera…', 'कैमरा शुरू हो रहा है…'),
    align: s('Position your document inside the frame', 'दस्तावेज़ फ़्रेम के अंदर रखें'),
    dark: s('Improve lighting', 'रोशनी बढ़ाएँ'),
    closer: s('Move closer to the document', 'दस्तावेज़ के पास जाएँ'),
    detected: auto ? s('Hold your phone steady', 'फ़ोन स्थिर रखें') : s('Document detected', 'दस्तावेज़ मिला'),
    manual: s('Detection unavailable. Capture and crop manually.', 'पहचान उपलब्ध नहीं। फ़ोटो लेकर कोने स्वयं चुनें।'),
  };
  function release() {
    epoch.current++;
    clearTimeout(requestTimer.current);
    stop(active.current);
    active.current = null;
    if (video.current) video.current.srcObject = null;
  }
  function close() {
    release();
    setPhase('closed');
    setReady(false);
    setAuto(false);
    setLamp(null);
    show({ hint: 'align' });
  }
  useEffect(() => {
    function hide() {
      if (document.hidden) close();
    }
    document.addEventListener('visibilitychange', hide);
    window.addEventListener('pagehide', close);
    return () => {
      release();
      window.removeEventListener('pagehide', close);
      document.removeEventListener('visibilitychange', hide);
    };
  }, []);
  useEffect(() => {
    if (!open) return;
    const old = document.body.style.overflow;
    const root = document.getElementById('root');
    const previous = document.activeElement;
    document.body.style.overflow = 'hidden';
    root?.setAttribute('inert', '');
    focus.current?.focus();
    function key(e) {
      if (e.key === 'Escape') close();
    }
    window.addEventListener('keydown', key);
    return () => {
      document.body.style.overflow = old;
      root?.removeAttribute('inert');
      window.removeEventListener('keydown', key);
      previous?.focus?.({ preventScroll: true });
    };
  }, [open]);
  async function start(side) {
    if (!isPhone() || !supported || disabled) return;
    release();
    const id = epoch.current;
    setPhase('loading');
    setReady(false);
    fail('');
    setLamp(null);
    setAuto(false);
    setSwitch(false);
    show({ hint: 'align' });
    capturing.current = false;
    requestTimer.current = setTimeout(() => {
      if (id === epoch.current) {
        close();
        fail(s('Camera request timed out. Check permissions.', 'कैमरा अनुमति जाँचें और फिर कोशिश करें।'));
      }
    }, 30000);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: side === 'environment' ? { ideal: side } : { exact: side },
          width: { ideal: 1920 },
          height: { ideal: 1440 },
          frameRate: { ideal: 24, max: 30 },
        },
      });
      if (id === epoch.current && !video.current) await new Promise(resolve => setTimeout(resolve, 0));
      if (epoch.current !== id || !video.current || document.hidden) {
        stop(stream);
        if (id === epoch.current) close();
        return;
      }
      active.current = stream;
      const track = stream.getVideoTracks()[0];
      if (!track) throw new Error();
      track.onended = () => {
        if (epoch.current === id) {
          close();
          fail(cameraError(null, s));
        }
      };
      face(track.getSettings?.().facingMode || side);
      if (track.getCapabilities?.().torch) setLamp(false);
      const v = video.current;
      v.srcObject = stream;
      await v.play();
      if (id !== epoch.current) return;
      if (!v.videoWidth || !v.videoHeight) throw new Error();
      setSize([v.videoWidth, v.videoHeight]);
      setPhase('live');
      navigator.mediaDevices
        .enumerateDevices?.()
        .then((list) => {
          if (epoch.current === id) setSwitch(list.filter((d) => d.kind === 'videoinput').length > 1);
        })
        .catch(() => {});
    } catch (e) {
      if (id === epoch.current) {
        close();
        fail(cameraError(e, s));
      }
    } finally {
      if (id === epoch.current) clearTimeout(requestTimer.current);
    }
  }
  async function toggleLamp() {
    const track = active.current?.getVideoTracks()[0],
      id = epoch.current;
    if (!track) return;
    try {
      await track.applyConstraints({ advanced: [{ torch: !lamp }] });
      if (id === epoch.current) setLamp(!lamp);
    } catch {
      if (id === epoch.current) {
        setLamp(null);
        fail(s('Flashlight unavailable. Use ambient light.', 'फ़्लैश उपलब्ध नहीं। बाहर की रोशनी बढ़ाएँ।'));
      }
    }
  }
  function capture(points) {
    const v = video.current;
    if (!active.current || capturing.current || !v?.videoWidth) return;
    capturing.current = true;
    try {
      const canvas = document.createElement('canvas');
      const scale = Math.min(1, 2048 / Math.max(v.videoWidth, v.videoHeight));
      canvas.width = Math.round(v.videoWidth * scale);
      canvas.height = Math.round(v.videoHeight * scale);
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
      close();
      onShot(canvas, points || full);
    } catch {
      close();
      fail(
        s('Could not capture. Close other tabs and retry.', 'फ़ोटो नहीं ली गई। दूसरे टैब बंद करके फिर कोशिश करें।'),
      );
    }
  }
  const take = useRef();
  take.current = capture;
  useEffect(() => {
    if (!live) return;
    let worker,
      heartbeat,
      timeout,
      waiting = false,
      last = -1,
      sent = 0,
      closed = false;
    const source = video.current,
      canvas = document.createElement('canvas'),
      ctx = canvas.getContext('2d', { willReadFrequently: true });
    const generation = epoch.current;
    let stable = newTracker();
    function dispose() {
      closed = true;
      worker?.terminate();
      clearInterval(heartbeat);
      clearTimeout(timeout);
      canvas.width = 1;
    }
    function fallback() {
      if (closed) return;
      dispose();
      show({ hint: 'manual' });
      setReady(false);
      setAuto(false);
    }
    function sample() {
      if (closed || waiting || source.readyState < 2 || source.currentTime === last) return;
      last = source.currentTime;
      try {
        const scale = 360 / Math.max(source.videoWidth, source.videoHeight);
        const w = Math.round(source.videoWidth * scale),
          h = Math.round(source.videoHeight * scale);
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
          stable = newTracker();
          show({ hint: 'align' });
        }
        ctx.drawImage(source, 0, 0, w, h);
        const frame = ctx.getImageData(0, 0, w, h);
        waiting = true;
        sent = performance.now();
        worker.postMessage(frame, [frame.data.buffer]);
        timeout = setTimeout(fallback, 4000);
      } catch {
        fallback();
      }
    }
    try {
      worker = new Worker('/scan-detector.js');
      worker.onerror = fallback;
      timeout = setTimeout(fallback, 30000);
      worker.onmessage = ({ data }) => {
        if (closed || generation !== epoch.current) return;
        clearTimeout(timeout);
        if (data.ready) {
          setReady(true);
          sample();
          heartbeat = setInterval(sample, 220);
          return;
        }
        waiting = false;
        if (data.hint === 'manual') return fallback();
        const now = performance.now();
        if (now - sent > 480) {
          stable = newTracker();
          show({ hint: 'align' });
          return;
        }
        show({ ...data, time: now });
        if (automatic.current && stable(data, now)) take.current(data.points);
      };
      resetTracker.current = () => {
        stable = newTracker();
      };
    } catch {
      fallback();
    }
    return dispose;
  }, [live]);
  const automatic = useRef(false),
    resetTracker = useRef();
  automatic.current = auto;
  function mode(enabled) {
    resetTracker.current?.();
    automatic.current = enabled;
    setAuto(enabled);
  }
  return (
    <>
      {supported ? (
        <button
          type="button"
          className="ff-btn-primary w-full"
          disabled={disabled || open}
          onClick={() => start('environment')}
        >
          <CameraIcon size={20} />
          {label || s('Start Scanning', 'स्कैन शुरू करें')}
        </button>
      ) : (
        <p role="alert">
          {secure
            ? s(
                'This browser cannot use live video. Try Chrome or Safari, or choose a photo below.',
                'लाइव कैमरे के लिए Chrome या Safari खोलें या नीचे फ़ोटो चुनें।',
              )
            : s('Open FormFit over HTTPS to use the camera.', 'कैमरे के लिए FormFit को HTTPS पर खोलें।')}
        </p>
      )}
      {!open && error && (
        <p role="alert" className="text-ff-error">
          {error}
        </p>
      )}
      {open &&
        createPortal(
          <div className="scan-camera" role="dialog" aria-modal="true" aria-label={title}>
            <div className="scan-bar">
              <button ref={focus} aria-label={s('Back', 'वापस')} onClick={close}>
                <ArrowLeft />
              </button>
              <strong>{title}</strong>
              {lamp !== null ? (
                <button
                  aria-pressed={lamp}
                  aria-label={s('Flashlight', 'फ़्लैश')}
                  disabled={!live}
                  onClick={toggleLamp}
                >
                  <Flashlight />
                </button>
              ) : (
                <span />
              )}
            </div>
            <div className="scan-stage">
              <video
                ref={video}
                muted
                playsInline
                onResize={(e) => {
                  const v = e.currentTarget;
                  if (v.videoWidth) {
                    setSize([v.videoWidth, v.videoHeight]);
                    resetTracker.current?.();
                    show({ hint: 'align' });
                  }
                }}
              />
              {live && (
                <svg viewBox={'0 0 ' + size.join(' ')} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
                  <rect
                    x="7%"
                    y="7%"
                    width="86%"
                    height="86%"
                    fill="none"
                    stroke="white"
                    strokeDasharray="8 6"
                    vectorEffect="non-scaling-stroke"
                    strokeWidth="2"
                    opacity=".75"
                  />
                  {result.points && (
                    <polygon
                      data-detection={result.hint}
                      points={result.points.map(([x, y]) => [x * size[0], y * size[1]].join(',')).join(' ')}
                      stroke={result.hint === 'detected' ? '#4ade80' : '#facc15'}
                      strokeWidth="3"
                      vectorEffect="non-scaling-stroke"
                      fill="#4ade8014"
                    />
                  )}
                </svg>
              )}
              <p role="status">{error || hints[live ? result.hint : 'load']}</p>
            </div>
            <div className="scan-controls">
              <div className="scan-modes">
                <button aria-pressed={!auto} onClick={() => mode(false)}>
                  {s('Manual', 'मैनुअल')}
                </button>
                <button disabled={!ready} aria-pressed={auto} onClick={() => mode(true)}>
                  {s('Auto', 'ऑटो')}
                </button>
              </div>
              <div className="scan-buttons">
                <button disabled={!pages.length} aria-label={s('Review pages', 'पेज देखें')} onClick={close}>
                  {thumb ? <img alt="" src={thumb} /> : <Images size={21} />} {pages.length}
                </button>
                <button
                  className="scan-shutter"
                  aria-label={s('Capture', 'फ़ोटो लें')}
                  disabled={!live}
                  onClick={() => capture(performance.now() - result.time < 650 ? result.points : null)}
                >
                  <CameraIcon />
                </button>
                <button
                  disabled={!switchable || !live}
                  aria-label={s('Switch camera', 'कैमरा बदलें')}
                  onClick={() => start(facing === 'environment' ? 'user' : 'environment')}
                >
                  <SwitchCamera />
                </button>
              </div>
              <button
                disabled={!pages.length || !onFinish}
                onClick={() => {
                  close();
                  onFinish();
                }}
              >
                <FileDown size={17} />
                {s('Create PDF', 'PDF बनाएँ')}
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
