# FormFit E2E repair

## Reported failures

| Issue | Finding and fix | Local status |
| --- | --- | --- |
| Footer, audit line 117 | The assertion counts computed grid columns. WebKit reserved 12px for a custom viewport scrollbar and rendered one column at 768px. Native viewport scrollbars restore the 1, 2 and 5 column layouts. | Passed |
| Navbar, audit line 182 | At 1024px WebKit reported a client width of 1012px. Both Tailwind and matchMedia selected mobile navigation until 1036px. Scoping custom scrollbar styling to nested areas restored the breakpoint across all nine routes. | Passed |
| Discovery, audit line 250 | The desktop trigger was inside a hidden nav. Verified hover, Enter, Escape, focus return, click and the Image Compressor link after fixing the viewport. | Passed |
| Vite on port 4173 | The first curl could precede the listener. The old check already retried connection refusals. Require a 2xx response, check process liveness, cap attempts at 30, print logs on failure and reap Vite on exit. | Tested startup and forced failure locally |

## Verification

- [x] Clean installs for the app and E2E dependencies. Playwright 1.66.0 installed all three pinned browsers.
- [x] Production build prerendered 91 routes. Lint and 17 compiled navbar width checks passed.
- [x] Expanded the footer, layout and discovery matrix to 320, 360, 375, 390, 414, 425, 480, 640, 767, 768, 769, 820, 1023, 1024, 1025, 1152, 1223, 1279, 1280, 1440 and 1920px.
- [x] First local audit passed the 11 reported WebKit cases. Two additional WebKit background checks fetched the revoked blue preview URL after selecting transparent. Wait for a new preview source before comparing exact bytes and pixels.
- [x] Firefox at 768px could reopen the drawer before the PDF route committed. Traces showed 63–82ms between pushState and the active state update. Verify that the PDF route is active and the drawer has closed before reopening it.
- [x] Final production audit exited 0. All 323 scenarios passed with no recorded errors. Confirmed port 4173 was closed afterward.
- [x] Navbar state checks passed in all three browsers at 390, 768 and 1280px. Repeated selections preserved history, scroll position and image settings.
- [x] Chromium and Firefox passed the desktop and mobile navigation controls, including all 32 menu links. Language selector tests passed on all three engines at 320 and 1280px. The supplemental suite exited 0.

## Local results

| Engine | Reported CI failures | Final local passes | Final local failures |
| --- | ---: | ---: | ---: |
| Chromium | 0 | 108 | 0 |
| Firefox | 0 | 107 | 0 |
| WebKit | 11 | 108 | 0 |

Each engine covered 69 tool route cases, nine responsive route layouts, both themes, English and Hindi, uploads and downloads, JPG to PDF, background removal, compression, PDF rendering and merging. The existing touch device scenario runs on Chromium and WebKit. The responsive hamburger and dropdown checks run on all three engines.

Results are in `FormFit_ui/test-results/e2e/results.json` locally. The hosted GitHub Actions run remains unverified.
