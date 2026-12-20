import { assertImageDimensions } from './imageSafety.js';
import { loadImageFromUrl } from './imageUtils.js';

const namespace = 'http://www.w3.org/2000/svg';
const elements = new Set('svg g path rect circle ellipse line polygon polyline title desc'.split(' '));
const attributes = new Set(('xmlns width height viewBox preserveAspectRatio fill stroke stroke-width stroke-linecap stroke-linejoin ' +
  'stroke-miterlimit stroke-dasharray stroke-dashoffset fill-rule opacity fill-opacity stroke-opacity d points transform ' +
  'x y x1 y1 x2 y2 cx cy r rx ry id color').split(' '));

// Accept only standalone geometry. Never mount uploaded markup in the page.
export function staticSvg(source) {
  if (/<!DOCTYPE|<!ENTITY|<\?xml-stylesheet/i.test(source)) throw new Error('Use a standalone SVG without external resources.');
  const doc = new DOMParser().parseFromString(source, 'image/svg+xml');
  const root = doc.documentElement;
  const nodes = doc.getElementsByTagName('*');
  if (root.tagName !== 'svg' || nodes.length > 5000) throw new Error('Choose a valid SVG with up to 5,000 elements.');
  for (const node of nodes) {
    if (node.namespaceURI !== namespace || !elements.has(node.tagName) || (node !== root && node.tagName === 'svg')) {
      throw new Error('Only simple SVG shapes and paths are supported.');
    }
    for (const { name, value } of node.attributes) {
      if (!attributes.has(name) || /url\s*\(|\\|\/\*/i.test(value)) throw new Error('Use plain SVG attributes without styles, scripts or references.');
    }
  }
  const box = root.getAttribute('viewBox')?.trim().split(/[ ,\s]+/).map(Number);
  const dimension = (name, index) => {
    const raw = root.getAttribute(name);
    return Math.round(raw && raw !== '100%' ? Number(raw.replace(/px$/, '')) : box?.[index]);
  };
  const width = dimension('width', 2), height = dimension('height', 3);
  assertImageDimensions(width, height);
  root.setAttribute('width', width);
  root.setAttribute('height', height);
  return new XMLSerializer().serializeToString(root);
}

export async function withSvg(file, draw) {
  if (file.size > 1024 * 1024) throw new Error('Choose an SVG up to 1 MB.');
  const xml = staticSvg(await file.text());
  const url = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml' }));
  try {
    const image = await loadImageFromUrl(url);
    return await draw(image, image.naturalWidth, image.naturalHeight);
  } finally { URL.revokeObjectURL(url); }
}

// Group horizontal runs of identical pixels into a single path per RGBA value.
export function pixelSvg(canvas) {
  const { width, height } = canvas;
  if (Math.max(width, height) > 256) throw new Error('Pixel art is limited to 256 pixels per side.');
  const { data } = canvas.getContext('2d').getImageData(0, 0, width, height);
  const paths = new Map();
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width;) {
      const start = x, offset = (y * width + x) * 4;
      const rgba = data.slice(offset, offset + 4);
      do { x++; } while (x < width && rgba.every((v, i) => v === data[(y * width + x) * 4 + i]));
      if (!rgba[3]) continue;
      const key = Array.from(rgba, n => n.toString(16).padStart(2, '0')).join('');
      if (!paths.has(key)) paths.set(key, []);
      paths.get(key).push(`M${start} ${y}h${x - start}v1H${start}Z`);
    }
  }
  const shapes = Array.from(paths, ([key, commands]) =>
    `<path fill="#${key.slice(0, 6)}" fill-opacity="${parseInt(key.slice(6), 16) / 255}" d="${commands.join('')}"/>`).join('');
  return new Blob([`<svg xmlns="${namespace}" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${shapes}</svg>`], { type: 'image/svg+xml' });
}
