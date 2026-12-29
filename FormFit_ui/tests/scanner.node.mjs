import { isPhone } from '../src/studio/scanner/device.js';
import { newTracker } from '../src/studio/scanner/stability.js';
import { toolAliases } from '../src/features/foundation/toolRoutes.js';
import { availableTools, groupedTools, registry, searchTools } from '../src/features/foundation/catalog.js';
import { foundationTranslations } from '../src/features/foundation/translations.js';
import assert from 'node:assert/strict';
const scanner = registry.find(tool => tool.slug === 'document-scanner');
assert.equal(scanner.route, '/document-scanner');
assert.equal(scanner.category, 'pdf');
assert.equal(scanner.mobileOnly, true);
assert.ok(availableTools.includes(scanner));
assert.equal(toolAliases['/tools/document-scanner'], 'document-scanner');
assert.ok(groupedTools('pdf', true).some(group => group.key === 'organize' && group.tools.includes(scanner)));
assert.equal(searchTools('document scanner', key => foundationTranslations.en[key]?.[0] ?? '')[0], scanner);
for (const slug of ['ocr-pdf', 'pdf-text', 'jpg-to-pdf', 'sign-pdf'])
  assert.ok(registry.find(tool => tool.slug === slug).related.includes('document-scanner'), slug);
for (const [userAgent, phone] of [
  ['Windows NT 10.0', false],
  ['Macintosh', false],
  ['Android 14 Tablet', false],
  ['iPhone', true],
  ['Android 12 Mobile', true],
  ['X11 Linux', false],
]) {
  assert.equal(isPhone({ userAgent, maxTouchPoints: 5 }), phone);
  assert.equal(isPhone({ userAgent, maxTouchPoints: 0 }), false);
}
const event = (x = 0) => ({
  hint: 'detected',
  points: [
    [0.1 + x, 0.1],
    [0.9, 0.1],
    [0.9, 0.9],
    [0.1, 0.9],
  ],
});
let track = newTracker();
for (let i = 0; i < 20; i++) assert.equal(track(event((i % 2) * 0.09), 220 * i), false);
for (let i = 0; i < 20; i++)
  assert.equal(track({ hint: 'closer', points: event().points }, 5000 + i * 220), false);
for (let i = 0; i < 20; i++) assert.equal(track(event(), 10000 + i * 220), i === 6);
track = newTracker();
for (let i = 0; i < 6; i++) assert.equal(track(event(), i * 220), false);
assert.equal(track(event(), 4000), false);
assert.equal(track({ hint: 'align' }, 4300), false);
assert.equal(track(event(), 4550), false);
console.log('Device and stability checks passed');
