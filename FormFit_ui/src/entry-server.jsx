import { renderToPipeableStream } from 'react-dom/server';
import { PassThrough } from 'node:stream';
import { StaticRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { createInstance } from 'i18next';
import { I18nextProvider } from 'react-i18next';
import FoundationRoutes from './routes/FoundationRoutes';
import uiReducer from './store/uiSlice';
import { foundationTranslations } from './features/foundation/translations';

// Build-time rendering of the same release components; no browser or backend needed.
export async function render(path) {
  const i18n = createInstance();
  await i18n.init({ lng: 'en', fallbackLng: 'en', resources: { en: { foundation: foundationTranslations.en } }, interpolation: { escapeValue: false } });
  const store = configureStore({ reducer: { ui: uiReducer } });
  const tree = <I18nextProvider i18n={i18n}><Provider store={store}><StaticRouter location={path}><FoundationRoutes /></StaticRouter></Provider></I18nextProvider>;
  // Static output must include lazy tool content even on its first render.
  return new Promise((resolve, reject) => {
    const output = new PassThrough();
    let html = '';
    output.setEncoding('utf8');
    output.on('data', chunk => { html += chunk; });
    output.on('end', () => resolve(html));
    output.on('error', reject);
    const stream = renderToPipeableStream(tree, {
      onAllReady() { stream.pipe(output); },
      onError: reject,
    });
  });
}
