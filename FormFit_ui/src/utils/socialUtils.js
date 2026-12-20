import { assertImageDimensions } from './imageSafety.js';

// Widely used export sizes for social platforms. These are pixel export
// presets for common placements, not a claim about any platform's current
// upload rules; users should confirm the placement they are posting to.
export const SOCIAL_PRESETS = [
  { id: 'instagram-square', label: 'Instagram Post Square', width: 1080, height: 1080 },
  { id: 'instagram-portrait', label: 'Instagram Portrait', width: 1080, height: 1350 },
  { id: 'instagram-story', label: 'Instagram Story / Reel', width: 1080, height: 1920 },
  { id: 'linkedin-post', label: 'LinkedIn Post Landscape', width: 1200, height: 627 },
  { id: 'youtube-thumbnail', label: 'YouTube Thumbnail', width: 1280, height: 720 },
  { id: 'x-post', label: 'X Post Landscape', width: 1200, height: 675 },
];

export const SOCIAL_FIT_MODES = ['cover', 'contain', 'blur-pad'];

/**
 * Fit a source image into an exact frame.
 * - cover: scale to fill, cropping around the focal point (0-100).
 * - contain: scale to fit entirely, padded with backgroundColor.
 * - blur-pad: scale to fit over a blurred, enlarged copy of the image.
 */
export function fitImageToFrame(sourceImg, {
  width,
  height,
  mode = 'cover',
  focalX = 50,
  focalY = 50,
  backgroundColor = '#FFFFFF',
} = {}) {
  assertImageDimensions(width, height);
  if (!SOCIAL_FIT_MODES.includes(mode)) throw new Error('Choose cover, contain, or blur-pad fit mode.');
  const fx = Math.min(100, Math.max(0, Number(focalX)));
  const fy = Math.min(100, Math.max(0, Number(focalY)));
  if (!Number.isFinite(fx) || !Number.isFinite(fy)) throw new Error('Focal point must be between 0% and 100%.');

  const srcW = sourceImg.naturalWidth || sourceImg.width;
  const srcH = sourceImg.naturalHeight || sourceImg.height;
  assertImageDimensions(srcW, srcH);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is unavailable in this browser.');

  try {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    if (mode === 'blur-pad') {
      const coverScale = Math.max(width / srcW, height / srcH);
      const bgW = Math.ceil(srcW * coverScale);
      const bgH = Math.ceil(srcH * coverScale);
      const bg = document.createElement('canvas');
      try {
        bg.width = width;
        bg.height = height;
        const bgCtx = bg.getContext('2d');
        if (!bgCtx) throw new Error('Canvas 2D context is unavailable in this browser.');
        if ('filter' in bgCtx) bgCtx.filter = 'blur(24px) brightness(0.85)';
        bgCtx.drawImage(sourceImg, (width - bgW) / 2, (height - bgH) / 2, bgW, bgH);
      } finally {
        // Release the temporary background buffer after drawing it below.
        ctx.drawImage(bg, 0, 0);
        bg.width = 1;
        bg.height = 1;
      }
    } else {
      ctx.fillStyle = backgroundColor;
      ctx.fillRect(0, 0, width, height);
    }

    const containScale = Math.min(width / srcW, height / srcH);
    const coverScale = Math.max(width / srcW, height / srcH);
    const scale = mode === 'contain' || mode === 'blur-pad' ? containScale : coverScale;
    const drawW = Math.max(1, Math.round(srcW * scale));
    const drawH = Math.max(1, Math.round(srcH * scale));
    // Focal point anchors the crop for cover; contain/blur-pad stay centered.
    const anchorX = mode === 'cover' ? fx / 100 : 0.5;
    const anchorY = mode === 'cover' ? fy / 100 : 0.5;
    const dx = Math.round((width - drawW) * anchorX);
    const dy = Math.round((height - drawH) * anchorY);
    ctx.drawImage(sourceImg, dx, dy, drawW, drawH);
    return canvas;
  } catch (error) {
    canvas.width = 1;
    canvas.height = 1;
    throw error;
  }
}
