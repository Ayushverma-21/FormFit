// Bounded TIFF/Exif reader. Reference: CIPA DC-008 Exif IFD structure.
// Unknown tags are retained by numeric ID; MakerNote and binary fields are previews.
const names = { 0x010e: 'Description', 0x010f: 'Camera make', 0x0110: 'Camera model', 0x0112: 'Orientation', 0x011a: 'X resolution', 0x011b: 'Y resolution', 0x0128: 'Resolution unit', 0x0131: 'Software', 0x0132: 'Date/time', 0x013b: 'Artist', 0x8298: 'Copyright', 0x829a: 'Exposure time', 0x829d: 'F number', 0x8769: 'Exif IFD', 0x8825: 'GPS IFD', 0x8827: 'ISO speed', 0x9000: 'Exif version', 0x9003: 'Date/time original', 0x9004: 'Date/time digitized', 0x920a: 'Focal length', 0x927c: 'MakerNote (binary)', 0x9286: 'User comment (binary)', 0xa002: 'Pixel width', 0xa003: 'Pixel height', 0xa005: 'Interoperability IFD', 0xa420: 'Image unique ID', 0xa431: 'Camera serial number', 0xa434: 'Lens model' };
const gpsNames = { 0: 'GPS version', 1: 'Latitude reference', 2: 'Latitude (degrees/minutes/seconds)', 3: 'Longitude reference', 4: 'Longitude (degrees/minutes/seconds)', 5: 'Altitude reference', 6: 'Altitude', 7: 'GPS time', 18: 'Map datum', 29: 'GPS date' };
const widths = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 6: 1, 7: 1, 8: 2, 9: 4, 10: 8, 11: 4, 12: 8, 13: 4 };
const MAX_METADATA = 1024 * 1024;

export function readTiffExif(bytes) {
  if (bytes.length < 8 || bytes.length > MAX_METADATA) throw new Error('Invalid or oversized EXIF block.');
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const little = bytes[0] === 0x49 && bytes[1] === 0x49;
  if (!little && !(bytes[0] === 0x4d && bytes[1] === 0x4d)) throw new Error('Invalid EXIF byte order.');
  const check = (offset, size) => { if (!Number.isSafeInteger(offset) || offset < 0 || offset + size > bytes.length) throw new Error('EXIF points outside its metadata block.'); };
  const u16 = offset => { check(offset, 2); return view.getUint16(offset, little); };
  const u32 = offset => { check(offset, 4); return view.getUint32(offset, little); };
  if (u16(2) !== 42) throw new Error('Unsupported EXIF TIFF header.');
  const rows = [], visited = new Set();
  function directory(offset, group, depth = 0) {
    if (!offset) return;
    if (depth > 8 || visited.has(offset)) throw new Error('Cyclic or deeply nested EXIF directories.');
    visited.add(offset);
    const count = u16(offset);
    if (count > 512 || rows.length + count > 1024) throw new Error('EXIF exceeds the tag safety limit.');
    check(offset + 2, count * 12 + 4);
    const children = [];
    for (let index = 0; index < count; index++) {
      const entry = offset + 2 + index * 12, tag = u16(entry), type = u16(entry + 2), elements = u32(entry + 4);
      const width = widths[type];
      let value = 'Unsupported TIFF field type', truncated = false;
      if (width) {
        const size = elements * width;
        if (size > MAX_METADATA) throw new Error('EXIF field exceeds the safety limit.');
        const start = size <= 4 ? entry + 8 : u32(entry + 8);
        check(start, size);
        if (type === 2) {
          truncated = elements > 4096;
          value = new TextDecoder('utf-8').decode(bytes.subarray(start, start + Math.min(elements, 4096))).replace(/\0+$/, '');
        } else if (type === 7) {
          truncated = elements > 64;
          value = Array.from(bytes.subarray(start, start + Math.min(elements, 64)), b => b.toString(16).padStart(2, '0')).join(' ');
        } else {
          truncated = elements > 64;
          const values = [];
          for (let i = 0; i < Math.min(elements, 64); i++) {
            const at = start + i * width;
            if (type === 1) values.push(view.getUint8(at));
            else if (type === 3) values.push(u16(at));
            else if (type === 4 || type === 13) values.push(u32(at));
            else if (type === 6) values.push(view.getInt8(at));
            else if (type === 8) values.push(view.getInt16(at, little));
            else if (type === 9) values.push(view.getInt32(at, little));
            else if (type === 11 || type === 12) values.push(type === 11 ? view.getFloat32(at, little) : view.getFloat64(at, little));
            else {
              const numerator = type === 5 ? u32(at) : view.getInt32(at, little);
              const denominator = type === 5 ? u32(at + 4) : view.getInt32(at + 4, little);
              values.push(denominator ? numerator / denominator : 'Undefined (zero denominator)');
            }
          }
          value = values.length === 1 ? values[0] : values;
          if ([0x8769, 0x8825, 0xa005].includes(tag) && (type === 4 || type === 13) && elements === 1) children.push([value, tag === 0x8825 ? 'GPS' : tag === 0xa005 ? 'Interoperability' : 'Exif']);
        }
      }
      rows.push({ group, tag: `0x${tag.toString(16).padStart(4, '0')}`, name: (group === 'GPS' ? gpsNames[tag] : names[tag]) || 'Unknown tag', type, count: elements, value, truncated });
    }
    for (const [child, label] of children) directory(child, label, depth + 1);
    directory(u32(offset + 2 + count * 12), `${group} next`, depth + 1);
  }
  directory(u32(4), 'IFD0');
  return rows;
}

export function readImageExif(buffer) {
  const bytes = new Uint8Array(buffer), view = new DataView(buffer);
  if (!bytes.length || bytes.length > 50 * 1024 * 1024) throw new Error('Choose a nonempty image up to 50 MB.');
  const text = (offset, length) => String.fromCharCode(...bytes.subarray(offset, offset + length));
  const blocks = [];
  const add = (start, end) => {
    if (end - start > MAX_METADATA) throw new Error('EXIF block exceeds 1 MB.');
    if (text(start, 6) === 'Exif\0\0') start += 6;
    if (blocks.length >= 8) throw new Error('Too many EXIF blocks.');
    blocks.push(bytes.subarray(start, end));
  };
  if (bytes[0] === 255 && bytes[1] === 216) {
    let offset = 2;
    while (offset < bytes.length) {
      if (bytes[offset++] !== 255) throw new Error('Malformed JPEG marker.');
      while (bytes[offset] === 255) offset++;
      const marker = bytes[offset++];
      if (marker === 218 || marker === 217) break;
      if (marker === 1 || (marker >= 208 && marker <= 215)) continue;
      if (offset + 2 > bytes.length) throw new Error('Truncated JPEG segment.');
      const size = view.getUint16(offset);
      if (size < 2 || offset + size > bytes.length) throw new Error('Invalid JPEG segment length.');
      if (marker === 225 && text(offset + 2, 6) === 'Exif\0\0') add(offset + 2, offset + size);
      offset += size;
    }
  } else if (bytes.length >= 8 && bytes.subarray(0, 8).every((value, index) => value === [137,80,78,71,13,10,26,10][index])) {
    let offset = 8;
    while (offset < bytes.length) {
      if (offset + 12 > bytes.length) throw new Error('Truncated PNG chunk.');
      const size = view.getUint32(offset), type = text(offset + 4, 4);
      if (offset + size + 12 > bytes.length) throw new Error('Invalid PNG chunk length.');
      if (type === 'eXIf') add(offset + 8, offset + 8 + size);
      offset += size + 12;
      if (type === 'IEND') break;
    }
  } else if (bytes.length >= 12 && text(0, 4) === 'RIFF' && text(8, 4) === 'WEBP') {
    const end = view.getUint32(4, true) + 8;
    if (end > bytes.length || end < 12) throw new Error('Invalid WebP length.');
    let offset = 12;
    while (offset < end) {
      if (offset + 8 > end) throw new Error('Truncated WebP chunk.');
      const size = view.getUint32(offset + 4, true);
      if (offset + size + 8 + (size % 2) > end) throw new Error('Invalid WebP chunk length.');
      if (text(offset, 4) === 'EXIF') add(offset + 8, offset + 8 + size);
      offset += size + 8 + (size % 2);
    }
  } else throw new Error('EXIF inspection supports JPG, PNG and WebP.');
  return blocks.flatMap((block, index) => readTiffExif(block).map(row => ({ block: index + 1, ...row })));
}
