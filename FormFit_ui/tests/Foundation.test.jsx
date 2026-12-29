import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { gsap } from 'gsap';
import App from '../src/App';
import store from '../src/store';
import * as Icons from '../src/components/common/icons';
import { setTheme } from '../src/store/uiSlice';
import { availableTools, fileSizeTools, foundationTools, searchTools } from '../src/features/foundation/catalog';
import { studioTools } from '../src/features/foundation/studioCatalog';
import { aboutCopy } from '../src/features/foundation/content/aboutContent';
import { CONTACT_EMAIL, contactCopy } from '../src/features/foundation/content/contactContent';
import { articles } from '../src/features/foundation/content/articlesContent';
import { ALL_TOOLS } from '../src/utils/toolsCatalog';
import i18n from '../src/utils/i18n';


beforeEach(async () => {
  window.history.replaceState({}, '', '/');
  await i18n.changeLanguage('en');
  store.dispatch(setTheme('light'));
});
afterEach(cleanup);
function chooseHindi(trigger) {
  fireEvent.click(trigger);
  fireEvent.click(screen.getByRole('option', { name: 'हिन्दी' }));
}

const mount = () => render(<Provider store={store}><App /></Provider>);

describe('Supported foundation release', () => {
  it.each([
    ['/', availableTools.filter(tool => !tool.size && !tool.hiddenFromHome)],
    ['/all-tools', availableTools],
  ])('reaches every tool once through pagination on %s', (path, tools) => {
    window.history.replaceState({}, '', path);
    mount();
    const seen = [];
    for (let start = 0; start < tools.length; start += 12) {
      const cards = [...document.querySelectorAll('#tools .ff-tool-grid .ff-listing')];
      if (path === '/') expect(document.querySelectorAll('[aria-labelledby="size-tools-title"] .ff-listing')).toHaveLength(fileSizeTools.length);
      expect(cards).toHaveLength(Math.min(12, tools.length - start));
      seen.push(...cards.map(card => card.getAttribute('href')));
      const next = document.querySelector('#tools [rel=next]');
      if (start + 12 < tools.length) fireEvent.click(next);
      else expect(next).toBeNull();
    }
    expect(seen).toEqual(tools.map(tool => tool.path ?? '/' + tool.slug));
    expect(document.getElementById('tools')).toHaveFocus();
    fireEvent.click(document.querySelector('#tools [rel=prev]'));
    expect(document.querySelector('#tools [rel=next]')).toBeInTheDocument();
  });
  it('animates only the new grid and releases the tween on unmount', () => {
    const view = mount();
    const grid = document.querySelector('#tools .ff-tool-grid');
    fireEvent.click(document.querySelector('#tools [rel=next]'));
    expect(gsap.getTweensOf(grid)).toHaveLength(1);
    expect(gsap.getTweensOf(grid.firstElementChild)).toHaveLength(0);
    view.unmount();
    expect(gsap.getTweensOf(grid)).toHaveLength(0);
  });
  it('bounds page numbers, preserves filters and hides paging for short searches', () => {
    window.history.replaceState({}, '', '/all-tools?category=image&page=999');
    mount();
    expect(document.querySelector('#tools [rel=next]')).toBeNull();
    fireEvent.click(document.querySelector('#tools [rel=prev]'));
    expect(window.location.search).toContain('category=image');
    fireEvent.change(screen.getByLabelText('Find a tool'), { target: { value: 'signature-resizer' } });
    expect(window.location.search).not.toContain('page=');
    expect(document.querySelector('#tools nav:has([rel])')).toBeNull();
    expect(document.querySelector('.ff-tool-grid a')).toHaveAttribute('href', '/signature-resizer');
  });
  it('keeps directory edits in the URL across remounts without losing the category', async () => {
    window.history.replaceState({}, '', '/all-tools?category=image&q=photo');
    const first = mount();
    expect(screen.getByLabelText('Find a tool')).toHaveValue('photo');
    const historyLength = window.history.length;
    fireEvent.change(screen.getByLabelText('Find a tool'), { target: { value: 'signature' } });
    expect(new URLSearchParams(window.location.search).get('q')).toBe('signature');
    expect(new URLSearchParams(window.location.search).get('category')).toBe('image');
    expect(window.history.length).toBe(historyLength);
    first.unmount();
    mount();
    expect(screen.getByLabelText('Find a tool')).toHaveValue('signature');
    expect(screen.getByRole('heading', { name: 'Signature Resizer' })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Find a tool'), { target: { value: '' } });
    expect(new URLSearchParams(window.location.search).has('q')).toBe(false);
    expect(new URLSearchParams(window.location.search).get('category')).toBe('image');
  });
  it('shows nine planned tools and no upload controls', async () => {
    mount();
    expect(screen.getAllByRole('heading', { level: 3 }).length).toBeGreaterThanOrEqual(9);
    expect(screen.getByRole('heading', { name: 'Photo Resizer' })).toBeInTheDocument();
    expect(document.querySelector('input[type=file]')).toBeNull();
    expect(document.querySelectorAll('header')).toHaveLength(1);
  });
  it('filters tools and navigates to the working signature tool', async () => {
    mount();
    fireEvent.change(screen.getByLabelText('Find a tool'), { target: { value: 'signature' } });
    expect(screen.queryByRole('heading', { name: 'Photo Resizer' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('heading', { name: 'Signature Resizer' }));
    // Wait for the lazy page to mount before computing accessible names across the directory.
    await waitFor(() => expect(document.querySelector('main input[type=file]')).not.toBeNull(), { timeout: 5000 });
    expect(screen.getByRole('heading', { name: 'Signature Resizer', level: 1 })).toBeInTheDocument();
    expect(document.querySelector('meta[name=robots]').content).toBe('noindex,follow');
  });
  it('switches language without losing search state and persists preferences', async () => {
    mount();
    fireEvent.click(await screen.findByRole('button', { name: 'Accept All' }));
    fireEvent.change(screen.getByLabelText('Find a tool'), { target: { value: 'PDF' } });
    chooseHindi(screen.getByLabelText('Language'));
    await waitFor(() => expect(document.documentElement.lang).toBe('hi'));
    expect(screen.getByLabelText('टूल खोजें')).toHaveValue('PDF');
    expect(localStorage.getItem('formfit_lang')).toBe('hi');
    fireEvent.click(within(screen.getByRole('banner')).getByRole('button', { name: 'डार्क थीम पर जाएँ' }));
    expect(document.documentElement).toHaveClass('dark');
    expect(localStorage.getItem('formfit_theme')).toBe('dark');
    localStorage.clear();
  });
  it('opens global search, handles empty results and navigates by keyboard', () => {
    mount();
    fireEvent.keyDown(document,{key:'k',ctrlKey:true});
    const input = screen.getByRole('combobox',{name:'Search'});
    expect(input).toHaveFocus();
    fireEvent.change(input,{target:{value:'missingxyz'}});
    expect(screen.getByText(/No matching tools/)).toBeInTheDocument();
    fireEvent.change(input,{target:{value:'pdf'}});
    fireEvent.keyDown(input,{key:'ArrowDown'});
    expect(input).toHaveAttribute('aria-activedescendant','match-1');
    fireEvent.change(input,{target:{value:'20 KB photo'}});
    fireEvent.keyDown(input,{key:'Enter'});
    expect(window.location.pathname).toBe('/resize-image-to-20kb');
    expect(document.querySelector('#tool-finder')).toBeNull();
  });
  it.each(['20 KB photo','SSC signature','Passport photo','JPG to PDF','Compress image','Resize photo','50 KB image','Railway photo'])('finds available tools for %s', query => {
    const hits = searchTools(query,i18n.getFixedT('en','foundation'));
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.every(tool => tool.status === 'available')).toBe(true);
  });
  it.each(['image','pdf','exam'])('groups each available %s tool once', category => {
    window.history.replaceState({}, '', '/' + category + '-tools');
    mount();
    const cards = [...document.querySelectorAll('main .ff-listing')];
    expect(cards.map(a => a.pathname).sort()).toEqual(availableTools.filter(t => t.category === category).map(t => t.route).sort());
    expect(document.querySelector('[aria-controls=nav-' + category + ']')).toHaveAttribute('data-active','true');
    expect(document.querySelector('main a[href^="/articles/"]')).toBeTruthy();
    expect(JSON.parse(document.querySelector('main script').textContent)['@type']).toBe('BreadcrumbList');
  });
  it('surfaces Document Scanner from the homepage, search, PDF menu and footer', () => {
    mount();
    expect(document.querySelector('main a[href="/document-scanner"]')).toBeTruthy();
    fireEvent.keyDown(document, { key: 'k', ctrlKey: true });
    const input = screen.getByRole('combobox', { name: 'Search' });
    fireEvent.change(input, { target: { value: 'document scanner' } });
    expect(screen.getByRole('option', { name: /Document Scanner/ })).toHaveAttribute('href', '/document-scanner');
    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: 'PDF Tools' }));
    expect(within(document.getElementById('nav-pdf')).getByRole('link', { name: /Document Scanner/ })).toHaveAttribute('href', '/document-scanner');
    expect(within(screen.getByRole('contentinfo')).getByRole('link', { name: 'Document Scanner' })).toHaveAttribute('href', '/document-scanner');
  });
  it('highlights only one desktop navigation item across routes and open panels', () => {
    const desktop = () => document.querySelector('#desktop-navigation');
    const home = () => within(desktop()).getByRole('link', { name: 'Home' });
    const first = mount();
    expect(home()).toHaveAttribute('aria-current', 'page');
    expect(desktop().querySelectorAll('button[data-active=true]')).toHaveLength(0);
    for (const [category, label] of [['image', 'Image Tools'], ['pdf', 'PDF Tools'], ['exam', 'Exam Tools']]) {
      const trigger = within(desktop()).getByRole('button', { name: label });
      fireEvent.pointerDown(trigger);
      fireEvent.click(trigger);
      expect(document.querySelector('header.sticky')).toHaveAttribute('data-panel-open', 'true');
      expect(desktop().querySelectorAll('button[aria-expanded=true]')).toHaveLength(1);
      expect(desktop().querySelector(`[aria-controls=nav-${category}]`)).toHaveAttribute('aria-expanded', 'true');
    }
    first.unmount();

    for (const [category, label] of [['image', 'Image Tools'], ['pdf', 'PDF Tools'], ['exam', 'Exam Tools']]) {
      window.history.replaceState({}, '', `/${category}-tools`);
      const view = mount();
      expect(home()).not.toHaveAttribute('aria-current');
      expect(desktop().querySelector(`[aria-controls=nav-${category}]`)).toHaveAttribute('data-active', 'true');
      const shortcut = [...desktop().querySelectorAll(`#nav-${category} a`)]
        .filter(link => link.getAttribute('href') === `/${category}-tools`);
      expect(shortcut).toHaveLength(1);
      expect(shortcut[0]).not.toHaveAttribute('aria-current');
      view.unmount();
    }
  });
  it('marks mobile category sections open for single-highlight styling', () => {
    mount();
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    const drawer = document.querySelector('#mobile-navigation');
    expect(drawer).not.toHaveAttribute('data-section-open');
    for (const [category, label] of [['image', 'Image Tools'], ['pdf', 'PDF Tools'], ['exam', 'Exam Tools']]) {
      const trigger = within(drawer).getByRole('button', { name: label });
      fireEvent.click(trigger);
      expect(drawer).toHaveAttribute('data-section-open', 'true');
      expect(within(drawer).getAllByRole('button', { expanded: true })).toHaveLength(1);
      expect(trigger).toHaveAttribute('aria-controls', `drawer-${category}`);
    }
  });
  it('dismisses compact navigation on outside interaction and desktop resize', () => {
    const media = document.createElement('div');
    const original = window.matchMedia;
    const match = vi.spyOn(window, 'matchMedia').mockImplementation(query =>
      query === '(min-width: 1280px)' ? media : original.call(window, query));
    try {
      mount();
      const menu = screen.getByRole('button', { name: 'Menu' });
      fireEvent.click(menu);
      const drawer = document.querySelector('#mobile-navigation');
      fireEvent.click(within(drawer).getByRole('button',{name:'Image Tools'}));
      expect(within(drawer).getByRole('link',{name:'Image Compressor'})).toHaveAttribute('href','/image-compressor');
      expect(drawer.querySelector('a[href="/to-heic"]')).toBeNull();
      fireEvent.pointerDown(document.body);
      expect(menu).toHaveAttribute('aria-expanded', 'false');
      fireEvent.click(menu);
      expect(menu).toHaveAttribute('aria-expanded', 'true');
      fireEvent(media, new Event('change'));
      expect(menu).toHaveAttribute('aria-expanded', 'false');
    } finally {
      match.mockRestore();
    }
  });
  it('opens and closes mobile navigation with Escape', () => {
    mount();
    const menu = screen.getByRole('button', { name: 'Menu' });
    fireEvent.click(menu);
    expect(menu).toHaveAttribute('aria-expanded', 'true');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(menu).toHaveAttribute('aria-expanded', 'false');
    expect(menu).toHaveFocus();
  });
  it('submits hero search to the directory and preserves the query through language changes', async () => {
    mount();
    fireEvent.change(screen.getByLabelText('Search the toolkit', { selector: 'input' }), { target: { value: '20 KB' } });
    fireEvent.submit(screen.getByRole('search', { name: 'Search the toolkit' }));
    await waitFor(() => expect(screen.getByLabelText('Find a tool')).toHaveValue('20 KB'));
    expect(window.location.pathname).toBe('/all-tools');
    expect(new URLSearchParams(window.location.search).get('q')).toBe('20 KB');
    expect(screen.getByRole('heading', { name: 'Compress image to 20 KB' })).toBeInTheDocument();
    chooseHindi(screen.getByLabelText('Language'));
    await waitFor(() => expect(document.documentElement.lang).toBe('hi'));
    expect(screen.getByRole('heading', { name: 'इमेज को 20 KB तक कंप्रेस करें' })).toBeInTheDocument();
  });
  it('routes file-size shortcuts to the working KB tool (noindex on localhost)', async () => {
    mount();
    fireEvent.click(screen.getByRole('link', { name: /Compress image to 100 KB/ }));
    expect(await screen.findByRole('heading', { name: 'Compress image to 100 KB', level: 1 }, { timeout: 5000 })).toBeInTheDocument();
    expect(document.querySelector('meta[name=robots]').content).toBe('noindex,follow');
    await waitFor(() => expect(document.querySelector('input[type=file]')).not.toBeNull());
  });
  it('routes reference-style aliases and coming-soon tools honestly', async () => {
    window.history.replaceState({}, '', '/image-tools/bulk-compressor');
    const first = mount();
    expect(await screen.findByRole('heading', { name: 'Bulk Image Compressor', level: 1 }, { timeout: 5000 })).toBeInTheDocument();
    first.unmount();
    window.history.replaceState({}, '', '/to-heic');
    mount();
    expect(await screen.findByRole('heading', { name: 'JPG, PNG, WebP to HEIC' })).toBeInTheDocument();
    expect(document.querySelector('input[type=file]')).toBeNull();
  });
  it('returns keyboard focus to the dropdown trigger on Escape', () => {
    mount();
    const button = screen.getByRole('button',{name:'Image Tools'});
    fireEvent.click(button);
    within(document.querySelector('#nav-image')).getByRole('link', { name: /Photo Resizer/ }).focus();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(button).toHaveAttribute('aria-expanded','false');
    expect(button).toHaveFocus();
  });
  it('supports arrow keys and outside dismissal across dropdowns', async () => {
    mount();
    const image = screen.getByRole('button',{name:'Image Tools'});
    fireEvent.keyDown(image,{key:'ArrowDown'});
    await waitFor(() => expect(document.activeElement).toHaveAttribute('href','/image-tools'));
    fireEvent.keyDown(document.activeElement,{key:'ArrowDown'});
    await waitFor(() => expect(document.activeElement).toHaveAttribute('href','/image-compressor'));
    fireEvent.pointerDown(document.querySelector('main'));
    expect(image).toHaveAttribute('aria-expanded','false');
    fireEvent.keyDown(document,{key:'k',metaKey:true});
    expect(document.querySelector('#navigation-search')).toHaveFocus();
    fireEvent.keyDown(document,{key:'Escape'});
    expect(document.querySelector('[aria-controls=tool-finder]')).toHaveFocus();
  });
  it('keeps four footer groups, available tools, resources and consent controls', async () => {
    mount();
    const footer = screen.getByRole('contentinfo', { name: 'FormFit footer' });
    expect(within(footer).getAllByRole('navigation')).toHaveLength(4);
    const navigationLinks = footer.querySelectorAll('a[href^="/"]');
    expect(navigationLinks).toHaveLength(24);
    expect(new Set([...navigationLinks].map(a => a.pathname)).size).toBe(24);
    const email = within(footer).getByRole('link', { name: CONTACT_EMAIL });
    expect(email).toHaveAttribute('href', 'mailto:' + CONTACT_EMAIL);
    expect(footer.querySelector('.ff-footer-brand p').nextElementSibling).toBe(email);
    expect([...footer.querySelectorAll('#footer-popular a')].map(a => a.pathname)).toEqual([
      '/image-compressor','/compress-image-to-kb','/photo-resizer','/merge-pdf','/passport-photo-maker',
    ]);
    expect(footer.querySelector('.ff-footer-brand a')).toHaveAttribute('href','/');
    expect(footer.querySelector('.ff-footer-brand img')).toHaveAttribute('src','/formfit-themes.png');
    expect(footer.querySelector('small')).toHaveTextContent('© ' + new Date().getFullYear() + ' FormFit.');
    expect(footer.querySelector('.ff-footer-bottom p')).toHaveTextContent('Government of India');
    fireEvent.click(footer.querySelector('[aria-controls="footer-legal"]'));
    for (const path of ['image-tools','pdf-tools','exam-tools','about','contact','faq','articles','privacy','terms','cookie-policy','disclaimer','editorial-policy','data-retention']) {
      expect(footer.querySelector('a[href="/' + path + '"]')).toBeTruthy();
    }
    for (const tool of foundationTools.filter(t => t.status === 'coming-soon')) {
      expect(footer.querySelector('a[href="' + tool.route + '"]')).toBeNull();
    }
    fireEvent.click(await screen.findByRole('button',{name:'Reject All'}));
    fireEvent.click(within(footer).getByRole('button',{name:'Cookie Settings'}));
    expect(screen.getByRole('dialog')).toBeVisible();
  });
  it('toggles mobile footer sections independently with stable panel IDs', () => {
    mount();
    const triggers = [...document.querySelectorAll('.ff-footer-group button[aria-expanded]')];
    expect(triggers).toHaveLength(4);
    for (const button of triggers) {
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      expect(button).toHaveAttribute('aria-expanded','false');
      fireEvent.click(button);
      expect(button).toHaveAttribute('aria-expanded','true');
      expect(panel).toHaveAttribute('data-expanded','true');
      fireEvent.click(button);
      expect(panel).toHaveAttribute('data-expanded','false');
    }
  });
  it('shares footer preferences with the header and returns to the top without routing', async () => {
    window.history.replaceState({}, '', '/faq');
    mount();
    const footer = screen.getByRole('contentinfo');
    const toggle = within(footer).getByRole('button',{name:'Switch to dark theme'});
    fireEvent.click(toggle);
    expect(document.documentElement).toHaveClass('dark');
    expect(document.querySelector('#theme')).toHaveAccessibleName('Switch to light theme');
    fireEvent.click(toggle);
    expect(document.documentElement).not.toHaveClass('dark');
    chooseHindi(within(footer).getByLabelText('Footer language'));
    await waitFor(() => expect(document.querySelector('#language')).toHaveValue('hi'));
    const up = within(footer).getByRole('button',{name:'ऊपर जाएँ'});
    const media = vi.spyOn(window,'matchMedia');
    try {
      for (const reduced of [false,true]) {
        media.mockReturnValueOnce({ matches:reduced });
        fireEvent.click(up);
        expect(window.scrollTo).toHaveBeenLastCalledWith({top:0,left:0,behavior:reduced?'instant':'smooth'});
        expect(window.location.pathname).toBe('/faq');
        expect(document.querySelector('header a[href="/"]')).toHaveFocus();
      }
    } finally { media.mockRestore(); }
  });
  it('navigates from footer links and renders the footer in Hindi', async () => {
    mount();
    let footer = screen.getByRole('contentinfo');
    fireEvent.click(within(footer).getByRole('link', { name: 'About FormFit' }));
    expect(await screen.findByRole('heading', { name: 'A simpler way to prepare photos, signatures and documents', level: 1 })).toBeInTheDocument();
    footer = screen.getByRole('contentinfo');
    fireEvent.click(within(footer).getByRole('link', { name: 'All Tools' }));
    expect(await screen.findByRole('heading', { name: 'All Tools', level: 1 }, { timeout: 5000 })).toBeInTheDocument();
    chooseHindi(screen.getByLabelText('Language'));
    await waitFor(() => expect(document.documentElement.lang).toBe('hi'));
    footer = screen.getByRole('contentinfo', { name: 'FormFit फ़ुटर' });
    expect(within(footer).getByRole('navigation', { name: 'टूल्स देखें' })).toBeInTheDocument();
    expect(within(footer).getByRole('link', { name: 'सभी टूल्स' })).toHaveAttribute('href', '/all-tools');
    expect(within(footer).getByRole('link', { name: 'गाइड और लेख' })).toHaveAttribute('href', '/articles');
    expect(footer.querySelector('a[href="/sitemap.xml"]')).toBeNull();
  });
  it('links home help sections to the full FAQ, articles and About pages', () => {
    mount();
    expect(screen.getByRole('heading', { name: 'Articles', level: 2 })).toBeInTheDocument();
    expect(document.querySelector('a[href="/articles"]')).not.toBeNull();
    expect(document.querySelectorAll('a[href="/faq"]').length).toBeGreaterThanOrEqual(2);
  });
  it('filters the FAQ by search and category while keeping state in the URL', async () => {
    window.history.replaceState({}, '', '/faq');
    mount();
    expect(screen.getByRole('heading', { name: 'Frequently asked questions', level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('20 questions');
    fireEvent.click(screen.getByRole('button', { name: 'PDF tools' }));
    expect(new URLSearchParams(window.location.search).get('category')).toBe('pdf');
    expect(screen.getByRole('status')).toHaveTextContent('5 questions');
    fireEvent.change(screen.getByLabelText('Search FAQs'), { target: { value: 'watermark' } });
    expect(new URLSearchParams(window.location.search).get('q')).toBe('watermark');
    expect(new URLSearchParams(window.location.search).get('category')).toBe('pdf');
    expect(screen.getByRole('status')).toHaveTextContent('1 question');
    expect(screen.getByText('Which PDF tasks can I do in FormFit?')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Search FAQs'), { target: { value: 'zzzz-no-match' } });
    expect(screen.getByRole('status')).toHaveTextContent('0 questions');
    expect(screen.getByText('No questions match your search. Try another keyword or choose a different topic.')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Search FAQs'), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'All topics' }));
    expect(new URLSearchParams(window.location.search).has('q')).toBe(false);
    expect(new URLSearchParams(window.location.search).has('category')).toBe(false);
    expect(screen.getByRole('status')).toHaveTextContent('20 questions');
    chooseHindi(screen.getByLabelText('Language'));
    await waitFor(() => expect(document.documentElement.lang).toBe('hi'));
    expect(screen.getByRole('heading', { name: 'सामान्य प्रश्न', level: 1 })).toBeInTheDocument();
    expect(screen.getByLabelText('सामान्य प्रश्न खोजें')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('20 प्रश्न');
  });
  it.each(studioTools)('opens the $slug local workspace', async ({ slug, en }) => {
    window.history.replaceState({}, '', '/' + slug);
    mount();
    expect(await screen.findByRole('heading', { name: en[0], level: 1 })).toBeInTheDocument();
    const input = document.querySelector('main input[type=file]');
    expect(input.multiple).toBe(['bulk-image-resizer', 'collage-maker'].includes(slug));
  });
  it.each([
      ['/jpg-to-pdf', 'JPG to PDF', 'JPG or PNG images, up to 100 files and 50 MB total.', 'Create PDF'],
      ['/pdf-compressor', 'PDF Compressor', 'One PDF up to 50 MB and 200 pages.', 'Optimize PDF'],
      ['/merge-pdf', 'Merge PDF', 'Choose or drop files', 'Merge PDFs'],
      ['/split-pdf', 'Split PDF', 'Choose or drop a PDF', 'Split PDF'],
      ['/organize-pdf', 'Organize PDF', 'Pages in output order (blank means all)', 'Save organized PDF'],
      ['/remove-pdf-pages', 'Remove PDF Pages', 'Pages to remove', 'Remove pages'],
      ['/rotate-pdf', 'Rotate PDF', 'Clockwise rotation for all pages', 'Rotate PDF'],
      ['/pdf-to-jpg', 'PDF to JPG', 'Image format', 'Convert to images'],
      ['/pdf-to-png', 'PDF to PNG', 'Image format', 'Convert to images'],
      ['/pdf-to-gif', 'PDF to GIF', 'Image format', 'Convert to images'],
      ['/png-to-pdf', 'PNG to PDF', 'JPG or PNG images, up to 100 files and 50 MB total.', 'Create PDF'],
      ['/add-page-numbers', 'Add Page Numbers', 'Position', 'Add page numbers'],
      ['/pdf-watermark', 'PDF Watermark', 'Watermark text', 'Apply watermark'],
      ['/pdf-page-counter', 'PDF Page Counter', 'One PDF up to 50 MB and 200 pages.', 'Count pages'],
      ['/extract-pdf-pages', 'Extract PDF Pages', 'Pages to extract and order (blank means all)', 'Extract pages'],
      ['/word-to-pdf', 'Word to PDF', 'One .docx file up to 25 MB.', 'Convert to PDF'],
      ['/pdf-to-word', 'PDF to Word', 'One PDF up to 50 MB and 100 pages.', 'Convert to DOCX'],
  ])('routes %s to working PDF controls', async (path, heading, hint, action) => {
      window.history.replaceState({}, '', path);
      const view = mount();
      expect(await screen.findByRole('heading', { name: heading, level: 1 }, { timeout: 5000 })).toBeInTheDocument();
      expect(document.body.textContent).toContain(hint);
      if (path === '/pdf-to-png') expect(screen.getByLabelText('Image format')).toHaveValue('image/png');
      if (path === '/pdf-to-gif') expect(screen.getByLabelText('Image format')).toHaveValue('image/gif');
      expect(screen.getByRole('button', { name: action })).toBeInTheDocument();
      expect(document.querySelector('input[type=file]')).not.toBeNull();
      expect(document.querySelector('meta[name=robots]').content).toBe('noindex,follow');
      view.unmount();
  });
  it('keeps unverified conversions Coming Soon', async () => {
    for (const [path, heading] of [['/excel-to-pdf', 'Excel to PDF'], ['/repair-pdf', 'Repair PDF'], ['/protect-pdf', 'Protect PDF']]) {
      window.history.replaceState({}, '', path);
      const view = mount();
      expect(await screen.findByRole('heading', { name: heading, level: 1 })).toBeInTheDocument();
      expect(document.querySelector('input[type=file]')).toBeNull();
      expect(screen.getByText('Coming Soon', { selector: 'p' })).toBeInTheDocument();
      view.unmount();
    }
  });
  it('renders the articles index with search, category filters and localized copy', async () => {
    window.history.replaceState({}, '', '/articles');
    mount();
    expect(screen.getByRole('heading', { name: 'Practical guides for photos, signatures and PDFs', level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('29 articles');
    for (const article of articles.slice(0, 6)) {
      const link = screen.getByRole('link', { name: article.title.en });
      expect(link).toHaveAttribute('href', '/articles/' + article.slug);
      expect(link.querySelector('img')).toHaveAttribute('src', '/guides/' + article.slug + '.svg');
      expect(link.querySelector('time')).toHaveAttribute('datetime', article.updated);
      expect(link).toHaveTextContent(article.readMinutes.en + ' min read');
    }
    fireEvent.click(screen.getByRole('button', { name: 'Exam Guides' }));
    expect(new URLSearchParams(window.location.search).get('category')).toBe('exam');
    expect(screen.getByRole('status')).toHaveTextContent('5 articles');
    expect(screen.getByRole('link', { name: 'Exam photo and signature checklist: verify before you upload' })).toHaveAttribute('href', '/articles/exam-photo-signature-checklist');
    fireEvent.click(screen.getByRole('button', { name: 'All Articles' }));
    fireEvent.change(screen.getByLabelText('Search articles'), { target: { value: 'HEIC' } });
    expect(new URLSearchParams(window.location.search).get('q')).toBe('HEIC');
    expect(screen.getByRole('status')).toHaveTextContent('1 article');
    expect(screen.getByRole('link', { name: 'Converting iPhone HEIC photos for online forms' })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Search articles'), { target: { value: 'zzzz-no-match' } });
    expect(screen.getByRole('status')).toHaveTextContent('0 articles');
    expect(screen.getByText('No articles match your search. Try another keyword or choose a different topic.')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Search articles'), { target: { value: '' } });
    fireEvent.click(screen.getByRole('button', { name: 'All Articles' }));
    chooseHindi(screen.getByLabelText('Language'));
    await waitFor(() => expect(document.documentElement.lang).toBe('hi'));
    expect(screen.getByRole('heading', { name: 'फ़ोटो, हस्ताक्षर और PDF के व्यावहारिक गाइड', level: 1 })).toBeInTheDocument();
    expect(screen.getByLabelText('लेख खोजें')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('29 लेख');
    for (const article of articles.slice(0, 6)) {
      const link = screen.getByRole('link', { name: article.title.hi });
      expect(link).toHaveTextContent(article.readMinutes.hi + ' मिनट पढ़ें');
    }
  });
  it('renders a full article with related tools and handles unknown slugs', async () => {
    window.history.replaceState({}, '', '/articles/compress-image-to-exact-kb');
    const first = mount();
    expect(screen.getByRole('heading', { name: 'How to compress an image to an exact KB target', level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Try it in FormFit', level: 2 })).toBeInTheDocument();
    expect(document.querySelector('a[href="/compress-image-to-kb"]')).not.toBeNull();
    expect(document.title).toBe('How to compress an image to an exact KB target | FormFit');
    expect(document.querySelector('link[rel="canonical"]').getAttribute('href')).toContain('/articles/compress-image-to-exact-kb');
    expect(screen.getByText('These guides are general information, not official recruitment rules or legal advice. Always confirm requirements in the current official notification.')).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('link', { name: 'All articles' })[0]);
    expect(screen.getByRole('heading', { name: 'Practical guides for photos, signatures and PDFs', level: 1 })).toBeInTheDocument();
    first.unmount();
    window.history.replaceState({}, '', '/articles/not-a-real-guide');
    mount();
    expect(screen.getByRole('heading', { name: 'Article not found', level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Browse articles' })).toHaveAttribute('href', '/articles');
  });
  it('renders the About page with local-processing scope and honest coming-soon status', () => {
    window.history.replaceState({}, '', '/about');
    mount();
    expect(screen.getByRole('heading', { name: 'A simpler way to prepare photos, signatures and documents', level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Why FormFit exists', level: 2 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'How local processing works', level: 2 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'What is still planned', level: 2 })).toBeInTheDocument();
    expect(document.querySelector('a[href="/background-remover"]')).not.toBeNull();
    expect(document.querySelector('a[href="/excel-to-pdf"]')).not.toBeNull();
    expect(document.querySelector('main a[href^="mailto:"]')).toBeNull();
    expect(document.querySelector('a[href^="tel:"]')).toBeNull();
    expect(screen.getByText(/Send a message through the contact form/)).toBeInTheDocument();
    expect(document.title).toBe('About FormFit | FormFit');
  });
  it('renders the Contact page with email support and help links', () => {
    window.history.replaceState({}, '', '/contact#lets-connect');
    mount();
    expect(document.getElementById('lets-connect')).toHaveFocus();
    expect(screen.getByRole('heading', { name: "Let's Connect", level: 1 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Where to find answers now', level: 2 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'What to include in your email', level: 2 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Your files stay local', level: 2 })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Read the privacy policy/ }).length).toBeGreaterThan(0);
    for (const href of ['/faq', '/articles', '/about', '/privacy', '/all-tools']) {
      expect(document.querySelector(`a[href="${href}"]`), href).not.toBeNull();
    }
    const main = document.querySelector('main');
    const form = within(main).getByRole('form', { name: 'Contact FormFit' });
    expect(form.checkValidity()).toBe(false);
    for (const name of ['name', 'email', 'message']) expect(form.elements[name]).toBeRequired();
    expect(form.elements.subject).not.toBeRequired();
    expect(form).toHaveAttribute('action','/api/contact');
    expect(within(form).getByRole('button', { name: 'Send Message' })).toBeEnabled();
    expect(main.querySelector('#lets-connect a[href^="mailto:"]')).toHaveAttribute('href', 'mailto:' + CONTACT_EMAIL + '?subject=FormFit%20enquiry');
    expect(main.querySelector('a[href^="tel:"]')).toBeNull();
    expect(document.title).toBe('Contact FormFit | FormFit');
    expect(document.querySelector('link[rel="canonical"]').getAttribute('href')).toContain('/contact');
  });
  it('renders a Contact and support section on the home page', () => {
    window.history.replaceState({}, '', '/');
    mount();
    expect(document.querySelector('footer a[href="/contact"]')).toBeTruthy();
    expect(document.querySelector('#home-lets-connect a')).toHaveAttribute('href', 'mailto:' + CONTACT_EMAIL + '?subject=FormFit%20enquiry');
    const section = document.querySelector('#contact');
    expect(section).not.toBeNull();
    expect(within(section).getByRole('heading', { name: "Let's Connect", level: 2 })).toBeInTheDocument();
    expect(within(section).getByRole('button', { name: 'Send Message' })).toBeInTheDocument();
    expect(within(section).getByRole('link', { name: 'Contact page' })).toHaveAttribute('href', '/contact');
    expect(within(section).getByRole('link', { name: 'Read the FAQ' })).toHaveAttribute('href', '/faq');
  });
  it('renders Lucide icons and resolves every catalog icon name', () => {
    const iconNames = new Set([
      ...foundationTools.map(tool => tool.icon),
      ...fileSizeTools.map(tool => tool.icon),
      ...ALL_TOOLS.map(tool => tool.icon),
      ...articles.map(article => article.icon),
      ...Object.values(aboutCopy).flatMap(copy => [
        ...copy.principles.map(item => item.icon),
        ...copy.availableGroups.map(item => item.icon),
      ]),
      ...Object.values(contactCopy).flatMap(copy => copy.helpCards.map(item => item.icon)),
    ]);
    for (const name of iconNames) expect(typeof Icons[name], name).toBe('function');

    window.history.replaceState({}, '', '/');
    mount();
    const card = screen.getByRole('heading', { name: 'Photo Resizer' }).closest('a');
    const icon = card.querySelector('.ff-tool-icon svg.lucide-image');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon).toHaveAttribute('width', '24');
    expect(card).toHaveAccessibleName('Photo Resizer — Use Tool');
    expect(document.querySelector('header .ff-material-icon')).toBeNull();
    expect(document.querySelector('header .lucide-search')).toBeTruthy();
  });
  it('sizes Lucide icons from Tailwind utilities and labels meaningful icons', () => {
    const view = render(
      <div>
        <Icons.ArrowRight className="h-3.5 w-3.5 text-blue-600" />
        <Icons.Check size={17} title="Step complete" />
      </div>,
    );
    const [arrow, check] = view.container.querySelectorAll('svg.lucide');
    expect(arrow).toHaveClass('lucide-arrow-right','h-3.5','w-3.5','text-blue-600');
    expect(arrow).toHaveAttribute('aria-hidden', 'true');
    expect(check).toHaveClass('lucide-check');
    expect(check).toHaveAttribute('role', 'img');
    expect(check).toHaveAttribute('aria-label', 'Step complete');
    expect(check).toHaveAttribute('aria-hidden','false');
    expect(check).toHaveAttribute('width','17');
    view.unmount();
  });
  it('leaves listing hover to CSS with either motion preference', () => {
    window.history.replaceState({}, '', '/');
    const view = mount();
    const card = document.querySelector('a.ff-listing');
    expect(card).not.toBeNull();
    fireEvent.pointerOver(card);
    expect(gsap.getTweensOf(card)).toHaveLength(0);
    view.unmount();
    expect(gsap.getTweensOf(card)).toHaveLength(0);

    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn(query => ({
      ...originalMatchMedia(query),
      matches: query === '(prefers-reduced-motion: reduce)',
    }));
    try {
      const reduced = mount();
      fireEvent.click(document.querySelector('#tools [rel=next]'));
      expect(gsap.getTweensOf(document.querySelector('#tools .ff-tool-grid'))).toHaveLength(0);
      const reducedCard = document.querySelector('a.ff-listing');
      fireEvent.pointerOver(reducedCard);
      fireEvent.focusIn(reducedCard);
      expect(gsap.getTweensOf(reducedCard)).toHaveLength(0);
      expect(reducedCard.style.transform).toBe('');
      reduced.unmount();
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });
});
