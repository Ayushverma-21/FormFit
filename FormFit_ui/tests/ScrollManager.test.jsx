import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, useLocation, useNavigate } from 'react-router-dom';
import FoundationRoutes from '../src/routes/FoundationRoutes';
import store from '../src/store';
import i18n from '../src/utils/i18n';

vi.mock('axios', async original => {
  const actual = await original();
  return { ...actual, default: { ...actual.default, get: async () => ({ data: { database: 'healthy' } }) } };
});

let navigate;
const anchor = vi.fn();
function Harness() {
  navigate = useNavigate();
  const location = useLocation();
  return <>
    <output data-testid="route">{location.pathname}</output>
    <FoundationRoutes />
  </>;
}

function start(path) {
  return render(<Provider store={store}><MemoryRouter initialEntries={[path]}><Harness /></MemoryRouter></Provider>);
}

function move(top) {
  window.scrollY = top;
  fireEvent.scroll(window);
}
const scroll = top => ({ left: 0, top, behavior: 'instant' });
const route = () => document.querySelector('[data-testid="route"]').textContent;

beforeEach(async () => {
  await i18n.changeLanguage('en');
  vi.stubGlobal('matchMedia', () => ({matches:false,addEventListener() {},removeEventListener() {}}));
  vi.stubGlobal('scrollY', 0);
  vi.stubGlobal('scrollTo', vi.fn(({ top }) => { window.scrollY = top; }));
  anchor.mockClear();
  Element.prototype.scrollIntoView = anchor;
});
afterEach(() => {
  cleanup();
  delete Element.prototype.scrollIntoView;
  vi.unstubAllGlobals();
});

const pages = [
  '/', '/all-tools', '/image-tools', '/photo-resizer', '/pdf-tools', '/merge-pdf',
  '/exam-tools', '/exam-photo-signature', '/articles', '/articles/compress-image-to-exact-kb',
  '/privacy', '/cookie-policy', '/terms', '/disclaimer', '/editorial-policy', '/about', '/contact', '/faq',
];

describe.each([390,768,1440])('route scroll at %ipx (simulated offsets)', width => {
  it.each([0,500,2000])('starts each committed page at zero from %ipx', async top => {
    vi.stubGlobal('innerWidth',width);
    start('/data-retention');
    for (const path of pages) {
      move(top);
      window.scrollTo.mockClear();
      await act(async () => { navigate(path); });
      await waitFor(() => {
        expect(route()).toBe(path);
        expect(document.querySelector('main h1')).toBeTruthy();
        expect(window.scrollTo).toHaveBeenCalledWith(scroll(0));
      }, { timeout: 5000 }); // Allow lazy route modules to load under coverage.
      expect(window.scrollY).toBe(0);
    }
  }, 20000);
});

it('starts direct access at the top, follows footer and related links, and restores separate entries', async () => {
  move(900);
  start('/image-tools');
  expect(window.scrollY).toBe(0);
  move(1300);
  fireEvent.click(document.querySelector('footer [aria-controls="footer-popular"]'));
  fireEvent.click(document.querySelector('footer a[href="/image-compressor"]'));
  await waitFor(() => expect(document.querySelector('main input[type=file]')).toBeTruthy());
  expect(window.scrollY).toBe(0);
  move(730);
  const link = document.querySelector('main a[href="/signature-resizer"]');
  fireEvent.click(link);
  await waitFor(() => expect(route()).toBe('/signature-resizer'));
  expect(window.scrollY).toBe(0);
  move(320);
  for (const [delta,path,top] of [[-1,'/image-compressor',730],[-1,'/image-tools',1300],
    [1,'/image-compressor',730],[1,'/signature-resizer',320]]) {
    await act(async () => { navigate(delta); });
    expect(route()).toBe(path);
    expect(window.scrollTo).toHaveBeenLastCalledWith(scroll(top));
  }
});

it('preserves settings and query edits, and prioritizes saved offsets on hashed history entries', async () => {
  start('/all-tools');
  move(440);
  window.scrollTo.mockClear();
  await act(async () => { navigate('?q=image',{replace:true}); });
  fireEvent.change(document.querySelector('#theme'), {target:{value:'dark'}});
  await act(async () => { await i18n.changeLanguage('hi'); });
  expect(window.scrollTo).not.toHaveBeenCalled();
  await act(async () => { navigate('?page=2#tools'); });
  expect(document.getElementById('tools')).toHaveFocus();
  expect(anchor).toHaveBeenCalledWith({block:'start',behavior:'instant'});
  move(670);
  await act(async () => { navigate('/contact#lets-connect'); });
  expect(document.getElementById('lets-connect')).toHaveFocus();
  anchor.mockClear();
  await act(async () => { navigate(-1); });
  expect(window.scrollY).toBe(670);
  expect(anchor).not.toHaveBeenCalled();
});

it('leaves intentional category scrolling alone and resets a card and keyboard search navigation', async () => {
  start('/image-tools');
  move(460);
  window.scrollTo.mockClear();
  fireEvent.click(document.querySelector('main a[href="#editing"]'));
  expect(anchor).toHaveBeenCalledWith({behavior:'smooth'});
  expect(window.scrollTo).not.toHaveBeenCalled();
  fireEvent.click(document.querySelector('main .ff-listing[href="/image-compressor"]'));
  await waitFor(() => expect(route()).toBe('/image-compressor'));
  expect(window.scrollY).toBe(0);
  move(800);
  fireEvent.keyDown(document,{key:'k',ctrlKey:true});
  const input = document.querySelector('#navigation-search');
  fireEvent.change(input,{target:{value:'JPG to PDF'}});
  fireEvent.keyDown(input,{key:'Enter'});
  await waitFor(() => expect(route()).toBe('/jpg-to-pdf'));
  expect(window.scrollY).toBe(0);
});


it('opens every internal footer destination from a scrolled page and preserves its route', async () => {
  start('/data-retention');
  const paths = [...document.querySelectorAll('footer a[href]:not([href="/sitemap.xml"])')]
    .map(link => link.pathname);
  expect(paths).toHaveLength(20);
  for (const path of paths) {
    const link = document.querySelector('footer a[href="' + path + '"]');
    const trigger = link.closest('nav')?.querySelector('button[aria-expanded=false]');
    if (trigger) fireEvent.click(trigger);
    move(1800);
    window.scrollTo.mockClear();
    await act(async () => { fireEvent.click(link); });
    await waitFor(() => {
      expect(route()).toBe(path);
      expect(document.querySelector('main h1')).toBeTruthy();
      expect(window.scrollTo).toHaveBeenCalledWith(scroll(0));
    });
    expect(window.scrollY).toBe(0);
  }
}, 20000);
