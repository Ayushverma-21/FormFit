export const full = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
];
export function corners(canvas) {
  const { width: w, height: h } = canvas;
  const data = canvas.getContext('2d').getImageData(0, 0, w, h).data;
  const values = [Infinity, Infinity, Infinity, Infinity],
    points = [];
  let count = 0;
  for (let y = 0; y < h; y += 4)
    for (let x = 0; x < w; x += 4) {
      const i = (y * w + x) * 4;
      if (Math.min(data[i], data[i + 1], data[i + 2]) < 185) continue;
      count++;
      [x + y, y - x, -x - y, x - y].forEach((v, k) => {
        if (v < values[k]) {
          values[k] = v;
          points[k] = [x / w, y / h];
        }
      });
    }
  return count * 16 > w * h * 0.18 &&
    count * 16 < w * h * 0.94 &&
    points.length === 4 &&
    points.every(([x, y]) => x > 0.005 && y > 0.005 && x < 0.995 && y < 0.995)
    ? points
    : full;
}
// Map a unit square to the four source corners using homogeneous coordinates.
export function rectify({ canvas, points, turn, light, contrast, mode }, hi = false) {
  const { width: w, height: h } = canvas;
  const p = points.map(([x, y]) => [x * w, y * h]);
  for (let i = 0; i < 4; i++) {
    const [a, b] = p[i],
      [c, d] = p[(i + 1) % 4],
      [e, f] = p[(i + 2) % 4];
    if ((c - a) * (f - b) - (d - b) * (e - a) < w * h * 0.002)
      throw Error(
        hi
          ? 'कोनों को घड़ी की दिशा में अलग-अलग रखें।'
          : 'Keep each corner in clockwise order and spread them apart.',
      );
  }
  const [[a, b], [c, d], [e, f], [g, h1]] = p;
  const dx = a - c + e - g,
    dy = b - d + f - h1,
    det = (c - e) * (h1 - f) - (g - e) * (d - f);
  const k = (dx * (h1 - f) - dy * (g - e)) / det,
    l = ((c - e) * dy - (d - f) * dx) / det;
  const W = Math.ceil(Math.max(Math.hypot(c - a, d - b), Math.hypot(e - g, f - h1)));
  const H = Math.ceil(Math.max(Math.hypot(g - a, h1 - b), Math.hypot(c - e, d - f)));
  if (W * H > 5000000) throw Error(hi ? 'छोटा क्षेत्र चुनें।' : 'Select a smaller crop.');
  const out = document.createElement('canvas');
  out.width = turn % 2 ? H : W;
  out.height = turn % 2 ? W : H;
  const ctx = out.getContext('2d'),
    raw = canvas.getContext('2d').getImageData(0, 0, w, h).data,
    image = ctx.createImageData(out.width, out.height);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const u = x / W,
        v = y / H,
        z = 1 + k * u + l * v;
      const sx = Math.min(
        w - 1,
        Math.max(0, Math.floor((a + (c * (1 + k) - a) * u + (g * (1 + l) - a) * v) / z)),
      );
      const sy = Math.min(
        h - 1,
        Math.max(0, Math.floor((b + (d * (1 + k) - b) * u + (h1 * (1 + l) - b) * v) / z)),
      );
      const i = 4 * (sy * w + sx),
        j =
          4 *
          (turn === 0
            ? y * W + x
            : turn === 1
              ? x * H + H - 1 - y
              : turn === 2
                ? W * H - 1 - y * W - x
                : (W - 1 - x) * H + y);
      const gray = 0.299 * raw[i] + 0.587 * raw[i + 1] + 0.114 * raw[i + 2];
      for (let t = 0; t < 3; t++) {
        const base = mode === 'Color' ? raw[i + t] : mode === 'Enhance' ? (gray - 96) * 1.34 + 106 : gray;
        const value = ((base - 128) * contrast) / 100 + 128 + light;
        image.data[j + t] = mode === 'B&W' ? (value > 148 ? 255 : 0) : value;
      }
      image.data[j + 3] = 255;
    }
  ctx.putImageData(image, 0, 0);
  return out;
}
