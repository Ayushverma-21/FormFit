import { assertImageDimensions } from './imageSafety.js';
import { canvasToBlob, extensionForMime, loadImageFromFile } from './imageUtils.js';
import { pixelSvg, withSvg } from './studioSvg.js';

export function scaledSize(w, h, scale) {
  const width = Math.max(1, Math.round(w * scale));
  const height = Math.max(1, Math.round(h * scale));
  if (!(scale > 0)) throw new Error('Choose a positive size.');
  assertImageDimensions(width, height);
  return { width, height };
}

function surface(width, height, background) {
  assertImageDimensions(width, height);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.imageSmoothingQuality = 'high';
  return canvas;
}

async function withRaster(file, draw, pngOnly = false) {
  const loaded = await loadImageFromFile(file);
  try {
    if (pngOnly && loaded.mimeType !== 'image/png') throw new Error('Choose a PNG image.');
    return await draw(loaded.img, loaded.width, loaded.height);
  } finally { URL.revokeObjectURL(loaded.url); }
}

export function drawCaptions(canvas, top, bottom, color) {
  if (!top.trim() && !bottom.trim()) throw new Error('Enter at least one caption.');
  const { width, height } = canvas;
  const ctx = canvas.getContext('2d');
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.fillStyle = color;
  ctx.strokeStyle = '#000000';
  for (const [text, y] of [[top, height * 0.12], [bottom, height * 0.88]]) {
    if (!text.trim()) continue;
    const size = Math.max(1, Math.min(width * 0.1, height * 0.15));
    ctx.font = 'bold ' + size + 'px sans-serif';
    ctx.lineWidth = size * 0.09;
    ctx.strokeText(text, width / 2, y, width * 0.93);
    ctx.fillText(text, width / 2, y, width * 0.93);
  }
}

export function drawCell(ctx, image, w, h, index, columns, gap, size) {
  const side = Math.min(w, h);
  const left = gap + (index % columns) * (size + gap);
  const top = gap + Math.floor(index / columns) * (size + gap);
  ctx.drawImage(image, (w - side) / 2, (h - side) / 2, side, side, left, top, size, size);
}

async function encode(canvas, mime, name) {
  const svg = mime === 'image/svg+xml';
  const blob = svg ? pixelSvg(canvas) : await canvasToBlob(canvas, mime, 0.92);
  return { blob, name: name + '.' + (svg ? 'svg' : extensionForMime(mime)), width: canvas.width, height: canvas.height };
}

export async function createCollage(files, { columns, gap, color, mime }, current) {
  const cols = Math.min(Number(columns), files.length);
  const rows = Math.ceil(files.length / cols);
  const pad = Number(gap), size = 640;
  const length = n => n * size + (n + 1) * pad;
  const canvas = surface(length(cols), length(rows), color);
  try {
    for (const [i, file] of files.entries()) {
      if (!current()) return;
      await withRaster(file, (image, w, h) => drawCell(canvas.getContext('2d'), image, w, h, i, cols, pad, size));
    }
    return await encode(canvas, mime, 'formfit-collage');
  } finally { canvas.width = canvas.height = 1; }
}

export function processImage(file, slug, options) {
  const { mime, top, bottom, color, percent, width, unit } = options;
  const vector = slug === 'png-to-svg';
  const decode = slug === 'svg-converter' ? withSvg : withRaster;
  return decode(file, async (img, w, h) => {
    let scale = 1;
    if (slug === 'bulk-image-resizer') scale = unit === 'px' ? Number(width) / w : Number(percent) / 100;
    if (slug === 'image-enlarger' || slug === 'svg-converter') scale = Number(percent) / 100;
    if (vector) scale = Math.min(1, 256 / Math.max(w, h));
    const size = scaledSize(w, h, scale);
    const fill = !vector && mime === 'image/jpeg';
    const canvas = surface(size.width, size.height, fill ? '#ffffff' : null);
    try {
      const ctx = canvas.getContext('2d');
      if (vector) ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, 0, 0, size.width, size.height);
      if (slug === 'meme-generator') drawCaptions(canvas, top, bottom, color);
      return await encode(canvas, vector ? 'image/svg+xml' : mime, file.name.replace(/\.[^.]+$/, '') + '-formfit');
    } finally { canvas.width = canvas.height = 1; }
  }, vector);
}

export function sampleColor(canvas, x, y) {
  const [r, g, b, a] = canvas.getContext('2d').getImageData(x, y, 1, 1).data;
  const hex = '#' + [r, g, b].map(n => n.toString(16).padStart(2, '0')).join('').toUpperCase();
  return { hex, rgb: `rgb(${r}, ${g}, ${b})`, opacity: Math.round(a / 255 * 100) };
}

export function contrastRatio(first, second) {
  function luminance(hex) {
    const [r, g, b] = hex.slice(1).match(/../g).map(pair => {
      const n = parseInt(pair, 16) / 255;
      return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  const a = luminance(first), b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
