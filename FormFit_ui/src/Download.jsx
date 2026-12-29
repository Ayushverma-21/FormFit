import { QRCodeSVG } from 'qrcode.react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useInstall } from './Install';
import ToolPageLayout from './components/tools/ToolPageLayout';
export default function Download() {
  const { installed, install } = useInstall(),
    [help, show] = useState(false);
  const { i18n } = useTranslation();
  const hi = i18n.resolvedLanguage === 'hi';
  return (
    <ToolPageLayout
      title={hi ? 'FormFit इंस्टॉल करें' : 'Install FormFit'}
      canonicalPath="/download"
      description={hi ? 'होम स्क्रीन से तुरंत खोलें।' : 'Keep FormFit one tap away in its own window.'}
    >
      <div className="flex flex-wrap justify-between gap-6">
        <div className="max-w-lg space-y-4">
          <button
            disabled={!!installed}
            className="ff-btn-primary"
            onClick={async () => show(!(await install()))}
          >
            {installed ? 'Installed' : hi ? 'FormFit इंस्टॉल करें' : 'Install FormFit'}
          </button>
          {help && (
            <p role="status">
              {hi
                ? 'नीचे अपने ब्राउज़र के चरण देखें।'
                : 'Use your browser menu as shown below. Some browsers only support bookmarks.'}
            </p>
          )}
          {Object.entries({
            Android: 'Chrome → ⋮ → Add to Home screen → Install',
            'iPhone & iPad': 'Safari → Share → Add to Home Screen → Add',
            Windows: 'Edge → … → Apps → Install this site as an app',
            macOS: 'Safari → File → Add to Dock',
            Chromebook: 'Chrome → Install icon in the address bar → Install',
          }).map(([os, line]) => (
            <div key={os}>
              <h2 className="font-bold">{os}</h2>
              <p>{line}</p>
            </div>
          ))}
          <h2 className="font-bold">Offline</h2>
          <p>
            {hi
              ? 'पहली बार ऑनलाइन खोलें। कुछ टूल, मॉडल, चैट और संपर्क के लिए इंटरनेट चाहिए।'
              : 'Open online first. The shell and previously loaded tool scripts may work offline until browser storage is cleared. New tools, model and OCR downloads, chat and contact need a connection. Save exports before closing.'}
          </p>
        </div>
        <figure>
          <QRCodeSVG
            className="rounded-xl bg-white p-3"
            size={184}
            value="https://form-fit-blue.vercel.app/"
            title="Open FormFit on your phone"
          />
          <figcaption>form-fit-blue.vercel.app</figcaption>
        </figure>
      </div>
    </ToolPageLayout>
  );
}
