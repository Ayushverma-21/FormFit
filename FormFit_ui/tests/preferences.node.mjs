import assert from 'node:assert/strict';

const saved = new Map([['formfit_theme', 'broken'], ['formfit_lang', 'unsupported']]);
globalThis.localStorage = { getItem: key => saved.get(key) ?? null, setItem: (key, value) => saved.set(key, value) };
const { default: reducer, setTheme, setLanguage } = await import('../src/store/uiSlice.js');
let state = reducer(undefined, { type: 'init' });
assert.equal(state.theme, 'light');
assert.equal(state.language, 'en');
for (const theme of ['light', 'dark']) {
  state = reducer(state, setTheme(theme));
  assert.equal(state.theme, theme);
  assert.equal(saved.get('formfit_theme'), 'broken');
}
for (const language of ['en', 'hi']) {
  state = reducer(state, setLanguage(language));
  assert.equal(state.language, language);
  assert.equal(saved.get('formfit_lang'), 'unsupported');
}
assert.equal(reducer(state, setTheme('system')).theme, 'light');
state = reducer(state, setTheme(null));
state = reducer(state, setLanguage('unknown'));
assert.equal(state.theme, 'light');
assert.equal(state.language, 'en');
assert.equal(saved.get('formfit_theme'), 'broken');
assert.equal(saved.get('formfit_lang'), 'unsupported');
globalThis.localStorage = { getItem() { throw new Error('Storage blocked'); }, setItem() { throw new Error('Storage blocked'); } };
state = reducer(state, setTheme('dark'));
state = reducer(state, setLanguage('hi'));
assert.equal(state.theme, 'dark');
assert.equal(state.language, 'hi');
const blocked = await import('../src/store/uiSlice.js?blocked-storage');
const blockedState = blocked.default(undefined, { type: 'init' });
assert.equal(blockedState.theme, 'light');
assert.equal(blockedState.language, 'en');
delete globalThis.localStorage;
const server = await import('../src/store/uiSlice.js?server');
assert.equal(server.default(undefined, { type: 'init' }).theme, 'light');
console.log('PASS preferences: invalid saved values, supported choices, no writes outside consent provider, blocked storage and server initialization');
