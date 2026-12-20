import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { readDimensions } from '../../utils/imageInputs';

export default function DpiCalculatorPage() {
  const { i18n } = useTranslation();
  const text = (en, hi) => i18n.resolvedLanguage === 'hi' ? hi : en;
  const [width, setWidth] = useState('3.5'), [height, setHeight] = useState('4.5'), [dpi, setDpi] = useState('300'), [unit, setUnit] = useState('cm');
  let output, error;
  try { output = readDimensions(width, height, unit, dpi); } catch (failure) { error = failure.message; }
  return <section className="mx-auto max-w-3xl space-y-6 px-4 py-12"><h1 className="text-3xl font-bold">{text('DPI Calculator', 'DPI कैलकुलेटर')}</h1><p>{text('Convert physical print dimensions to pixels. This calculator does not change image metadata or verify official requirements.', 'प्रिंट के भौतिक आयाम पिक्सेल में बदलें। यह कैलकुलेटर इमेज मेटाडेटा नहीं बदलता और आधिकारिक आवश्यकताओं की पुष्टि नहीं करता।')}</p><div className="grid gap-4 sm:grid-cols-2">{[[text('Width', 'चौड़ाई'), width, setWidth], [text('Height', 'ऊँचाई'), height, setHeight], ['DPI', dpi, setDpi]].map(([label, value, change]) => <label key={label}>{label}<input className="ff-input" type="number" min="0.01" step="any" value={value} onChange={event => change(event.target.value)} /></label>)}<label>{text('Unit', 'इकाई')}<select className="ff-input" value={unit} onChange={event => setUnit(event.target.value)}><option value="cm">cm</option><option value="inch">inch</option></select></label></div>{output ? <output className="ff-card block p-6 text-xl">{output.targetWidth} × {output.targetHeight} px</output> : <p role="status">{error}</p>}<p className="text-sm">{text('Pixels = inches × DPI; 1 inch = 2.54 cm. Results round to whole pixels and use the image engine’s memory limits.', 'पिक्सेल = इंच × DPI; 1 इंच = 2.54 सेमी। परिणाम पूर्ण पिक्सेल में हैं और इमेज इंजन की मेमोरी सीमा लागू होती है।')}</p></section>;
}
