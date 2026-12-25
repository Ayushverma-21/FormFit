# Test report

## Exam tools · 25 December 2026

The earlier build prerendered 97 routes. All 98 regression tests passed on the final exam run after two timeouts on the 100 KB shortcut. The Chromium check in `e2e/examCategories.mjs` passed all six categories, local WebP decode and fallback, theme and language changes, filters, keyboard activation, scroll position, active navigation and refresh. Widths covered 320, 390, 768, 1024 and 1440 pixels. No fetch or XHR calls were observed in that audit. The separate article run follows.

## Article release · 25 December 2026

Final local production build after the article changes. The earlier 97-route figure refers to the exam-only build above.

| Command from FormFit_ui | Result |
| --- | --- |
| `npm run build` | Passed. Vite built the client and SSR output and prerendered 115 routes. Large chunk warnings remain. |
| `npm test` | Passed all 98 tests across four files. |
| `node scripts/lint.mjs` | Passed syntax, local import and conflict checks across 192 modules. |
| `node tests/content.node.mjs` | Passed localized content, reading-time recomputation, category and available tool checks. |
| `node tests/seo.node.mjs` | Passed unique localized titles, metadata escaping, canonical and sitemap rules. |
| `node tests/cards.node.mjs` | Passed compiled grid checks at 12 widths, decoded 24 SVGs and verified 113 prerendered card links across the sampled pages. |
| `node e2e/articles.mjs` | Passed in Chromium against the final production preview. |

Chromium visited and refreshed every article, decoded featured images and JPEG previews, checked page titles in both languages, verified canonical paths, Open Graph images, article dates, structured data, tool destinations, three related cards per page and index discovery across all four pages. No HTTP errors or page exceptions were observed. The largest JPEG was 59,615 bytes. Each raster preview was 960 × 540. No exact duplicate titles, summaries or complete article bodies were found within either language.

The browser exercised six categories, English and Hindi searches, clearing an empty result, query retention on refresh, both theme surfaces, keyboard activation, contents focus and returning to page four. An initial run exposed loss of list state after a contents jump. The fix preserves router state and passed the repeat run. The test waits for the filtered grid to update before checking its size.

Index layout was checked at 320, 390, 600, 768, 1024 and 1366 pixels. The test compared card heights and layout positions before and after hover. Each Hindi guide was checked for horizontal overflow at 320 pixels. These are targeted checks, not a field measurement of cumulative layout shift.

The sitemap was exercised using a public HTTPS fixture. The localhost build intentionally disables indexing. Official exam sources were read separately, as documented in CONTENT_AUDIT.md. The browser test checks internal destinations and does not submit applications, test public search indexing or certify third-party services.
