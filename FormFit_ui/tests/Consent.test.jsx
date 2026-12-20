import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import axios from 'axios';
import i18n from '../src/utils/i18n';
import ui from '../src/store/uiSlice';
import { CookieConsentProvider, useCookieConsent } from '../src/privacy/CookieConsentContext';
import ConsentControls from '../src/privacy/ConsentControls';
import { consentKey, day, fallback, makeConsent, readConsent, choices } from '../src/privacy/consent';
import { permits } from '../src/privacy/integrations';
import { availableTools } from '../src/features/foundation/catalog';
import LegalPage from '../src/pages/legal/LegalPage';

function Settings() {
  const { openSettings } = useCookieConsent();
  return <button onClick={openSettings}>Settings</button>;
}

const mount = (path = '/') => render(
  <Provider store={configureStore({ reducer: {ui} })}>
    <MemoryRouter initialEntries={[path]}>
      <CookieConsentProvider>
        <Settings />
        {path !== '/' && <LegalPage />}
        <ConsentControls />
      </CookieConsentProvider>
    </MemoryRouter>
  </Provider>
);
const click = name => fireEvent.click(screen.getByRole('button', { name }));
const record = () => JSON.parse(localStorage.getItem(consentKey));

beforeEach(async () => {
  await i18n.changeLanguage('en');
  localStorage.clear();
  vi.spyOn(axios, 'get').mockResolvedValue({ data: fallback });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
  document.querySelectorAll('[data-formfit-provider]').forEach(tag => tag.remove());
  localStorage.clear();
});

it('starts denied and allows only genuinely necessary storage after rejection', async () => {
  localStorage.setItem(consentKey, 'accepted');
  localStorage.setItem('formfit_lang','hi');
  mount();
  await screen.findByText('Your privacy choices');
  await waitFor(() => expect(localStorage.getItem('formfit_lang')).toBeNull());
  expect(window.dataLayer[0][1]).toBe('default');
  expect(Object.values(window.dataLayer[0][2]).every(value => value === 'denied')).toBe(true);
  expect(document.querySelector('link[href*="googleapis"],script[src*="google"]')).toBeNull();
  click('Customize Preferences');
  expect(screen.getByRole('switch', {name:'Strictly Necessary Cookies'})).toBeDisabled();
  expect(screen.getAllByRole('switch').map(el => el.checked)).toEqual([true,false,false,false]);
  fireEvent.click(within(screen.getByRole('dialog')).getByText('Reject All'));
  expect(record().categories).toEqual(choices(false));
  expect(record().expiresAt - record().timestamp).toBe(180 * day);
});

it('restores consent, removes accessible provider cookies and fonts on withdrawal', async () => {
  const first = mount();
  await screen.findByText('Your privacy choices');
  click('Accept All');
  expect(record().categories).toEqual(choices(true));
  expect(document.querySelector('[data-formfit-provider="fonts"]')).toBeTruthy();
  expect(permits('adsense',record().categories)).toBe(false);
  expect(permits('gtm',record().categories)).toBe(false);
  expect(document.querySelector('script[src*="google"]')).toBeNull();
  first.unmount();
  localStorage.setItem('formfit_theme','dark');
  mount();
  await waitFor(() => expect(localStorage.getItem('formfit_theme')).toBe('dark'));
  expect(screen.queryByText('Your privacy choices')).toBeNull();
  document.cookie = '_ga=synthetic; path=/';
  document.cookie = '_gcl_au=test; path=/';
  click('Settings');
  click('Reject All');
  expect(localStorage.getItem('formfit_theme')).toBeNull();
  expect(localStorage.getItem('formfit_lang')).toBeNull();
  expect(document.cookie).not.toMatch(/_ga=|_gcl_au=/);
  expect(document.querySelector('[data-formfit-provider]')).toBeNull();
});

it('saves one optional category and renews after a material update', async () => {
  mount();
  await screen.findByText('Your privacy choices');
  click('Customize Preferences');
  fireEvent.click(screen.getByRole('switch',{name:'Analytics Cookies'}));
  click('Save Preferences');
  expect(record().categories).toEqual({...choices(false),analytics:true});
  axios.get.mockResolvedValue({ data: {...fallback,version:'2'} });
  fireEvent.focus(window);
  await screen.findByText('Your privacy choices');
  expect(record()).toBeNull();
});

it('expires while the page stays open and rejects malformed or stale records', async () => {
  const data = makeConsent(choices(true),fallback,Date.now()-180*day+5000);
  localStorage.setItem(consentKey,JSON.stringify({...data,schemaVersion:0}));
  expect(readConsent(fallback)).toBeNull();
  localStorage.setItem(consentKey,JSON.stringify(data));
  expect(readConsent({...fallback,days:10})).toBeNull();
  vi.useFakeTimers();
  await act(async () => { mount(); });
  expect(screen.queryByText('Your privacy choices')).toBeNull();
  act(() => vi.advanceTimersByTime(5100));
  expect(screen.getByText('Your privacy choices')).toBeVisible();
  expect(localStorage.getItem('formfit_lang')).toBeNull();
});

it('supports Hindi and returns focus when closing the dialog', async () => {
  await i18n.changeLanguage('hi');
  mount();
  const button = await screen.findByText('पसंद चुनें');
  button.focus();
  fireEvent.click(button);
  fireEvent.keyDown(screen.getByRole('dialog'),{key:'Escape'});
  expect(button).toHaveFocus();
  expect(record()).toBeNull();
});

it('renders published policy text without HTML injection', async () => {
  const text = '<b>Untrusted markup</b>';
  axios.get.mockResolvedValue({data:{...fallback,policies:{terms:{en:text,number:1,effective:'2026-01-01'}}}});
  mount('/terms');
  expect(await screen.findByText(text)).toBeVisible();
  expect(document.querySelector('article b')).toBeNull();
});

it('propagates consent withdrawal from another tab', async () => {
  mount();
  await screen.findByText('Your privacy choices');
  click('Accept All');
  localStorage.removeItem(consentKey);
  act(() => window.dispatchEvent(new StorageEvent('storage',{key:consentKey})));
  expect(screen.getByText('Your privacy choices')).toBeVisible();
  expect(document.querySelector('[data-formfit-provider]')).toBeNull();
});

it('keeps a rejected decision in memory when browser storage is blocked', async () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('denied'); });
  mount();
  await screen.findByText('Your privacy choices');
  click('Reject All');
  expect(screen.getByText(/Storage is unavailable/)).toBeVisible();
  expect(screen.queryByText('Your privacy choices')).toBeNull();
  expect(document.querySelector('[data-formfit-provider]')).toBeNull();
});

it('shows the configured expiry and never includes unavailable tools in the local list', async () => {
  axios.get.mockResolvedValue({ data: { ...fallback, days: 60 } });
  const view = mount('/data-retention');
  await screen.findByText('Your consent choice lasts 60 days.');
  click('Reject All');
  expect(record().expiresAt - record().timestamp).toBe(60 * day);
  view.unmount();
  mount('/privacy');
  await waitFor(() => expect(document.querySelectorAll('article details a')).toHaveLength(availableTools.length));
  expect(document.querySelector('article a[href="/background-remover"]')).toBeNull();
});
