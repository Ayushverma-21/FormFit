// Inspect encoded dimensions before allocating a browser decoder or Canvas.
export const MAX_IMAGE_PIXELS = 24_000_000;
export const MAX_IMAGE_SIDE = 12000;
export const MAX_IMAGE_BYTES = 50 * 1024 * 1024;

export function assertImageDimensions(width, height) {
  if (!Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width < 1 || height < 1) {
    throw new Error('Image dimensions must be positive whole pixels.');
  }
  if (width > MAX_IMAGE_SIDE || height > MAX_IMAGE_SIDE || width * height > MAX_IMAGE_PIXELS) {
    throw new Error('Image exceeds the browser safety limit: 12,000 pixels per side and 24 megapixels.');
  }
}

export function inspectImageBytes(buffer) {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const text = (start, length) => String.fromCharCode(...bytes.subarray(start, start + length));
  const result = (mimeType, width, height) => {
    assertImageDimensions(width, height);
    return { mimeType, width, height };
  };
  if (bytes.length >= 33 && bytes.slice(0, 8).every((b, i) => b === [137,80,78,71,13,10,26,10][i])) {
    if (view.getUint32(8) !== 13 || text(12, 4) !== 'IHDR') throw new Error('Invalid PNG header.');
    return result('image/png', view.getUint32(16), view.getUint32(20));
  }
  if (bytes.length >= 4 && bytes[0] === 255 && bytes[1] === 216) {
    let offset = 2;
    while (offset + 4 <= bytes.length) {
      if (bytes[offset++] !== 255) throw new Error('Invalid JPEG marker.');
      while (bytes[offset] === 255) offset++;
      const marker = bytes[offset++];
      if (marker === 217 || marker === 218) break;
      if (marker === 1 || (marker >= 208 && marker <= 215)) continue;
      if (offset + 2 > bytes.length) break;
      const length = view.getUint16(offset);
      if (length < 2 || offset + length > bytes.length) throw new Error('Truncated JPEG data.');
      if ([192,193,194,195,197,198,199,201,202,203,205,206,207].includes(marker)) {
        if (length < 8) throw new Error('Invalid JPEG dimensions.');
        return result('image/jpeg', view.getUint16(offset + 5), view.getUint16(offset + 3));
      }
      offset += length;
    }
    throw new Error('JPEG dimensions could not be read.');
  }
  if (bytes.length >= 10 && (text(0, 6) === 'GIF87a' || text(0, 6) === 'GIF89a')) {
    // Still GIF: browsers decode the first frame. Animation is not preserved.
    return result('image/gif', view.getUint16(6, true), view.getUint16(8, true));
  }
  if (bytes.length >= 12 && text(4, 4) === 'ftyp') {
    const brand = text(8, 4);
    if (['avif', 'avis'].includes(brand)) {
      // AVIF dimensions live in the meta > iprp > ipco > ispe box. Scan for the
      // box signature and validate its bounds; decoding is verified separately.
      const needle = [105, 115, 112, 101]; // "ispe"
      for (let i = 12; i + 20 <= bytes.length; i += 1) {
        if (bytes[i] === needle[0] && bytes[i + 1] === needle[1] && bytes[i + 2] === needle[2] && bytes[i + 3] === needle[3]) {
          const width = view.getUint32(i + 8);
          const height = view.getUint32(i + 12);
          if (width > 0 && height > 0) return result('image/avif', width, height);
          throw new Error('Invalid AVIF image properties.');
        }
      }
      throw new Error('AVIF dimensions could not be read.');
    }
  }
  if (bytes.length >= 30 && text(0, 4) === 'RIFF' && text(8, 4) === 'WEBP') {
    if (view.getUint32(4, true) + 8 !== bytes.length) throw new Error('Truncated WebP data.');
    const kind = text(12, 4);
    const u24 = offset => bytes[offset] | (bytes[offset + 1] << 8) | (bytes[offset + 2] << 16);
    if (kind === 'VP8X') {
      if (bytes[20] & 2) throw new Error('Animated WebP is not supported. Use a still image.');
      return result('image/webp', u24(24) + 1, u24(27) + 1);
    }
    if (kind === 'VP8 ' && bytes[23] === 157 && bytes[24] === 1 && bytes[25] === 42) {
      return result('image/webp', view.getUint16(26, true) & 16383, view.getUint16(28, true) & 16383);
    }
    if (kind === 'VP8L' && bytes[20] === 47) {
      const bits = view.getUint32(21, true);
      return result('image/webp', (bits & 16383) + 1, ((bits >>> 14) & 16383) + 1);
    }
  }
  throw new Error('Unsupported or malformed image. Choose a JPG, PNG or still WebP file.');
}

export async function inspectImageBlob(blob) {
  if (!blob || !Number.isSafeInteger(blob.size) || blob.size < 1 || blob.size > MAX_IMAGE_BYTES) {
    throw new Error('Choose a nonempty image no larger than 50 MB.');
  }
  return inspectImageBytes(await blob.arrayBuffer());
}
