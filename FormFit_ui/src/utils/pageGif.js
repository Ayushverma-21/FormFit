import { assertImageDimensions } from './imageSafety.js';

// Single-page GIF with an RGB 3:3:2 palette. Reset the LZW dictionary before
// the code width changes so the entire stream uses 9-bit codes.
export function pageGif(canvas) {
  const { width, height } = canvas;
  assertImageDimensions(width, height);
  const pixels = canvas.getContext('2d').getImageData(0, 0, width, height).data;
  const header = [71, 73, 70, 56, 57, 97];
  const size = [width & 255, width >> 8, height & 255, height >> 8];
  header.push(...size, 0xf7, 0, 0);
  for (let i = 0; i < 256; i++) {
    header.push(Math.round((i >> 5) * 255 / 7), Math.round(((i >> 2) & 7) * 255 / 7), (i & 3) * 85);
  }
  header.push(0x2c, 0, 0, 0, 0, ...size, 0, 8);

  const chunks = [new Uint8Array(header)];
  let block = new Uint8Array(256);
  let used = 0, buffer = 0, bits = 0;
  function flush() {
    block[0] = used;
    chunks.push(block.subarray(0, used + 1));
    block = new Uint8Array(256);
    used = 0;
  }
  function byte(value) {
    block[++used] = value;
    if (used === 255) flush();
  }
  function emit(code) {
    buffer |= code << bits;
    bits += 9;
    while (bits >= 8) {
      byte(buffer & 255);
      buffer >>= 8;
      bits -= 8;
    }
  }

  const dictionary = new Map();
  const clear = 256, end = 257;
  emit(clear);
  let prefix;
  for (let i = 0; i < pixels.length; i += 4) {
    const index = (pixels[i] & 224) | ((pixels[i + 1] & 224) >> 3) | (pixels[i + 2] >> 6);
    if (i === 0) { prefix = index; continue; }
    const pair = prefix * 256 + index;
    if (dictionary.has(pair)) {
      prefix = dictionary.get(pair);
      continue;
    }
    emit(prefix);
    if (dictionary.size === 250) {
      emit(clear);
      dictionary.clear();
    } else dictionary.set(pair, 258 + dictionary.size);
    prefix = index;
  }
  emit(prefix);
  emit(end);
  if (bits) byte(buffer);
  if (used) flush();
  chunks.push(new Uint8Array([0, 0x3b]));
  return new Blob(chunks, { type: 'image/gif' });
}
