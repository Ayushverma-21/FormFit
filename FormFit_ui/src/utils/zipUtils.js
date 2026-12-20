// ZIP packaging for verified batch results. JSZip is lazy-loaded so tool
// pages that never export an archive do not pay its download cost.
export function sanitizeZipName(name, fallback = 'image') {
  const base = String(name || fallback).split(/[\\/]/).pop().trim()
    .replace(/[<>:"|?*\u0000-\u001f]/g, '_')
    .replace(/_+/g, '_');
  return base && base !== '.' && base !== '..' ? base : fallback;
}

export function uniqueZipNames(entries) {
  const used = new Set();
  return entries.map((entry) => {
    const name = sanitizeZipName(entry.name, entry.blob?.type ? `image.${entry.blob.type.split('/')[1] || 'bin'}` : 'image');
    const dot = name.lastIndexOf('.');
    const stem = dot > 0 ? name.slice(0, dot) : name;
    const suffix = dot > 0 ? name.slice(dot) : '';
    let candidate = name;
    let count = 1;
    while (used.has(candidate.toLowerCase())) {
      candidate = `${stem}-${++count}${suffix}`;
    }
    used.add(candidate.toLowerCase());
    return candidate;
  });
}

export async function createZipBlob(entries) {
  const usable = (entries || []).filter((entry) => entry?.blob);
  if (!usable.length) throw new Error('No verified files to include in the ZIP archive.');
  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();
  const names = uniqueZipNames(usable);
  usable.forEach((entry, index) => {
    zip.file(names[index], entry.blob);
  });
  return zip.generateAsync({ type: 'blob', compression: 'STORE' });
}
