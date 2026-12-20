export const WATERMARK_POSITIONS = [
  'top-left', 'top-center', 'top-right',
  'center-left', 'center', 'center-right',
  'bottom-left', 'bottom-center', 'bottom-right',
];

export const WATERMARK_FONTS = {
  sans: 'Arial, sans-serif',
  serif: 'Georgia, serif',
  mono: 'Courier New, monospace',
  trebuchet: 'Trebuchet MS, sans-serif',
};

function positionPoint(position, width, height, markW, markH, margin) {
  const col = position.endsWith('left') ? 0 : position.endsWith('right') ? 2 : 1;
  const row = position.startsWith('top') ? 0 : position.startsWith('bottom') ? 2 : 1;
  const x = col === 0 ? margin : col === 2 ? width - margin - markW : (width - markW) / 2;
  const y = row === 0 ? margin : row === 2 ? height - margin - markH : (height - markH) / 2;
  return { x, y };
}

/**
 * Draw a text or logo watermark onto a copy of the base canvas.
 * Returns a new canvas; the base canvas is left unchanged.
 * options: { kind:'text'|'logo', text, font, color, sizePercent (of the
 * shorter side, default 6), opacity (0-100), angle (-45..45), position
 * (grid key or 'tile'), marginPercent, logoImg }
 */
export function applyWatermark(baseCanvas, {
  kind = 'text',
  text = '',
  font = 'sans',
  color = '#FFFFFF',
  sizePercent = 6,
  opacity = 55,
  angle = 0,
  position = 'tile',
  marginPercent = 4,
  logoImg = null,
} = {}) {
  const width = baseCanvas.width;
  const height = baseCanvas.height;
  if (!width || !height) throw new Error('Choose an image to watermark first.');
  if (!Number.isFinite(sizePercent) || sizePercent <= 0 || sizePercent > 50) throw new Error('Watermark size must be between 1% and 50%.');
  if (!Number.isFinite(opacity) || opacity < 0 || opacity > 100) throw new Error('Watermark opacity must be between 0% and 100%.');
  if (!Number.isFinite(angle) || angle < -45 || angle > 45) throw new Error('Watermark angle must be between −45° and 45°.');
  if (kind === 'text' && !String(text).trim()) throw new Error('Enter watermark text or switch to a logo watermark.');
  if (kind === 'logo' && !logoImg) throw new Error('Choose a logo image for the watermark.');
  if (position !== 'tile' && !WATERMARK_POSITIONS.includes(position)) throw new Error('Choose a watermark position or tile repeat.');

  const out = document.createElement('canvas');
  out.width = width;
  out.height = height;
  const ctx = out.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context is unavailable in this browser.');

  try {
    ctx.drawImage(baseCanvas, 0, 0);
    ctx.save();
    ctx.globalAlpha = opacity / 100;

    const shorter = Math.min(width, height);
    const fontSize = Math.max(8, Math.round((shorter * sizePercent) / 100));
    const margin = Math.round((Math.min(width, height) * Math.min(30, Math.max(0, marginPercent))) / 100);

    let markW;
    let markH;
    const drawMark = (cx, cy) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((angle * Math.PI) / 180);
      if (kind === 'text') {
        ctx.font = `700 ${fontSize}px ${WATERMARK_FONTS[font] || WATERMARK_FONTS.sans}`;
        ctx.fillStyle = color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(text).trim(), 0, 0);
      } else {
        const srcW = logoImg.naturalWidth || logoImg.width;
        const srcH = logoImg.naturalHeight || logoImg.height;
        const targetH = fontSize * 3;
        const targetW = Math.max(1, Math.round((srcW / srcH) * targetH));
        ctx.drawImage(logoImg, -targetW / 2, -targetH / 2, targetW, targetH);
      }
      ctx.restore();
    };

    if (kind === 'text') {
      ctx.font = `700 ${fontSize}px ${WATERMARK_FONTS[font] || WATERMARK_FONTS.sans}`;
      markW = Math.max(fontSize, ctx.measureText(String(text).trim()).width);
    } else {
      const srcW = logoImg.naturalWidth || logoImg.width;
      const srcH = logoImg.naturalHeight || logoImg.height;
      markH = fontSize * 3;
      markW = Math.max(8, Math.round((srcW / srcH) * markH));
    }
    markH = markH || fontSize;

    if (position === 'tile') {
      const stepX = markW + fontSize * 2;
      const stepY = markH * 2.4;
      for (let y = stepY / 2; y < height + stepY; y += stepY) {
        for (let x = stepX / 2; x < width + stepX; x += stepX) {
          drawMark(x, y);
        }
      }
    } else {
      const { x, y } = positionPoint(position, width, height, markW, markH, margin);
      drawMark(x + markW / 2, y + markH / 2);
    }
    ctx.restore();
    return out;
  } catch (error) {
    out.width = 1;
    out.height = 1;
    throw error;
  }
}
