import { useEffect, useState } from 'react';

export function InputThumbnail({ file }) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    const source = URL.createObjectURL(file);
    setUrl(source);
    return () => URL.revokeObjectURL(source);
  }, [file]);
  return url && <img src={url} alt={file.name} loading="lazy" className="ff-preview h-16 w-16 rounded object-contain" />;
}

export default function PdfImageSettings({ value, onChange, disabled, text }) {
  const field = key => ({
    value: value[key],
    onChange: event => onChange({ ...value, [key]: event.target.value }),
    className: 'ff-input mt-1',
  });
  return <fieldset disabled={disabled} className="grid min-w-0 gap-4 text-sm sm:grid-cols-2">
    <legend className="mb-3 font-bold">{text('Page layout','पेज लेआउट')}</legend>
    <label>{text('Page size','पेज आकार')}
      <select {...field('paper')}>
        <option value="a4">A4</option>
        <option value="a5">A5</option>
        <option value="letter">Letter</option>
        <option value="original">{text('Original image','मूल इमेज')}</option>
      </select>
    </label>
    <label>{text('Orientation','दिशा')}
      <select {...field('orientation')} disabled={value.paper === 'original'}
        value={value.paper === 'original' ? 'auto' : value.orientation}>
        <option value="portrait">{text('Portrait','पोर्ट्रेट')}</option>
        <option value="landscape">{text('Landscape','लैंडस्केप')}</option>
        <option value="auto">{text('Match each image','हर इमेज के अनुसार')}</option>
      </select>
    </label>
    <label>{text('Margin (pt)','मार्जिन (pt)')}<input {...field('margin')} type="number" min="0" max="144" /></label>
    <label>{text('Scale (% of fit)','स्केल (% फ़िट)')}<input {...field('scale')} type="number" min="1" max="100" /></label>
    <p className="sm:col-span-2">{value.paper === 'original'
      ? text('Original uses one PDF point per pixel plus margins.','मूल आकार में हर पिक्सेल के लिए एक PDF पॉइंट और अलग मार्जिन है।')
      : text('100% fits the entire image without cropping or stretching. 72 points equal one inch.','100% पर पूरी इमेज बिना काटे या खींचे फ़िट होगी। 72 पॉइंट एक इंच के बराबर हैं।')}</p>
  </fieldset>;
}
