import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import FileDropzone from '../../components/common/FileDropzone';
import useTaskGuard from '../../hooks/useTaskGuard';
import { downloadBlob } from '../../utils/imageUtils';

export default function ExifViewerPage() {
  const { i18n } = useTranslation();
  const text = (en, hi) => i18n.resolvedLanguage === 'hi' ? hi : en;
  const task = useTaskGuard();
  const [rows, setRows] = useState(null), [busy, setBusy] = useState(false), [error, setError] = useState(false);
  const inspect = async file => {
    const token = task.start(); setBusy(true); setRows(null); setError(false);
    try {
      if (!file || file.size === 0 || file.size > 50 * 1024 * 1024) throw new Error('Invalid input');
      const { readImageExif } = await import('../../utils/exifReader');
      const values = readImageExif(await file.arrayBuffer());
      if (task.current(token)) setRows(values);
    } catch { if (task.current(token)) setError(true); }
    finally { if (task.current(token)) setBusy(false); }
  };
  return <section className="mx-auto max-w-5xl space-y-5 px-4 py-12">
    <h1 className="text-3xl font-bold">{text('EXIF Metadata Viewer', 'EXIF मेटाडेटा देखें')}</h1>
    <p>{text('Inspect EXIF locally in JPG, PNG or WebP, up to 50 MB. Your file and metadata are not uploaded.', '50 MB तक की JPG, PNG या WebP फ़ाइल का EXIF अपने डिवाइस पर देखें। फ़ाइल और मेटाडेटा अपलोड नहीं होते।')}</p>
    <p className="rounded-xl border border-amber-300 dark:border-ff-warning-border p-4">{text('Metadata can reveal location, dates and device identifiers. This viewer lists TIFF/Exif/GPS directories; it does not interpret proprietary MakerNotes or scan XMP/IPTC. Long values are marked as truncated. No EXIF found does not mean the file contains no other metadata.', 'मेटाडेटा में स्थान, तारीख और डिवाइस की पहचान हो सकती है। यह TIFF/Exif/GPS पढ़ता है; निर्माता के MakerNotes या XMP/IPTC की व्याख्या नहीं करता। लंबे मान अधूरे होने पर चिह्नित हैं। EXIF न मिलने का अर्थ अन्य मेटाडेटा न होना नहीं है।')}</p>
    <FileDropzone disabled={busy} accept="image/jpeg,image/png,image/webp" onFilesSelected={inspect} />
    {busy && <p role="status">{text('Reading metadata…', 'मेटाडेटा पढ़ रहे हैं…')}</p>}
    {error && <p role="alert">{text('Cannot read this metadata. Use a valid JPG, PNG or WebP up to 50 MB; damaged, cyclic or oversized EXIF blocks are rejected.', 'मेटाडेटा नहीं पढ़ सके। 50 MB तक की वैध JPG, PNG या WebP चुनें; क्षतिग्रस्त, चक्रीय या बहुत बड़े EXIF ब्लॉक स्वीकार नहीं होते।')}</p>}
    {rows && <>
      <p role="status">{rows.length ? `${rows.length} ${text('tags found', 'टैग मिले')}` : text('No EXIF tags found.', 'EXIF टैग नहीं मिले।')}</p>
      <dl className="space-y-3">{rows.map((row, index) => <div key={index} className="ff-card break-words p-4"><dt className="font-semibold">{row.group} · {row.name} ({row.tag})</dt><dd className="mt-2 whitespace-pre-wrap break-all">{Array.isArray(row.value) ? row.value.join(', ') : String(row.value)}{row.truncated && <strong> — {text('Truncated preview', 'अधूरा पूर्वावलोकन')}</strong>}</dd></div>)}</dl>
      {!!rows.length && <button className="ff-btn-primary" onClick={() => downloadBlob(new Blob([JSON.stringify(rows, null, 2)], { type: 'application/json' }), 'formfit-exif.json')}>{text('Download metadata JSON', 'मेटाडेटा JSON डाउनलोड करें')}</button>}
    </>}
    <button className="ff-btn-secondary" onClick={() => { task.cancel(); setRows(null); setBusy(false); setError(false); }}>{text('Reset', 'रीसेट')}</button>
  </section>;
}
