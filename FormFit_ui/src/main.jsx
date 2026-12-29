import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import store from './store';
import './utils/i18n';
import './index.css';
import Update from './Install';
import App from './App';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <App /><Update />
    </Provider>
  </StrictMode>
);
